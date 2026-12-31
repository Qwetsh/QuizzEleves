/* LA FLORE DU TOUR DU MONDE : chaque région a ses arbres. Palmiers de Rio et d'Inde, cyprès d'Italie, sapins et bouleaux de la Russie enneigée, pins de la côte suédoise,
   cerisiers en fleurs du Japon, jungle d'Angkor, buissons secs du Sahel et du bush. Tout est semé en quelques maillages partagés. */
import { semer, points, modele, fleurs } from '../../socle/index.js';
import { allege } from './communs.js';
import { zRoute } from './plan.js';
const rond = (x, z, a, b, r) => Math.max(0, 1 - Math.hypot(x - a, (z - b) * 1.2) / r);
export function flore(ile) {
  const n = f => Math.round(allege() ? f * .55 : f), S = (nom, v, o) => semer(ile, modele(nom, v), points(ile, o));
  S('palmier', 0, { n: n(16), s: [.7, 1.05], ecart: 1.0, graine: 3, zone: (x, z) => Math.max(rond(x, z, -17.6, 5.2, 4.2), rond(x, z, 6.9, 8.3, 6) * (z > 10.4 || z < 5.2 ? 1 : 0), rond(x, z, -9.8, 9.8, 2.8) * .7, rond(x, z, 12.6, 4.8, 3.2)) });
  S('palmier', 1, { n: n(10), s: [.6, .9], ecart: 1.0, graine: 4, zone: (x, z) => Math.max(rond(x, z, 12.4, 4.6, 3.6), rond(x, z, -1.4, 2.4, 2.2)) });
  S('cypres', 0, { n: n(18), s: [.7, 1.0], ecart: .8, graine: 5, zone: (x, z) => (x > -10 && x < 1.5 && z < zRoute(x) - 1.2 && z > -9.6 ? .9 : 0) });
  S('sapin', 0, { n: n(22), s: [.6, 1.0], ecart: .9, graine: 6, zone: (x, z) => (z < -8.6 && x > -4.5 && x < 12 ? .9 : 0) + (x < -12 && z < -8.2 ? .8 : 0) });
  S('bouleau', 0, { n: n(10), s: [.65, .95], ecart: .9, graine: 7, zone: (x, z) => (z < -7.8 && x > 3.4 && x < 10.5 ? .8 : 0) });
  S('cerisier', 0, { n: n(12), s: [.6, .9], ecart: 1.0, graine: 8, zone: (x, z) => Math.max(rond(x, z, 17.8, 1.4, 3.6) * (z > zRoute(x) + 1.2 || z < zRoute(x) - 1.2 ? 1 : 0), rond(x, z, 17.2, -9.6, 3)) });
  S('buisson', 0, { n: n(40), s: [.5, .85], ecart: .6, graine: 9, zone: (x, z) => Math.max(rond(x, z, -9.2, 7.4, 5), rond(x, z, 15.9, 7.2, 3.8), rond(x, z, -.5, 9.6, 3.6) * .7) });
  S('fougere', 0, { n: n(30), s: [.7, 1.1], ecart: .5, graine: 10, zone: (x, z) => Math.max(rond(x, z, 12.5, 4.6, 3.4), rond(x, z, -18.0, 5.6, 3.8), rond(x, z, 12.6, -9.7, 2.4)) });
  fleurs(ile, { n: n(200), couleurs: ['#ff4f9a', '#ffd23a', '#ff7a2a', '#8a5cff', '#f4f1ea', '#2ec4e6'], graine: 11, zone: (x, z) => z > -8 && Math.abs(z - zRoute(x)) > 1.3 ? .7 : 0, s: [.6, 1.0] });
}
