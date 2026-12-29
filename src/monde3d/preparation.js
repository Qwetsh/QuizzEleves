// PRÉPARATION À L'AVANCE DU PLATEAU, morceau par morceau, dans les moments où personne ne touche l'écran.
//  1) reserver() : dans la chambre, le plateau n'est pas encore tiré, mais on connaît les thèmes posés. On fabrique
//     le ciel et les îles qui serviront sans doute ;
//  2) preparer() : le plateau est connu dès le choix des pouvoirs (ou par la sauvegarde). On assemble le monde, en
//     reprenant les îles de la réserve ;
//  3) prendre() : la partie s'ouvre sur un monde prêt ou presque.
import { SUBJECTS } from '../data/subjects';
import { travail3d } from '../logic/affichage';
import { eclaircir } from './couleurs';
import { signature } from './plan';
import { modelesDe } from './anticiper';
import { planDe } from './usePlan';
import { premiersObjets } from './menus/avance';
import { pourScene } from './pourScene';
import { fabriquer } from './page/atelier';
import { preparerVolutes } from './socle/effets';

export const couleurDe = (sujet) => (SUBJECTS[sujet]?.color ? eclaircir(SUBJECTS[sujet].color) : null);
const CALME = 350; // ni clic ni glisser depuis (ms) : la fabrication d'une île fige la page une fraction de seconde
const SOURIS = 32; // une souris qui se promène ne coûte que deux images entre deux morceaux : sinon rien n'avance, et l'attente passe au début de la partie

let enCours = null; let geste = 0; let bouge = 0; // { cle (null : réserve), leger, atelier }
const noter = (e) => { if (e?.type === 'pointermove' && !e.buttons) bouge = performance.now(); else geste = performance.now(); };
const dors = (ms) => new Promise((f) => setTimeout(f, ms));
async function calme() {
  await dors(performance.now() - bouge < CALME ? SOURIS : 16); while (performance.now() - geste < CALME) await dors(60); // 16 ms : l'écran affiché garde une image entre deux morceaux
}
const ecouter = (oui) => { for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) window[oui ? 'addEventListener' : 'removeEventListener'](e, noter, { passive: true, capture: true }); };
window.addEventListener('pagehide', () => travail3d(false));

function ouvrir(cle, leger, o) {
  abandonner(); noter(); ecouter(true);
  try { enCours = { cle, leger, atelier: fabriquer({ leger, couleurDe, L: window.innerWidth, H: window.innerHeight, calme, travail: travail3d, ...o }) }; } catch (e) { console.warn('[monde3d] pas de préparation à l’avance', e); ecouter(false); }
}
const enReserve = (leger) => enCours && enCours.cle === null && enCours.leger === leger && !enCours.atelier.perdu;

/** Le calcul le plus long du ciel et des fumées, par petites tranches, avant toute fabrication. */
export const echauffer = () => preparerVolutes(() => dors(12));
/** Avant le tirage du plateau : le ciel, et les îles de ces thèmes. Peut être rappelé quand le choix change. */
export function reserver(sujets, leger, nbSections) {
  const modeles = modelesDe(sujets, nbSections);
  if (!enReserve(leger)) ouvrir(null, leger, { reserve: true });
  enCours?.atelier.garnir(modeles);
}
/** « Explorer » : la cassette est choisie, on ne fabrique que son île. */
export function reserverIle(modele, leger) { if (!enReserve(leger)) ouvrir(null, leger, { reserve: true }); enCours?.atelier.garnir([modele]); }
/** Le plateau est connu : lance ou termine sa fabrication (sans effet si elle est déjà en route). */
export function preparer(s, leger) {
  const cle = signature(s.board); if (!cle || (enCours?.cle === cle && enCours.leger === leger)) return;
  const plan = planDe(s.board, s.boardSpace, cle); if (!plan) { abandonner(); return; }
  const d = { board: s.board, plan, premiers: premiersObjets(s), equipes: s.teams.map(pourScene) };
  if (enReserve(leger)) { enCours.atelier.livrer(d); enCours.cle = cle; } else ouvrir(cle, leger, d);
}
/** Le plateau s'ouvre : rend l'atelier s'il correspond (la réserve reçoit alors ce plateau), et l'oublie. */
export function prendre(cle, leger, d) {
  const e = enCours; if (!e) return null;
  if (enReserve(leger)) { e.atelier.livrer(d); e.cle = cle; }
  if (e.cle !== cle || e.leger !== leger || e.atelier.perdu) { abandonner(); return null; }
  enCours = null; ecouter(false); return e.atelier;
}
/** Rien de tout cela ne servira : tout est rendu. */
export function abandonner() { if (!enCours) return; const e = enCours; enCours = null; ecouter(false); e.atelier.fermer(); }
export const etat = () => enCours;
