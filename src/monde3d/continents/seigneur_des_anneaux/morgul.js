/* MINAS MORGUL ET CIRITH UNGOL : la cité morte sur son rocher, basse, sa tour effilée aux fenêtres vert pâle, qui lance vers le ciel un faisceau vert ; le pont aux fleurs blafardes.
   Plus loin, l'escalier taillé qui grimpe en lacets la falaise du col. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, faisceaux } from './communs.js';
import { tdMorgul } from './maquette.js';
const PM = '#3a4242', PM2 = '#2c3434', VERTM = '#8affa8';
/* La cité ; repère : le haut du rocher */
export function morgul(k, T) {
  k.roc('roche', '#3a3a40', .95, 0, -.45, 0, 6, { sy: .6 }); for (let i = 0; i < 14; i++) { const a = (i + .5) / 14 * TAU; k.dans(cos(a) * .82, 0, sin(a) * .82, -a + PI / 2, 1, () => { bx(k, 'pierre', PM, .4, .7, .16, 0, -.4, 0); bx(k, 'pierre', PM2, .12, .1, .17, -.12, .3, 0); bx(k, 'pierre', PM2, .12, .1, .17, .12, .3, 0); }); } for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; k.cyl('pierre', PM2, .12, .14, .95, 6, cos(a) * .85, -.4, sin(a) * .85); k.cone('pierre', PM, .15, .3, 6, cos(a) * .85, .55, sin(a) * .85); }
  k.tour('pierre', PM2, [[.34, -.05], [.3, .5], [.24, 1.1], [.19, 1.45], [.26, 1.55], [.22, 1.7], [.06, 2.05], [.02, 2.2]], 8); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.cone('pierre', PM, .035, .22, 4, cos(a) * .25, 1.65, sin(a) * .25, { rx: sin(a) * .5, rz: -cos(a) * .5 }); }
  for (const [x, z, ry] of [[-.45, .3, .4], [.42, .4, -.3], [.1, -.45, 0]]) k.dans(x, -.05, z, ry, 1, () => { bx(k, 'pierre', PM, .3, .4, .28, 0, 0, 0); k.prisme('bois', PM2, .34, .18, .32, 0, .4, 0); });
  lum(k, 2.2, q => { for (let i = 0; i < 7; i++) { const a = i * 1.9, y = .3 + i * .2; bx(q, 'lumineux', VERTM, .05, .08, .02, sin(a) * (.31 - y * .06), y, cos(a) * (.31 - y * .06), a); } for (const [x, z] of [[-.45, .45], [.42, .55], [.1, -.3]]) bx(q, 'lumineux', VERTM, .06, .08, .02, x, .15, z); });
  /* le pont et ses fleurs pâles, vers +z */
  for (let i = 0; i < 6; i++) { const u = i / 5; bx(k, 'pierre', PM, .3, .06, .3, 0, -.35 - .25 * u + .12 * sin(PI * u), .95 + u * 1.2); } lum(k, 1.4, q => { for (let i = 0; i < 10; i++) perle(q, 'lumineux', '#e0fff0', .035, (i % 2 ? .18 : -.18), -.25 - .02 * i + .1 * sin(PI * i / 9), 1.0 + i * .12); });
  const R = T.ici(k), F = T.noeud(R); F.position.y = 2.1; F.add(faisceaux([[[0, 0, 0], [0, 4.5, 0], .45, VERTM, .7, .07]])); T.anime(t => { F.scale.set(.8 + .3 * sin(t * 2.3), 1, .8 + .3 * sin(t * 2.3)); }); tdMorgul(k);
}
/* L'escalier taillé : des marches de pierre qui suivent les points [x, z] et le relief ; repère : l'île */
export function escalier(k, ile, P) { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .16), ry = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let j = 0; j < n; j++) { const u = j / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; bx(k, 'pierre', '#5a5458', .34, .1, .14, x, ile.hauteur(x, z) - .04, z, ry); } } }
