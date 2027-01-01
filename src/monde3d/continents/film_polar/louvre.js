/* DA VINCI CODE : la pyramide de verre du Louvre, allumée de l'intérieur, son treillis de losanges et ses bassins triangulaires. Devant, le conservateur gît bras en croix au milieu d'un cercle et d'un carré tracés à la craie,
   comme l'homme de Vitruve, derrière le ruban jaune de la police. Repère : le centre de la pyramide, face à +z. */
import { PI, bx, barre, lum, equipier, dalle } from './communs.js';
const B = 1.15, HP = 1.5, TREILLIS = '#3a3e52';
export function louvre(k) {
  dalle(k, 'platre', '#c9c4d4', [[-2.0, -1.9], [2.0, -1.9], [2.0, 2.9], [-2.0, 2.9]], .06, .06);
  lum(k, .95, q => q.cone('lumineux', '#ffe8b4', B * Math.SQRT2, HP, 4, 0, .06, 0, { ry: PI / 4 }));
  for (let f = 0; f < 4; f++) { k.pousse(0, .06, 0, f * PI / 2); const P = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), B1 = [-B, 0, B + .012], B2 = [B, 0, B + .012], A = [0, HP + .01, .01], n = 6, trait = (a, d, s) => barre(k, 'metal', TREILLIS, a, a.map((v, i) => v + d[i] * s), .022), d1 = A.map((v, i) => v - B1[i]), d2 = A.map((v, i) => v - B2[i]);
    for (let j = 0; j <= n; j++) { const p = P(B1, B2, j / n); if (j < n) trait(p, d1, 1 - j / n); if (j) trait(p, d2, j / n); }
    for (let i = 1; i < 4; i++) barre(k, 'metal', TREILLIS, P(B1, A, i / 4), P(B2, A, i / 4), .028); barre(k, 'metal', TREILLIS, B1, A, .05); bx(k, 'metal', TREILLIS, 2 * B, .06, .06, 0, 0, B); k.tire(); }
  /* les bassins */
  for (const v of [-1, 1]) { dalle(k, 'pierre', '#9a96aa', [[v * 1.5, -.5], [v * 1.95, -.5], [v * 1.95, 1.5]], .12, .1); dalle(k, 'lisse', '#1e3a7a', [[v * 1.56, -.4], [v * 1.88, -.4], [v * 1.88, 1.15]], .02, .13); }
  /* le conservateur à la Vitruve, la craie, le ruban */
  k.dans(.2, .07, 1.95, PI / 2 - .25, 1, () => { k.tore('lisse', '#f6f6f0', .62, .018, 0, .005, 0, { rx: PI / 2, n: 36 }); for (const [l, x, z, r] of [[1.1, 0, -.55, 0], [1.1, 0, .55, 0], [1.1, -.55, 0, PI / 2], [1.1, .55, 0, PI / 2]]) bx(k, 'lisse', '#f6f6f0', l, .01, .03, x, 0, z, r);
    k.pousse(0, .06, .5, 0, 1, -PI / 2); equipier(k, 0, 0, 0, 0, { haut: '#3a3a4a', veste: '#2a2a36', bas: '#2a2a36', p: 2, ch: 5, noeud: '#7a2a3a', g: [[.3, .7, 0], [.5, .71, 0]], d: [[.3, .7, 0], [.5, .71, 0]] }); k.tire(); });
  const pieux = [[-.9, 1.1], [1.3, 1.0], [1.4, 2.8], [-1.0, 2.8]]; pieux.forEach(([x, z], i) => { barre(k, 'metal', '#d8dbe4', [x, .06, z], [x, .62, z], .04); const [a, b] = pieux[(i + 1) % 4], l = Math.hypot(a - x, b - z), ry = -Math.atan2(b - z, a - x); k.dans((x + a) / 2, .55, (z + b) / 2, ry, 1, () => { bx(k, 'lisse', '#ffd21a', l, .07, .01, 0, 0, 0); for (let s = 0; s < l / .2 - 1; s++) bx(k, 'lisse', '#16151c', .07, .07, .012, -l / 2 + .15 + s * .2, 0, 0, 0, 0, .6); }); });
}
