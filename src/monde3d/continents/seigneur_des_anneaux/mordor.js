/* LE MORDOR : la montagne du Destin, noire, crachant sa fumée, des coulées de lave sur les flancs ; au-dessus du cratère flotte l'Anneau d'or qui tourne et brille. Sur le sentier, le jardinier porte son maître sur son dos.
   Derrière, la tour noire hérissée de pointes ; entre ses deux cornes, l'Œil de feu à la pupille fendue, dont le faisceau balaie l'île. Les grands aigles tournent au-dessus du volcan. */
import { PI, TAU, sin, cos, bx, barre, lum, acteur, HEROS, faisceaux, LAVE, BRAISE, ANNEAU, SUIE2, vole, fumee } from './communs.js';
export const PROFIL = [[2.5, -.3], [2.15, .4], [1.75, 1.2], [1.35, 2.0], [1.0, 2.75], [.72, 3.45], [.62, 3.62], [.5, 3.55], [.3, 3.2]], surface = r => { for (let i = 0; i + 1 < 7; i++) { const [r0, y0] = PROFIL[i], [r1, y1] = PROFIL[i + 1]; if (r <= r0 && r >= r1) return y0 + (y1 - y0) * (r0 - r) / (r0 - r1); } return 3.6; };
export function destin(k, T) {
  k.tour('roche', '#3b3236', PROFIL, 20); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .8 + 1.6 * ((i * .618) % 1); k.roc('roche', i % 2 ? '#2c2428' : '#4a3e40', .14 + .12 * ((i * .37) % 1), cos(a) * r, surface(r) - .02, sin(a) * r, i); }
  lum(k, 2.4, q => { q.cyl('lumineux', '#ff7a1a', .5, .5, .04, 16, 0, 3.4, 0); for (const a of [.9, 1.8, 2.7, -.6, 3.9]) { const P = []; for (let j = 0; j <= 8; j++) { const r = .62 + j * .2, b = a + .12 * sin(j * 1.3 + a); P.push([cos(b) * r, surface(r) + .03, sin(b) * r]); } q.tube('lumineux', a > 2 ? LAVE : '#ff9a2a', P, .055, 16, 5); } });
  /* le sentier en lacets, et les deux hobbits : l'un porte l'autre */
  for (let j = 0; j < 24; j++) { const r = 2.2 - j * .06, a = PI / 2 + .9 - j * .13; bx(k, 'pierre', '#6a5a54', .24, .04, .2, cos(a) * r, surface(r) - .01, sin(a) * r, -a); }
  const R = T.ici(k), r0 = 1.72, a0 = PI / 2 + .16, S = acteur(T, R, { x: cos(a0) * r0, y: surface(r0) - .02, z: sin(a0) * r0, ry: -PI * .62, s: HEROS.sam[0] * 1.15 }, HEROS.sam[1], 'gd'), F = acteur(T, S.corps, { y: .42, z: -.16, s: .95 }, { ...HEROS.frodon[1], assis: true }, 'gd');
  S.g.rotation.set(-.9, 0, .3); S.d.rotation.set(-.9, 0, -.3); F.g.rotation.set(-1.2, 0, .9); F.d.rotation.set(-1.2, 0, -.9); T.anime(t => { S.corps.rotation.x = .25 + .05 * sin(t * 2.4); });
  /* l'Anneau au-dessus du cratère */
  const A = T.piece(R, q => lum(q, 3.2, r => { r.tore('lumineux', ANNEAU, .42, .1, 0, 0, 0, { n: 28 }); r.tore('lumineux', '#fff2b0', .43, .03, 0, 0, .08, { n: 28 }); }), { y: 4.6 }); T.anime(t => { A.rotation.y = .6 * sin(t * .7); A.rotation.x = -.25 + .2 * sin(t * .5); A.position.y = 4.6 + .18 * sin(t * 1.2); });
  fumee(R, 0, 3.5, 0, { couleur: '#2a2226', taille: 2.2, monte: 4.5, n: 12, opacite: .5, vent: -.8 });
  /* les grands aigles */
  const E = Array.from({ length: 3 }, (_, i) => { const o = T.noeud(R), C = T.piece(o, q => { q.boule('lisse', '#6a4a2a', .3, 0, 0, 0, { n: 10, sz: 1.7 }); q.boule('lisse', '#e8dcc0', .17, 0, .1, .5, { n: 9 }); q.cone('lisse', '#f2b62a', .06, .17, 6, 0, .06, .7, { rx: PI / 2 + .4 }); q.plaque('lisse', '#5a3a22', [[-.2, 0], [.2, 0], [.3, -.6], [-.3, -.6]], .03, 0, 0, -.35, { rx: PI / 2 }); }), W = [-1, 1].map(v => T.piece(o, q => { q.plaque('lisse', '#7a5532', [[0, .2], [1.0, .25], [1.9, .05], [2.15, -.15], [1.7, -.25], [1.2, -.35], [.6, -.25], [0, -.25]].map(([a, b]) => [v * a, b]), .03, 0, 0, 0, { rx: PI / 2 }); for (let j = 0; j < 4; j++) q.plaque('lisse', '#4a3018', [[0, 0], [.35, .05], [.4, -.05], [0, -.08]].map(([a, b]) => [v * a, b]), .02, v * (1.9 + j * .05), .01, -.05 + j * .1, { rx: PI / 2, ry: -v * (.2 + j * .2) }); }, { x: v * .2 })); return { o, W, i }; });
  T.anime(t => E.forEach(({ o, W, i }) => { const [x, z, a] = vole(t, 3.6 + .4 * i, .18, i * 2.1); o.position.set(x, 6.2 + .6 * i + .3 * sin(t * .8 + i), z * .7); o.rotation.set(0, -a, .4); const f = .35 * sin(t * 1.8 + i); W[0].rotation.z = -f; W[1].rotation.z = f; }));
}
/* La tour noire et l'Œil ; repère : pied de la tour */
export function barad(k, T) {
  const N = '#1d191e'; k.tour('pierre', N, [[1.1, -.2], [1.0, .6], [.85, 1.6], [.7, 3.0], [.6, 4.4], [.5, 5.4], [.42, 5.9]], 8); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .3 + (i / 26) * 5.2, r = 1.05 - y * .11; k.cone('pierre', SUIE2, .14, .9 - y * .08, 4, cos(a) * r, y, sin(a) * r, { rx: sin(a) * .9, rz: -cos(a) * .9 }); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; barre(k, 'pierre', N, [cos(a) * .9, 0, sin(a) * .9], [cos(a) * .55, 3.5, sin(a) * .55], .22, 5, .1); }
  for (const v of [-1, 1]) k.tube('pierre', N, [[v * .3, 5.8, 0], [v * .5, 6.4, 0], [v * .55, 7.0, .05], [v * .38, 7.5, .12]], .12, 12, 6);
  const R = T.ici(k), O = T.piece(R, q => lum(q, 2.8, r => { r.boule('lumineux', '#ff6a12', .34, 0, 0, 0, { n: 14, sx: 1.25, sy: .82, sz: .5 }); r.boule('lumineux', '#ffd04a', .24, 0, 0, .04, { n: 12, sx: 1.2, sy: .75, sz: .5 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; r.cone('lumineux', i % 2 ? LAVE : BRAISE, .07, .32, 4, cos(a) * .36, sin(a) * .26, 0, { rz: a - PI / 2 }); } }), { y: 6.75, z: .1 }), P = T.piece(O, q => bx(q, 'lisse', '#0a0606', .07, .44, .06, 0, -.22, .17)), F = T.noeud(R);
  F.position.set(0, 6.75, .1); F.add(faisceaux([[[0, 0, 0], [0, -6.4, 6.0], 1.4, '#ffb060', .55, .1]]));
  T.anime(t => { const a = .9 * sin(t * .35) - .35; F.rotation.y = a; O.rotation.y = a * .6; P.scale.x = .8 + .3 * sin(t * 1.3); O.scale.setScalar(1 + .05 * sin(t * 3)); });
}
