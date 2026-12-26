// PRÉPARATION À L'AVANCE DU PLATEAU : le monde est connu dès le choix des pouvoirs (les règles ont déjà
// tiré le plateau). On le fabrique donc pendant que les équipes choisissent, morceau par morceau, dans
// les moments où personne ne touche l'écran. La partie s'ouvre ensuite sur un monde prêt ou presque.
import { SUBJECTS } from '../data/subjects';
import { eclaircir } from './couleurs';
import { signature } from './plan';
import { planDe } from './usePlan';
import { premiersObjets } from './menus/avance';
import { fabriquer } from './page/atelier';

export const couleurDe = (sujet) => (SUBJECTS[sujet]?.color ? eclaircir(SUBJECTS[sujet].color) : null);
const CALME = 700; // rien touché depuis (ms) : la fabrication d'une île fige la page une fraction de seconde

let enCours = null; let geste = 0;
const noter = () => { geste = performance.now(); };
const dors = (ms) => new Promise((f) => setTimeout(f, ms));
async function calme() {
  await dors(16); while (performance.now() - geste < CALME) await dors(120); // 16 ms : l'écran des pouvoirs garde une image entre deux morceaux
}
const ecouter = (oui) => { for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel']) window[oui ? 'addEventListener' : 'removeEventListener'](e, noter, { passive: true, capture: true }); };

/** Lance la fabrication du plateau de cet état du jeu (sans effet si elle est déjà en route). */
export function preparer(s, leger) {
  const cle = signature(s.board); if (!cle || (enCours?.cle === cle && enCours.leger === leger)) return;
  abandonner(); const plan = planDe(s.board, s.boardSpace, cle); if (!plan) return;
  noter(); ecouter(true);
  try { enCours = { cle, leger, atelier: fabriquer({ board: s.board, plan, couleurDe, leger, premiers: premiersObjets(s), L: window.innerWidth, H: window.innerHeight, calme }) }; } catch (e) { console.warn('[monde3d] pas de préparation à l’avance', e); ecouter(false); }
}
/** Le plateau s'ouvre : rend l'atelier s'il correspond, et l'oublie. */
export function prendre(cle, leger) {
  const e = enCours; if (!e) return null;
  if (e.cle !== cle || e.leger !== leger || e.atelier.perdu) { abandonner(); return null; }
  enCours = null; ecouter(false); return e.atelier;
}
/** On a quitté le choix des pouvoirs sans jouer : tout est rendu. */
export function abandonner() { if (!enCours) return; const e = enCours; enCours = null; ecouter(false); e.atelier.fermer(); }
export const etat = () => enCours;
