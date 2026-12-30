/* LA FLORE : à l'ouest, bouleaux, saules et cyprès de cinéma muet (modelés verts, rendus gris) ; à l'est, cerisiers roses, érables écarlates et palmiers de studio. Un champ de coquelicots rouge vif borde la route dorée. */
import { semer, points, modele, fleurs, Kit } from '../../socle/index.js';
import { sin, cos, barre, perle, allege } from './communs.js';
import { frontiere } from './plan.js';
const ARBRES = { bouleau: [[-20.4, -1.4, .8], [-14.9, -6.6, .8], [-9.9, -7.2, .7], [-15.0, 4.3, .55]], cypres: [[-15.2, -8.6, .8], [-9.6, -9.6, .85], [-7.2, -10.4, .9], [-16.4, 8.9, .6]], saule: [[-10.4, 5.0, .62]], pin: [[-19.7, -6.4, .8], [-1.6, -11.2, .9]], cerisier: [[4.2, -5.0, .7], [8.2, 4.6, .45], [10.6, 10.4, .55]], erable: [[3.9, -11.0, .85], [13.2, -9.8, .95], [19.9, -3.6, .7]], palmier: [[20.2, -8.0, .85], [2.0, 5.0, .7], [19.8, 1.0, .75], [8.6, 10.9, .6]] };
export function arbres(ile) { for (const [e, L] of Object.entries(ARBRES)) { const P = L.filter(([x, z]) => ile.dedans(x, z) > .03 && ile.route.dist(x, z) > 1.5); P.forEach(([x, z]) => ile.reserver(x, z, .5)); semer(ile, modele(e, 0), P.map(([x, z, s], i) => ({ x, z, s, ry: i * 2.3 + x })), { enfonce: .04 }); } }
/* Un coquelicot : trois tiges, corolles en coupe */
const coquelicot = () => { const k = new Kit(9); k.varie = .08; k.eclat = 1.35; for (const [x, z, h, s] of [[0, 0, .34, 1], [.14, .06, .27, .85], [-.09, .13, .3, .9]]) { barre(k, 'feuille', '#4f9a3a', [x * .6, -.03, z * .6], [x, h, z], .02, 3); for (let i = 0; i < 4; i++) { const a = i * 1.571; k.boule('lisse', i % 2 ? '#ff2a1e' : '#f5180f', .075 * s, x + cos(a) * .045, h + .02, z + sin(a) * .045, { n: 6, sy: .7 }); } perle(k, 'lisse', '#1d1220', .03 * s, x, h + .07 * s, z); } return k.groupe(); };
export function semis(ile) {
  semer(ile, coquelicot(), points(ile, { n: allege() ? 90 : 230, ecart: .27, s: [.75, 1.25], graine: 14, zone: (x, z) => Math.hypot((x - 5.2) / 3.4, (z + 2.4) / 2.6) < 1 && x > frontiere(z) - 1.4 ? 1 : 0 }), { ombre: false });
  const g = (c, zone, graine, n) => fleurs(ile, { n: allege() ? n >> 1 : n, couleurs: c, graine, zone }); g(['#ff5c9a', '#ffd23a', '#ffffff', '#8a5cff', '#ff7a2a'], (x, z) => x > frontiere(z) + .3 ? 1 : 0, 6, 300); g(['#ffffff', '#fff3d0'], (x, z) => x < frontiere(z) && x > -16 ? .8 : 0, 8, 170);
}
