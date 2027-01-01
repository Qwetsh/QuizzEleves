/* L'ARMÉE DE TERRE CUITE. Dans la fosse ouverte, quatre couloirs séparés par des murs de terre battue, des rangs de soldats d'argile tous différents, leurs chevaux devant. L'un d'eux, au milieu, n'en peut plus : il s'étire et bâille, et son voisin le regarde du coin de l'œil.
   LES POTIERS. Ils finissent le dernier : le modèle fait une grimace, le sculpteur la copie ; sur l'étagère les têtes attendent leur corps ; une peintre pose du rouge, car l'armée était peinte de couleurs vives. */
import { O, PI, TAU, sin, cos, abs, max, lisse, perche, fonce, Kit, sansOmbre, hach, allege, tore, rev, tour, mobile } from './base.js';
import { semer } from '../../socle/index.js';
import { scene, quidam, pose, argileux, chinois, chinoise, lance, T, ciseau } from './gens.js';
import { FO, FOSSE } from './plan.js';
/* Soldat d'argile léger : six cents triangles, quatre visages */
function statue(v) {
  const k = new Kit(90 + v), c = ['#cf8a5e', '#c67c52', '#d49468', '#bd744c'][v], d = fonce(c, .78), e = fonce(c, .55), m = 'lisse'; for (const w of [-1, 1]) { k.boite(m, d, .1, .07, .18, w * .08, 0, .03); perche(k, c, [w * .08, .05, 0], [w * .07, .36, 0], .055, .06, m, 5); }
  rev(k, m, c, [[.2, .26], [.13, .44], [.145, .56], [.15, .66], [.09, .74], [.05, .76]], 8, 0, 0, 0, { sz: .84 }); rev(k, m, d, [[.16, .36], [.145, .44], [.16, .56], [.165, .66], [.13, .72]], 8, 0, 0, 0, { sz: .86 }); for (let j = 0; j < 3; j++) for (const i of [-1, 1]) k.boite(m, fonce(c, 1.12), .1, .07, .015, i * .056, .4 + j * .1, .138, i * .25);
  for (const w of [-1, 1]) { const pr = v % 2 && w < 0; perche(k, c, [w * .15, .68, 0], [w * .2, .5, .02], .052, .045, m, 5); perche(k, c, [w * .2, .5, .02], pr ? [-.2, .56, .17] : v % 2 ? [w * .2, .36, .06] : [w * .07, .5, .17], .043, .035, m, 5); } if (v === 1) { k.cyl(m, O.boisC, .013, .013, 1.3, 4, -.2, .02, .2); k.cone(m, O.blanc, .03, .13, 4, -.2, 1.32, .2); }
  k.cyl(m, c, .05, .05, .08, 6, 0, .74, 0); k.boule(m, c, .125, 0, .89, .01, { n: 8, sy: [1.12, 1.2, 1.05, 1.15][v], sx: [1, .94, 1.06, 1][v] }); k.boule(m, d, .128, 0, .93, -.022, { n: 6 }); k.boule(m, d, .05, v % 2 ? .045 : -.04, 1.06, -.03, { n: 4 }); if (v === 2) k.boite(m, d, .22, .07, .2, 0, 1.0, -.02);
  for (const w of [-1, 1]) { k.boite(m, e, .045, .014, .02, w * .05, .9 + .005 * v, .122); k.boite(m, e, .055, .014, .02, w * .052, .935 + .006 * v, .118, 0, 0, w * [.2, -.25, .1, -.1][v]); } k.boite(m, d, .025, .05, .03, 0, .855, .122); k.boite(m, e, [.05, .08, .06, .04][v], .014, .02, 0, .815, .115); if (v % 2) for (const w of [-1, 1]) k.boite(m, e, .05, .014, .02, w * .035, .838, .12, 0, 0, -w * .35); if (v === 2) k.boite(m, e, .05, .05, .03, 0, .765, .1);
  return k.groupe({ ombre: false });
}
const TE = '#d6a968', TE2 = '#c08f52';
export function fosse(k) {
  const f = k.fins, { l, p, h } = FO; /* parois de terre battue en couches, plancher de briques */
  for (const [x, z, w, d] of [[0, -p - .12, 2 * l + .5, .3], [-l - .12, 0, .3, 2 * p], [l + .12, 0, .3, 2 * p], [0, p + .12, 2 * l + .5, .3]]) { const H = z > 1 ? h + .04 : h + .14; for (let j = 0; j < 4; j++) k.boite('lisse', j % 2 ? TE : TE2, w, H / 4 + .002, d, x, -h - .0 + j * H / 4, z); }
  k.boite('brique', '#b98a58', 2 * l, .1, 2 * p, 0, -h - .05, 0); for (const x of [-1.39, 0, 1.39]) for (let j = 0; j < 4; j++) k.boite('lisse', j % 2 ? TE : TE2, .3, (h - .08) / 4 + .002, 2 * p - .5, x, -h + j * (h - .08) / 4, -.25);
  /* poutres du toit pas encore posées, à gauche ; rampe à droite */
  for (let i = 0; i < 5; i++) perche(k, i % 2 ? O.bois : O.boisC, [-l + .15, .06, -1.35 + i * .2], [-1.3, .06, -1.35 + i * .2], .07, .07, 'bois', 7);
  for (const x of [-2.08, .69, 2.08]) cheval(k, x, -h + .05, p - .42);
  void f;
}
/* petit cheval d'argile, face au joueur */
function cheval(k, x, y, z) { const c = '#c67c52', d = fonce(c, .78); k.dans(x, y, z, -PI / 2, .78, () => { const f = k.fins; k.boule('lisse', c, .2, -.12, .62, 0, { n: 9, sx: 1.75, sy: .95, sz: .9 }); for (const [a, b] of [[.12, .11], [.12, -.11], [-.38, .11], [-.38, -.11]]) perche(k, c, [a, .6, b], [a + .02, 0, b], .07, .05, 'lisse', 6); perche(k, c, [.12, .72, 0], [.36, 1.08, 0], .14, .09, 'lisse', 7); k.boule('lisse', c, .1, .46, 1.1, 0, { n: 8, sx: 1.7, sy: .9 }); for (const v of [-1, 1]) { f.cone('lisse', c, .03, .1, 5, .36, 1.17, v * .05); f.boule('lisse', d, .022, .5, 1.14, v * .075, { n: 5 }); } for (let i = 0; i < 5; i++) f.boite('lisse', d, .09, .1, .04, .3 - i * .05, 1.1 - i * .085, 0, 0, 0, .9); perche(f, d, [-.45, .68, 0], [-.55, .3, 0], .04, .03, 'lisse', 5); tore(f, 'lisse', d, .15, .02, .18, .8, 0, { ry: PI / 2, rx: .5, n: 10, f: 4 }); }); }
export function armee(ile) {
  const M = [0, 1, 2, 3].map(v => { return statue(v); }), L = [[], [], [], []], [cx, cz] = FOSSE;
  let n = 0; for (let c = 0; c < 4; c++) for (let j = 0; j < 6; j++) for (const s of [-.27, .27]) { const x = -2.08 + c * 1.39 + s, z = -1.38 + j * .47, tete = [0, 2, 3].includes(c) && j > 4; if (tete || c === 1 && j === 5 && s < 0 || (allege() && (j + c) % 2)) continue; L[(n++ * 7 + c) % 4].push({ x: cx + x, y: -FO.h + .05, z: cz + z, ry: .1 * (hach(n, 4) - .5), s: 1.06 + .07 * hach(n, 2) }); }
  L.forEach((P, v) => semer(ile, M[v], P));
}
export const baille = k => scene(k, [[-.96, -FO.h + .05, .98, 0, argileux(2, { bouche: 'crie', yeux: 'dort' }), t => { const u = tour(t, 9), a = lisse(.1, .28, u) * (1 - lisse(.55, .7, u)), w = sin(t * 5) * a; return pose('ferme', { h: .34 + .03 * a, pen: -.18 * a, ro: .09 * w, md: [-.14 - .1 * a, .03 + .47 * a, .05], mg: [.14 + .08 * a, .0 + .5 * a, .05], coude: [[-1, .1, 0], [1, .1, 0]], t: [0, -.45 * a] }); }, 1.3],
  [-.42, -FO.h + .05, .98, 0, argileux(3, { yeux: 'ouverts', bouche: 'droit', regard: [-1, .2] }), t => { const u = tour(t, 9), a = lisse(.2, .3, u) * (1 - lisse(.72, .8, u)); return pose('ferme', { t: [-.75 * a, 0], md: [-.14, .03, .05], mg: [.06, .14, .16] }); }, 1.1]]);
/* ---------- L'atelier ---------- */
export function atelier(k) {
  const f = k.fins; k.boite('lisse', O.boisC, 1.35, .07, .34, 1.12, .42, -.1); for (const v of [-1, 1]) k.boite('lisse', O.bois, .08, .5, .3, 1.12 + v * .6, -.06, -.1); for (let i = 0; i < 4; i++) { const c = ['#cf8a5e', '#c67c52', '#d49468', '#bd744c'][i], x = .66 + i * .33; k.boule('lisse', c, .115, x, .61, -.1, { n: 9, sy: 1.15 }); f.boule('lisse', fonce(c, .72), .05, x + (i % 2 ? .03 : -.03), .76, -.12, { n: 6 }); for (const v of [-1, 1]) f.boite('lisse', fonce(c, .5), .035, .012, .02, x + v * .04, .63, .005); f.boule('lisse', fonce(c, .9), .018, x, .6, .015, { n: 4 }); if (i % 2) f.boite('lisse', fonce(c, .5), .07, .014, .02, x, .565, .005); else f.boule('lisse', fonce(c, .5), .02, x, .56, .0, { n: 5 }); f.cyl('lisse', c, .04, .05, .07, 7, x, .46, -.1); }
  for (let i = 0; i < 4; i++) { f.cyl('lisse', O.cuite, .07, .055, .09, 8, 1.2 - .17 * i, 0, .5, {}); f.cyl('lisse', [O.rouge, O.lapis, O.vert, O.violet][i], .06, .06, .012, 8, 1.2 - .17 * i, .085, .5); } k.boule('lisse', O.cuite, .24, -1.35, .1, .1, { n: 8, sy: .6 });
}
export const potiers = k => scene(k, [
  [-.15, 0, -.1, .15, argileux(1, { c: '#c67c52', cm: O.rouge, robe: O.rouge }), () => pose('ferme', { md: [-.14, .03, .05], mg: [.14, .0, .06] }), 1.08],
  [.42, 0, .2, -2.2 + .9, chinoise({ p: 5, c: '#ffb3c8', c2: O.lapis, tient: T.pinceau }), t => pose('debout', { md: [-.1 + .05 * sin(t * 2.6), .16 + .06 * sin(t * 1.3), .22], od: { d: [-.3, .1, 1] }, t: [0, .15], mg: [.1, .1, .1] }), .98],
  [-.82, 0, .25, -.9, chinois({ p: 0, c: O.lapis, c2: O.or, barbe: 'bacchantes', bouche: 'droit', porte: q => { q.boule('lisse', '#d49468', .11, 0, .06, .05, { n: 9, sy: 1.15 }); q.boule('lisse', '#8a4f30', .05, 0, .2, .03, { n: 6 }); }, tient: ciseau }), t => pose('debout', { mg: [.06, .14, .2], md: [.0 + .02 * sin(t * 7), .2, .24], od: { d: [.6, 0, .6] }, t: [-.35 + .35 * lisse(0, .3, sin(t * .9)), .2 * lisse(0, .3, sin(t * .9))] })],
  [-1.5, 0, .5, .9, chinois({ p: 2, c: O.or, c2: O.rouge, court: true, bouche: 'crie', yeux: 'ronds', sourcils: -1 }), t => pose('ferme', { md: [-.13, .36 + .02 * sin(t * 3), .1], mg: [.13, .36 + .02 * sin(t * 3 + 1), .1], coude: [[-1, .1, 0], [1, .1, 0]], t: [0, 0, .3 * sin(t * .9)] })]
]);
void PI; void TAU; void cos; void abs; void max; void rev; void mobile;
