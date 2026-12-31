/* LE BANC DE L'ARRÊT DE BUS : sous un grand chêne drapé de mousse grise, l'homme au costume crème, ses baskets blanches et sa valise, tend sa boîte de chocolats à la dame d'à côté.
   Une plume blanche descend en se balançant, se pose sur sa chaussure, puis repart dans le vent. Tout autour, sur le chemin, le coureur barbu à la casquette rouge court sans fin, suivi d'une foule de coureurs. Repère : le pied du banc. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, lum, acteur, equipier, marcheur, trajet, phase, feuillage, barbe, frise, allege } from './communs.js';
import { COURSE } from './plan.js';
const FONTE = '#2f4a3a', LATTE = '#b07a40', CREME = '#ece4d0';
export function forrest(k, T, H) {
  const n = T.ici(k);
  /* le banc, la valise, le panneau de l'arrêt */
  for (const v of [-1, 1]) { k.plaque('lisse', FONTE, [[.2, 0], [.14, .3], [-.2, .3], [-.24, .78], [-.3, .78], [-.26, .26], [-.2, 0]], .06, v * .7, 0, 0, { ry: PI / 2 }); barre(k, 'lisse', FONTE, [v * .7, .3, .2], [v * .7, .52, .16], .05); }
  for (let i = 0; i < 4; i++) bx(k, 'bois', LATTE, 1.6, .035, .09, 0, .3, .17 - i * .11); for (let i = 0; i < 3; i++) bx(k, 'bois', LATTE, 1.6, .09, .03, 0, .42 + i * .13, -.26 - i * .015, 0, -.15);
  k.dans(-.85, 0, .38, .2, 1, () => { k.boite('lisse', '#8a5e3a', .4, .3, .14, 0, 0, 0); bx(k, 'lisse', '#c9a060', .42, .03, .15, 0, .14, 0); k.tore('lisse', '#4a3020', .06, .014, 0, .32, 0, { arc: PI, n: 8 }); });
  barre(k, 'metal', '#c9c6d2', [1.05, 0, -.1], [1.05, 1.75, -.1], .05, 6); bx(k, 'lisse', '#2f62c8', .4, .3, .03, 1.05, 1.5, -.08); bx(k, 'lisse', '#f4f0e8', .3, .08, .035, 1.05, 1.6, -.08); bx(k, 'lisse', '#f4f0e8', .18, .06, .035, 1.05, 1.53, -.08);
  /* l'homme au costume crème et sa boîte de chocolats ; la dame au chapeau */
  const F = acteur(T, n, { x: -.32, y: .0, z: .02, s: 1.08 }, { assis: true, haut: '#9ab8e0', veste: CREME, bas: CREME, p: 0, ch: 1, pieds: '#f6f6f6', main: (q, v) => { if (v > 0) perle(q, 'lisse', '#4a2a1a', .03, .05, -.4, .08); } }, 'd');
  k.dans(-.32, .36, .27, 0, 1.08, () => { bx(k, 'lisse', '#f2e2b8', .3, .05, .22, 0, 0, 0); bx(k, 'lisse', '#c8402a', .31, .012, .23, 0, .05, 0); for (let i = 0; i < 8; i++) perle(k, 'lisse', i % 3 ? '#4a2a1a' : '#8a5a3a', .028, -.1 + (i % 4) * .066, .07, -.04 + (i >> 2) * .08); });
  equipier(k, .42, 0, .02, -.1, { s: 1.0, assis: true, haut: '#e88aa8', bas: '#e88aa8', robe: false, p: 2, ch: 5, coupe: 'chignon', g: 'devant', d: 'devant', plus: (q, a) => { q.cyl('tissu', '#f4eedc', .2, .2, .015, 16, 0, a.T + .07, 0); q.cyl('tissu', '#f4eedc', .11, .12, .07, 14, 0, a.T + .075, 0); q.cyl('tissu', '#e88aa8', .113, .123, .025, 14, 0, a.T + .08, 0); bx(q, 'lisse', '#f4eedc', .2, .14, .07, 0, .32, .2); } });
  T.anime(t => { const u = phase(t, 6); F.d.rotation.set(-.9 - .5 * Math.min(1, Math.max(0, (u - .3) * 6), Math.max(0, (.8 - u) * 6)), 0, -.3); });
  /* le grand chêne à mousse grise, les azalées */
  k.tube('bois', '#5a4434', [[-.2, -.2, -1.6], [-.3, .9, -1.7], [.1, 1.8, -1.8], [.5, 2.4, -1.7]], .2, 10, 8); for (const [a, b] of [[[-.3, 1.4, -1.7], [-1.4, 2.2, -1.4]], [[.1, 1.8, -1.8], [1.5, 2.3, -1.3]], [[0, 1.6, -1.7], [-.5, 2.6, -2.2]]]) k.tube('bois', '#5a4434', [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .15, (a[2] + b[2]) / 2], b], .09, 8, 6);
  for (const [x, y, z, r, q] of [[0, 2.7, -1.8, 1.05, 1], [-1.3, 2.35, -1.4, .8, 2], [1.4, 2.4, -1.3, .8, 3], [-.4, 2.9, -2.3, .7, 4], [.7, 2.2, -1.0, .6, 0]]) feuillage(k, '#4f8a3a', r, x, y, z, q);
  for (const [x, z, s] of [[-1.6, -.5, .8], [1.6, -.7, .7], [-2.0, .4, .55]]) { feuillage(k, '#3f7a34', .42 * s, x, .3 * s, z, x * 3, { leger: true }); for (let i = 0; i < 9; i++) perle(k, 'lisse', i % 2 ? '#ff6ab4' : '#ff8ac8', .07 * s, x + .36 * s * cos(i * 2.1), .3 * s + .25 * s * sin(i * 1.3), z + .3 * s * sin(i * 2.1)); }
  /* la plume */
  const P = T.piece(n, q => { barre(q, 'lisse', '#f4f0e8', [0, -.14, 0], [0, .16, 0], .012, 4); q.plaque('lisse', '#ffffff', [[0, -.1], [.045, -.04], [.05, .08], [.02, .16], [0, .17], [-.03, .1], [-.035, -.04]], .006); }, { s: 1.4 });
  T.anime(t => { const u = phase(t, 15), d = Math.min(1, u / .62), y = 4.6 * (1 - d) + .04, x = -1.4 * (1 - d) + .55 * sin(d * 9) * (1 - d) - .22, z = .5 + .3 * sin(d * 5); if (u < .62) { P.position.set(x, y, z); P.rotation.set(.4 * sin(d * 9), d * 3, .9 * cos(d * 9)); } else if (u < .8) { P.position.set(-.22, .04, .5); P.rotation.set(PI / 2 - .1, 0, .3); } else { const w = (u - .8) / .2; P.position.set(-.22 + 2.5 * w, .04 + 4.5 * w * w, .5 - 1.2 * w); P.rotation.set(w * 6, w * 4, 0); } });
  /* le coureur barbu et sa foule */
  const C = trajet(COURSE.map(([x, z]) => [x, H(x, z) + .02, z])), COUL = ['#ff6a9a', '#3fb8ff', '#ffd23a', '#7ad04a', '#c45aff', '#ff8a2a', '#2fd0b0', '#f4f0e8', '#e8404a', '#5a7ad8'];
  const R = frise(allege() ? 7 : 10, i => { const chef = i === 0; return [marcheur(T, null, {}, chef ? { haut: '#e8dcc4', bas: '#4a5a8a', p: 0, ch: 1, coupe: 'long', coiffe: 'casquette', cc: '#c8202a', plus: (q, a) => barbe(q, a.T, '#6a4428') } : { haut: COUL[i % 10], bas: i % 3 ? '#2a2a44' : '#e8e4f0', p: i + 1, ch: i, coupe: i % 4 === 1 ? 'long' : i % 4 === 3 ? 'chignon' : 'court', plus: (q, a) => { if (i % 3 === 2) q.tore('tissu', COUL[(i + 3) % 10], .13, .025, 0, a.T + .05, 0, { rx: PI / 2, n: 12 }); } }), chef ? 0 : .06 + i * .034, chef ? 0 : ((i % 3) - 1) * .3]; });
  T.anime(t => R.forEach(([m, d, l], i) => { const u = t / 26 - d, w = t * 9 + i * 1.7; C(u, m.corps); const ry = m.corps.rotation.y; m.corps.position.x += cos(ry) * l; m.corps.position.z -= sin(ry) * l; m.corps.position.y += .06 * abs(sin(w)); m.corps.rotation.x = .12; m.marche(w, .9); }));
}
