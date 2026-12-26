// Logique de l'atelier de forge, commune aux deux habillages (fenêtre classique et forge du
// Monde 3D) : équipe concernée, dé, réserve, vitrine, achat, pose, textes d'une face.
// Les gestes (glisser, survol, animation) restent à chaque habillage.
//
// `dock` (jeu en ligne) : atelier PRIVÉ de MON équipe (dock.teamIdx) — achat et pose
// partent en intents `buyFace` / `forgeFace` (dock.dispatch). Sans `dock` : équipe active,
// actions directes du store.
import { useGameStore } from '../../store/gameStore';
import { tFor } from '../../i18n';
import { FORGE } from '../../logic/balanceConfig';
import { getDieFaces, isFaceForged, clampFaceValue, faceSig } from '../../logic/forge';
import { faceEffectDescriptions, faceColor, FACE_STOCK_MAX } from '../../logic/forgeEffects';
import { soundClick, soundCast } from '../../logic/sounds';

// Numéro du dé (1→6) où se pose une face de la réserve ou de la vitrine : c'est le SEUL
// permis. Une vieille face sans numéro se pose sur le 1.
export const numeroCible = (face) => face?.slot || 1;

// Pourquoi l'équipe ne peut pas acheter cette face : null (elle peut) | 'or' | 'reserve'.
// Mêmes conditions que `buyFace` dans le store, qui refuse sans rien dire.
export function refusAchat(team, face) {
  if ((team?.money ?? 0) < (face?.price || 0)) return 'or';
  if ((team?.faceStock || []).length >= FACE_STOCK_MAX) return 'reserve';
  return null;
}

// Nom et rareté d'une face. Le store les oublie à l'achat (une face possédée = valeur,
// effets, numéro) : on la retrouve dans le catalogue par sa clé, sinon par son contenu.
// null si elle n'y est pas (face d'origine, catalogue modifié depuis l'achat).
export function identiteFace(face, numero, en = false) {
  if (!face) return null;
  const sig = faceSig(face);
  const c = (FORGE.catalog || []).find((f) => f && (face.key ? f.key === face.key : f.slot === numero && faceSig(f) === sig));
  return c ? { cle: c.key, nom: (en && c.name_en) || c.name, rarete: c.rarity || 'commun' } : null;
}

// Tout ce qu'on peut lire sur une face. `effets` : [{ name, icon, family, what, when }].
export function ficheFace(face, en = false) {
  const T = tFor(en);
  const effets = faceEffectDescriptions(face, en);
  const pas = clampFaceValue(face?.value);
  return {
    effets, pas, couleur: faceColor(face),
    titre: effets.length ? effets.map((d) => `${d.icon} ${d.name}`).join(' · ') : T('mobile.forgeNoEffect'),
    deplacement: pas > 0 ? T('mobile.forgeMove', { n: pas, s: pas > 1 ? 's' : '' }) : T('mobile.forgeMoveSafe'),
  };
}

export function useForge(dock = null) {
  const showForgeState = useGameStore((s) => s.showForge);
  const closeForge = useGameStore((s) => s.closeForge);
  const buyFaceStore = useGameStore((s) => s.buyFace);
  const forgeFaceStore = useGameStore((s) => s.forgeFace);
  const vitrine = useGameStore((s) => s.shopFaceStock) || [];
  const teamActive = useGameStore((s) => s.teams[s.currentTeam]);
  const teamDock = useGameStore((s) => (dock ? s.teams[dock.teamIdx] : null));
  const en = useGameStore((s) => s.englishMode);

  const team = dock ? teamDock : teamActive;
  const faces = getDieFaces(team);
  const reserve = team?.faceStock || [];

  // Achète la face `i` de la vitrine. À n'appeler que si refusAchat() rend null : sinon le
  // store ne fait rien. La face achetée est aussitôt remplacée, au même emplacement.
  const acheter = (i) => {
    soundClick();
    if (dock) dock.dispatch('buyFace', { faceIndex: i });
    else buyFaceStore(i);
  };

  // Pose une face de la réserve sur SON numéro ; la face qui s'y trouvait est perdue. Rend
  // de quoi jouer l'animation, ou null si la face n'est plus là. `son: false` : l'habillage
  // sonorise lui-même. La cérémonie plein écran du tableau est toujours sautée.
  const forger = (stockIndex, { son = true } = {}) => {
    const f = reserve[stockIndex]; if (!f) return null;
    const slot = numeroCible(f) - 1;
    if (son) { try { soundCast(); } catch { /* audio indispo */ } }
    if (dock) dock.dispatch('forgeFace', { slotIndex: slot, stockIndex });
    else forgeFaceStore(slot, stockIndex, undefined, true);
    return { slot, oldFace: isFaceForged(faces[slot]) ? faces[slot] : null, newFace: f };
  };

  return {
    ouvert: !!((dock ? dock.open : showForgeState) && team),
    fermer: dock ? dock.onClose : closeForge,
    team, en, T: tFor(en),
    or: team?.money ?? 0,
    faces, reserve, vitrine, reserveMax: FACE_STOCK_MAX,
    acheter, forger,
  };
}
