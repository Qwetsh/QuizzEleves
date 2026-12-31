import { ITEMS, SLOT_KEYS } from '../data/items.js';
import { SETS, SET_TIER_COUNTS } from '../data/sets.js';
import { getLang } from '../i18n/lang.js';
import { locName } from '../i18n/content.js';

// --- Sets d'équipement -------------------------------------------------
// Compte les pièces équipées de chaque set.
// --- Instances d'objet (Enchantement) ---------------------------------
// Un objet peut être une CLÉ "casque" ou une INSTANCE { key, enchants:[effect] }.
// Ces helpers normalisent la lecture partout (équipement ET sac).
export function itemKeyOf(v) { return typeof v === 'string' ? v : v?.key; }
export function itemEnchantsOf(v) { return (v && typeof v === 'object' && Array.isArray(v.enchants)) ? v.enchants : []; }
// Définition d'objet AVEC ses enchantements fusionnés dans `effects` (passifs ET
// déclencheurs) : tout le moteur (getEffectValue, triggersOf) en hérite sans
// changer ses points d'appel.
export function mergedItem(v) {
  const base = ITEMS[itemKeyOf(v)];
  if (!base) return null;
  const enchants = itemEnchantsOf(v);
  return enchants.length ? { ...base, effects: [...(base.effects || []), ...enchants] } : base;
}

export function equippedSetCounts(team) {
  const counts = {};
  const eq = team?.equipment || {};
  for (const slot of SLOT_KEYS) {
    const it = ITEMS[itemKeyOf(eq[slot])];
    if (it?.set) counts[it.set] = (counts[it.set] || 0) + 1;
  }
  return counts;
}

// Taille d'un set (nombre de pièces) : 2, 3 ou 4 ; défaut 3 (sets d'avant le 4e emplacement).
export const setSize = (s) => Math.min(4, Math.max(2, Number(s?.size) || 3));

// Paliers d'un set : [{ n, effects }] pour chaque palier n ≤ taille dont la liste
// d'effets n'est pas vide (un set à 4 pièces en « 2/4 » a un bonus3 vide : sauté).
// `set.size` plafonne : un set « Taille 2 » ne monte jamais au palier 3, même si
// 3 pièces sont équipées (l'éditeur masque alors bonus3 sans purger d'éventuelles
// données héritées). Source unique pour la logique ET l'affichage (fiches, boutique, bivouac).
export function setTiers(s) {
  const size = setSize(s);
  return SET_TIER_COUNTS.filter((n) => n <= size)
    .map((n) => ({ n, effects: s?.[`bonus${n}`] || [] }))
    .filter((t) => t.effects.length);
}

// Sets actifs (≥ 2 pièces) avec le palier atteint — pour l'affichage.
// `tier` = plus haut palier non vide atteint (2 par défaut dès 2 pièces).
export function activeSets(team) {
  const counts = equippedSetCounts(team);
  const out = [];
  for (const [key, n] of Object.entries(counts)) {
    const s = SETS[key];
    if (!s || n < 2) continue;
    const reached = setTiers(s).filter((t) => t.n <= n);
    out.push({ key, set: s, count: n, size: setSize(s), tier: reached.length ? reached[reached.length - 1].n : 2 });
  }
  return out;
}

// Effets actuellement octroyés par les sets équipés : tous les paliers atteints
// (bonus2 dès 2 pièces, bonus3 dès 3, bonus4 dès 4, dans la limite de la taille).
// Injectés dans getEffectValue / equipTriggerActions : tout le jeu en hérite
// sans changement aux points d'appel.
export function activeSetEffects(team) {
  const counts = equippedSetCounts(team);
  const out = [];
  for (const [key, n] of Object.entries(counts)) {
    const s = SETS[key];
    if (!s) continue;
    for (const t of setTiers(s)) if (n >= t.n) out.push(...t.effects);
  }
  return out;
}

// --- Buffs temporisés (consommables à durée) ---------------------------
export function teamBuffs(team) { return team?.buffs || []; }
export function findBuff(team, type, subject) {
  return teamBuffs(team).find((b) => b.type === type && (subject == null || !b.subject || b.subject === subject));
}
export function hasBuff(team, type) { return teamBuffs(team).some((b) => b.type === type); }
// Somme des valeurs `n` des buffs d'un type (cumul si plusieurs actifs).
export function buffValue(team, type) {
  return teamBuffs(team).filter((b) => b.type === type).reduce((s, b) => s + (Number(b.n) || 0), 0);
}

// --- Quantités aléatoires (dés) ---------------------------------------
// Une quantité d'effet (`fx.value` / `action.n`) peut être un NOMBRE fixe ou
// une CHAÎNE décrivant un dé : 'd4' | 'd6' | 'd10'. Le tirage est fait au
// moment de la CONSOMMATION (donc rejoué à chaque question / bonne réponse /
// événement pour les bonus passifs d'équipement).
const DICE_SIDES = { d2: 2, d3: 3, d4: 4, d6: 6, d8: 8, d10: 10, d12: 12 };

// Métriques d'équipe pour les quantités « à l'échelle » :
// - streak : bonnes réponses d'affilée (cassé sur erreur, persiste entre tours)
// - correct / wrong : totaux de la partie
// - precision : bonnes / total en % (0 si aucune réponse) ; imprecision = 100 − precision
// - timeleft : % de temps restant de la DERNIÈRE réponse (answerTimeRatio, figé
//   par gameStore à la réponse ; n'a de sens que dans un contexte de réponse)
export function teamMetric(team, per) {
  const correct = team?.correct || 0;
  const wrong = team?.wrong || 0;
  const total = correct + wrong;
  switch (per) {
    case 'streak': return team?.streak || 0;
    case 'correct': return correct;
    case 'wrong': return wrong;
    case 'precision': return total > 0 ? Math.round((correct / total) * 100) : 0;
    case 'imprecision': return total > 0 ? Math.round((wrong / total) * 100) : 0;
    case 'timeleft': return team?.answerTimeRatio || 0;
    default: return 0;
  }
}

// Tire la valeur concrète d'une quantité. Trois formes :
// - nombre fixe ⇒ lui-même
// - chaîne 'dN' ⇒ tirage 1..N
// - objet { per, factor, base } ⇒ base + factor × métrique d'équipe (arrondi, ≥ 0)
export function resolveAmount(v, team) {
  if (typeof v === 'string' && DICE_SIDES[v]) return Math.floor(Math.random() * DICE_SIDES[v]) + 1;
  if (v && typeof v === 'object') {
    const base = Number(v.base) || 0;
    const factor = Number(v.factor) || 0;
    return Math.max(0, Math.round(base + factor * teamMetric(team, v.per)));
  }
  return Number(v) || 0;
}

const METRIC_LABEL = {
  fr: { streak: 'série', correct: 'bonnes', wrong: 'ratées', precision: 'préc.%', imprecision: 'impréc.%', timeleft: '%tps' },
  en: { streak: 'streak', correct: 'correct', wrong: 'wrong', precision: 'prec.%', imprecision: 'imprec.%', timeleft: '%time' },
};

// Étiquette lisible d'une quantité ('d6' ⇒ '1D6', 3 ⇒ '3', objet ⇒ 'base+f×série').
export function diceLabel(v) {
  if (typeof v === 'string' && DICE_SIDES[v]) return `1${v.toUpperCase()}`;
  if (v && typeof v === 'object') {
    const f = v.factor ?? 1, b = v.base ?? 0;
    const ml = METRIC_LABEL[getLang()] || METRIC_LABEL.fr;
    return `${b ? `${b}+` : ''}${f}×${ml[v.per] || v.per}`;
  }
  return String(v);
}

// Deuxième couche d'aléa : un effet peut ne se déclencher qu'avec une
// probabilité `chance` (0..1). Absente ⇒ toujours (100 %). Tirée à chaque appel.
export function passesChance(chance) {
  return typeof chance !== 'number' || Math.random() < chance;
}

/**
 * Liste des objets actuellement équipés d'une équipe (defs du catalogue).
 * Tolère les sauvegardes anciennes sans champ equipment.
 */
export function equippedItems(team) {
  const eq = team?.equipment || {};
  return SLOT_KEYS.map((slot) => mergedItem(eq[slot])).filter(Boolean);
}

/**
 * Somme des valeurs d'un type d'effet passif sur tout l'équipement porté.
 * Seule source de vérité : items.js.
 */
export function getEffectValue(team, type) {
  let total = 0;
  for (const item of equippedItems(team)) {
    for (const fx of item.effects) {
      // résout un éventuel dé (ex. timerBonus 'd4') à chaque appel → relancé
      // à chaque question / bonne réponse / événement, et n'applique l'effet
      // que s'il passe son éventuelle probabilité de déclenchement.
      if (fx.type === type && passesChance(fx.chance)) total += resolveAmount(fx.value, team);
    }
  }
  // Bonus de set actifs (chokepoint : tous les appelants en héritent).
  for (const fx of activeSetEffects(team)) {
    if (fx.type === type && passesChance(fx.chance)) total += resolveAmount(fx.value, team);
  }
  return total;
}

export function hasEffect(team, type) {
  return getEffectValue(team, type) > 0;
}

/**
 * Bonus de loot conditionné par la MATIÈRE de la case (effet `lootBonusSubject`
 * portant un `subject`). Somme les effets dont `subject` correspond, sur
 * l'équipement porté + bonus de set. Renvoie un % (à diviser par 100 au loot).
 */
export function getSubjectLootBonus(team, subject) {
  if (!subject) return 0;
  let total = 0;
  const acc = (fx) => { if (fx.type === 'lootBonusSubject' && fx.subject === subject && passesChance(fx.chance)) total += resolveAmount(fx.value, team); };
  for (const item of equippedItems(team)) for (const fx of item.effects) acc(fx);
  for (const fx of activeSetEffects(team)) acc(fx);
  return total;
}

/**
 * Comme getEffectValue, mais DÉTAILLE chaque contribution (pour le journal).
 * Retourne { total, parts: [{ label, formula, amount }] } où `label` est le nom
 * de l'objet (ou « Set »), `formula` l'étiquette de la quantité (ex. « 1×série »)
 * et `amount` la valeur tirée. ⚠️ Les dés/quantités à l'échelle sont résolus ICI
 * (un seul tirage) : utiliser `total` comme valeur appliquée, ne pas rappeler
 * getEffectValue par-dessus (sinon double tirage).
 */
export function explainEffectValue(team, type) {
  const parts = [];
  let total = 0;
  const consider = (fx, label) => {
    if (fx.type !== type || !passesChance(fx.chance)) return;
    const amt = resolveAmount(fx.value, team);
    total += amt;
    if (amt !== 0) parts.push({ label, formula: diceLabel(fx.value), amount: amt });
  };
  for (const item of equippedItems(team)) {
    for (const fx of item.effects) consider(fx, locName(item));
  }
  for (const fx of activeSetEffects(team)) consider(fx, getLang() === 'en' ? 'Item set' : 'Set d’objets');
  return { total, parts };
}

/**
 * Immunité aux duels : soit via un passif d'équipement/set (effet `duelImmune`),
 * soit via un buff temporisé (consommable, `duelImmune` pendant X tours).
 */
export function isDuelImmune(team) {
  return hasEffect(team, 'duelImmune') || hasBuff(team, 'duelImmune');
}

/**
 * Immunité aux pièges : soit via un passif d'équipement/set (effet `trapImmune`,
 * permanent), soit via un buff temporisé (consommable, `trapImmune` pendant X
 * tours). Une équipe immunisée traverse et atterrit sur les pièges sans les
 * déclencher (ils restent armés pour les autres équipes).
 */
export function isTrapImmune(team) {
  return hasEffect(team, 'trapImmune') || hasBuff(team, 'trapImmune');
}

/**
 * Recul subi après réduction par l'équipement (mauvaise réponse, Foudre,
 * défaite de duel). Jamais négatif.
 */
// Réduction du recul subi : d'abord en POURCENTAGE (reculReductionPct, cumulé,
// plafonné à 100 %), puis en CASES forfaitaires (reculReduction). Les deux types
// se choisissent par objet dans l'éditeur ; un objet peut n'avoir que l'un.
export function reducedRecul(team, amount) {
  const pct = getEffectValue(team, 'reculReductionPct');
  const afterPct = pct > 0 ? amount * (1 - Math.min(pct, 100) / 100) : amount;
  return Math.max(0, Math.round(afterPct) - getEffectValue(team, 'reculReduction'));
}

/**
 * Pièces effectivement volées à une équipe protégée (stealProtection en %).
 */
export function reducedSteal(victim, amount) {
  // Immunité au vol d'or (flag dédié ou protection 100 %) : rien volé. Couvre
  // tous les sites de vol qui passent par ici (duel, événement volArgent, moteur).
  if (isGoldStealImmune(victim)) return 0;
  return applyStealProtection(victim, amount);
}

/**
 * Réduction par POURCENTAGE seule (stealProtection), SANS le test d'immunité.
 * Pour les appelants qui ont DÉJÀ évalué `isGoldStealImmune` (le moteur d'effets) :
 * évite de re-jouer la probabilité de l'immunité une seconde fois (double tirage).
 */
export function applyStealProtection(victim, amount) {
  const protection = Math.min(100, getEffectValue(victim, 'stealProtection'));
  return Math.max(0, Math.floor(amount * (1 - protection / 100)));
}

/**
 * Taxe/impôt effectivement payé par une équipe protégée (taxReduction en %).
 */
export function reducedTax(team, amount) {
  const reduction = Math.min(100, getEffectValue(team, 'taxReduction'));
  return Math.max(0, Math.ceil(amount * (1 - reduction / 100)));
}

// --- Immunités & renvoi (passif d'équipement OU buff temporisé) --------

/**
 * Immunité au VOL D'OBJET (pillage, pickpocket, butin de combat). Passif
 * d'équipement/set (`itemStealImmune`) ou buff temporisé du même nom.
 */
export function isItemStealImmune(team) {
  return hasEffect(team, 'itemStealImmune') || hasBuff(team, 'itemStealImmune');
}

/**
 * Immunité au VOL D'OR (steal entre équipes, Foudre/Tempête, événement volArgent).
 * Passif `goldStealImmune`, buff du même nom, ou protection de 100 % (armureGarde).
 */
export function isGoldStealImmune(team) {
  return hasEffect(team, 'goldStealImmune') || hasBuff(team, 'goldStealImmune') || getEffectValue(team, 'stealProtection') >= 100;
}

/**
 * Chance de RENVOI (0..100 %) d'un effet négatif sur l'attaquant. Cumule le
 * passif d'équipement/set (`reflectChance`) et les buffs temporisés du même nom
 * (leur `n` = points de %). Plafonnée à 100.
 */
export function reflectChanceOf(team) {
  return Math.min(100, getEffectValue(team, 'reflectChance') + buffValue(team, 'reflectChance'));
}

/**
 * Tire au sort si l'effet est renvoyé pour cette équipe (selon reflectChanceOf).
 */
export function rollsReflect(team) {
  const c = reflectChanceOf(team);
  return c > 0 && Math.random() * 100 < c;
}

/**
 * Bouclier d'épines : pourcentage (0..100) du recul/vol subi renvoyé en dégât à
 * l'attaquant. Cumule le passif d'équipement/set (`thorns`) et les buffs
 * temporisés du même nom (leur `n` = points de %). Plafonné à 100.
 */
export function thornsPct(team) {
  return Math.min(100, getEffectValue(team, 'thorns') + buffValue(team, 'thorns'));
}

/**
 * Garde-série : la série de bonnes réponses ne casse pas sur une erreur. Passif
 * d'équipement/set (`streakGuard`) ou buff temporisé du même nom.
 */
export function hasStreakGuard(team) {
  return hasEffect(team, 'streakGuard') || hasBuff(team, 'streakGuard');
}

// Ancre : immunité au déplacement FORCÉ par autrui (recul infligé, téléportation,
// échange de place). N'empêche jamais ses propres avancées. Buff temporisé.
export function isAnchored(team) {
  return hasEffect(team, 'anchor') || hasBuff(team, 'anchor');
}

// Assurance : pourcentage (0..100) de l'or volé/perdu immédiatement remboursé à
// la victime. Passif d'équipement/set (`insurance`) + buff du même nom.
export function insurancePct(team) {
  return Math.min(100, getEffectValue(team, 'insurance') + buffValue(team, 'insurance'));
}

// Intérêts : pourcentage de l'or ajouté à chaque début de tour (passif).
export function interestPct(team) {
  return getEffectValue(team, 'interest') + buffValue(team, 'interest');
}

// Dîme : pourcentage de l'or GAGNÉ par un adversaire (bonne réponse) prélevé par
// le porteur (passif).
export function tithePct(team) {
  return getEffectValue(team, 'tithe') + buffValue(team, 'tithe');
}

// Minimum garanti du dé (dé chanceux) : la valeur de déplacement ne descend pas
// sous ce plancher. Passif + buff (on prend le plus fort).
export function minRollFloor(team) {
  return Math.max(getEffectValue(team, 'minRoll'), buffValue(team, 'minRoll'));
}
