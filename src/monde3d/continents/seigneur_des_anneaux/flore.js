/* LA FLORE : pommiers, chênes et fleurs partout dans la Comté ; sapins au pied de la montagne ; la forêt des arbres qui marchent derrière Isengard ;
   arbres morts et noirs au Mordor. */
import { semer, modele, fleurs } from '../../socle/index.js';
import { allege } from './communs.js';
const ARBRES = { pommier: [[-21.0, -1.6, .55], [-17.4, -1.1, .5], [-13.3, -1.9, .45], [-17.0, 2.6, .45], [-21.3, 2.5, .45]], chene: [[-17.3, -8.4, .8], [-19.8, -6.4, .7], [-13.0, 3.2, .6], [-8.6, 12.0, .75], [-10.0, 10.6, .7], [-7.4, 12.9, .6], [-3.0, 12.4, .7], [-4.4, 13.2, .55]],
  sapin: [[-13.9, -10.0, .75], [-6.6, -11.6, .8], [-12.9, -11.6, .7], [-7.8, -4.8, .55], [-14.6, -8.2, .6]],
  mort: [[15.9, 2.4, .6], [19.4, 7.0, .55], [15.8, -8.9, .6], [21.0, 1.6, .5], [16.0, 6.4, .5], [19.9, -6.8, .55]] };
export function arbres(ile) { for (const [e, L] of Object.entries(ARBRES)) { const P = L.filter(([x, z]) => ile.dedans(x, z) > .03 && ile.route.dist(x, z) > 1.5); P.forEach(([x, z]) => ile.reserver(x, z, .45)); semer(ile, modele(e, 0), P.map(([x, z, s], i) => ({ x, z, s, ry: i * 2.3 + x })), { enfonce: .04 }); } }
export function semis(ile) {
  const g = (c, zone, graine, n) => fleurs(ile, { n: allege() ? n >> 1 : n, couleurs: c, graine, zone }); g(['#ff5c9a', '#ffd23a', '#ffffff', '#c05aff', '#ff7a2a'], (x, z) => x < -13 ? 1 : x > 3.5 && x < 11 && z > 4 ? .5 : 0, 6, 400);
}
