/* L'IMMEUBLE TROP HAUT. Auguste avait limité la hauteur à vingt mètres ; le propriétaire ajoute un étage. En bas la belle brique, en haut le torchis, des étais partout. Au balcon, Sénèque se bouche les oreilles (il habitait vraiment au-dessus de bains) ; plus haut, on vide un seau sans regarder. */
import { THREE, R, PI, sin, cos, abs, max, mix, lisse, arcade, barre, perche, corde, pan, fonce, mobile, vif, panier, amphore, tour, hach, echelle } from './base.js';
import { scene, quidam, pose, homme, femme, senateur, enfant, T } from './gens.js';
import { chat } from './betes.js';
const L = 2.1, P = 1.7, HE = 1.02, N = 5, Z = P / 2; // largeur, profondeur, hauteur d'étage, nombre d'étages
export const PENTE = -.022; // il penche
const MUR = ['#cf6a48', '#f0b04a', '#f6dcae', '#e58a58', '#f3e2c0'];
export function insula(k, V) {
  const f = k.fins; k.pousse(0, 0, 0, 0, 1, 0, PENTE);
  for (let e = 0; e < N; e++) { const y = e * HE, w = L + (e > 2 ? .12 : 0), c = MUR[e]; k.boite(e < 1 ? 'brique' : 'lisse', c, w, HE, P + (e > 2 ? .1 : 0), 0, y, 0); k.boite('lisse', R.trav, w + .1, .07, P + .16, 0, y + HE - .05, 0);
    if (e) for (let i = 0; i < 3; i++) { const x = (i - 1) * .66, ouvert = !((e === 2 && i === 1) || (e === 4 && i === 0)); k.boite('lisse', '#3a2430', .32, .5, .03, x, y + .24, Z + (e > 2 ? .05 : 0)); if (ouvert) for (const v of [-1, 1]) f.boite('lisse', [R.vert, R.bleu, R.rouge, R.vertF][e % 4], .17, .5, .03, x + v * .24, y + .24, Z + .05 + (e > 2 ? .05 : 0), v * -.5); f.boite('lisse', R.trav, .44, .05, .09, x, y + .2, Z + .04 + (e > 2 ? .05 : 0)); if (hach(e * 5 + i) > .5) { f.boite('lisse', R.cuite, .3, .1, .1, x, y + .24, Z + .1); for (let j = 0; j < 4; j++) f.boule('lisse', j % 2 ? '#e8407a' : '#5fae3a', .06, x - .11 + j * .075, y + .38, Z + .11, { n: 5 }); } }
    if (e > 2) for (let i = 0; i < 5; i++) { barre(f, 'lisse', R.boisF, [-w / 2 + i * w / 4, y + .02, Z + .06], [-w / 2 + i * w / 4, y + HE - .05, Z + .06], .05); if (i < 4 && (i + e) % 2) barre(f, 'lisse', R.boisF, [-w / 2 + i * w / 4, y + .05, Z + .055], [-w / 2 + (i + 1) * w / 4, y + HE - .08, Z + .055], .035); }
    for (let i = 0; i < 2; i++) f.boite('lisse', '#3a2430', .03, .42, .28, -w / 2 - .005, y + .28, -.35 + i * .7); }
  /* échoppes */
  for (const v of [-1, 1]) { arcade(k, .92, .92, .08, .66, .5, v * .5, 0, Z + .06, 0, { c: R.trav, clav: [R.rouge, R.lin] }); k.boite('lisse', '#4a2a2a', .66, .8, .02, v * .5, 0, Z + .01); k.boite('lisse', R.boisC, .6, .34, .2, v * .5, 0, Z + .16); } for (let i = 0; i < 5; i++) f.cyl('lisse', '#d08a40', .075, .085, .06, 8, -.72 + i * .11, .34 + .06 * (i % 2), Z + .16); panier(k, .34, .34, Z + .18, .11, .1, '#dcb560', [R.rouge, '#7fb84a']); panier(k, .64, .34, Z + .18, .11, .1, '#dcb560', '#8a3a8a');
  /* balcons : 1er large (Sénèque), 3e étroit (le seau) */
  const balcon = (x, y, w, c) => { k.boite('planches', R.boisC, w, .06, .5, x, y, Z + .28); for (const v of [-1, 1]) barre(f, 'lisse', R.boisF, [x + v * w * .4, y - .3, Z + .03], [x + v * w * .4, y, Z + .45], .05); for (let i = 0; i <= 6; i++) f.boite('lisse', c, .03, .27, .03, x - w / 2 + i * w / 6, y + .06, Z + .51); f.boite('lisse', c, w + .04, .035, .045, x, y + .32, Z + .51); }; balcon(0, 2 * HE - .02, .95, R.rouge); balcon(-.55, 4 * HE - .02, .8, R.vert);
  /* l'étage de trop, en chantier */
  const y = N * HE; for (const x of [-1, 0, 1]) for (const z of [-.75, .75]) k.boite('lisse', R.boisF, .08, .85 - .2 * (x + 1), .08, x * .95, y, z); k.boite('lisse', R.brique, .8, .42, .14, -.7, y, .8); k.boite('lisse', R.brique, .14, .5, 1.5, -1.05, y, 0); barre(k, 'lisse', R.boisF, [-1, y + .85, .75], [0, y + .65, .75], .07); for (let i = 0; i < 9; i++) f.boite('lisse', i % 2 ? R.brique : R.brique2, .2, .08, .1, .55 + (i % 3) * .21, y + (i / 3 | 0) * .085, .2);
  k.tire();
  /* étais et linge */
  for (const [a, b] of [[[1.95, 0, .5], [1.12, 2.3, .4]], [[1.85, 0, -.3], [1.12, 1.6, -.3]], [[1.7, 0, .95], [1.1, 3.4, .75]]]) perche(k, R.bois, a, b, .06, .05, 'lisse', 6); f.boite('lisse', R.brique2, .3, .12, 1.7, 1.85, 0, .3);
  const c0 = [-1.12, 3.75, .8], c1 = [-2.6, 4.1, -.9]; void c0; void c1; corde(f, [-.85, 3.55, .98], [.95, 3.45, .98], .1, R.boisC, .01); [[-.62, R.rouge, .26, .34], [-.25, R.lin, .3, .42], [.12, R.ocre, .24, .3], [.45, R.bleuC, .3, .4], [.74, R.pourpre, .16, .22]].forEach(([x, c, l, h], i) => V.pose(k, (u, v) => [x + (v - .5) * l, 3.42 - u * h, 1.0], 5, 3, c, u => u * .8, i * 1.4));
  quidam(k, -.5, 0, Z - .02, 0, pose('debout', { md: [-.12, .15, .2], mg: [.13, .15, .2] }), homme({ p: 1, c: R.lin, bouche: 'crie', tablier: '#e8c890' })); k.dans(.55, 0, Z + .5, .5, .85, () => chat(k.fins, 'assis'));
}
/* Habitants : Sénèque, la dame au seau, le passant trempé, les maçons du dernier étage */
export function habitants(k) {
  const y2 = 2 * HE + .04, y4 = 4 * HE + .04, D = 7;
  return scene(k, [
    [.04, y2, Z + .26, .1, senateur({ p: 1, cv: 'blanc', barbe: 'courte', bouche: 'crie', yeux: 'plisses', sourcils: -.8 }), t => pose('debout', { md: [-.13, .43, .02], mg: [.13, .43, .02], coude: [[-1, .3, 0], [1, .3, 0]], t: [.35 * sin(t * 6) * lisse(.2, .8, sin(t * .8)), .15] }), .95],
    [-.46, y4, Z + .24, -.1, femme({ p: 3, c: R.vert, pal: null, cv: 'noir', bouche: 'sourire', yeux: 'joie', tient: null }), t => { const u = tour(t, D), q = lisse(.3, .38, u) * (1 - lisse(.5, .62, u)); return pose('debout', { pen: .25 * q, md: [-.1, .16 + .14 * q, .2 + .06 * q], mg: [.1, .16 + .14 * q, .2 + .06 * q], t: [.9 * q, -.1] }); }, .95],
    [-.7, 0, Z + 1.05, -PI / 2, senateur({ p: 0, cv: 'roux', bouche: 'oh', yeux: 'ronds', sourcils: .8 }), (t, g) => { const u = tour(t, D), av = u < .36 ? lisse(0, .36, u) : 1, s = lisse(.42, .46, u) * (1 - lisse(.86, .9, u)), part = lisse(.86, 1, u); g.position.x = mix(1.6, -.62, av) - 1.3 * part; const m = t * 7, mv = (u < .36 || u > .87) ? 1 : 0; g.scale.setScalar(1.1 * lisse(0, .03, u) * (1 - lisse(.98, 1, u)) + .001); return mv ? { h: .345, pd: [-.07, .045 + .05 * max(0, cos(m)), .12 * sin(m)], pg: [.07, .045 + .05 * max(0, -cos(m)), -.12 * sin(m)], md: [-.17, .04, .06], mg: [.16, .12, .14] } : pose('debout', { md: [-.27, .06 + .04 * s * sin(t * 12), .08], mg: [.27, .06 + .04 * s * sin(t * 12), .08], t: [0, -.55 * s] }); }],
    [-.35, N * HE + .02, .45, .4, homme({ p: 2, c: '#c8782e', cv: 'noir', tient: T.marteau, bouche: 'rit' }), t => pose('genou', { md: [-.1, .22 + .14 * abs(sin(t * 4)), .24], od: { d: [0, .8, .6] }, mg: [.14, .1, .22], t: [0, .15] }), .95],
    [.55, N * HE + .02, -.1, -.3, homme({ p: 4, c: R.bleu, cv: 'noir', bouche: 'sourire' }), t => pose('hanches', { t: [.4 * sin(t * .7), .1 + .1 * sin(t * 1.3)] }), .95]
  ], G => {
    const s = vif(G); s.add(mobile(q => { q.cyl('lisse', R.boisC, .12, .085, .2, 10, 0, -.1, 0); q.cyl('lisse', R.bleuC, .105, .105, .01, 10, 0, .085, 0); })); const e = vif(G); e.add(mobile(q => { for (let i = 0; i < 20; i++) q.boule('lisse', i % 3 ? '#d6f6ff' : '#7ad4f0', .022 + .012 * (i % 3), .09 * sin(i * 2.4) * (1 - i / 30), .055 * i, .08 * cos(i * 1.7), { n: 5, sy: 3.4 }); })); const pl = vif(G); pl.add(mobile(q => { for (let i = 0; i < 10; i++) q.boule('lisse', '#aee8fb', .04, cos(i * .63) * .3, .04 * (i % 3), sin(i * .63) * .3, { n: 5, sy: 1.7 }); }));
    return t => { const u = tour(t, D), q = lisse(.3, .38, u) * (1 - lisse(.5, .62, u)); s.position.set(-.46, y4 + .24 + .12 * q, Z + .5 + .12 * q); s.rotation.x = 1.9 * q; const v = lisse(.36, .455, u);  e.position.set(-.55, mix(y4 + .2, 1.1, v * v), Z + .72 + .3 * v); v > .01 && u < .475 ? e.scale.set(.9 + v, .8 + .9 * v, .9 + v) : e.scale.setScalar(1e-4); const w = lisse(.445, .56, u);  pl.position.set(-.62, 1.15 * (1 - w) + .02, Z + 1.05); pl.scale.setScalar(w > 0 && w < 1 ? .5 + 1.3 * w : 1e-4); };
  });
}
void THREE; void cos; void pan; void fonce; void amphore; void echelle; void enfant;
