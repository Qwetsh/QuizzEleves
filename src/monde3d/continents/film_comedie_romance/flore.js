/* LA FLORE : à l'ouest, sous le crépuscule, des jacarandas mauves et des cerisiers roses, des réverbères allumés le long de la route ; au pied des sommets, des sapins ;
   à l'est, en plein soleil, de grands arbres ronds bien verts, des cyprès autour de la chapelle grecque, et partout des fleurs de toutes les couleurs.
   Les arbres sont modelés dans le kit de l'île (et non semés à part) : ils ne coûtent aucun appel de dessin de plus. */
import { fleurs, feuillage, ESSENCES } from '../../socle/index.js';
import { barre, allege, bec, arbreRond } from './communs.js';
/* Jacaranda : tronc noueux, grosses touffes mauves */
const jacaranda = (k, v) => { barre(k, 'ecorce', '#4a3428', [0, -.2, 0], [.1, .9, 0], .17, 7, .1); barre(k, 'ecorce', '#4a3428', [.08, .7, 0], [-.5, 1.3, .1], .08, 6, .05); barre(k, 'ecorce', '#4a3428', [.08, .7, 0], [.6, 1.25, -.1], .08, 6, .05);
  for (const [x, y, z, r, c] of [[0, 1.55, 0, .75, '#9a64e0'], [-.55, 1.35, .15, .55, '#b38af0'], [.62, 1.3, -.1, .55, '#8a56d0'], [.1, 1.25, .45, .45, '#c4a0f8'], [-.1, 1.95, -.2, .45, '#a874ea']]) feuillage(k, c, r, x, y, z, v + x * 3, { leger: true }); };
const ARBRES = [['jac', -20.3, -1.9, .85], ['jac', -14.4, -3.3, .75], ['jac', -13.0, 4.1, .7], ['jac', -19.9, 2.9, .7], ['jac', -7.0, 4.6, .6], ['jac', -16.6, 8.6, .65], ['cerisier', -11.8, 3.6, .55], ['cerisier', -2.0, 4.4, .55], ['cerisier', -17.5, 9.6, .5],
  ['sapin', -14.3, -8.2, .75], ['sapin', -8.7, -8.9, .75], ['rond', 2.0, -3.9, .75], ['rond', 7.0, -3.7, .8], ['rond', 12.6, -2.4, .7], ['rond', 6.0, -10.6, .8], ['rond', 13.0, 3.3, .7], ['rond', 4.0, 4.3, .65], ['rond', -1.2, -5.2, .55], ['cypres', 21.0, -2.0, .55], ['cypres', 18.4, -2.7, .6], ['cypres', 21.3, -5.2, .5]];
export function arbres(ile, k) {
  ARBRES.forEach(([e, x, z, s], i) => { if (ile.dedans(x, z) < .04 || ile.route.dist(x, z) < 1.7 || !ile.libre(x, z, .4)) return; ile.reserver(x, z, .55); k.dans(x, ile.hauteur(x, z) - .04, z, i * 2.3 + x, s, () => e === 'jac' ? jacaranda(k, i) : e === 'rond' ? arbreRond(k, '#4fae3a', '#7cc84a', 1, i) : ESSENCES[e](k, i % 3)); });
  /* les réverbères des romances, le long de la route à l'ouest */
  for (const [x, z] of [[-20.2, 2.2], [-15.0, 3.2], [-12.6, -1.6], [-7.6, -3.6], [-6.2, .2], [-10.4, -1.4]]) { if (!ile.libre(x, z, .25)) continue; ile.reserver(x, z, .3); bec(k, x, ile.hauteur(x, z) - .03, z, { h: 1.6, e: 1.8 }); }
}
export const semis = ile => fleurs(ile, { n: allege() ? 260 : 520, couleurs: ['#d8a0ff', '#ff8ac8', '#ffffff', '#ffd23a', '#ff5c9a', '#5aa0ff'], graine: 6 });
