/* LE MANOIR HANTÉ (le phare) : bois gris lilas, ardoises violettes, tours de guingois. Sa façade a presque un visage : deux lucarnes pour les yeux, la véranda pour la bouche. */
import { THREE, C, mobile, feuillage, grille, fenetre, oeil, carreau, tordu, epi, crete, lanterne, citrouille, chat, geo, gradins, archivolte, rev, perche, marches, ancre, tourne, PI, TAU, sin, cos, mix, lisse, max } from './communs.js';
/* Mur en bardage : planches horizontales qui se recouvrent, éclairées par leurs chants */
export function bardage(k, c, l, h, x, y, z, ry = 0, pas = .15, trous = []) {
  const P = [], n = Math.max(1, Math.round(h / pas)), p = h / n; for (let i = 0; i < n; i++) { const y0 = i * p, y1 = y0 + p, seg = [[-l / 2, l / 2]]; for (const [a, b, c0, c1] of trous) if (y1 > c0 + .01 && y0 < c1 - .01) for (let j = seg.length - 1; j >= 0; j--) { const [u, v] = seg[j]; if (b <= u || a >= v) continue; seg.splice(j, 1); if (a > u) seg.push([u, a]); if (b < v) seg.push([b, v]); }
    for (const [u, v] of seg) { P.push(u, y0, .035, v, y0, .035, v, y1, 0, u, y0, .035, v, y1, 0, u, y1, 0, u, y0, 0, v, y0, 0, v, y0, .035, u, y0, 0, v, y0, .035, u, y0, .035); } }
  k.add('lisse', geo(P), c, { x, y, z, ry });
}
const cadreCoins = (k, l, p, y, h, x = 0, z = 0, w = .1) => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('lisse', C.moulure, w, h, w, x + a * l / 2, y, z + b * p / 2); };
const corniche = (k, l, p, y, x = 0, z = 0) => { k.boite('lisse', C.moulure, l + .3, .08, p + .3, x, y, z); k.boite('lisse', C.mur2, l + .16, .08, p + .16, x, y - .08, z); const n = Math.round(l / .3); for (let i = 0; i <= n; i++) k.boite('lisse', C.moulure, .05, .12, .09, x - l / 2 + i * l / n, y - .13, z + p / 2 + .07); };
/* Le corps du logis : 3,4 × 2,8, deux étages, toit brisé aux pentes creuses */
export function corps(k) {
  k.boite('pierre', C.pierre2, 7.4, .5, 4.4, .1, -.12, -.2); k.boite('pierre', C.pierre, 7.6, .08, 4.6, .1, .36, -.2);
  const y0 = .44, l = 3.5, p = 2.7, h = 2.95; k.boite('lisse', C.mur2, l - .04, h, p - .3, 0, y0, -.28);
  bardage(k, C.mur, p, h, l / 2, y0, -.13, PI / 2); bardage(k, C.mur, p, h, -l / 2, y0, -.13, -PI / 2);
  /* rez-de-chaussée */
  bardage(k, C.mur, l, 1.5, 0, y0, 1.2, 0); porte(k, .1, y0, 1.24); fenetre(k, .5, .82, -1.05, y0 + .34, 1.24, 0, { rideau: C.rouge }); fenetre(k, .5, .82, 1.2, y0 + .34, 1.24, 0, { rideau: C.rouge });
  /* étage : vraies ouvertures, la silhouette au chandelier passe derrière (z entre 1,02 et 1,14) */
  const T = [-1.12, 0, 1.12].map(x => [x - .27, x + .27, .42, 1.18]); bardage(k, C.mur, l, h - 1.5, 0, y0 + 1.5, 1.2, 0, .15, T);
  k.peindre('lumineux', new THREE.PlaneGeometry(l - .3, .95, 12, 2), (x, y) => new THREE.Color(C.jaune).multiplyScalar(mix(1.42, .95, Math.abs(y) * 2) * (1 + .06 * sin(x * 9))), { x: 0, y: y0 + 2.3, z: 1.0 });
  for (const [a, b, c, d] of T) { const x = (a + b) / 2, y = y0 + 1.5 + c, w = .05; for (const v of [-1, 1]) k.boite('lisse', C.moulure, w, d - c + w, .2, x + v * (.27 + w / 2), y - .02, 1.16); k.boite('lisse', C.moulure, .7, .06, .26, x, y - .06, 1.18); k.boite('lisse', C.moulure, .72, .06, .26, x, y + d - c, 1.18); k.plaque('lisse', C.moulure, [[-.36, 0], [.36, 0], [0, .2]], .07, x, y + d - c + .06, 1.25); k.boite('lisse', C.moulure, .024, d - c, .03, x, y, 1.22); k.boite('lisse', C.moulure, .54, .024, .03, x, y + (d - c) * .55, 1.22); }
  k.boite('lisse', C.moulure, l + .12, .1, .12, 0, y0 + 1.46, 1.22); cadreCoins(k, l, p, y0, h, 0, -.13); corniche(k, l, p, y0 + h, 0, -.13);
  toitCorps(k, y0 + h + .08);
}
function toitCorps(k, y) {
  gradins(k, 'ardoise', C.ardoise, [[1.98, 1.58, 0], [1.72, 1.32, .22], [1.5, 1.1, .62], [1.36, .96, 1.15], [1.28, .88, 1.72]], 0, y, -.13); k.boite('lisse', C.moulure, 2.7, .1, 1.9, 0, y + 1.7, -.13); k.boite('ardoise', C.ardoise2, 2.5, .05, 1.7, 0, y + 1.79, -.13);
  for (const z of [-1, 1]) crete(k, [-1.26, y + 1.82, -.13 + z * .84], [1.26, y + 1.82, -.13 + z * .84], .24); for (const x of [-1, 1]) crete(k, [x * 1.26, y + 1.82, -.97], [x * 1.26, y + 1.82, .71], .24); for (const x of [-1, 1]) epi(k, x * 1.28, y + 1.8, .73, .55);
  /* les deux lucarnes-yeux : ronds verts sous des paupières de travers */
  for (const v of [-1, 1]) { k.pousse(v * .74, y + .3, 1.12, 0, 1, 0, v * -.09); k.boite('lisse', C.mur, .74, .84, .7, 0, 0, -.3); oeil(k, .29, 0, .44, .06, 0, { c: C.acide, e: 1.35, croix: false }); k.boule('lisse', '#221a38', .11, 0, .43, .07, { n: 12, sx: .52, sy: 1.7, sz: .35 }); k.boule('lumineux', '#fffbe0', .03, .05, .53, .115, { n: 6 }); k.prisme('ardoise', C.ardoise2, .98, .5, .95, 0, .82, -.22); for (const s of [-1, 1]) k.boite('lisse', C.moulure, .62, .07, .08, s * .23, 1.01, .26, 0, 0, -s * .8); epi(k, 0, 1.28, .18, .32); k.tire(); }
}
function porte(k, x, y, z) {
  k.pousse(x, y, z); for (const v of [-1, 1]) { k.boite('lisse', C.moulure, .09, 1.02, .12, v * .37, 0, .02); carreau(k, C.lilas, .1, .7, v * .27, .16, .02, 0, 1.2); } k.boite('bois', '#6d2440', .42, .98, .06, 0, 0, .02); for (const v of [-1, 1]) for (const [h, q] of [[.1, .3], [.5, .36]]) k.boite('bois', '#8a3353', .14, q, .03, v * .1, h, .05);
  k.boite('lisse', C.moulure, .86, .06, .14, 0, 1, .02); k.peindre('lumineux', new THREE.CircleGeometry(.34, 14, 0, PI), () => new THREE.Color(C.jaune).multiplyScalar(1.3), { y: 1.05, z: .03 }); archivolte(k, 'lisse', C.moulure, .7, .001, 'plein', .06, .07, 0, 1.04, .02);
  k.tore('metal', C.or, .05, .012, 0, .62, .08, { n: 10 }); k.boule('metal', C.or, .022, .15, .46, .08, { n: 6 }); k.boite('tissu', '#7d3a58', .6, .02, .3, 0, 0, .3); k.tire();
}
/* La grande tour de gauche : huit pans, elle penche, sa chambre haute déborde et sa flèche se tord comme un chapeau de sorcière */
export function grandeTour(k) {
  k.pousse(-2.62, .4, .42, 0, 1, 0, .045); const n = 8, r = 1.0, ap = q => q * cos(PI / n), faces = (f, L = [-2, -1, 0, 1, 2]) => L.forEach(i => f(i * TAU / n, i));
  tordu(k, 'pierre', C.pierre, [[1.12, -.3], [1.12, .5], [1.04, .58]], n); tordu(k, 'lisse', C.mur, [[r, .5], [r, 5.05]], n);
  for (let j = 0; j < 30; j++) tordu(k, 'lisse', j % 2 ? C.mur : '#b1a7c4', [[r + .005, .58 + j * .15], [r + .035, .58 + j * .15], [r + .006, .72 + j * .15]], n); // bardage
  for (const y of [.5, 2.0, 3.5]) tordu(k, 'lisse', C.moulure, [[r + .02, y], [r + .1, y + .03], [r + .1, y + .1], [r + .02, y + .13]], n);
  for (let i = 0; i < n; i++) { const a = PI / n + i / n * TAU; k.boite('lisse', C.moulure, .1, 4.6, .06, sin(a) * r * 1.01, .5, cos(a) * r * 1.01, a); }
  for (const [y, c, L] of [[.95, C.jaune, [0, 2, -2]], [2.45, C.acide, [0, 1, -1]], [3.95, C.jaune, [0, 1, -1, 2, -2]]]) faces(a => fenetre(k, .36, .7, sin(a) * (ap(r) + .02), y, cos(a) * (ap(r) + .02), a, { c, rideau: c === C.jaune ? C.rougeF : null }), L);
  /* chambre haute en encorbellement */
  for (let i = 0; i < n; i++) { const a = i / n * TAU; k.boite('lisse', C.moulure, .09, .34, .26, sin(a) * 1.02, 4.78, cos(a) * 1.02, a, .5); }
  tordu(k, 'lisse', C.mur2, [[1.0, 4.95], [1.22, 5.12], [1.22, 5.4]], n); tordu(k, 'lisse', C.moulure, [[1.2, 5.38], [1.32, 5.42], [1.32, 5.5], [1.16, 5.52]], n); tordu(k, 'lisse', C.mur, [[1.12, 5.5], [1.12, 6.5]], n); faces(a => fenetre(k, .52, .72, sin(a) * (ap(1.12) + .015), 5.62, cos(a) * (ap(1.12) + .015), a, { c: C.jaune, fronton: false, appui: false, e: 1.35 }), [-3, -2, -1, 0, 1, 2, 3]);
  tordu(k, 'lisse', C.moulure, [[1.12, 6.42], [1.36, 6.5], [1.36, 6.58], [1.1, 6.6]], n);
  const dev = y => { const t = max(0, (y - 7) / 3.1); return [.62 * t * t - .12 * t, .1 * t]; };
  tordu(k, 'ardoise', C.ardoise, [[1.56, 6.5], [1.3, 6.72], [1.06, 7.1], [.86, 7.6], [.66, 8.2], [.46, 8.85], [.27, 9.5], [.1, 10.05]], n, dev); for (let i = 0; i < n; i++) { const a = PI / n + i / n * TAU, L = [[1.56, 6.5], [1.3, 6.72], [1.06, 7.1], [.86, 7.6], [.66, 8.2], [.46, 8.85], [.27, 9.5], [.1, 10.05]].map(([q, y]) => { const d = dev(y); return [sin(a) * q + d[0], y + .01, cos(a) * q + d[1]]; }); k.tube('metal', C.ardoise2, L, .032, 10, 4); }
  { const a = 0, d = dev(7.7); k.pousse(d[0] + sin(a) * .8, 7.32, d[1] + cos(a) * .82, a); k.boite('lisse', C.mur, .42, .44, .5, 0, 0, -.2); fenetre(k, .22, .3, 0, .06, .055, 0, { c: C.acide, fronton: false, appui: false, cx: 0, cy: 1 }); k.prisme('ardoise', C.ardoise2, .62, .34, .62, 0, .43, -.16); k.tire(); }
  const f = dev(10.05); epi(k, f[0], 10.02, f[1], .75); k.tire();
}
/* La tour carrée de droite, sa bretèche vitrée et son toit creusé */
export function tourCarree(k) {
  k.pousse(2.42, .4, .08, 0, 1, 0, -.04); const c = 1.75; k.boite('lisse', C.mur2, c - .06, 4.4, c - .06); for (const [x, z, a] of [[0, c / 2 - .03, 0], [c / 2 - .03, 0, PI / 2], [-c / 2 + .03, 0, -PI / 2]]) bardage(k, C.mur, c - .06, 4.4, x, 0, z, a); cadreCoins(k, c, c, 0, 4.4); k.boite('lisse', C.moulure, c + .14, .1, c + .14, 0, 1.46, 0); k.boite('lisse', C.moulure, c + .14, .1, c + .14, 0, 2.96, 0);
  fenetre(k, .62, .84, 0, .36, c / 2 + .01, 0, { cx: 2, rideau: C.rouge }); fenetre(k, .44, .76, 0, 3.32, c / 2 + .01, 0, { c: C.acide, volets: C.ardoise }); for (const y of [.4, 1.9, 3.35]) fenetre(k, .42, .74, c / 2 + .01, y, .1, PI / 2, { c: y > 3 ? C.acide : C.jaune, volets: C.ardoise });
  /* bow-window */
  k.pousse(0, 1.5, c / 2); const pr = [[.0, 0], [.42, .22], [.55, .3], [.55, .42]]; tordu(k, 'lisse', C.moulure, pr, 8, () => [0, .02]); for (const a of [-1, 0, 1]) { const A = a * PI / 4; k.boite('lisse', C.mur, .44, .2, .04, sin(A) * .5, .42, .02 + cos(A) * .5, A); fenetre(k, .3, .66, sin(A) * .5, .66, .02 + cos(A) * .5, A, { fronton: false, rideau: C.rouge, appui: false, e: 1.35 }); } tordu(k, 'lisse', C.moulure, [[.5, 1.36], [.64, 1.4], [.64, 1.46]], 8, () => [0, .02]); tordu(k, 'ardoise', C.ardoise, [[.68, 1.44], [.46, 1.62], [.2, 1.85], [.02, 2.0]], 8, () => [0, .02]); k.tire();
  corniche(k, c, c, 4.42); const L = [[1.12, 1.12, 0], [.92, .92, .2], [.7, .7, .62], [.48, .48, 1.25], [.27, .27, 2.0], [.07, .07, 2.75]]; k.pousse(0, 4.48, 0, 0, 1, 0, .03); gradins(k, 'ardoise', C.ardoise, L); for (const a of [-1, 1]) for (const b of [-1, 1]) k.tube('metal', C.ardoise2, L.map(q => [a * q[0], q[2] + .01, b * q[1]]), .03, 8, 4);
  k.dans(0, .4, .74, 0, 1, () => { k.boite('lisse', C.mur, .5, .5, .5, 0, 0, -.2); oeil(k, .16, 0, .28, .06, 0, { c: C.jaune }); k.prisme('ardoise', C.ardoise2, .72, .36, .66, 0, .5, -.16); }); epi(k, 0, 2.72, 0, .7); k.tire(); k.tire();
}
/* Derrière : le grand pignon pointu à la rosace verte, et les cheminées de travers */
export function pignon(k) {
  const y = .4, H = 4.7; k.boite('lisse', C.mur2, 2.3, H, 2.0, .35, y, -1.5); k.plaque('lisse', C.mur, [[-1.15, 0], [1.15, 0], [0, 2.3]], .1, .35, y + H, -.54); k.prisme('ardoise', C.ardoise, 2.75, 2.5, 2.3, .35, y + H - .06, -1.62); for (const v of [-1, 1]) k.boite('lisse', C.moulure, 2.82, .1, .12, .35 + v * .68, y + H + 1.13, -.42, 0, 0, -v * 1.068); oeil(k, .36, .35, y + H + .78, -.47, 0, { c: C.acide }); tourne(8, a => k.boite('lisse', C.moulure, .025, .36, .03, .35 + sin(a) * .18, y + H + .6 + cos(a) * .18, -.44, 0, 0, -a)); crete(k, [.35, y + H + 2.42, -.5], [.35, y + H + 2.42, -2.7], .22); epi(k, .35, y + H + 2.36, -.44, .7);
  cheminee(k, -1.25, 3.2, -1.3, 3.5, .07); cheminee(k, 3.25, 3, -1.0, 2.9, -.09); k.boite('lisse', C.mur, 2.2, 3.0, 1.6, -1.8, y, -1.4); gradins(k, 'ardoise', C.ardoise2, [[1.3, 1.0, 0], [.8, .5, .9], [.7, .1, 1.3]], -1.8, y + 3, -1.4);
}
function cheminee(k, x, y, z, h, a) { k.pousse(x, y, z, 0, 1, 0, a); k.boite('brique', '#a0708a', .46, h * .5, .46); k.tire(); k.pousse(x - sin(a) * h * .5, y + h * .49, z, .1, 1, 0, -a * .9); k.boite('brique', '#a0708a', .42, h * .5, .42); k.boite('pierre', C.pierre, .58, .1, .58, 0, h * .5); for (const v of [-1, 1]) k.cyl('lisse', '#c07a62', .07, .09, .28, 8, v * .11, h * .5 + .1, 0); k.tire(); }
export const FUMEE = [[-1.0, 6.9, -1.3], [3.35, 6.1, -1.0]];
/* La véranda : plancher, poteaux tournés, balustrade, toit d'ardoise, marches et lanterne */
export function veranda(k) {
  const z0 = 1.25, z1 = 2.5, y = .44, xa = -1.72, xb = 3.35, ht = 1.32; k.boite('bois', C.bois, xb - xa, .1, z1 - z0 + .1, (xa + xb) / 2, y - .1, (z0 + z1) / 2); k.boite('pierre', C.pierre2, xb - xa - .1, .5, z1 - z0, (xa + xb) / 2, y - .6, (z0 + z1) / 2 - .05);
  const X = [xa + .08, -.52, .72, 1.6, 2.45, xb - .08]; for (const x of X) { rev(k, 'lisse', C.moulure, [[.075, 0], [.075, .16], [.045, .2], [.035, .5], [.06, .56], [.035, .62], [.04, 1.1], [.075, 1.16], [.075, ht]], 8, x, y, z1 - .08); for (const v of [-1, 1]) if (x + v * .3 > xa && x + v * .3 < xb) k.plaque('lisse', C.moulure, [[0, 0], [v * .3, 0], [v * .2, -.07], [v * .08, -.12], [0, -.34]], .035, x, y + ht, z1 - .08); }
  k.boite('lisse', C.moulure, xb - xa + .1, .12, .12, (xa + xb) / 2, y + ht, z1 - .08); for (let i = 0; i < X.length - 1; i++) if (i !== 1) { const a = X[i], b = X[i + 1], n = Math.max(2, Math.round((b - a) / .16)); k.boite('lisse', C.moulure, b - a, .045, .06, (a + b) / 2, y + .44, z1 - .08); k.boite('lisse', C.moulure, b - a, .04, .05, (a + b) / 2, y + .1, z1 - .08); for (let j = 1; j < n; j++) k.boite('lisse', C.moulure, .035, .32, .035, a + (b - a) * j / n, y + .13, z1 - .08); }
  const w = xb - xa + .3, xm = (xa + xb) / 2; k.add('ardoise', geo([-w / 2, 0, 1.42, w / 2, 0, 1.42, w / 2, .46, 0, -w / 2, 0, 1.42, w / 2, .46, 0, -w / 2, .46, 0]), C.ardoise, { x: xm, y: y + ht + .1, z: z0 }); k.boite('lisse', C.moulure, w, .07, .06, xm, y + ht + .06, z1 + .17); k.boite('lisse', C.sombre, w - .1, .02, 1.3, xm, y + ht + .06, (z0 + z1) / 2);
  k.plaque('lisse', C.moulure, [[-.62, 0], [.62, 0], [0, .56]], .08, .1, y + ht + .16, z1 + .1); k.prisme('ardoise', C.ardoise2, 1.5, .68, .9, .1, y + ht + .14, z1 - .36); oeil(k, .12, .1, y + ht + .36, z1 + .145, 0, { c: C.acide });
  lanterne(k, .1, y + ht - .42, z1 - .1, .8); k.boite('bois', C.boisC, 1.1, .1, .3, .1, .28, z1 + .15); marches(k, 'pierre', C.pierre, 1.2, .3, .7, 3, .3); k.pousse(.1, 0, z1 + .1); marches(k, 'pierre', C.pierre, 1.25, .36, .8, 3, .2); k.tire();
  for (const [x, r, v] of [[-.62, .2, 0], [.86, .22, 1], [-1.35, .17, 2]]) citrouille(k, x, x === -1.35 ? y : 0, x === -1.35 ? z1 - .3 : z1 + .35, r, x < 0 ? .2 : -.2, { v }); chat(k, 2.85, y, z1 - .42, -.3, .85); citrouille(k, 3.12, y, z1 - .4, .16, 0, { v: 1 });
}
/* La balancelle de la véranda : elle bouge toute seule */
export function balancelle(k) { const g = ancre(k, 2.02, 1.7, 1.98), q = mobile(5); for (const v of [-1, 1]) { perche(q, C.fer, [v * .34, 0, 0], [v * .34, -.78, .1], .012); perche(q, C.fer, [v * .34, 0, 0], [v * .34, -.72, -.16], .012); } for (let i = 0; i < 3; i++) q.boite('bois', C.rouge, .74, .03, .08, 0, -.82, -.06 + i * .09); for (let i = 0; i < 3; i++) q.boite('bois', C.rouge, .74, .06, .025, 0, -.72 + i * .09, -.15 - i * .015); g.add(q.groupe()); return { groupe: g, maj: t => { g.rotation.x = .2 * sin(t * 1.25); } }; }
/* La silhouette au chandelier passe de fenêtre en fenêtre, sans se presser */
export function silhouette(k) {
  const g = ancre(k, 0, 2.3, 1.07), q = mobile(6), n = '#2a1c3e'; q.plaque('lisse', n, [[-.13, 0], [.13, 0], [.1, .3], [.12, .42], [.05, .47], [-.05, .47], [-.12, .42], [-.1, .3]], .03); q.boule('lisse', n, .085, 0, .56, 0, { n: 9, sz: .3 }); q.boule('lisse', n, .05, -.06, .63, 0, { n: 7, sz: .4 }); q.plaque('lisse', n, [[.08, .38], [.24, .43], [.24, .48], [.08, .45]], .03); q.boite('lisse', n, .02, .1, .02, .23, .47, .01); q.boite('lisse', n, .17, .02, .02, .23, .55, .01);
  q.eclat = 2.6; for (const v of [-1, 0, 1]) { q.boite('lisse', n, .022, .06, .02, .23 + v * .07, .56, .01); q.boule('lumineux', '#fff0b8', .022, .23 + v * .07, .65, .015, { n: 6, sy: 1.6 }); } const o = q.groupe({ ombre: false }); g.add(o);
  return { groupe: g, maj: t => { const u = t * .13 % 2, a = u < 1 ? u : 2 - u; o.position.x = mix(-1.5, 1.5, lisse(.06, .94, a)); o.scale.x = u < 1 ? 1 : -1; } };
}
/* L'usure : volets cloués, lierre qui monte, grille au bord de la butte, boîte aux lettres */
export function usure(k, H) {
  const clou = (x, y, z, ry, l) => { k.pousse(x, y, z, ry); for (const [dy, a] of [[.12, .22], [.36, -.16], [.58, .1]]) k.boite('bois', C.boisC, l, .1, .03, 0, dy, .06, 0, 0, a); k.tire(); }; clou(3.33, 2.35, .18, PI / 2, .72);
  for (let i = 0; i < 20; i++) { const u = i / 19; feuillage(k, ['#3f8a7e', '#4f7fa0', '#6a5fae'][i % 3], .26 - .1 * u, 3.3 + .1 * sin(i * 2.3) - .12 * u, .5 + u * 3.6, 1.0 + .16 * cos(i * 1.7), i, { leger: true, sz: .6 }); } for (let i = 0; i < 9; i++) feuillage(k, i % 2 ? '#3f8a7e' : '#6a5fae', .22, -3.55 + .1 * sin(i * 2), .4 + i * .24, .95 + .1 * cos(i), i, { leger: true, sx: .6 });
  const bord = [[-4.35, 1.4], [-3.6, 2.55], [-2.2, 3.25], [-.75, 3.62]], bord2 = [[1.2, 3.62], [2.7, 3.3], [3.7, 2.4], [4.1, 1.2]]; for (const L of [bord, bord2]) for (let i = 0; i + 1 < L.length; i++) grille(k, L[i], L[i + 1], H, { h: .6 });
}
