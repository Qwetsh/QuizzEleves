// Règles de la table des sorts, communes au téléphone, à la fenêtre classique et à la tour du Monde 3D :
// magie disponible, sort reconnu, et ce qui empêche d'incanter. Le jeu (castSpellFor) reste l'autorité.
// SECRET : un sort que l'équipe ne connaît pas n'est jamais signalé (`connu` faux, comme une suite sans effet).
import { MAGIC } from './balanceConfig.js';
import { matchSpell } from '../data/spells.js';

export const RUNES_MAX = 4;

// Magie du moment, calculée sur place depuis { stored, lastTs, regenPerMin, max }.
export function magieDuMoment(m, now = Date.now()) {
  if (!m || typeof m.stored !== 'number') return 0;
  const parMin = m.regenPerMin || 0;
  return Math.max(0, Math.min(m.max || 0, m.stored + (Math.max(0, now - (m.lastTs || now)) / 60000) * parMin));
}

// Attente avant le prochain sort de l'équipe, en ms.
export const attenteSort = (magic, now = Date.now()) => Math.max(0, (magic?.lastCastAt || 0) + (MAGIC.castCooldownMs || 0) - now);

// Ce que vaut la suite de runes posée. `blocage`, la raison la plus pressante d'abord :
// 'verrou' | 'attente' | 'runes' | 'magie' | 'cible' | 'face' | null (on peut incanter).
export function lireSuite({ seq = [], magic, knownSpells = [], target = null, face = null, locked = false, now = Date.now() }) {
  const trouve = seq.length ? matchSpell(seq) : null;
  const connu = !!trouve && knownSpells.includes(trouve.key);
  const sort = connu ? trouve : null;
  const cout = sort ? (sort.cost || 0) : (MAGIC.fizzleCost || 0);
  const attente = attenteSort(magic, now);
  const blocage = locked ? 'verrou'
    : attente > 0 ? 'attente'
    : seq.length < 2 ? 'runes'
    : magieDuMoment(magic, now) < cout ? 'magie'
    : sort?.targeted && target == null ? 'cible'
    : sort?.facePick && face == null ? 'face'
    : null;
  return { sort, connu, cout, attente, blocage };
}

// Ce que l'on envoie au jeu.
export const demandeSort = ({ sort, seq, target = null, face = null }) => ({
  runes: seq,
  ...(sort?.targeted && target != null ? { target } : {}),
  ...(sort?.facePick && face != null ? { face } : {}),
});
