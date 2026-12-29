// Bien avant d'ouvrir le plateau : l'équipe d'arrière-plan (page/equipe.js) calcule les îles que l'on
// va sans doute demander. Rien de lourd n'est chargé dans la page, qui reste libre ; l'atelier
// (page/atelier.js) retrouvera ces calculs en commandant les mêmes îles.
import { continentDe } from '../logic/mapComposer';
import { ilotsDe, modelesProbables, signature, RAYON } from './plan';
import { planDe } from './usePlan';
import { anticiper } from './page/equipe';

/** Une partie enregistrée : tout est connu. */
export function anticiperPartie(s, leger) {
  const plan = planDe(s.board, s.boardSpace, signature(s.board)); if (plan) anticiper(plan.iles.map((i) => i.modele), ilotsDe(plan, s.board), leger);
}
export const modelesDe = (sujets, nbSections) => modelesProbables(sujets.map((s) => (continentDe(s).img || s).replace(/^cont-/, '')), nbSections);
/** « Explorer » : une île seule. */
export function anticiperIle(modele, leger) { anticiper([modele], [], leger); }
/** Un duel du menu : deux îles, d'après son thème (devStartFight). */
export function anticiperDuel(sujet, leger) { anticiper(modelesDe([sujet, sujet], 1), Array.from({ length: 6 }, (_, i) => [i + 1, RAYON.ilot]), leger); }
