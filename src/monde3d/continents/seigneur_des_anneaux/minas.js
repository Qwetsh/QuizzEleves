/* LA CITÉ BLANCHE : sept étages de remparts blancs empilés contre la montagne, fendus par l'éperon de rocher, la grande porte noire en bas, la haute tour blanche et l'arbre blanc tout en haut.
   Autour d'elle tournent les spectres noirs sur leurs bêtes ailées ; et sur les sommets, les feux d'alerte s'allument l'un après l'autre jusqu'au Rohan. Repère : centre de la cité, la porte vers +z. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, nazgul, flammes, BRAISE, LAVE, SUIE, SUIE2, phase, lisse, vole } from './communs.js';
import { piton } from '../../socle/index.js';
const BL = '#efebe0', BL2 = '#d6d0c2', TOIT = '#8a8a96';
export const ETAGES = Array.from({ length: 7 }, (_, i) => [2.55 - i * .31, i * .56]);
export function cite(k) {
  piton(k, .2, -.2, -2.4, 2.7, 7.2, { couleur: '#9a948c', couleur2: '#6a6470', neige: .55, bloc: 1.2, n: 42 }); piton(k, -2.3, -.2, -1.6, 1.4, 3.6, { couleur: '#9a948c', couleur2: '#6a6470', neige: .3, bloc: 1.1, n: 16 });
  ETAGES.forEach(([r, y], i) => { k.cyl('platre', i % 2 ? BL : BL2, r, r + .04, .56, 22, 0, y, 0); k.cyl('pierre', '#c9c2b2', r + .05, r + .05, .07, 22, 0, y + .5, 0); for (let j = 0; j < 9 - i; j++) { const a = PI * (.12 + .76 * (j + .5) / (9 - i)) + .05 * sin(i * 3 + j), d = r - .14 - .06 * (j % 2); if (Math.abs(a - PI / 2) < .14 + i * .02) continue; const x = cos(a) * d, z = sin(a) * d; bx(k, 'platre', BL, .2, .2 + .08 * (j % 3), .18, x, y + .56, z, -a + PI / 2); k.prisme('lisse', TOIT, .24, .12, .22, x, y + .76 + .08 * (j % 3), z, -a + PI / 2); } });
  /* l'éperon de rocher qui fend la cité, jusqu'à la citadelle */
  k.plaque('roche', '#d6d0c4', [[0, 0], [0, 4.2], [-.45, 4.2], [-2.85, .75], [-3.05, 0]], .4, .55, 0, 0, { ry: PI / 2, bord: .06 });
  /* la porte noire, la citadelle, la tour blanche, l'arbre blanc, la bannière */
  bx(k, 'metal', '#16141a', .42, .44, .06, 0, 0, 2.58); perle(k, 'dore', '#c9a24a', .03, 0, .2, 2.62);
  const yt = ETAGES[6][1] + .56; k.cyl('platre', BL, .55, .6, .2, 16, 0, yt, -.2); k.cyl('platre', BL, .2, .24, 1.9, 12, -.15, yt + .2, -.35); k.cyl('pierre', '#c9c2b2', .26, .26, .1, 12, -.15, yt + 2.1, -.35); k.cone('platre', BL, .2, .5, 12, -.15, yt + 2.2, -.35);
  barre(k, 'metal', '#3a3640', [-.15, yt + 2.6, -.35], [-.15, yt + 3.0, -.35], .015); k.plaque('tissu', SUIE, [[0, 0], [.4, 0], [.4, -.26], [0, -.26]], .01, -.13, yt + 2.98, -.35); for (const [a, b] of [[[.2, -.22], [.2, -.06]], [[.2, -.1], [.12, -.04]], [[.2, -.1], [.28, -.04]], [[.2, -.14], [.13, -.1]], [[.2, -.14], [.27, -.1]]]) barre(k, 'lisse', '#ffffff', [-.13 + a[0], yt + 2.98 + a[1], -.335], [-.13 + b[0], yt + 2.98 + b[1], -.335], .012, 3);
  barre(k, 'bois', '#e8e4dc', [.3, yt + .2, .05], [.3, yt + .7, .05], .05); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; perle(k, 'lisse', '#ffffff', .13, .3 + cos(a) * .2, yt + .8 + .08 * sin(i * 2), .05 + sin(a) * .2); }
}
/* Un feu d'alerte sur un piton : bûcher, flamme que l'on allume ; rend la pièce de flamme */
export function bucher(k, T, x, y, z) { for (let i = 0; i < 4; i++) bx(k, 'bois', '#5a3a22', .5, .08, .08, x, y + i * .08, z, i * PI / 2 + .3); const F = T.piece(T.ici(k), q => lum(q, 2.6, r => flammes(r, .18, 7, BRAISE, LAVE)), { x, y: y + .3, z }); return F; }
export function feux(T, F) { T.anime(t => { const u = phase(t, 16); F.forEach((f, i) => { const s = lisse(.08 + i * .12, .12 + i * .12, u) * lisse(.97, .92, u); f.scale.set(s * (1 + .15 * sin(t * 9 + i)), s * (1 + .25 * sin(t * 7 + i * 2)), s * (1 + .15 * sin(t * 8 + i))); }); }); }
/* Les bêtes ailées des spectres : elles tournent autour de la cité en battant des ailes */
export function betes(T, [X, Y, Z], n = 3) {
  const B = Array.from({ length: n }, (_, i) => { const o = T.noeud(null), C = T.piece(o, q => { q.boule('lisse', SUIE2, .34, 0, 0, 0, { n: 10, sz: 1.6 }); q.tube('lisse', SUIE2, [[0, .05, .4], [0, .3, .65], [0, .32, .85]], .14, 8, 6); q.boule('lisse', SUIE, .15, 0, .3, .98, { n: 8, sz: 1.7 }); q.tube('lisse', SUIE2, [[0, 0, -.45], [0, -.05, -.8], [0, .05, -1.1]], .1, 8, 5); nazgul(q, { y: .15, bras: .2 }); }), A = [-1, 1].map(v => T.piece(o, q => q.plaque('lisse', '#2a2430', [[0, .3], [1.0, .6], [2.2, .45], [2.5, -.1], [2.0, -.2], [1.5, -.55], [1.0, -.25], [.5, -.5], [0, -.3]].map(([a, b]) => [v * a, b]), .03, 0, 0, 0, { rx: PI / 2 }), { x: v * .15, y: .1 })); return { o, A, i }; });
  T.anime(t => B.forEach(({ o, A, i }) => { const R = 3.4 + .5 * i, [x, z, a] = vole(t, R, .22 + .04 * i, i * 2.1); o.position.set(X + x, Y + .5 * sin(t * .7 + i) + i * .7, Z + z * .8); o.rotation.set(0, -a, .35); const f = .45 + .4 * sin(t * 3.4 + i); A[0].rotation.z = -f; A[1].rotation.z = f; o.scale.setScalar(.75); }));
}
