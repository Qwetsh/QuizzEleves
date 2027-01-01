/* ROCHEFORT EN FÊTE : la place aux façades pastel, pavoisée de guirlandes de fanions ; sur l'estrade, les deux sœurs jumelles en robes roses identiques et grandes capelines
   dansent en miroir, bras levés au même instant ; au pied de l'estrade, les marins en blanc, béret à pompon rouge, tournent en farandole autour de la fontaine.
   Repère : le milieu de la place ; l'estrade au fond (-z). */
import { PI, TAU, sin, cos, abs, bx, barre, perle, acteur, maison, capeline, corde, phase, ARDOISE } from './communs.js';
const PASTEL = ['#f6c8d8', '#bfe0f0', '#fbe6a8', '#c8ecd0', '#e6d2f4'], FANIONS = ['#e8303a', '#2a58d8', '#ffd23a', '#ffffff', '#2fb86a', '#ff8ac8'];
const bachi = (q, h) => { q.cyl('lisse', '#f8f8f4', .15, .14, .05, 14, 0, h + .1, -.01); q.cyl('lisse', '#1e2a50', .14, .14, .03, 14, 0, h + .07, -.01); perle(q, 'lisse', '#e8262e', .045, 0, h + .17, -.01); };
export function rochefort(k, T) {
  const n = T.ici(k);
  /* façades pastel au fond */
  [[-2.1, -1.9, .3], [-1.0, -2.2, .1], [1.1, -2.2, -.1], [2.2, -1.85, -.35]].forEach(([x, z, r], i) => k.dans(x, 0, z, r, 1, () => maison(k, { l: 1.05, h: 1.15 + .2 * (i % 2), p: .8, mur: PASTEL[i], toiture: ARDOISE, m: 'ardoise', R: .4, fen: 2, etages: 2, volet: '#5aa0c8', chem: i % 2 === 0 })));
  /* l'estrade et ses guirlandes */
  bx(k, 'bois', '#c8945a', 1.7, .32, .95, 0, 0, -1.1); bx(k, 'lisse', '#e8303a', 1.74, .08, .99, 0, .26, -1.1); for (let i = 0; i < 3; i++) bx(k, 'bois', '#b98450', .5, .1 * (i + 1), .2, 0, 0, -.125 - i * .2);
  const M = [[-2.6, .9], [-1.5, -1.3], [1.5, -1.3], [2.6, .9], [0, 1.9]]; for (const [x, z] of M) { barre(k, 'metal', '#f4f0e6', [x, 0, z], [x, 1.7, z], .04, 6); perle(k, 'metal', '#e8b04a', .05, x, 1.73, z); }
  [[0, 1], [1, 2], [2, 3], [0, 4], [3, 4], [1, 4], [2, 4]].forEach(([a, b], j) => { const C = corde([M[a][0], 1.65, M[a][1]], [M[b][0], 1.65, M[b][1]], .3, 9); C.slice(1, -1).forEach(([x, y, z], i) => k.plaque('lisse', FANIONS[(i + j) % 6], [[-.07, 0], [.07, 0], [0, -.16]], .01, x, y, z, { ry: Math.atan2(M[b][0] - M[a][0], M[b][1] - M[a][1]) + PI / 2 })); for (let i = 0; i + 1 < C.length; i++) barre(k, 'lisse', '#f4f0e6', C[i], C[i + 1], .012, 4); });
  /* les jumelles, en miroir */
  const J = [-1, 1].map(v => [acteur(T, n, { x: v * .38, y: .34, z: -1.0 }, { haut: '#ff7aa8', robe: true, p: 2, ch: v < 0 ? 2 : 4, coupe: 'long', pieds: '#ff5a8a', plus: (q, { T: h }) => { capeline(q, h, '#fbe0ea', '#ff4a8a'); q.tour('lisse', '#ff9ac0', [[.26, .02], [.22, .1], [.17, .2]], 16); } }, 'gd'), v]);
  T.anime(t => J.forEach(([o, v]) => { const u = phase(t, 3.2), haut = sin(u * TAU); o.g.rotation.set(-1.4 - 1.2 * Math.max(0, haut), 0, -.4); o.d.rotation.set(-1.4 - 1.2 * Math.max(0, -haut), 0, .4); o.corps.rotation.y = v * .35 * sin(u * TAU) + (u > .75 ? (u - .75) * 4 * TAU * v : 0); o.corps.position.y = .34 + .06 * abs(sin(u * TAU * 2)); }));
  /* la fontaine et la farandole des marins */
  k.cyl('pierre', '#e8e2d4', .55, .6, .25, 18, 0, 0, .85); k.cyl('lisse', '#6ac8e8', .5, .5, .02, 18, 0, .22, .85); k.cyl('pierre', '#e8e2d4', .09, .12, .6, 10, 0, .2, .85); k.cyl('pierre', '#e8e2d4', .25, .2, .06, 14, 0, .8, .85);
  const S = [0, 1, 2, 3].map(i => [acteur(T, n, { s: .95 }, { haut: '#f8f8f4', bas: '#f8f8f4', p: i, ch: i + 1, pieds: '#14141a', plus: (q, { T: h }) => { bachi(q, h); bx(q, 'lisse', '#1e2a50', .26, .14, .04, 0, .58, -.11, 0, -.2); q.cone('lisse', '#1e2a50', .06, .12, 4, 0, .62, .12, { rx: PI }); } }, 'gd'), i]);
  T.anime(t => S.forEach(([o, i]) => { const a = t * .7 + i * TAU / 4; o.corps.position.set(1.05 * cos(a), .06 * abs(sin(t * 6 + i)), .85 + .75 * sin(a)); o.corps.rotation.y = Math.atan2(-cos(a), -sin(a)); o.g.rotation.set(-.2, 0, -1.2 + .2 * sin(t * 6)); o.d.rotation.set(-.2, 0, 1.2 - .2 * sin(t * 6)); }));
}
