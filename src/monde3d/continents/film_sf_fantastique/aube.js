/* L'AUBE DE L'HUMANITÉ : une dalle noire et lisse, haute comme un immeuble, plantée dans le désert, le soleil et un croissant de lune alignés juste au-dessus.
   Une tribu de grands singes la découvre : l'un ose la toucher, les autres trépignent ; le plus malin lance son os vers le ciel… où il devient un vaisseau.
   Repère : le pied du monolithe, face vers +z. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, primate, os, phase, lisse, mix, ROC, ROCF, AMBRE, CYAN } from './communs.js';
const POILS = ['#8a5a3e', '#a0693f', '#75493a', '#b07a48'];
export const SOLEIL_AUBE = [0, 5.75, -1.0], CROISSANT = [0, 8.0, -1.0];
/* Le vaisseau blanc du futur : fuseau, anneau d'habitation, réacteurs */
function navette(q) { q.boule('lisse', '#f4f6fb', .17, 0, 0, .62, { n: 12 }); barre(q, 'lisse', '#dfe5f0', [0, 0, .5], [0, 0, -.5], .1, 8); for (let i = 0; i < 4; i++) bx(q, 'lisse', i % 2 ? '#c8d0e0' : '#f4f6fb', .17, .15, .13, 0, -.075, .28 - i * .2); q.tore('lisse', '#f4f6fb', .3, .035, 0, 0, .02, { n: 20 }); for (const a of [0, PI / 2]) barre(q, 'lisse', '#c8d0e0', [cos(a) * .3, sin(a) * .3, .02], [-cos(a) * .3, -sin(a) * .3, .02], .03); bx(q, 'lisse', '#9aa6c0', .24, .2, .16, 0, -.1, -.56); lum(q, 2.2, () => { for (const v of [-1, 1]) q.cyl('lumineux', CYAN, .045, .03, .05, 8, v * .07, 0, -.66, { rx: PI / 2 }); perle(q, 'lumineux', AMBRE, .035, 0, .03, .78); }); }
export function aube(k, T) {
  bx(k, 'laque', '#0b0b16', 2.3, 5.35, .6, 0, -.1, 0);
  /* pierres au pied et amoncellement où l'on se perche */
  for (const [x, z, r, g, c, sy] of [[-1.7, -.3, .55, 1, ROC, .7], [-2.3, .5, .42, 3, ROCF, .7], [1.75, -.5, .62, 5, ROC, .8], [2.45, .1, .4, 2, ROCF, .6], [-2.6, 1.9, .5, 6, ROC, .55], [2.75, 1.5, .55, 4, ROC, .6], [-.9, -.9, .4, 7, ROCF, .7], [.9, -.95, .5, 8, ROC, .7]]) k.roc('roche', c, r, x, r * .22, z, g, { sy });
  /* le soleil et le croissant : l'alignement */
  lum(k, 2.1, () => k.cyl('lumineux', '#ffd27a', 1.12, 1.12, .06, 44, SOLEIL_AUBE[0], SOLEIL_AUBE[1], SOLEIL_AUBE[2] - .03, { rx: PI / 2 }));
  { const P = []; for (let i = 0; i <= 18; i++) { const a = PI + i / 18 * PI; P.push([cos(a) * .6, sin(a) * .6]); } for (let i = 0; i <= 18; i++) { const a = TAU - i / 18 * PI; P.push([cos(a) * .6, .22 + sin(a) * .52]); } lum(k, 1.5, () => k.plaque('lumineux', '#fff0cf', P, .06, CROISSANT[0], CROISSANT[1], CROISSANT[2])); }
  /* le tas d'os : cage thoracique, crâne à cornes, os épars */
  k.dans(1.7, 0, 1.9, .5, 1, () => { barre(k, 'lisse', '#e6d6b2', [-.55, .1, 0], [.45, .16, 0], .06, 6); for (let i = 0; i < 5; i++) for (const v of [-1, 1]) k.tube('lisse', '#f1e4c4', [[-.4 + i * .17, .13, 0], [-.4 + i * .17, .4, v * .2], [-.38 + i * .17, .3, v * .34], [-.36 + i * .17, .02, v * .32]], .022, 8, 5); k.boule('lisse', '#f1e4c4', .13, .68, .14, 0, { n: 9, sx: 1.5, sy: .8 }); for (const v of [-1, 1]) k.tube('lisse', '#d8c49a', [[.62, .22, v * .08], [.6, .42, v * .24], [.7, .56, v * .3]], .026, 8, 5); });
  for (const [x, z, a, l] of [[.9, 2.6, .4, .4], [-1.0, 2.5, 1.9, .36], [2.4, 2.6, 2.6, .34]]) os(k, x, .05, z, l, .028, { rz: PI / 2, ry: a });
  const R = T.ici(k), S = [];
  /* celui qui touche la pierre : une main sur la dalle */
  const A = T.piece(R, q => primate(q, { c: POILS[0], h: .16, bras: [[[.24, .72, .2], [.12, 1.02, .4]], [[.32, .5, .05], [.36, .28, .12]]] }), { x: -.45, z: .78, ry: PI, s: 1.12 });
  /* les autres : [x, z, tour, taille, poil, pose, vitesse] */
  const P = { leve: [[.32, .86, .1], [.3, 1.18, .16]], sol: [[.3, .46, .14], [.24, .1, .3]], tete: [[.34, .72, .06], [.16, .98, .06]] };
  for (const [x, z, ry, s, p, a, b, v] of [[.75, 1.35, -2.75, 1.0, 1, 'leve', 'leve', 3.1], [-1.7, 1.55, 2.3, .95, 2, 'sol', 'leve', 2.5], [-.35, 2.35, 2.95, .9, 3, 'tete', 'tete', 1.9], [-2.45, 2.75, 2.3, .74, 1, 'leve', 'sol', 3.7]]) S.push([T.piece(R, q => primate(q, { c: POILS[p], bras: [P[a], P[b]] }), { x, z, ry, s }), v, x]);
  const petit = T.piece(R, q => primate(q, { c: POILS[1], assis: true }), { x: -2.62, y: .2, z: 1.85, ry: 2.0, s: .6 });
  /* le lanceur d'os, debout près de la carcasse */
  const L = T.piece(R, q => primate(q, { c: POILS[2], h: .2, bras: [[[.32, .62, .1], [.36, .42, .24]], [[.34, .8, .02], [.3, 1.1, .04]]] }), { x: 1.15, z: 2.75, ry: .15, s: 1.16 }), O = T.piece(R, q => os(q, 0, 0, 0, .56, .045), { x: 1.5, y: 1.4, z: 2.8 }), N = T.piece(R, navette, { s: .001 });
  T.anime(t => {
    A.rotation.x = -.05 + .06 * sin(t * 1.3); A.position.z = .78 + .05 * Math.max(0, sin(t * .7)); for (const [o, v, d] of S) { o.position.y = Math.abs(sin(t * v + d)) * .13; o.rotation.z = .09 * sin(t * v * .5 + d); } petit.rotation.z = .08 * sin(t * 1.4); petit.rotation.x = -.1 + .06 * sin(t * 2.1);
    const u = phase(t, 9), m = u < .3 ? u / .3 : 0; L.rotation.x = u < .04 ? .3 * sin(u / .04 * PI) : -.12 * lisse(0, .1, u) * (u < .62 ? 1 : 0); L.position.y = u < .05 ? .14 * sin(u / .05 * PI) : 0;
    /* l'os monte en tournoyant ; au sommet, il cède la place au vaisseau, qui traverse le ciel et s'éloigne ; un autre os est déjà dans la main */
    const h = 1 - (1 - m) ** 2; if (u < .3) { O.position.set(1.5 + .5 * m, 1.4 + 5.4 * h, 2.8 - .8 * m); O.rotation.set(m * 5, .3, m * 26); O.scale.setScalar(1 + .25 * m); } else { O.position.set(1.5, 1.4, 2.8); O.rotation.set(0, 0, .4 + .12 * sin(t * 6)); O.scale.setScalar(Math.max(.001, lisse(.66, .72, u))); }
    const w = (u - .3) / .55, e = u >= .3 && w < 1 ? Math.min(1, w * 14) * lisse(1, .86, w) : 0; N.scale.setScalar(Math.max(.001, 1.05 * e)); N.position.set(mix(2.0, 7.4, w), 6.8 + 1.1 * w, 2 - 2.6 * w); N.rotation.set(-.12, 1.1, t * .8);
  });
}
