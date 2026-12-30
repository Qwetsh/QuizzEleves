/* LE SÉNAT. L'orateur en est à la quatrième heure ; la clepsydre s'est vidée depuis longtemps. Autour de lui, les Pères conscrits dorment, chacun dans son style ; un seul écoute, mais c'est un chat. */
import { R, PI, TAU, sin, cos, abs, max, lisse, rev, tore, colonne, fonce, feux, perche, mobile, vif, barre, anneau } from './base.js';
import { scene, quidam, pose, senateur, homme, T } from './gens.js';
import { chat } from './betes.js';
export function curie(k) {
  const f = k.fins; anneau(k, 'lisse', R.marbre2, .01, .01, [[2.3, -.1], [2.3, .1], [0, .1]], PI, TAU, 36); k.boite('lisse', R.marbre2, 4.6, .2, 1.5, 0, -.1, .75);
  /* dallage en éventail de marbres colorés */
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const a = i / 9 * PI, b = (i + 1) / 9 * PI, r = .35 + j * .3; f.plaque('lisse', [['#e8b45a', '#fff2dc'], ['#8a2a3a', '#f4d9a8'], ['#3f8a6a', '#fff2dc']][j][i % 2], [[cos(a) * r, sin(a) * r], [cos(a) * (r + .29), sin(a) * (r + .29)], [cos(b) * (r + .29), sin(b) * (r + .29)], [cos(b) * r, sin(b) * r]], .012, 0, .105, .35, { rx: -PI / 2 }); }
  /* deux rangs de bancs en arc, dossier bas peint */
  for (const [r, h] of [[1.3, .3], [1.85, .52]]) { anneau(k, 'lisse', R.marbre, .01, .01, [[r + .27, .1], [r + .27, h], [r - .02, h], [r - .02, .1]].map(p => p), PI, TAU, 34); anneau(k, 'lisse', '#a8232a', .01, .01, [[r - .02, h], [r - .02, h + .035], [r + .27, h + .035], [r + .27, h]].reverse(), PI * 1.01, TAU * .995, 34); } anneau(k, 'lisse', R.trav, .01, .01, [[2.3, .1], [2.3, .98], [2.14, .98], [2.14, .1]], PI, TAU, 36); anneau(f, 'lisse', R.rouge, .01, .01, [[2.135, .62], [2.135, .9]].reverse(), PI, TAU, 36);
  for (const v of [-1, 1]) { colonne(k, v * 2.22, .1, .28, 1.35, .09, { bas: R.rouge }); f.boule('lisse', R.or, .12, v * 2.22, 1.55, .28, { n: 9 }); }
  /* tribune, clepsydre, trépied */
  k.boite('lisse', R.trav, .72, .2, .56, 0, .1, .72); f.boite('lisse', R.pourpre, .62, .1, .012, 0, .14, 1.005); k.boite('lisse', R.marbre, .24, .42, .24, .92, .1, .95); rev(f, 'lisse', R.cuite, [[.05, 0], [.12, .2], [.1, .2], [0, .1]], 9, .92, .52, .95); k.dans(-1.15, .1, 1.1, 1.2, .95, () => chat(k.fins, 'assis', 'gris'));
}
const place = (a, r, h) => [cos(a) * r, h, sin(a) * r, -a - PI / 2 + PI * 2 - PI];
const DORT = [t => ({ h: 0, pen: -.08, t: [.2, .5 + .05 * sin(t), .1] }), t => ({ h: 0, pen: -.25, t: [-.2, -.55 + .04 * sin(t * .9), .2] }), t => ({ h: 0, pen: .55 + .05 * sin(t * .8), t: [0, .4] }), t => ({ h: 0, pen: .02, ro: .32, t: [0, .15 + .05 * sin(t), .5] })];
export function seance(k) {
  const L = []; const A = [[1.3, .335, [1.16, 1.39, 1.62, 1.85]], [1.85, .555, [1.1, 1.27, 1.5, 1.7, 1.88]]]; let n = 0; for (const [r, h, an] of A) for (const a of an) { const i = n++, d = DORT[(i * 3 + 1) % 4], [x, , z] = place(a * PI, r + .12, h); L.push([x, h - .02, z, Math.atan2(-x, .72 - z), senateur({ p: [0, 1, 5, 2, 0, 3, 1, 4][i % 8], cv: ['blanc', 'gris', 'brun', 'blanc', 'noir'][i % 5], coif: ['couronne', 'court', 'chauve', 'court'][i % 4], barbe: i % 5 === 2 ? 'courte' : null, yeux: 'dort', bouche: i % 2 ? 'oh' : 'sourire', ventre: i % 3 ? 1 : 1.25 }), t => { const p = d(t + i * 1.7); return { h: .075, pd: [-.08, -.14, .19], pg: [.08, -.14, .19], md: [-.07, .06, .16], mg: [.07, .05, .17], ...p, h: .075 }; }, .92]); }
  L.push([0, .3, .72, 0, senateur({ p: 1, cv: 'gris', coif: 'couronne', bouche: 'crie', yeux: 'plisses', sourcils: .7, porte: q => { q.boite('lisse', '#f4dfa8', .2, .02, .8, 0, -.0, .0); q.cyl('lisse', '#f4dfa8', .03, .03, .22, 7, 0, 0, 0); q.boite('lisse', '#f4dfa8', .18, .62, .012, 0, -.62, .03); } }), t => pose('ferme', { md: [-.2 - .08 * sin(t * 1.4), .38 + .08 * sin(t * 2.1), .12], mg: [.16, .2, .2], t: [.45 * sin(t * .6), -.12] })]);
  return scene(k, L, G => { const Z = [0, 1, 2].map(i => { const b = mobile(q => { q.boule('lisse', '#ffffff', .05, 0, 0, 0, { n: 7 }); q.boule('lisse', '#d8ecff', .03, .06, .05, 0, { n: 6 }); }); G.add(b); return b; }); return t => Z.forEach((b, i) => { const u = (t / 3.2 + i / 3) % 1; b.position.set([-1.2, .3, 1.35][i] + .15 * sin(u * 6), 1.0 + .7 * u, [-.6, -1.3, -.7][i]); b.scale.setScalar(.4 + 1.2 * u * (1 - lisse(.85, 1, u))); }); });
}
void abs; void max; void tore; void fonce; void feux; void perche; void vif; void barre; void quidam; void homme; void T;
