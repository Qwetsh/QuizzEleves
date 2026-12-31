/* LE BORD DE L'ÎLE, CÔTÉ JOUEURS : rien de haut pour ne rien cacher ; des chevalets de trottoir en bois, une affiche sur chaque face,
   et des affiches tombées dans l'herbe, comme emportées par le vent depuis les colonnes. Repère : chaque objet est posé par le fichier principal. */
import { PI, bx, affiche, parTerre, rouleau, PAPIER } from './communs.js';
import { DESSINS } from './boulevard.js';
/* Chevalet en A, une affiche devant et une derrière */
export function chevalet(k, avant, arriere) { for (const [v, d] of [[1, avant], [-1, arriere]]) k.dans(0, 0, v * .17, v > 0 ? 0 : PI, 1, () => { k.pousse(0, 0, 0, 0, 1, -.18); bx(k, 'bois', '#9a6a3a', .62, .92, .04, 0, 0, 0); k.dans(0, .5, .025, 0, 1, () => affiche(k, .52, .74, DESSINS[d], { marge: .03 })); k.tire(); }); bx(k, 'bois', '#7a5430', .5, .04, .3, 0, .38, 0); }
/* Une affiche tombée à plat dans l'herbe */
export function tombee(k, d, ry) { k.dans(0, 0, 0, ry, 1, () => { parTerre(k, .75, 1.05, DESSINS[d], { y: .02 }); }); }
export const DEVANT = [[-8.2, 9.3, 'chevalet', 'mars', 'geai', .3], [-1.6, 9.9, 'chevalet', 'lapin', 'robot', -.2], [4.9, 10.4, 'chevalet', 'rapsodie', 'pomme', .15], [11.2, 9.0, 'chevalet', 'noirs', 'dedale', -.3],
  [-6.3, 11.2, 'tombee', 'chocolat', .7], [-14.4, 9.0, 'tombee', 'spartiate', -.4], [2.4, 11.6, 'tombee', 'gravite', 1.9], [8.6, 11.4, 'tombee', 'legende', -1.1], [15.6, 8.4, 'tombee', 'geai', .5], [-3.6, 12.2, 'rouleaux']];
export function poser(k, [, , quoi, a, b, ry]) { if (quoi === 'chevalet') k.dans(0, 0, 0, ry, 1, () => chevalet(k, a, b)); else if (quoi === 'tombee') tombee(k, a, b); else for (let i = 0; i < 3; i++) rouleau(k, i * .2, i === 2 ? .13 : 0, i === 2 ? .1 : i * .2, .85, PAPIER, ['#ff5a5a', '#5a8aff', '#ffd23a'][i], .4); }
