// Logique de l'Autel du Scribe, commune aux deux habillages (fenêtre classique et ruines du
// Monde 3D). Deux crochets :
//   - useCadreAutel : quelle équipe, ouvert ou non, fermer, graver. Suffit au classique, dont la
//     composition vit dans ScribeView (partagé avec le téléphone) ;
//   - useAutel : le cadre + la composition, les parchemins du sac et les pièces portées.
// Les règles (coût, puissance, plafonds) restent dans data/enchantPalette et store/itemHandlers.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ITEMS, SLOT_KEYS } from '../../data/items';
import { SUBJECTS, LV2_SUBJECTS, FORCED_SUBJECT_KEYS } from '../../data/subjects';
import {
  ENCHANT_EFFECTS, EFFECT_BY_ID, clampValue, effectPower, enchantCost, totalPower, validateParchment,
  MAX_EFFECTS_PER_PARCHMENT, MAX_TOTAL_POWER, ENCHANT_CAP_PER_PIECE,
} from '../../data/enchantPalette';
import { cellKey, cellN, cellEnchants, normalizeBag } from '../../store/itemHandlers';
import { enchantEffectLines } from '../../logic/effectText';
import { metierAllows } from '../../logic/metier';
import { locName } from '../../i18n/content';

export const EMPLACEMENTS = SLOT_KEYS;   // coiffe, armure, bottes, accessoire (feet)
export const FACES_MAX = 3; // faces du dé retenues par un déclencheur « dé »

const nomMatiere = (k, en) => locName(SUBJECTS[k], en ? 'en' : 'fr') || k;

// --- Lecture du sac et de l'équipement ---

const estVierge = (c) => { const it = ITEMS[cellKey(c)]; return !!it && it.family === 'parchment' && !!it.blank; };
// Effets portés par un parchemin gravé : ceux de la case, sinon l'effet fixe de l'objet.
const effetsGraves = (c) => {
  const it = ITEMS[cellKey(c)];
  if (!it || it.family !== 'parchment') return [];
  const propres = cellEnchants(c);
  return propres.length ? propres : it.enchant ? [it.enchant] : [];
};

export const compterVierges = (bag) => (bag || []).reduce((s, c) => s + (estVierge(c) ? cellN(c) : 0), 0);

// Le parchemin gravé tiendra-t-il ? (graver le dernier vierge d'une case la libère)
export function placePourGraver(bag) {
  const cases = normalizeBag(bag);
  const vierge = cases.find(estVierge);
  return cases.includes(null) || (!!vierge && cellN(vierge) === 1);
}

// Parchemins prêts à poser, avec leur case exacte dans le sac.
export function parcheminsGraves(bag, { en = false } = {}) {
  return normalizeBag(bag).flatMap((c, bagIndex) => {
    const enchants = effetsGraves(c);
    if (!enchants.length) return [];
    return [{ bagIndex, cle: cellKey(c), enchants, lignes: enchantEffectLines(enchants, en ? 'en' : 'fr') }];
  });
}

// Les trois emplacements, avec ce qui est porté et les places d'enchantement restantes.
export function piecesPortees(team, en = false) {
  return EMPLACEMENTS.map((slot) => {
    const porte = team?.equipment?.[slot];
    const cle = cellKey(porte);
    const item = ITEMS[cle] || null;
    const enchants = item ? cellEnchants(porte) : [];
    return { slot, cle: item ? cle : null, item, enchants, lignes: enchantEffectLines(enchants, en ? 'en' : 'fr'), places: item ? ENCHANT_CAP_PER_PIECE - enchants.length : 0 };
  });
}

// Matières qui peuvent vraiment tomber dans CETTE partie : une voie large compte pour ses
// sous-thèmes, « LV2 » pour les deux langues. Catalogue relu à chaque appel (il change au démarrage).
export function matieresEnJeu({ boardSubjects, categoryPools, questions } = {}) {
  const out = new Set();
  const ajoute = (k) => { if (k === 'lv2') LV2_SUBJECTS.forEach((l) => out.add(l)); else out.add(k); };
  (boardSubjects || []).forEach((k) => {
    const pool = categoryPools?.[k];
    if (Array.isArray(pool) && pool.length) pool.forEach(ajoute); else ajoute(k);
  });
  FORCED_SUBJECT_KEYS.forEach((k) => { if (questions?.[k]?.length) out.add(k); });
  const cles = [...out].filter((k) => SUBJECTS[k] && k !== 'multi');
  return cles.length ? cles : Object.keys(SUBJECTS).filter((k) => k !== 'multi' && k !== 'lv2');
}

// --- Composition : une « part » = { id, value?, trigger?, dice?, subject? } ---

// Réglages de départ d'un effet (les mêmes que dans ScribeView).
export function partParDefaut(e, matieres = Object.keys(SUBJECTS)) {
  const p = { id: e.id };
  if (!e.binary) p.value = e.min;
  if (e.kind === 'triggered') { p.trigger = e.triggers[0]; if (p.trigger === 'roll') p.dice = [6]; }
  if (e.needsSubject || p.trigger === 'questionSubject') p.subject = matieres[0];
  return p;
}

// Applique un réglage en gardant la part valide (valeur bornée, faces et matière présentes).
export function reglerPart(p, patch, matieres = Object.keys(SUBJECTS)) {
  const e = EFFECT_BY_ID[p.id];
  const q = { ...p, ...patch };
  if (!e.binary) q.value = clampValue(e, q.value);
  if (e.kind === 'triggered') {
    if (!e.triggers.includes(q.trigger)) q.trigger = p.trigger;
    if (q.trigger === 'roll' && !q.dice?.length) q.dice = [6];
  }
  if ((e.needsSubject || q.trigger === 'questionSubject') && !q.subject) q.subject = matieres[0];
  return q;
}

// Ajoute ou retire une face : entre 1 et 3 faces, toujours triées. → { dice, refus? }
export function basculerFaceDe(dice = [], n) {
  if (dice.includes(n)) return dice.length > 1 ? { dice: dice.filter((x) => x !== n) } : { dice, refus: 'uneFace' };
  if (dice.length >= FACES_MAX) return { dice, refus: 'troisFaces' };
  return { dice: [...dice, n].sort((a, b) => a - b) };
}

// Phrase concrète d'un effet en cours de réglage. Mêmes textes que ScribeView, qui ne les exporte pas.
export function decrirePart(p, en = false) {
  const e = EFFECT_BY_ID[p?.id];
  if (!e) return '';
  const L = (fr, eng) => (en ? eng : fr);
  const v = p.value ?? e.min;
  const s = v > 1 ? 's' : '';
  const des = (p.dice?.length ? p.dice : [6]).join(' / ');
  const quand = e.kind !== 'triggered' ? '' : ` ${{
    correct: L('à chaque bonne réponse', 'on every correct answer'),
    wrong: L('en cas d’erreur', 'on a wrong answer'),
    roll: L(`quand le dé fait ${des}`, `when the die shows ${des}`),
    questionSubject: L(`sur une question de ${nomMatiere(p.subject, en)}`, `on a ${nomMatiere(p.subject, en)} question`),
  }[p.trigger] || ''}`;
  switch (e.id) {
    case 'timerBonus': return L(`+${v} s au chrono des questions (en permanence)`, `+${v}s on the question timer (permanent)`);
    case 'reculReduction': return L(`Recul réduit de ${v} case${s} en cas d’erreur`, `Setback reduced by ${v} space${s} on a wrong answer`);
    case 'reflectChance': return L(`${v} % de chance de renvoyer un effet négatif à l’attaquant`, `${v}% chance to reflect a negative effect back`);
    case 'stealProtection': return L(`${v} % de ton or est protégé du vol`, `${v}% of your gold is protected from theft`);
    case 'lootBonusSubject': return L(`+${v} % de butin sur les questions de ${nomMatiere(p.subject, en)}`, `+${v}% loot on ${nomMatiere(p.subject, en)} questions`);
    case 'duelImmune': return L('Tu ne peux plus être défié·e en duel', 'You can no longer be challenged to a duel');
    case 'goldStealImmune': return L('Ton or ne peut plus être volé', 'Your gold can no longer be stolen');
    case 'itemStealImmune': return L('Tes objets ne peuvent plus être volés', 'Your items can no longer be stolen');
    case 'gainGold': return L(`Gagne ${v} or${quand}`, `Gain ${v} gold${quand}`);
    case 'advance': return L(`Avance de ${v} case${s}${quand}`, `Advance ${v} space${s}${quand}`);
    case 'recharge': return L(`Recharge un pouvoir${quand}`, `Recharge a power${quand}`);
    case 'extraTime': return L(`+${v} s pour répondre${quand}`, `+${v}s to answer${quand}`);
    case 'shield': return L(`Gagne un bouclier (${v})${quand}`, `Gain a shield (${v})${quand}`);
    default: return L(e.fr, e.en);
  }
}

// --- Ce qui empêche d'agir, en un mot (null = rien) ---

// Mêmes verrous que l'hôte (applyTeamIntent) : partie finie, ou MON tour en pleine résolution.
const resolutionEnCours = (s, idx) => !!s.finished || (idx === s.currentTeam && !!(s.showQuestion || s.showEvent
  || s.showFight || s.showDuelChoice || s.rolling || s.showDiceModal || s.awaitingChoice || s.pendingActions || s.pendingLanding));

export function blocageGravure(s, teamIdx, parts, { enLigne = false } = {}) {
  const team = s.teams?.[teamIdx];
  if (!team) return 'refus';
  if (!metierAllows(s.extensions, team, 'enchant')) return 'metier';
  if (enLigne && resolutionEnCours(s, teamIdx)) return 'attendre';
  if (compterVierges(team.bag) < 1) return 'vierge';
  if (!parts.length) return 'vide';
  const v = validateParchment(parts);
  if (!v.ok) return v.reason === 'overpowered' ? 'puissance' : 'refus';
  if ((team.money ?? 0) < v.cost) return 'or';
  return placePourGraver(team.bag) ? null : 'sac';
}

export function blocagePose(s, teamIdx, bagIndex, slot, { enLigne = false } = {}) {
  const team = s.teams?.[teamIdx];
  if (!team) return 'refus';
  if (!metierAllows(s.extensions, team, 'enchant')) return 'metier';
  if (enLigne ? resolutionEnCours(s, teamIdx)
    : (s.finished || s.rolling || s.showQuestion || s.showEvent || s.showFight || s.pendingActions)) return 'attendre';
  // Sur le tableau, poser un parchemin compte comme utiliser un consommable (useConsumable).
  if (!enLigne && team.consumablesBlockedTurns > 0) return 'objetsBloques';
  const grave = parcheminsGraves(team.bag).find((g) => g.bagIndex === bagIndex);
  if (!grave) return 'refus';
  const piece = piecesPortees(team).find((p) => p.slot === slot);
  if (!piece?.item) return 'piece';
  return grave.enchants.length > piece.places ? 'plafond' : null;
}

const MOTIFS = {
  metier: ['Seul l’Enchanteur grave et pose les parchemins.', 'Only the Enchanter can scribe and apply scrolls.'],
  attendre: ['Termine d’abord l’action en cours.', 'Finish the current action first.'],
  vierge: ['Pas de parchemin vierge (achète-en en boutique).', 'No blank scroll (buy one in the shop).'],
  vide: ['Choisis d’abord un effet.', 'Choose an effect first.'],
  deux: [`Un parchemin porte ${MAX_EFFECTS_PER_PARCHMENT} effets au plus.`, `A scroll holds ${MAX_EFFECTS_PER_PARCHMENT} effects at most.`],
  uneFace: ['Garde au moins une face.', 'Keep at least one face.'],
  troisFaces: [`${FACES_MAX} faces au plus.`, `${FACES_MAX} faces at most.`],
  puissance: ['Trop puissant : réduis un effet.', 'Too powerful: reduce an effect.'],
  or: ['Or insuffisant.', 'Not enough gold.'],
  sac: ['Ton sac est plein : libère une case.', 'Your bag is full: free a slot.'],
  objetsBloques: ['Tes objets sont bloqués pour l’instant.', 'Your items are blocked for now.'],
  piece: ['Aucune pièce portée à cet emplacement.', 'No piece worn in this slot.'],
  plafond: [`Une pièce porte ${ENCHANT_CAP_PER_PIECE} enchantements au plus.`, `A piece holds ${ENCHANT_CAP_PER_PIECE} enchantments at most.`],
  silence: ['Pas de réponse : réessaie dans un instant.', 'No reply: try again in a moment.'],
  refus: ['Ce n’est pas possible maintenant.', 'Not possible right now.'],
};
export const direMotif = (motif, en = false) => (MOTIFS[motif] || MOTIFS.refus)[en ? 1 : 0];

// --- Gestes ---

// Attend qu'un état du jeu soit atteint : tout de suite sur le tableau, au retour de l'hôte en ligne.
function attendre(lire, delai) {
  return new Promise((fin) => {
    const deja = lire(useGameStore.getState());
    if (deja) { fin(deja); return; }
    let arreter = () => {};
    const id = setTimeout(() => { arreter(); fin(null); }, delai);
    arreter = useGameStore.subscribe((s) => { const r = lire(s); if (r) { clearTimeout(id); arreter(); fin(r); } });
  });
}

// Le geste brut du classique : résultat { ok, reason? } sur le tableau, rien en ligne (intent).
const inscrireAvec = (dock, teamIdx, parts, uid) => (dock
  ? dock.dispatch('craftParchment', uid ? { parts, uid } : { parts })
  : useGameStore.getState().craftParchmentFor(teamIdx, parts));

// Grave puis attend le parchemin dans le sac. → { ok, motif?, bagIndex?, cout?, lignes? }
export async function graverParchemin({ dock = null, teamIdx, parts, en = false, delai = 8000, uid }) {
  const avant = useGameStore.getState();
  const motif = blocageGravure(avant, teamIdx, parts, { enLigne: !!dock });
  if (motif) return { ok: false, motif };
  const deja = new Set(parcheminsGraves(avant.teams[teamIdx].bag).map((g) => g.bagIndex));
  const res = inscrireAvec(dock, teamIdx, parts, uid);
  if (res && res.ok === false) return { ok: false, motif: 'refus' };
  const neuf = await attendre((s) => parcheminsGraves(s.teams?.[teamIdx]?.bag).find((g) => !deja.has(g.bagIndex)), delai);
  if (!neuf) return { ok: false, motif: 'silence' };
  return { ok: true, bagIndex: neuf.bagIndex, cout: enchantCost(parts), lignes: parts.map((p) => decrirePart(p, en)) };
}

// Pose un parchemin gravé sur une pièce portée. → { ok, motif? }
export async function poserParchemin({ dock = null, teamIdx, bagIndex, slot, delai = 8000 }) {
  const avant = useGameStore.getState();
  const motif = blocagePose(avant, teamIdx, bagIndex, slot, { enLigne: !!dock });
  if (motif) return { ok: false, motif };
  const portes = (s) => cellEnchants(s.teams?.[teamIdx]?.equipment?.[slot]).length;
  const n = portes(avant);
  // `i` : la case exacte, car deux parchemins gravés ont la même clé.
  if (dock) dock.dispatch('enchant', { key: cellKey(normalizeBag(avant.teams[teamIdx].bag)[bagIndex]), i: bagIndex, slot });
  else {
    // Même chemin que l'inventaire (utiliser, puis choisir la pièce) : toutes ses gardes
    // s'appliquent. Les deux appels se suivent, le sélecteur classique n'a pas le temps de paraître.
    avant.useConsumable(bagIndex);
    if (useGameStore.getState().showEnchantPicker?.bagIndex !== bagIndex) return { ok: false, motif: 'refus' };
    useGameStore.getState().chooseEnchantSlot(slot);
  }
  const pose = await attendre((s) => portes(s) > n, dock ? delai : 0);
  return pose ? { ok: true } : { ok: false, motif: dock ? 'silence' : 'refus' };
}

// --- Crochets ---

// `dock` (jeu en ligne) : atelier PRIVÉ de MON équipe, gestes envoyés par dock.dispatch.
export function useCadreAutel(dock = null) {
  const showScribe = useGameStore((s) => s.showScribe);
  const closeScribe = useGameStore((s) => s.closeScribe);
  const teams = useGameStore((s) => s.teams);
  const currentTeam = useGameStore((s) => s.currentTeam);
  const en = useGameStore((s) => s.englishMode);
  const teamIdx = dock ? dock.teamIdx : currentTeam;
  return {
    show: dock ? dock.open : showScribe,
    close: dock ? dock.onClose : closeScribe,
    teamIdx,
    team: teams?.[teamIdx],
    en,
    inscrire: (parts) => inscrireAvec(dock, teamIdx, parts),
  };
}

export function useAutel(dock = null) {
  const cadre = useCadreAutel(dock);
  const { show, teamIdx, team, en } = cadre;
  const enLigne = !!dock;
  const [parts, setParts] = useState([]);
  const [enCours, setEnCours] = useState(null); // null | 'gravure' | 'pose'
  const verrou = useRef(false);
  const silence = useRef(null); // gravure envoyée et restée sans réponse

  // Fermer l'autel ou changer d'équipe rend un parchemin vierge.
  useEffect(() => { silence.current = null; setParts((ps) => (ps.length ? [] : ps)); }, [show, teamIdx]);

  const boardSubjects = useGameStore((s) => s.boardSubjects);
  const categoryPools = useGameStore((s) => s.categoryPools);
  const questions = useGameStore((s) => s.questions);
  // `show` : le catalogue des matières se charge après l'import, on le relit à l'ouverture.
  const matieres = useMemo(() => matieresEnJeu({ boardSubjects, categoryPools, questions })
    .map((cle) => ({ cle, nom: nomMatiere(cle, en), icone: SUBJECTS[cle]?.icon, couleur: SUBJECTS[cle]?.color })),
  [boardSubjects, categoryPools, questions, en, show]);
  const cles = useMemo(() => matieres.map((m) => m.cle), [matieres]);
  const effets = useMemo(() => ENCHANT_EFFECTS.map((e) => ({ ...e, nom: en ? e.en : e.fr })), [en]);

  const graves = useMemo(() => parcheminsGraves(team?.bag, { en }), [team, en]);
  const pieces = useMemo(() => piecesPortees(team, en), [team, en]);
  const blocage = useGameStore((s) => blocageGravure(s, teamIdx, parts, { enLigne }));

  // La réponse arrive après le message « pas de réponse » : le parchemin est là, la composition s'efface.
  useEffect(() => {
    const s = silence.current;
    if (!s || !graves.some((g) => !s.cases.has(g.bagIndex))) return;
    silence.current = null;
    setParts((ps) => (JSON.stringify(ps) === s.texte ? [] : ps));
  }, [graves]);

  const ajouter = useCallback((id) => {
    if (parts.length >= MAX_EFFECTS_PER_PARCHMENT) return 'deux';
    const e = EFFECT_BY_ID[id];
    if (!e) return 'refus';
    setParts([...parts, partParDefaut(e, cles)]);
    return null;
  }, [parts, cles]);
  const regler = useCallback((i, patch) => setParts((ps) => ps.map((p, j) => (j === i ? reglerPart(p, patch, cles) : p))), [cles]);
  const retirer = useCallback((i) => setParts((ps) => ps.filter((_, j) => j !== i)), []);
  const vider = useCallback(() => setParts([]), []);
  const basculerFace = useCallback((i, n) => {
    const r = basculerFaceDe(parts[i]?.dice, n);
    if (r.refus) return r.refus;
    regler(i, { dice: r.dice });
    return null;
  }, [parts, regler]);

  // Un seul geste à la fois : en ligne, la réponse de l'hôte peut tarder.
  const seul = async (nom, geste) => {
    if (verrou.current) return { ok: false, motif: 'attendre' };
    verrou.current = true; setEnCours(nom);
    try { return await geste(); } finally { verrou.current = false; setEnCours(null); }
  };
  const graver = () => seul('gravure', async () => {
    // Même composition renvoyée après un silence : même `uid`, donc un seul parchemin et un seul paiement.
    const texte = JSON.stringify(parts); const avant = silence.current;
    const uid = avant?.texte === texte ? avant.uid : `gravure-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const cases = avant?.texte === texte ? avant.cases : new Set(graves.map((g) => g.bagIndex));
    const r = await graverParchemin({ dock, teamIdx, parts, en, uid });
    silence.current = r.motif === 'silence' ? { texte, uid, cases } : null;
    if (r.ok) setParts([]);
    return r;
  });
  const poser = (bagIndex, slot) => seul('pose', () => poserParchemin({ dock, teamIdx, bagIndex, slot }));

  return {
    ...cadre,
    or: team?.money ?? 0, vierges: compterVierges(team?.bag), effets, matieres,
    parts, lignes: parts.map((p) => decrirePart(p, en)), puissances: parts.map((p) => effectPower(EFFECT_BY_ID[p.id], p)),
    puissance: totalPower(parts), puissanceMax: MAX_TOTAL_POWER, cout: parts.length ? enchantCost(parts) : 0,
    ajouter, regler, retirer, vider, basculerFace,
    blocage, enCours, graver,
    graves, pieces, enchantsMax: ENCHANT_CAP_PER_PIECE, poser,
    dire: (motif) => direMotif(motif, en),
  };
}
