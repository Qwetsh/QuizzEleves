/* LA LÓRIEN, argent et or : les mallorns géants aux troncs d'argent et aux couronnes d'or, leurs flets blancs à mi-hauteur, l'escalier qui tourne autour du tronc, des lanternes pâles.
   Au pied des arbres, le Miroir de Galadriel : une vasque d'argent sur son pied, l'eau qui luit ; la Dame en blanc, nimbée de lumière, regarde le porteur se pencher vers l'eau. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, HEROS } from './communs.js';
import { feuillage } from '../../socle/index.js';
import { tronc } from './communs.js';
import { tdMallorn, tdMiroir } from './maquette.js';
const ARGENT = '#dcdad2', OR = '#f2c040', OR2 = '#e8a830';
/* Un mallorn ; repère : le pied ; h = hauteur du tronc */
export function mallorn(k, h = 4, { flet = .55, graine = 1 } = {}) {
  tronc(k, ARGENT, [[0, -.2, 0], [.06, h * .4, .02], [-.04, h * .75, -.03], [0, h, 0]], .32, .12, { n: 6, cotes: 8, pied: 1.1 });
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + graine, y = h * (.62 + .1 * (i % 2)); tronc(k, ARGENT, [[0, y, 0], [cos(a) * .5, y + .35, sin(a) * .5], [cos(a) * 1.0, y + .55, sin(a) * 1.0]], .09, .035, { n: 3, cotes: 5 }); }
  const e = .55 + h * .1; for (const [x, y, z, r, q] of [[0, h + .3, 0, 1.1, graine], [.85, h * .84, .3, .75, graine + 1], [-.8, h * .87, -.2, .8, graine + 2], [.1, h * .8, .85, .65, graine + 3]]) feuillage(k, q % 2 ? OR : OR2, r * e, x * e, y, z * e, q, { leger: true, sy: .7 });
  const yf = h * flet; k.cyl('lisse', '#f4f2ea', .78, .72, .06, 14, 0, yf, 0); k.tore('lisse', '#f4f2ea', .74, .02, 0, yf + .22, 0, { rx: PI / 2, n: 18 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; barre(k, 'lisse', '#f4f2ea', [cos(a) * .74, yf, sin(a) * .74], [cos(a) * .74, yf + .22, sin(a) * .74], .02); }
  const n = Math.round(yf / .1); for (let i = 0; i < n; i++) { const a = i * .42 + graine, y = yf * i / n; bx(k, 'lisse', '#ece6d6', .24, .03, .11, cos(a) * .4, y, sin(a) * .4, -a); } k.tube('lisse', '#f4f0e4', Array.from({ length: n + 1 }, (_, i) => { const a = i * .42 + graine; return [cos(a) * .53, yf * i / n + .2, sin(a) * .53]; }), .012, n * 2, 4);
  lum(k, 2.2, q => { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; perle(q, 'lumineux', '#e8f4ff', .045, cos(a) * .7, yf + .12, sin(a) * .7); } }); tdMallorn(k, h, yf, graine, n);
}
/* Le Miroir ; repère : la vasque */
export function miroir(k, T) {
  k.cyl('pierre', '#e8e4d8', 1.0, 1.05, .05, 20); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .5; k.cyl('pierre', '#e0dccf', .05, .06, .35, 6, cos(a) * .9, .05, sin(a) * .9); }
  k.tour('metal', '#d8dce4', [[.06, 0], [.08, .1], [.05, .32], [.12, .42], [.32, .5], [.34, .56], [.3, .54], [.1, .48]], 16); lum(k, 2, q => q.cyl('lumineux', '#cfe8ff', .29, .29, .01, 16, 0, .53, 0));
  const R = T.ici(k), G = acteur(T, R, { x: 0, z: -.55, s: HEROS.galadriel[0] }, HEROS.galadriel[1], 'd'), F = acteur(T, R, { x: .1, z: .48, ry: PI, s: HEROS.frodon[0] }, HEROS.frodon[1]);
  T.anime(t => { G.d.rotation.set(-1.0 + .25 * sin(t * .6), 0, .25); F.corps.rotation.x = .25 + .06 * sin(t * .8); }); tdMiroir(k);
}
