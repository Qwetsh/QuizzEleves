/* BESPIN, LA CITÉ DES NUAGES : une grande soucoupe blanche posée sur une tige au-dessus d'une mer de nuages roses et pêche, ses tours au milieu,
   sa couronne de fenêtres allumées ; deux petits nuages-volants rouges à double nacelle en font le tour. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, trajet, phase } from './communs.js';
const BLANCC = '#f1ece6', GRISC = '#b8b4b8', ROSE = '#ffb9a6', PECHE = '#ffd3ae';
/* Une touffe de nuage : boules douces groupées */
export function nuage(k, x, y, z, s = 1, g = 0) { for (let i = 0; i < 6; i++) { const a = i * 2.4 + g, d = i ? .55 * s : 0; k.boule('lisse', i % 2 ? ROSE : PECHE, s * (.62 - .05 * i), x + cos(a) * d, y + .1 * s * (i % 3), z + sin(a) * d * .7, { sy: .62, n: 12 }); } }
export function cite(k, T) {
  /* la tige, qui sort de la mer de nuages, et la grande soucoupe */
  k.tour('platre', GRISC, [[.18, 0], [.42, .5], [.34, 1.4], [.3, 2.3], [.55, 2.9], [1.3, 3.25], [.01, 3.26]], 18); k.tour('platre', BLANCC, [[1.25, 3.2], [2.5, 3.52], [2.78, 3.72], [2.62, 3.9], [1.9, 4.05], [.01, 4.1]], 36);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.dans(cos(a) * 2.68, 3.62, sin(a) * 2.68, -a, 1, () => bx(k, 'platre', GRISC, .14, .2, .5, 0, 0, 0)); }
  lum(k, 1.9, () => { k.tore('lumineux', '#ffe6b0', 2.72, .035, 0, 3.78, 0, { rx: PI / 2, n: 64 }); k.tore('lumineux', '#ffd6a0', 2.2, .03, 0, 3.93, 0, { rx: PI / 2, n: 56 }); });
  /* les tours du centre et la couronne de petits bâtiments */
  k.tour('platre', BLANCC, [[.75, 4.05], [.6, 4.6], [.5, 5.2], [.32, 5.5], [.01, 5.6]], 20); k.cyl('platre', GRISC, .85, .85, .12, 20, 0, 4.55, 0); barre(k, 'metal', '#9aa0a8', [0, 5.5, 0], [0, 6.3, 0], .05); lum(k, 2.4, () => { perle(k, 'lumineux', '#ff6a4a', .06, 0, 6.32, 0); k.tore('lumineux', '#ffe6b0', .66, .03, 0, 4.85, 0, { rx: PI / 2, n: 30 }); });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, r = 1.55 + .25 * (i % 2), h = .35 + .25 * (i % 3); k.cyl('platre', i % 3 ? BLANCC : '#e4ddd6', .22, .26, h, 12, cos(a) * r, 4.0, sin(a) * r); k.dome('platre', BLANCC, .22, cos(a) * r, 4.0 + h, sin(a) * r, { n: 12, sy: .6 }); lum(k, 2, () => perle(k, 'lumineux', '#ffe6b0', .05, cos(a) * (r + .23), 4.0 + h * .6, sin(a) * (r + .23))); }
  /* la mer de nuages, au pied de la tige */
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .4, r = 1.3 + .9 * (i % 2); nuage(k, cos(a) * r, .2 + .25 * (i % 3), sin(a) * r * .8, .9 + .25 * (i % 2), i); }
  /* les nuages-volants */
  const o = T.ici(k), voie = trajet(Array.from({ length: 8 }, (_, i) => { const a = -i / 8 * TAU; return [cos(a) * 3.7, 3.2 + .6 * sin(a * 2), sin(a) * 2.9]; }));
  const C = [0, .5].map(d => ({ d, p: T.piece(o, q => { for (const v of [-1, 1]) { q.boule('lisse', '#d0482e', .2, v * .22, 0, 0, { sz: 1.9, n: 12 }); lum(q, 2, () => perle(q, 'lumineux', '#ffd080', .07, v * .22, 0, -.36)); } bx(q, 'lisse', '#7a2a1e', .3, .06, .16, 0, -.03, 0); q.boule('verre', '#c9e4ff', .08, -.22, .1, .2, { n: 8 }); }, {}) }));
  T.anime(t => C.forEach(({ d, p }) => { voie(phase(t, 14, d), p); p.rotation.z = .35; }));
}
