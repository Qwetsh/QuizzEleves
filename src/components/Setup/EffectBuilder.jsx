// Constructeur d'effets composables — rendu en « PHRASE À TROUS » (façon no-code)
// pour être lisible par un prof : chaque action se lit comme une phrase dont les
// mots variables sont des champs. Schéma inchangé (cf. src/store/effectEngine.js) :
// déclencheurs kind:'trigger' (use / chance / d6 / roll / correct / wrong / question)
// + listes d'ACTIONS atomiques.
import { SUBJECTS, SUBJECT_KEYS, FORCED_SUBJECT_KEYS } from '../../data/subjects';
import { ITEMS } from '../../data/items';
import { RUNES, RUNE_KEYS, runeName } from '../../data/runes';
import { SPELLS, spellName } from '../../data/spells';

const ACTIONS = [
  { key: 'money', label: '💰 Or' },
  { key: 'move', label: '🏃 Déplacer' },
  { key: 'rerollQuestion', label: '🔄 Changer la question' },
  { key: 'forceSubject', label: '🎯 Imposer un thème' },
  { key: 'askFlag', label: '🚩 Poser une question sur un drapeau' },
  { key: 'randomPathNext', label: '🎲 Voie aléatoire (carrefour)' },
  { key: 'teleportFurthest', label: '✨ Téléport. case la + avancée' },
  { key: 'swapPositions', label: '🔀 Échanger de place' },
  { key: 'challenge', label: '🎲 Défi (mon thème + pari)' },
  { key: 'startDuel', label: '⚔️ Débute un duel contre une équipe' },
  { key: 'placeTrap', label: '🪤 Poser un piège' },
  { key: 'gainCharge', label: '⚡ Recharger un pouvoir' },
  { key: 'hideWrong', label: '💡 Éliminer une mauvaise réponse' },
  { key: 'shieldNext', label: '🛡️ Bouclier' },
  { key: 'fumigene', label: '💨 Fumigène' },
  { key: 'extraTime', label: '⏳ Temps en +' },
  { key: 'stealTime', label: '⏳ Voler du temps (vers moi)' },
  { key: 'buff', label: '🕒 Effet de durée (X tours)' },
  { key: 'loot', label: '🎁 Loot un objet' },
  { key: 'loseItem', label: '💔 Perdre un objet' },
  { key: 'stealItem', label: '🕵️ Voler un objet (vers moi)' },
  { key: 'stealCharge', label: '⚡ Voler une charge de pouvoir' },
  { key: 'bounty', label: '🎯 Prime (prochaine erreur = or)' },
  { key: 'invest', label: '📈 Investir (mise au choix, N% si juste)' },
  { key: 'startMinigame', label: '🔭 Défi Curioscope (guessr)' },
  { key: 'setCheckpoint', label: '🚩 Point de contrôle' },
  { key: 'curseTimer', label: '⏱️ Malédiction : timer réduit' },
  { key: 'curseExtraQuestion', label: '❓ Malédiction : question(s) en +' },
  { key: 'blockPowers', label: '🚫 Bloquer les pouvoirs (X tours)' },
  { key: 'blockConsumables', label: '🚫 Bloquer les consommables (X tours)' },
  { key: 'hackApp', label: '💀 Hacking : tour(s) perdu(s) + cinématique' },
  // Alchimie & Enchantement (extensions) :
  { key: 'grantIngredient', label: '🌿 Donner des ingrédients (alchimie)' },
  { key: 'discoverRecipe', label: '📖 Révéler une recette (alchimie)' },
  { key: 'grantItem', label: '🎒 Donner un objet précis' },
  { key: 'enchantEquipped', label: '🔮 Enchanter une pièce équipée' },
  { key: 'unenchant', label: '🧽 Effacer un enchantement' },
  // Magie (extension) :
  { key: 'gainMagic', label: '✨ Donner de la magie' },
  { key: 'learnRune', label: '🌀 Révéler une rune (codex)' },
  { key: 'learnSpell', label: '📜 Apprendre un sort' },
  { key: 'blessFace', label: '🎲 Bénir une face du dé (+or)' },
  { key: 'curseFace', label: '☠️ Maudire une face du dé (−or)' },
  { key: 'cleanseFaces', label: '💧 Purifier le dé (bénéd./maléd.)' },
  { key: 'unstableAnswers', label: '🌫️ Réponses instables (mélange)' },
];

// Types d'effet de durée (buff) — voir gameStore (application) et teamStatus (affichage).
const BUFF_TYPES = [
  { k: 'themeBonus', label: 'gagne de l’or à chaque bonne réponse' },
  { k: 'advanceOnCorrect', label: 'avance à chaque bonne réponse' },
  { k: 'diceBonus', label: 'le dé fait +N à chaque lancer' },
  { k: 'noRecul', label: 'ne recule pas en cas d’erreur' },
  { k: 'loseOnWrong', label: 'perd de l’or en cas d’erreur (malus)' },
  { k: 'randomPath', label: 'voie choisie au hasard' },
  { k: 'duelImmune', label: 'immunisé contre les duels' },
  { k: 'trapImmune', label: 'immunisé contre les pièges' },
  { k: 'bleedGold', label: 'saigne de l’or à chaque tour (DoT)' },
  { k: 'itemStealImmune', label: 'immunisé au vol d’objet' },
  { k: 'goldStealImmune', label: 'immunisé au vol d’or' },
  { k: 'reflectChance', label: 'renvoie les effets négatifs (% de chance)' },
  { k: 'thorns', label: 'épines : renvoie une part du recul/vol subi (% )' },
  { k: 'streakGuard', label: 'garde-série : la série ne casse pas en cas d’erreur' },
  { k: 'secondChance', label: 'seconde chance : rejoue une mauvaise réponse une fois' },
  { k: 'diceMalus', label: 'sabotage : le dé fait −N à chaque lancer' },
  { k: 'minRoll', label: 'dé chanceux : minimum garanti de N au dé' },
  { k: 'anchor', label: 'ancre : immunisé au déplacement forcé' },
  { k: 'insurance', label: 'assurance : récupère N% de l’or qu’on te prend' },
  { k: 'interest', label: 'intérêts : +N% de ton or par tour' },
  { k: 'tithe', label: 'dîme : prélève N% de l’or gagné par les adversaires' },
  { k: 'magicRegen', label: 'magie : régénération accélérée (+N ✨/min)' },
];
const TARGETS = [
  { key: 'self', label: 'moi' }, { key: 'target', label: 'une cible' },
  { key: 'randomOpponent', label: 'un adversaire au hasard' }, { key: 'all', label: 'toutes les équipes' },
  { key: 'allOthers', label: 'toutes les autres équipes' },
];
const TRAP_TARGETS = [
  { key: 'self', label: 'celui qui marche dessus' }, { key: 'target', label: 'une autre équipe' },
  { key: 'randomOpponent', label: 'une autre équipe au hasard' }, { key: 'all', label: 'toutes les équipes' },
  { key: 'allOthers', label: 'toutes les autres équipes' },
];
// Un duel est 1 contre 1 : seule une équipe adverse (choisie ou au hasard) est ciblable.
const DUEL_TARGETS = [
  { key: 'target', label: 'une équipe au choix' },
  { key: 'randomOpponent', label: 'un adversaire au hasard' },
];

export const defaultAction = () => ({ action: 'money', mode: 'gain', target: 'self', n: 5, unit: 'flat' });

export function defaultTrigger(slot) {
  if (slot === 'consumable') return { kind: 'trigger', on: 'use', do: [defaultAction()] };
  return { kind: 'trigger', on: 'roll', values: [6], do: [{ action: 'money', mode: 'gain', target: 'self', n: 10, unit: 'flat' }] };
}

// Déplie une table d6 (clés « N » ou plages « a-b ») en 6 faces individuelles,
// pour que l'éditeur affiche correctement une table seedée par plages. Le moteur
// (rangeMatch) lit indifféremment les deux formats ; éditer une face écrit alors
// des clés individuelles.
export function expandD6Table(table) {
  const out = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const key of Object.keys(table || {})) {
    const acts = table[key] || [];
    if (String(key).includes('-')) { const [a, b] = String(key).split('-').map(Number); for (let f = a; f <= b; f++) if (out[f] !== undefined) out[f] = acts; }
    else if (out[key] !== undefined) out[key] = acts;
  }
  return out;
}

// Crée un déclencheur d'un type donné (utilisé par le menu « + Ajouter un effet »).
export function makeTrigger(on) {
  if (on === 'roll') return { kind: 'trigger', on: 'roll', values: [6], do: [defaultAction()] };
  if (on === 'question') return { kind: 'trigger', on: 'question', n: 1, do: [{ action: 'rerollQuestion', subject: 'same' }] };
  if (on === 'questionSubject') return { kind: 'trigger', on: 'questionSubject', subjects: [], do: [defaultAction()] };
  if (on === 'use') return { kind: 'trigger', on: 'use', do: [defaultAction()] };
  return { kind: 'trigger', on, do: [defaultAction()] }; // correct | wrong | fightWin | fightLose
}

const amountLabel = (n) => {
  if (typeof n === 'string') return `1${n.toUpperCase()}`;
  if (n != null && typeof n === 'object') return `${n.base ? `${n.base}+` : ''}${n.factor ?? 1}×${metricLabel(n.per)}`;
  return n;
};

// Libellé d'une spec de thème (chaîne fixe / 'same' / 'choose' / objet aléatoire).
const subjLabel = (s) => (s && typeof s === 'object' && s.random)
  ? (s.choices >= 2 ? `au hasard (${s.choices} choix)` : 'au hasard')
  : (s === 'choose' ? 'thème au choix' : (s === 'same' || !s) ? 'même thème' : SUBJECTS[s]?.name || s);

// Suffixe « pool » d'une spec de thème aléatoire (duel) : partie / liste choisie.
const duelPoolLabel = (s) => {
  if (!s || typeof s !== 'object' || !s.random) return '';
  if (Array.isArray(s.pool)) return `, parmi ${s.pool.length} thème(s)`;
  if (s.pool === 'game') return ', parmi les thèmes de la partie';
  return '';
};

export function describeAction(a) {
  const who = TARGETS.find((t) => t.key === a.target)?.label || a.target;
  switch (a.action) {
    case 'move': return `${a.dir === 'back' ? 'reculer' : 'avancer'} ${who} de ${amountLabel(a.n)}`;
    case 'money': return `${a.mode === 'steal' ? 'voler' : a.mode === 'lose' ? 'retirer' : a.mode === 'give' ? 'distribuer' : 'donner'} ${amountLabel(a.n)}${a.unit === 'percent' ? '%' : ''} d'or à ${who}`;
    case 'loseItem': return `faire perdre un ${a.category === 'equipment' ? 'équipement' : a.category === 'consumable' ? 'consommable' : 'objet'} à ${who}${a.fallbackGold ? ` (sinon ${a.fallbackGold} or)` : ''}`;
    case 'curseTimer': return `malédiction : timer ÷${a.divisor || 2} pour ${who}`;
    case 'curseExtraQuestion': return `malédiction : +${amountLabel(a.n)} question(s) pour ${who}`;
    case 'blockPowers': return `bloquer les pouvoirs de ${who} pendant ${amountLabel(a.turns)} tour(s)`;
    case 'blockConsumables': return `bloquer les consommables de ${who} pendant ${amountLabel(a.turns)} tour(s)`;
    case 'hackApp': return `pirater l'app : ${who} perd ${amountLabel(a.turns)} tour(s) (cinématique)`;
    case 'grantIngredient': return `donner ${amountLabel(a.n ?? 1)} ingrédient(s) à ${who}`;
    case 'discoverRecipe': return `révéler une recette à ${who}`;
    case 'grantItem': return `donner ${a.key && ITEMS[a.key] ? `${ITEMS[a.key].icon} ${ITEMS[a.key].name}` : 'un objet'} à ${who}`;
    case 'enchantEquipped': return `enchanter une pièce équipée de ${who}`;
    case 'unenchant': return `effacer un enchantement de ${who}`;
    // — Magie —
    case 'gainMagic': return `donner ${amountLabel(a.n ?? 10)} ✨ magie à ${who}`;
    case 'learnRune': return `révéler une rune${a.rune ? ` (${runeName(a.rune)})` : ' (inconnue au hasard)'} à ${who}`;
    case 'learnSpell': {
      const sp = SPELLS.find((s) => s.key === a.spell);
      return `apprendre un sort${a.spell ? ` (${sp ? spellName(sp) : a.spell})` : ' (inconnu au hasard)'} à ${who}`;
    }
    case 'blessFace': return `bénir ${a.face ? `la face ${a.face}` : 'une face (au choix/hasard)'} du dé de ${who} : +${amountLabel(a.n ?? 10)} or quand elle tombe`;
    case 'curseFace': return `maudire ${a.face ? `la face ${a.face}` : 'une face (au choix/hasard)'} du dé de ${who} : −${amountLabel(a.n ?? 10)} or quand elle tombe`;
    case 'cleanseFaces': return `dissiper les ${a.scope === 'bless' ? 'bénédictions' : a.scope === 'curse' ? 'malédictions' : 'bénédictions et malédictions'} du dé de ${who}`;
    case 'unstableAnswers': return `prochaine question de ${who} : réponses mélangées toutes les ${a.interval ?? 3}s`;
    case 'rerollQuestion': {
      return typeof a.chance === 'number'
        ? `changer la question (${Math.round(a.chance * 100)}% ${subjLabel(a.subject)}, sinon ${subjLabel(a.elseSubject || 'hardcore')})`
        : `changer la question (${subjLabel(a.subject)})`;
    }
    case 'forceSubject': return `imposer ${subjLabel(a.subject)} à ${who}`;
    case 'askFlag': return `poser une question drapeau (image) à ${who}`;
    case 'challenge': return `défi (${subjLabel(a.subject)}) : ${(a.do || []).map(describeAction).join(', ') || 'rien'}`;
    case 'startDuel': return `débute un duel contre ${who} (${subjLabel(a.subject)}${duelPoolLabel(a.subject)})`;
    case 'randomPathNext': return `voie aléatoire au prochain carrefour pour ${who}`;
    case 'teleportFurthest': return `téléporter ${who} sur la case la plus avancée atteinte`;
    case 'swapPositions': return `échanger ma place avec ${who}`;
    case 'stealItem': return `voler un ${a.category === 'equipment' ? 'équipement' : a.category === 'consumable' ? 'consommable' : 'objet'} à ${who} (vers moi)${a.fallbackGold ? ` (sinon ${a.fallbackGold} or)` : ''}`;
    case 'stealCharge': return `voler une charge de pouvoir à ${who}`;
    case 'bounty': return `prime de ${amountLabel(a.n)} or sur la prochaine erreur de ${who}`;
    case 'invest': return `investir (mise au choix) — ${a.rate != null ? a.rate : (a.mult != null ? a.mult * 100 : 200)} % remboursé si bonne réponse`;
    case 'setCheckpoint': return `poser un point de contrôle (${a.consumeChance ?? 100}% de le consommer)`;
    case 'placeTrap': return `poser un piège (${a.trap?.do?.length || 0} effet·s)`;
    case 'gainCharge': return 'recharger un pouvoir';
    case 'loot': return `loot un objet${a.category ? ` (${a.category})` : ''}`;
    case 'buff': { const b = a.buff || {}; return `effet ${b.turns ?? 3} tours : ${BUFF_TYPES.find((t) => t.k === b.type)?.label || b.type}`; }
    case 'hideWrong': return `éliminer ${amountLabel(a.n)} mauvaise réponse(s)`;
    case 'shieldNext': return `bouclier (annule ${amountLabel(a.n ?? 1)} case(s) de recul)`;
    case 'fumigene': return `fumigène${a.turns ? ` (${amountLabel(a.turns)} tours)` : ''}`;
    case 'extraTime': return `+${amountLabel(a.n)}s à la prochaine question`;
    case 'stealTime': return `voler ${amountLabel(a.n)}s à ${who} (cumulé vers moi)`;
    default: return a.action;
  }
}

// Mot fixe de la phrase (texte non éditable).
const W = ({ children }) => <span className="fx-word">{children}</span>;

const numInput = (value, onChange, { min = 0, max = 999 } = {}) => (
  <input type="number" className="qed-input fx-blank" style={{ width: 58 }} value={value ?? 0}
    min={min} max={max} onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || 0)))} />
);

export const DEFAULT_DICE = ['d4', 'd6', 'd10'];
const diceFaceLabel = (d) => `🎲 1${d.toUpperCase()}`;
const SCALE_METRICS = [
  { key: 'streak', label: 'série' },
  { key: 'precision', label: 'précision %' },
  { key: 'imprecision', label: 'imprécision %' },
  { key: 'timeleft', label: '% temps restant' },
  { key: 'correct', label: 'bonnes rép.' },
  { key: 'wrong', label: 'ratées' },
];
const metricLabel = (per) => SCALE_METRICS.find((s) => s.key === per)?.label || per;

// Points d'exemple représentatifs par métrique : [libellé, valeur de la métrique].
// (timeleft = ratio 0..1, affiché en %.)
const SCALE_SAMPLES = {
  streak:      [['série 0', 0], ['série 3', 3], ['série 5', 5]],
  correct:     [['0 bonne', 0], ['5 bonnes', 5], ['10 bonnes', 10]],
  wrong:       [['0 ratée', 0], ['5 ratées', 5], ['10 ratées', 10]],
  precision:   [['50%', 50], ['80%', 80], ['100%', 100]],
  imprecision: [['0%', 0], ['50%', 50], ['100%', 100]],
  timeleft:    [['0% tps', 0], ['50% tps', 0.5], ['100% tps', 1]],
};
// Même formule que resolveAmount : base + factor × métrique (arrondi, ≥ 0).
const resolveScale = (v, m) => Math.max(0, Math.round((Number(v.base) || 0) + (Number(v.factor) || 0) * m));

// Aperçu chiffré « de combien ça varie » selon la métrique choisie. `unit` (ex.
// '%', ' 🪙', ' case(s)') est ajouté à chaque valeur pour lever toute ambiguïté.
function ScalePreview({ value, unit = '' }) {
  const samples = SCALE_SAMPLES[value.per];
  if (!samples) return null;
  return (
    <span style={{ flexBasis: '100%', fontSize: 11, color: 'var(--ink-500)', lineHeight: 1.4, marginTop: 1 }}>
      <span style={{ opacity: 0.7 }}>Ex. : </span>
      {samples.map(([l, m], i) => (
        <span key={l}>{i > 0 && '  ·  '}{l} → <b style={{ color: 'var(--ink-700)' }}>{resolveScale(value, m)}{unit}</b></span>
      ))}
    </span>
  );
}

export function AmountInput({ value, onChange, min = 0, max = 999, dice = DEFAULT_DICE, scale = true, unit = '' }) {
  const isDice = typeof value === 'string';
  const isScale = value != null && typeof value === 'object';
  const faces = isDice && !dice.includes(value) ? [value, ...dice] : dice;
  const mode = isScale ? `scale:${value.per}` : (isDice ? value : 'fixed');
  return (
    <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
      <select className="qed-select fx-blank" value={mode} onChange={(e) => {
        const m = e.target.value;
        if (m === 'fixed') onChange(Math.max(min, 1));
        else if (m.startsWith('scale:')) onChange({ per: m.slice(6), factor: 1, base: 0 });
        else onChange(m);
      }}>
        <option value="fixed">valeur fixe</option>
        {faces.map((d) => <option key={d} value={d}>{diceFaceLabel(d)}</option>)}
        {scale && SCALE_METRICS.map((s) => <option key={s.key} value={`scale:${s.key}`}>{`📈 par ${s.label}`}</option>)}
      </select>
      {!isDice && !isScale && numInput(value, onChange, { min, max })}
      {isScale && (
        <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center', fontSize: 12, color: 'var(--ink-500)' }}>
          {numInput(value.factor ?? 1, (v) => onChange({ ...value, factor: v }), { min: 0, max: 99 })}
          <W>{`× ${metricLabel(value.per)} +`}</W>
          {numInput(value.base ?? 0, (v) => onChange({ ...value, base: v }), { min: 0, max })}
        </span>
      )}
      {isScale && <ScalePreview value={value} unit={unit} />}
    </span>
  );
}

// Sélecteur de thème réutilisable (matières + thèmes spéciaux + modes aléatoires).
// `value` peut être une chaîne (thème fixe / 'same' / 'choose') OU un objet
// { random:true, choices } (aléatoire sans choix / à N choix). `allowRandomChoices`
// masque les variantes « à N choix » (ex. pour le reroll qui a déjà « au choix »).
function SubjectSelect({ value, onChange, extra, allowRandom = true, allowRandomChoices = true }) {
  const cur = (value && typeof value === 'object' && value.random) ? `__rand${value.choices || 0}` : value;
  const handle = (v) => {
    if (typeof v === 'string' && v.startsWith('__rand')) {
      const nn = Number(v.slice(6)) || 0;
      onChange(nn >= 2 ? { random: true, choices: nn } : { random: true });
    } else onChange(v);
  };
  return (
    <select className="qed-select fx-blank" value={cur} onChange={(e) => handle(e.target.value)}>
      {extra}
      {allowRandom && (
        <optgroup label="Aléatoire">
          <option value="__rand0">🎲 au hasard (sans choix)</option>
          {allowRandomChoices && <option value="__rand2">🎲 au hasard, 2 choix</option>}
          {allowRandomChoices && <option value="__rand3">🎲 au hasard, 3 choix</option>}
          {allowRandomChoices && <option value="__rand4">🎲 au hasard, 4 choix</option>}
        </optgroup>
      )}
      {SUBJECT_KEYS.map((k) => <option key={k} value={k}>{SUBJECTS[k]?.name || k}</option>)}
      <optgroup label="Thèmes spéciaux">
        {FORCED_SUBJECT_KEYS.map((k) => <option key={k} value={k}>{SUBJECTS[k]?.name || k}</option>)}
      </optgroup>
    </select>
  );
}

// Sélecteur de thème d'un DUEL : thème fixe / aléatoire (sans choix ou à N choix)
// + un « pool » quand c'est aléatoire — tous les thèmes, les thèmes de la partie
// (plateau), ou une liste choisie ici. Écrit une spec { random, choices?, pool? }
// lue par le moteur (resolveSubjectSpec / pickRandomSubjects).
function DuelSubjectSelect({ value, onChange }) {
  const isRandom = value && typeof value === 'object' && value.random;
  const pool = isRandom ? value.pool : undefined;
  const poolMode = !isRandom ? null : Array.isArray(pool) ? 'custom' : pool === 'game' ? 'game' : 'all';
  const list = Array.isArray(pool) ? pool : [];
  const setPoolMode = (m) => {
    if (m === 'all') { const { pool: _p, ...rest } = value; onChange(rest); }
    else if (m === 'game') onChange({ ...value, pool: 'game' });
    else onChange({ ...value, pool: Array.isArray(pool) ? pool : [] });
  };
  const toggle = (k) => onChange({ ...value, pool: list.includes(k) ? list.filter((x) => x !== k) : [...list, k] });
  return (
    <>
      <SubjectSelect value={value}
        onChange={(v) => onChange((v && typeof v === 'object' && v.random && isRandom) ? { ...v, pool } : v)} />
      {isRandom && (
        <>
          <W>parmi</W>
          <select className="qed-select fx-blank" value={poolMode} onChange={(e) => setPoolMode(e.target.value)}>
            <option value="all">tous les thèmes</option>
            <option value="game">les thèmes de la partie</option>
            <option value="custom">une liste que je choisis</option>
          </select>
          {poolMode === 'custom' && (
            <div className="fx-sentence" style={{ flexWrap: 'wrap', marginTop: 4, flexBasis: '100%' }}>
              {[...SUBJECT_KEYS, ...FORCED_SUBJECT_KEYS].map((k) => {
                const on = list.includes(k);
                return (
                  <button key={k} type="button" onClick={() => toggle(k)}
                    className={'fx-die' + (on ? ' is-on' : '')} style={{ width: 'auto', padding: '2px 8px', fontSize: 12 }}>
                    {SUBJECTS[k]?.icon} {SUBJECTS[k]?.name || k}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </>
  );
}

// Couche de probabilité optionnelle d'un reroll : chance% → thème principal,
// sinon → thème de repli (ex. 50% thème choisi / 50% Hardcore). `a` = l'action
// rerollQuestion, `onChange` reçoit l'action complète remplacée.
function RerollChance({ a, onChange }) {
  if (typeof a.chance === 'number') {
    return (
      <>
        <W>avec</W>
        {numInput(Math.round(a.chance * 100), (v) => onChange({ ...a, chance: v / 100 }), { max: 100 })}
        <W>% de chance, sinon</W>
        <SubjectSelect value={a.elseSubject || 'hardcore'} onChange={(v) => onChange({ ...a, elseSubject: v })}
          allowRandomChoices={false} extra={<option value="same">le même thème</option>} />
        <button type="button" className="bal-fx-x" title="Retirer la probabilité"
          onClick={() => onChange({ action: 'rerollQuestion', subject: a.subject || 'same' })}>{'\u{1F5D1}'}</button>
      </>
    );
  }
  return (
    <button type="button" className="btn btn--ghost btn--sm" style={{ marginLeft: 4 }}
      onClick={() => onChange({ ...a, chance: 0.5, elseSubject: 'hardcore' })}>
      + % de chance
    </button>
  );
}

function TargetSelect({ value, onChange, opts }) {
  return (
    <select className="qed-select fx-blank" value={value} onChange={(e) => onChange(e.target.value)}>
      {opts.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
    </select>
  );
}

// Une ACTION rendue en phrase à trous.
function ActionEditor({ action, onChange, allowTrap, inTrap }) {
  const a = action;
  const upd = (patch) => onChange({ ...a, ...patch });
  const targetOpts = inTrap ? TRAP_TARGETS : TARGETS;
  return (
    <div className="fx-sentence">
      <select className="qed-select fx-blank fx-blank--verb" value={a.action} onChange={(e) => {
        const k = e.target.value;
        const base = { action: k };
        if (k === 'move') Object.assign(base, { target: 'self', dir: 'forward', n: 2 });
        if (k === 'money') Object.assign(base, { mode: 'gain', target: 'self', n: 5, unit: 'flat' });
        if (k === 'shieldNext') base.n = 1;
        if (k === 'hideWrong') base.n = 1;
        if (k === 'extraTime') base.n = 5;
        if (k === 'stealTime') Object.assign(base, { target: 'target', n: 5 });
        if (k === 'rerollQuestion') base.subject = 'same';
        if (k === 'forceSubject') Object.assign(base, { target: 'target', subject: 'hardcore' });
        if (k === 'askFlag') base.target = 'self';
        if (k === 'randomPathNext') base.target = 'self';
        if (k === 'teleportFurthest') base.target = 'self';
        if (k === 'swapPositions') base.target = 'target';
        if (k === 'stealItem') Object.assign(base, { target: 'target', category: '', fallbackGold: 0 });
        if (k === 'stealCharge') base.target = 'target';
        if (k === 'bounty') Object.assign(base, { target: 'target', n: 15 });
        if (k === 'invest') Object.assign(base, { rate: 200 });
        if (k === 'startMinigame') Object.assign(base, { minigame: 'curioscope', universes: ['monde_reel'], rounds: 1, tiers: [{ min: 4000, kind: 'money', n: 25 }, { min: 2000, kind: 'move', n: 2 }] });
        if (k === 'setCheckpoint') base.consumeChance = 100;
        if (k === 'challenge') Object.assign(base, { subject: 'hardcore', do: [{ action: 'money', mode: 'gain', target: 'self', n: 20, unit: 'flat' }], else: [] });
        if (k === 'startDuel') Object.assign(base, { target: 'target', subject: { random: true } });
        if (k === 'buff') Object.assign(base, { target: 'self', buff: { type: 'themeBonus', turns: 3, n: 5 } });
        if (k === 'loot') base.category = '';
        if (k === 'loseItem') Object.assign(base, { target: 'self', category: '', fallbackGold: 10 });
        if (k === 'curseTimer') Object.assign(base, { target: 'all', divisor: 2 });
        if (k === 'curseExtraQuestion') Object.assign(base, { target: 'all', n: 1 });
        if (k === 'blockPowers' || k === 'blockConsumables') Object.assign(base, { target: 'target', turns: 2 });
        if (k === 'hackApp') Object.assign(base, { target: 'self', turns: 1 });
        if (k === 'grantIngredient') Object.assign(base, { target: 'self', n: 2 });
        if (k === 'discoverRecipe') base.target = 'self';
        if (k === 'grantItem') Object.assign(base, { target: 'self', key: '' });
        if (k === 'enchantEquipped') base.target = 'self';
        if (k === 'unenchant') base.target = 'self';
        if (k === 'gainMagic') Object.assign(base, { target: 'self', n: 10 });
        if (k === 'learnRune') base.target = 'self';
        if (k === 'learnSpell') base.target = 'self';
        if (k === 'blessFace') Object.assign(base, { target: 'self', n: 10 });
        if (k === 'curseFace') Object.assign(base, { target: 'target', n: 10 });
        if (k === 'cleanseFaces') Object.assign(base, { target: 'self', scope: 'all' });
        if (k === 'unstableAnswers') Object.assign(base, { target: 'target', interval: 3 });
        if (k === 'placeTrap') base.trap = { label: 'Piège', icon: '🪤', do: [{ action: 'move', target: 'self', dir: 'back', n: 2 }] };
        onChange(base);
      }}>
        {ACTIONS.filter((opt) => allowTrap || !['placeTrap', 'challenge', 'startDuel'].includes(opt.key)).map((opt) => (
          <option key={opt.key} value={opt.key}>{opt.label}</option>
        ))}
      </select>

      {a.action === 'move' && (
        <>
          <select className="qed-select fx-blank" value={a.dir} onChange={(e) => upd({ dir: e.target.value })}>
            <option value="forward">avancer</option><option value="back">reculer</option>
          </select>
          <TargetSelect value={a.target} onChange={(v) => upd({ target: v })} opts={targetOpts} />
          <W>de</W>
          <AmountInput value={a.n} onChange={(v) => upd({ n: v })} min={1} unit=" case(s)" />
          <W>cases</W>
        </>
      )}

      {a.action === 'money' && (
        <>
          <select className="qed-select fx-blank" value={a.mode} onChange={(e) => upd({ mode: e.target.value })}>
            <option value="gain">donner</option><option value="lose">retirer</option><option value="steal">voler</option><option value="give">distribuer (je paie)</option>
          </select>
          <AmountInput value={a.n} onChange={(v) => upd({ n: v })} min={1} unit={a.unit === 'percent' ? ' %' : ' 🪙'} />
          <select className="qed-select fx-blank" value={a.unit} onChange={(e) => upd({ unit: e.target.value })}>
            <option value="flat">pièces</option><option value="percent">% d'or</option>
          </select>
          <W>à</W>
          <TargetSelect value={a.target} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}

      {a.action === 'rerollQuestion' && (
        <>
          <W>pour</W>
          <SubjectSelect value={a.subject || 'same'} onChange={(v) => upd({ subject: v })}
            allowRandomChoices={false}
            extra={<><option value="same">le même thème</option><option value="choose">un thème au choix</option></>} />
          <RerollChance a={a} onChange={onChange} />
        </>
      )}

      {a.action === 'forceSubject' && (
        <>
          <W>à</W>
          <TargetSelect value={a.target} onChange={(v) => upd({ target: v })} opts={targetOpts} />
          <W>une question</W>
          <SubjectSelect value={a.subject || 'hardcore'} onChange={(v) => upd({ subject: v })} />
        </>
      )}

      {a.action === 'askFlag' && (
        <>
          <W>poser une question DRAPEAU (image à identifier) à</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}

      {a.action === 'randomPathNext' && (
        <>
          <W>pour</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
          <W>(prochain carrefour)</W>
        </>
      )}

      {a.action === 'teleportFurthest' && (
        <>
          <W>pour</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
          <W>(case la plus avancée déjà atteinte)</W>
        </>
      )}

      {a.action === 'swapPositions' && (
        <>
          <W>j'échange ma place avec</W>
          <TargetSelect value={a.target || 'target'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}

      {a.action === 'grantIngredient' && (
        <>
          <W>donner</W>
          <AmountInput value={a.n ?? 2} onChange={(v) => upd({ n: v })} min={1} unit=" ingr." scale={false} />
          <W>ingrédient(s) à</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}
      {a.action === 'discoverRecipe' && (
        <>
          <W>révéler une recette (au hasard) à</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}
      {a.action === 'grantItem' && (
        <>
          <W>donner</W>
          <select className="qed-select fx-blank" value={a.key || ''} onChange={(e) => upd({ key: e.target.value })}>
            <option value="">— objet —</option>
            {Object.keys(ITEMS).map((k) => <option key={k} value={k}>{ITEMS[k].icon} {ITEMS[k].name}</option>)}
          </select>
          <W>à</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}
      {a.action === 'enchantEquipped' && (
        <>
          <W>enchanter (au hasard) une pièce équipée de</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}
      {a.action === 'unenchant' && (
        <>
          <W>effacer un enchantement de</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}

      {a.action === 'gainMagic' && (
        <>
          <W>donner</W>
          <AmountInput value={a.n ?? 10} onChange={(v) => upd({ n: v })} min={1} unit=" ✨" />
          <W>✨ magie à</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}
      {a.action === 'learnRune' && (
        <>
          <W>révéler la rune</W>
          <select className="qed-select fx-blank" value={a.rune || ''} onChange={(e) => upd({ rune: e.target.value || undefined })}>
            <option value="">🎲 au hasard (inconnue)</option>
            {RUNE_KEYS.map((k) => <option key={k} value={k}>{RUNES[k].icon} {runeName(k)}</option>)}
          </select>
          <W>au codex de</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}
      {a.action === 'learnSpell' && (
        <>
          <W>apprendre le sort</W>
          <select className="qed-select fx-blank" value={a.spell || ''} onChange={(e) => upd({ spell: e.target.value || undefined })}>
            <option value="">🎲 au hasard (inconnu)</option>
            {SPELLS.map((s) => <option key={s.key} value={s.key}>{s.icon} {spellName(s)}</option>)}
          </select>
          <W>à</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}
      {(a.action === 'blessFace' || a.action === 'curseFace') && (
        <>
          <W>{a.action === 'blessFace' ? 'bénir la face' : 'maudire la face'}</W>
          <select className="qed-select fx-blank" value={a.face ?? ''} onChange={(e) => upd({ face: e.target.value === '' ? undefined : Number(e.target.value) })}>
            <option value="">au choix / au hasard</option>
            {[1, 2, 3, 4, 5, 6].map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
          <W>du dé de</W>
          <TargetSelect value={a.target || (a.action === 'curseFace' ? 'target' : 'self')} onChange={(v) => upd({ target: v })} opts={targetOpts} />
          <W>{a.action === 'blessFace' ? ': +' : ': −'}</W>
          <AmountInput value={a.n ?? 10} onChange={(v) => upd({ n: v })} min={1} unit=" 🪙" />
          <W>or quand elle tombe</W>
        </>
      )}
      {a.action === 'cleanseFaces' && (
        <>
          <W>dissiper</W>
          <select className="qed-select fx-blank" value={a.scope || 'all'} onChange={(e) => upd({ scope: e.target.value })}>
            <option value="all">bénédictions ET malédictions</option>
            <option value="bless">les bénédictions</option>
            <option value="curse">les malédictions</option>
          </select>
          <W>du dé de</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}
      {a.action === 'unstableAnswers' && (
        <>
          <W>à la prochaine question de</W>
          <TargetSelect value={a.target || 'target'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
          <W>, mélanger les réponses toutes les</W>
          {numInput(a.interval ?? 3, (v) => upd({ interval: Math.max(1, v) }), { min: 1, max: 30 })}
          <W>secondes</W>
        </>
      )}

      {(a.action === 'hideWrong') && (<><W>élimine</W><AmountInput value={a.n} onChange={(v) => upd({ n: v })} min={1} unit=" rép." /><W>mauvaise(s) réponse(s)</W></>)}
      {(a.action === 'shieldNext') && (<><W>annule</W><AmountInput value={a.n} onChange={(v) => upd({ n: v })} min={1} unit=" case(s)" /><W>case(s) de recul</W></>)}
      {(a.action === 'extraTime') && (<><AmountInput value={a.n} onChange={(v) => upd({ n: v })} min={1} unit=" s" /><W>s à la prochaine question</W></>)}
      {(a.action === 'stealTime') && (<><W>je vole</W><AmountInput value={a.n} onChange={(v) => upd({ n: v })} min={1} unit=" s" /><W>s à</W><TargetSelect value={a.target || 'target'} onChange={(v) => upd({ target: v })} opts={targetOpts} /><W>(cumulé pour ma prochaine question)</W></>)}
      {a.action === 'startMinigame' && (() => {
        // Paliers de conversion points → récompense (lus du plus haut au plus
        // bas par le moteur). Schéma borné { min, kind, n } — cf. effectEngine.
        const tiers = a.tiers || [];
        const updTier = (i, patch) => { const nx = tiers.map((t, j) => (j === i ? { ...t, ...patch } : t)); upd({ tiers: nx }); };
        const delTier = (i) => upd({ tiers: tiers.filter((_, j) => j !== i) });
        return (
          <>
            <W>je joue</W>
            {numInput(a.rounds ?? 1, (v) => upd({ rounds: Math.max(1, v) }), { min: 1, max: 5 })}
            <W>manche(s) — récompense :</W>
            {tiers.map((t, i) => (
              <span key={i} style={{ display: 'inline-flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
                <W>si ≥</W>
                {numInput(t.min ?? 0, (v) => updTier(i, { min: v }), { max: 99999 })}
                <W>pts :</W>
                <select className="qed-select fx-blank" value={t.kind || 'none'} onChange={(e) => updTier(i, { kind: e.target.value })}>
                  <option value="none">rien</option>
                  <option value="money">gagner de l'or</option>
                  <option value="move">avancer</option>
                  <option value="loot">looter un objet</option>
                </select>
                {(t.kind === 'money' || t.kind === 'move') && numInput(t.n ?? 0, (v) => updTier(i, { n: v }), { min: 1, max: 999 })}
                {t.kind === 'money' && <W>🪙</W>}
                {t.kind === 'move' && <W>case(s)</W>}
                <button type="button" className="bal-fx-x" title="Retirer ce palier" onClick={() => delTier(i)}>{'\u{1F5D1}'}</button>
              </span>
            ))}
            {tiers.length < 4 && (
              <button type="button" className="btn btn--ghost btn--sm" style={{ marginLeft: 4 }}
                onClick={() => upd({ tiers: [...tiers, { min: 0, kind: 'none' }] })}>
                + palier
              </button>
            )}
          </>
        );
      })()}
      {a.action === 'gainCharge' && <W>au choix du joueur</W>}

      {a.action === 'fumigene' && (
        <>
          <W>pendant</W>
          <AmountInput value={a.turns ?? 0} onChange={(v) => upd({ turns: v })} min={0} />
          <W>tours (0 = jusqu'à utilisation)</W>
        </>
      )}

      {a.action === 'loot' && (
        <>
          <W>un objet</W>
          <select className="qed-select fx-blank" value={a.category || ''} onChange={(e) => upd({ category: e.target.value || undefined })}>
            <option value="">au hasard</option>
            <option value="consumable">consommable</option>
            <option value="equipment">équipement</option>
          </select>
        </>
      )}

      {a.action === 'loseItem' && (
        <>
          <W>fait perdre un</W>
          <select className="qed-select fx-blank" value={a.category || ''} onChange={(e) => upd({ category: e.target.value || undefined })}>
            <option value="">objet (au hasard)</option>
            <option value="consumable">consommable</option>
            <option value="equipment">équipement</option>
          </select>
          <W>à</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
          <W>(sinon</W>
          <AmountInput value={a.fallbackGold ?? 0} onChange={(v) => upd({ fallbackGold: v })} min={0} />
          <W>or)</W>
        </>
      )}

      {a.action === 'stealItem' && (
        <>
          <W>je vole un</W>
          <select className="qed-select fx-blank" value={a.category || ''} onChange={(e) => upd({ category: e.target.value || undefined })}>
            <option value="">objet (au hasard)</option>
            <option value="consumable">consommable</option>
            <option value="equipment">équipement</option>
          </select>
          <W>à</W>
          <TargetSelect value={a.target || 'target'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
          <W>(sinon</W>
          <AmountInput value={a.fallbackGold ?? 0} onChange={(v) => upd({ fallbackGold: v })} min={0} />
          <W>or)</W>
        </>
      )}

      {a.action === 'stealCharge' && (
        <>
          <W>je vole une charge de pouvoir à</W>
          <TargetSelect value={a.target || 'target'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}

      {a.action === 'bounty' && (
        <>
          <W>prime de</W>
          <AmountInput value={a.n} onChange={(v) => upd({ n: v })} min={1} unit=" or" />
          <W>or sur la prochaine erreur de</W>
          <TargetSelect value={a.target || 'target'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}

      {a.action === 'invest' && (
        <>
          <W>investir (mise choisie en jeu), rembourser</W>
          {numInput(a.rate != null ? a.rate : (a.mult != null ? a.mult * 100 : 200), (v) => upd({ rate: Math.max(0, v), mult: undefined }), { min: 0, max: 1000 })}
          <W>% si bonne réponse</W>
        </>
      )}

      {a.action === 'setCheckpoint' && (
        <>
          <W>poser un point de contrôle (</W>
          <AmountInput value={a.consumeChance ?? 100} onChange={(v) => upd({ consumeChance: Math.max(0, Math.min(100, v)) })} min={0} max={100} scale={false} />
          <W>% de chance de le consommer)</W>
        </>
      )}

      {a.action === 'curseTimer' && (
        <>
          <W>timer ÷</W>
          <select className="qed-select fx-blank" value={a.divisor ?? 2} onChange={(e) => upd({ divisor: Number(e.target.value) })}>
            <option value={2}>2</option><option value={3}>3</option><option value={4}>4</option>
          </select>
          <W>au prochain tour de</W>
          <TargetSelect value={a.target || 'all'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}

      {a.action === 'curseExtraQuestion' && (
        <>
          <AmountInput value={a.n ?? 1} onChange={(v) => upd({ n: v })} min={1} />
          <W>question(s) en + au prochain tour de</W>
          <TargetSelect value={a.target || 'all'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}

      {(a.action === 'blockPowers' || a.action === 'blockConsumables') && (
        <>
          <W>{a.action === 'blockPowers' ? 'pouvoirs' : 'consommables'} bloqués pendant</W>
          <AmountInput value={a.turns ?? 2} onChange={(v) => upd({ turns: v })} min={1} scale={false} unit=" tour(s)" />
          <W>tour(s), à</W>
          <TargetSelect value={a.target || 'target'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}

      {a.action === 'hackApp' && (
        <>
          <W>💀 pirate l'app :</W>
          <AmountInput value={a.turns ?? 1} onChange={(v) => upd({ turns: v })} min={1} scale={false} unit=" tour(s)" />
          <W>tour(s) perdu(s), à</W>
          <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
        </>
      )}

      {a.action === 'buff' && (() => {
        const b = a.buff || {};
        const setB = (patch) => upd({ buff: { ...b, ...patch } });
        return (
          <div className="fx-nest" style={{ borderColor: '#8745d4' }}>
            <div className="fx-sentence">
              <W>pendant</W>
              <input type="number" className="qed-input fx-blank" style={{ width: 56 }} min={1} max={20}
                value={b.turns ?? 3} onChange={(e) => setB({ turns: Math.max(1, Math.min(20, Number(e.target.value) || 1)) })} />
              <W>tours, sur</W>
              <TargetSelect value={a.target || 'self'} onChange={(v) => upd({ target: v })} opts={targetOpts} />
            </div>
            <div className="fx-sentence">
              <W>l'équipe</W>
              <select className="qed-select fx-blank" value={b.type || 'themeBonus'} onChange={(e) => {
                const t = e.target.value;
                // Seed une valeur par défaut valide selon le type choisi.
                if (t === 'bleedGold') setB({ type: t, n: b.n ?? 'd10', mode: b.mode ?? 'steal' });
                else if (t === 'reflectChance' || t === 'thorns' || t === 'insurance') setB({ type: t, n: typeof b.n === 'number' ? b.n : 50 });
                else if (t === 'interest') setB({ type: t, n: typeof b.n === 'number' ? b.n : 10 });
                else if (t === 'tithe') setB({ type: t, n: typeof b.n === 'number' ? b.n : 25 });
                else if (t === 'diceMalus') setB({ type: t, n: typeof b.n === 'number' ? b.n : 1 });
                else if (t === 'minRoll') setB({ type: t, n: typeof b.n === 'number' ? b.n : 3 });
                else if (t === 'magicRegen') setB({ type: t, n: typeof b.n === 'number' ? b.n : 2 });
                else setB({ type: t });
              }}>
                {BUFF_TYPES.map((t) => <option key={t.k} value={t.k}>{t.label}</option>)}
              </select>
              {b.type === 'themeBonus' && (<><W>de</W><AmountInput value={b.n ?? 5} onChange={(v) => setB({ n: v })} min={1} scale={false} /><W>or, en</W>
                <select className="qed-select fx-blank" value={b.subject || ''} onChange={(e) => setB({ subject: e.target.value || undefined })}>
                  <option value="">toute matière</option>
                  {SUBJECT_KEYS.map((k) => <option key={k} value={k}>{SUBJECTS[k]?.name || k}</option>)}
                  <optgroup label="Thèmes spéciaux">{FORCED_SUBJECT_KEYS.map((k) => <option key={k} value={k}>{SUBJECTS[k]?.name || k}</option>)}</optgroup>
                </select></>)}
              {b.type === 'loseOnWrong' && (<><W>de</W><AmountInput value={b.n ?? 5} onChange={(v) => setB({ n: v })} min={1} scale={false} /><W>or</W></>)}
              {b.type === 'advanceOnCorrect' && (<><W>de</W><AmountInput value={b.n ?? 'd4'} onChange={(v) => setB({ n: v })} min={1} scale={false} /><W>case(s)</W></>)}
              {b.type === 'diceBonus' && (<><W>de +</W><AmountInput value={b.n ?? 1} onChange={(v) => setB({ n: v })} min={1} scale={false} /><W>au lancer de dé</W></>)}
              {b.type === 'bleedGold' && (<>
                <select className="qed-select fx-blank" value={b.mode || 'steal'} onChange={(e) => setB({ mode: e.target.value })}>
                  <option value="steal">vole (au lanceur)</option><option value="lose">retire (perte sèche)</option>
                </select>
                <W>de</W><AmountInput value={b.n ?? 'd10'} onChange={(v) => setB({ n: v })} min={1} scale={false} /><W>or / tour</W></>)}
              {b.type === 'reflectChance' && (<><W>avec</W>
                <AmountInput value={typeof b.n === 'number' ? b.n : 50} onChange={(v) => setB({ n: v })} min={1} max={100} scale={false} /><W>% de chance</W></>)}
              {b.type === 'thorns' && (<><W>renvoie</W>
                <AmountInput value={typeof b.n === 'number' ? b.n : 50} onChange={(v) => setB({ n: v })} min={1} max={100} scale={false} /><W>% du recul/vol subi</W></>)}
              {b.type === 'insurance' && (<><W>récupère</W>
                <AmountInput value={typeof b.n === 'number' ? b.n : 50} onChange={(v) => setB({ n: v })} min={1} max={100} scale={false} /><W>% de l'or pris</W></>)}
              {b.type === 'interest' && (<><W>de</W>
                <AmountInput value={typeof b.n === 'number' ? b.n : 10} onChange={(v) => setB({ n: v })} min={1} max={100} scale={false} /><W>% d'or / tour</W></>)}
              {b.type === 'tithe' && (<><W>prélève</W>
                <AmountInput value={typeof b.n === 'number' ? b.n : 25} onChange={(v) => setB({ n: v })} min={1} max={100} scale={false} /><W>% du gain adverse</W></>)}
              {b.type === 'diceMalus' && (<><W>de −</W>
                <AmountInput value={typeof b.n === 'number' ? b.n : 1} onChange={(v) => setB({ n: v })} min={1} scale={false} /><W>au dé</W></>)}
              {b.type === 'minRoll' && (<><W>minimum</W>
                <AmountInput value={typeof b.n === 'number' ? b.n : 3} onChange={(v) => setB({ n: v })} min={1} scale={false} /><W>au dé</W></>)}
              {/* magicRegen : valeur FIXE uniquement (pas de dé/échelle) — le taux
                  est relu en continu par magicRegenPerMin et doit rester stable. */}
              {b.type === 'magicRegen' && (<><W>de +</W>
                {numInput(typeof b.n === 'number' ? b.n : 2, (v) => setB({ n: Math.max(1, v) }), { min: 1, max: 99 })}<W>✨ magie / minute</W></>)}
            </div>
          </div>
        );
      })()}

      {a.action === 'challenge' && (
        <div className="fx-nest" style={{ borderColor: '#8a1f2e' }}>
          <div className="fx-sentence">
            <W>force ma prochaine question en</W>
            <SubjectSelect value={a.subject || 'hardcore'} onChange={(v) => upd({ subject: v })} />
          </div>
          <div className="fx-nest-label">{'\u{1F381}'} Si bonne réponse :</div>
          <ActionList actions={a.do || []} onChange={(d) => upd({ do: d })} allowTrap={false} />
          <div className="fx-nest-label">{'\u{1F480}'} Si ratée (optionnel) :</div>
          <ActionList actions={a.else || []} onChange={(d) => upd({ else: d })} allowTrap={false} />
        </div>
      )}

      {a.action === 'startDuel' && (
        <>
          <W>débute un duel contre</W>
          <TargetSelect value={a.target || 'target'} onChange={(v) => upd({ target: v })} opts={DUEL_TARGETS} />
          <W>, mini-jeu</W>
          <DuelSubjectSelect value={a.subject ?? { random: true }} onChange={(v) => upd({ subject: v })} />
        </>
      )}

      {a.action === 'placeTrap' && (
        <div className="fx-nest" style={{ borderColor: '#c9472f' }}>
          <div className="fx-sentence">
            <W>nommé</W>
            <input className="qed-input fx-blank" style={{ width: 120 }} placeholder="Nom du piège"
              value={a.trap?.label || ''} onChange={(e) => upd({ trap: { ...a.trap, label: e.target.value } })} />
            <input className="qed-input fx-blank" style={{ width: 44, textAlign: 'center' }}
              value={a.trap?.icon || '🪤'} onChange={(e) => upd({ trap: { ...a.trap, icon: e.target.value } })} />
          </div>
          <div className="fx-nest-label">Effets sur « celui qui marche dessus » :</div>
          <ActionList actions={a.trap?.do || []} onChange={(do2) => upd({ trap: { ...a.trap, do: do2 } })} allowTrap={false} inTrap />
        </div>
      )}
    </div>
  );
}

export function ActionList({ actions, onChange, allowTrap = true, inTrap = false }) {
  const upd = (i, v) => onChange(actions.map((a, j) => (j === i ? v : a)));
  return (
    <div className="bal-fx-list">
      {actions.map((a, i) => (
        <div key={i} className="bal-fx-row">
          <div style={{ flex: 1, minWidth: 0 }}><ActionEditor action={a} onChange={(v) => upd(i, v)} allowTrap={allowTrap} inTrap={inTrap} /></div>
          <button className="bal-fx-x" onClick={() => onChange(actions.filter((_, j) => j !== i))} title="Retirer cette action">{'\u{1F5D1}'}</button>
        </div>
      ))}
      <button className="bal-fx-add" onClick={() => onChange([...actions, defaultAction()])}>+ action</button>
    </div>
  );
}

// Libellés (fragments de phrase) des déclencheurs : la carte préfixe « Quand ».
const ON_FRAGMENTS_EQUIP = [
  { k: 'roll', label: 'le dé fait… (à mon tour)' },
  { k: 'correct', label: 'je réponds bien' },
  { k: 'wrong', label: 'je rate (ou temps écoulé)' },
  { k: 'questionSubject', label: 'je tombe sur une question de…' },
  { k: 'fightWin', label: 'je gagne un duel' },
  { k: 'fightLose', label: 'je perds un duel' },
  { k: 'question', label: "j'appuie sur « Changer la question »" },
];
const ON_FRAGMENTS_CONSUM = [
  { k: 'use', label: "je l'utilise" },
  { k: 'question', label: "j'appuie sur « Changer la question »" },
];

// Carte d'un déclencheur composable — en-tête en phrase « Quand … : ».
export function TriggerCard({ fx, onChange, onRemove, slot }) {
  const upd = (patch) => onChange({ ...fx, ...patch });
  const isConsumable = slot === 'consumable';
  const useMode = fx.roll === 'd6' ? 'd6' : (typeof fx.chance === 'number' ? 'chance' : 'immediate');
  const onOptions = isConsumable ? ON_FRAGMENTS_CONSUM : ON_FRAGMENTS_EQUIP;

  const setUseMode = (mode) => {
    if (mode === 'immediate') onChange({ kind: 'trigger', on: 'use', do: fx.do || [defaultAction()] });
    else if (mode === 'chance') onChange({ kind: 'trigger', on: 'use', chance: 0.5, do: fx.do || [defaultAction()], else: fx.else || [] });
    else onChange({ kind: 'trigger', on: 'use', roll: 'd6', table: fx.table || { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] } });
  };

  return (
    <div className="bal-fx-trigger">
      <div className="fx-trigger-head">
        <W>Quand</W>
        <select className="qed-select fx-blank fx-blank--verb" value={fx.on} onChange={(e) => onChange(makeTrigger(e.target.value))}>
          {onOptions.map((o) => <option key={o.k} value={o.k}>{o.label}</option>)}
        </select>
        {(fx.on === 'correct' || fx.on === 'wrong') && (
          <>
            <W>en</W>
            <select className="qed-select fx-blank" value={fx.subject || ''} onChange={(e) => upd({ subject: e.target.value || undefined })}>
              <option value="">toute matière</option>
              {SUBJECT_KEYS.map((k) => <option key={k} value={k}>{SUBJECTS[k]?.name || k}</option>)}
              <optgroup label="Thèmes spéciaux">
                {FORCED_SUBJECT_KEYS.map((k) => <option key={k} value={k}>{SUBJECTS[k]?.name || k}</option>)}
              </optgroup>
            </select>
          </>
        )}
        <W>{fx.on === 'question' ? ' →' : ' :'}</W>
        <button className="btn btn--ghost btn--sm" onClick={onRemove} style={{ marginLeft: 'auto', color: '#b5341f' }} title="Retirer ce déclencheur">{'\u{1F5D1}'}</button>
      </div>

      {fx.on === 'use' && (
        <>
          <div className="fx-sentence" style={{ marginBottom: 6 }}>
            <W>Condition :</W>
            <select className="qed-select fx-blank" value={useMode} onChange={(e) => setUseMode(e.target.value)}>
              <option value="immediate">toujours</option>
              <option value="chance">% de chance</option>
              <option value="d6">lancer un dé (table)</option>
            </select>
            {useMode === 'chance' && (<>{numInput(Math.round((fx.chance ?? 0.5) * 100), (v) => upd({ chance: v / 100 }), { max: 100 })}<W>%</W></>)}
          </div>
          {useMode !== 'd6' && <ActionList actions={fx.do || []} onChange={(d) => upd({ do: d })} />}
          {useMode === 'chance' && (
            <div style={{ marginTop: 6 }}>
              <div className="fx-nest-label">Sinon (échec) :</div>
              <ActionList actions={fx.else || []} onChange={(d) => upd({ else: d })} />
            </div>
          )}
          {useMode === 'd6' && (() => {
            const d6 = expandD6Table(fx.table); // affiche correctement les tables par plages
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[1, 2, 3, 4, 5, 6].map((face) => (
                  <div key={face} className="bal-fx-face">
                    <div className="bal-fx-face-label">{'\u{1F3B2}'} {face}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <ActionList actions={d6[face]} onChange={(d) => upd({ table: { ...d6, [face]: d } })} />
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </>
      )}

      {fx.on === 'roll' && (
        <>
          <div className="fx-sentence" style={{ marginBottom: 8 }}>
            <W>Si le dé fait :</W>
            {[1, 2, 3, 4, 5, 6].map((v) => {
              const on = (fx.values || []).includes(v);
              return (
                <button key={v} onClick={() => upd({ values: on ? fx.values.filter((x) => x !== v) : [...(fx.values || []), v] })}
                  className={'fx-die' + (on ? ' is-on' : '')}>{v}</button>
              );
            })}
          </div>
          <ActionList actions={fx.do || []} onChange={(d) => upd({ do: d })} />
        </>
      )}

      {(fx.on === 'correct' || fx.on === 'wrong' || fx.on === 'fightWin' || fx.on === 'fightLose') && (
        <ActionList actions={fx.do || []} onChange={(d) => upd({ do: d })} />
      )}

      {fx.on === 'questionSubject' && (() => {
        const subjects = fx.subjects || [];
        const toggleSubj = (k) => upd({ subjects: subjects.includes(k) ? subjects.filter((s) => s !== k) : [...subjects, k] });
        return (
          <>
            <div className="fx-nest-label">Thème(s) déclencheur(s) (aucune coche = toute matière) :</div>
            <div className="fx-sentence" style={{ flexWrap: 'wrap', marginBottom: 6 }}>
              {SUBJECT_KEYS.map((k) => {
                const on = subjects.includes(k);
                return (
                  <button key={k} type="button" onClick={() => toggleSubj(k)}
                    className={'fx-die' + (on ? ' is-on' : '')} style={{ width: 'auto', padding: '2px 8px', fontSize: 12 }}>
                    {SUBJECTS[k]?.icon} {SUBJECTS[k]?.name || k}
                  </button>
                );
              })}
            </div>
            <div className="fx-sentence" style={{ marginBottom: 6 }}>
              <W>Probabilité :</W>
              {typeof fx.chance === 'number' ? (
                <>
                  {numInput(Math.round(fx.chance * 100), (v) => upd({ chance: v / 100 }), { max: 100 })}
                  <W>% de chance</W>
                  <button type="button" className="bal-fx-x" title="Toujours (retirer la probabilité)"
                    onClick={() => { const { chance, ...rest } = fx; onChange(rest); }}>{'\u{1F5D1}'}</button>
                </>
              ) : (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => upd({ chance: 0.5 })}>+ % de chance</button>
              )}
            </div>
            <div className="fx-nest-label">Dès que la question apparaît (avant de répondre), faire :</div>
            <ActionList actions={fx.do || []} onChange={(d) => upd({ do: d })} />
          </>
        );
      })()}

      {fx.on === 'question' && (() => {
        const a = fx.do?.[0]?.action === 'rerollQuestion' ? fx.do[0] : { action: 'rerollQuestion', subject: 'same' };
        const setA = (na) => upd({ do: [na] });
        const subjects = fx.subjects || [];
        const toggleSubj = (k) => upd({ subjects: subjects.includes(k) ? subjects.filter((s) => s !== k) : [...subjects, k] });
        return (
          <>
            <div className="fx-nest-label">Disponible seulement quand la question est en (aucune coche = toutes les matières) :</div>
            <div className="fx-sentence" style={{ flexWrap: 'wrap', marginBottom: 6 }}>
              {SUBJECT_KEYS.map((k) => {
                const on = subjects.includes(k);
                return (
                  <button key={k} type="button" onClick={() => toggleSubj(k)}
                    className={'fx-die' + (on ? ' is-on' : '')} style={{ width: 'auto', padding: '2px 8px', fontSize: 12 }}>
                    {SUBJECTS[k]?.icon} {SUBJECTS[k]?.name || k}
                  </button>
                );
              })}
            </div>
            <div className="fx-nest-label">Pendant une question, l'objet ajoute un bouton « 🔄 Changer » qui relance la question sur :</div>
            <div className="fx-sentence">
              <SubjectSelect value={a.subject || 'same'} onChange={(v) => setA({ ...a, subject: v })}
                allowRandomChoices={false}
                extra={<><option value="same">le même thème (autre question)</option><option value="choose">un thème au choix</option></>} />
              <RerollChance a={a} onChange={setA} />
            </div>
          </>
        );
      })()}
    </div>
  );
}
