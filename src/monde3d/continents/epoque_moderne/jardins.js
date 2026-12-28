/* LE JARDIN À LA FRANÇAISE (vers 1670) : quatre parterres de broderie parfaitement symétriques autour d'un bassin rond, ifs taillés, orangers en caisses,
   quatre statues, balustrade au bout de l'allée. Repère : centre du bassin ; u = x (axe du palais en u = 0), w = z. Un seul quart est dessiné, les autres en sont les reflets. */
import { THREE, C, Kit, rev, gradins, faces, nappe, barre, disque, buis, ifCone, ifBoules, boisCaisse, statue, vase, balustrade, gens, banc, allege, hasard, mix, PI, sin, cos, max, min, round, hypot, sqrt, abs } from './communs.js';
import { EauVive } from '../plantes_botanique/modelage.js';
/* Ruban de buis le long d'une ligne (courbe ou brisée) : section arrondie, largeur l, hauteur h */
export function ruban(k, pts, l, h, c, { courbe = true, ferme = false, y = 0, pas = .11 } = {}) {
  let P; if (courbe) { const q = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), ferme, 'centripetal'); P = q.getSpacedPoints(max(4, round(q.getLength() / (allege() ? pas * 2 : pas)))).map(v => [v.x, v.z]); } else P = ferme ? [...pts, pts[0]] : pts;
  const n = P.length - 1, S = [[-1, 0], [-1, .72], [-.62, 1], [.62, 1], [1, .72], [1, 0]], N = P.map((p, i) => { const a = P[i ? i - 1 : ferme ? n - 1 : 0], b = P[i < n ? i + 1 : ferme ? 1 : n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = hypot(...u) || 1, lv = hypot(...v) || 1, un = i || ferme ? [-u[1] / lu, u[0] / lu] : [-v[1] / lv, v[0] / lv], vn = i < n || ferme ? [-v[1] / lv, v[0] / lv] : un, m = [un[0] + vn[0], un[1] + vn[1]], lm = hypot(...m) || 1, q = min(1.6, 2 / lm) / lm; return [m[0] * q, m[1] * q]; });
  const L = []; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const f = (a, s) => [P[a][0] + N[a][0] * s[0] * l / 2, y + s[1] * h, P[a][1] + N[a][1] * s[0] * l / 2]; L.push([f(i, S[j]), f(i, S[j + 1]), f(i + 1, S[j + 1]), f(i + 1, S[j])]); } faces(k, 'feuille', c, L);
  if (!ferme) for (const [a, d] of [[0, 1], [n, 0]]) { const f = S.map(s => [P[a][0] + N[a][0] * s[0] * l / 2, y + s[1] * h, P[a][1] + N[a][1] * s[0] * l / 2]); faces(k, 'feuille', c, [d ? f.reverse() : f]); }
}
const R0 = 2.35, A = [1.05, .55], Z = [4.5, 4.55]; // rond du bassin, coin intérieur et coin extérieur d'un parterre
const contour = (e, n = 9) => { const r = R0 + e, a0 = Math.acos((A[0] + e) / r), a1 = Math.asin((A[1] + e) / r), P = [[A[0] + e, Z[1] - e], [Z[0] - e, Z[1] - e], [Z[0] - e, A[1] + e]]; for (let i = 0; i <= n; i++) { const a = mix(a1, a0, i / n); P.push([cos(a) * r, sin(a) * r]); } return P; };
const T = (p, f = 1) => f > 0 ? p : [p[1], p[0]]; // reflet du motif dans la diagonale du parterre
function broderie(k) {
  const g = '#2f7a3c', g2 = '#46964a', h = .15, l = .13, y = .07, V = (pts, w = l, c = g) => { for (const f of [1, -1]) ruban(k, pts.map(p => T(p, f)), w, h, c, { y }); };
  V([[2.2, 2], [2.25, 2.6], [1.88, 3.05], [1.72, 3.55], [2, 3.95], [2.45, 3.9], [2.58, 3.5], [2.3, 3.25], [2.06, 3.45]]); // grande crosse
  V([[2.3, 2.55], [2.62, 2.95], [3.05, 3.12], [3.4, 3.42], [3.3, 3.82], [2.95, 3.88], [2.85, 3.6]], .11, g2); V([[3.05, 3.12], [3.02, 2.82], [3.02, 2.82]].slice(0, 2), .1, g2);
  V([[1.7, 3.05], [1.5, 2.75], [1.62, 2.45]], .1, g2); V([[2.62, 2.95], [2.72, 2.72]], .1, g2);
  for (const [a, b, r] of [[2.35, 2.35, .2], [2.68, 2.68, .16], [2.95, 2.95, .13]]) ruban(k, [[a - r, b + r], [a + .02, b + .02], [a + r, b - r]], .1, h, g2, { y }); ruban(k, [[1.98, 1.98], [3.2, 3.2]], .12, h, g, { y }); // tige de la palmette, sur la diagonale
  for (const [a, b, r] of [[3.62, 3.62, .15], [2.3, 3.55, .08], [3.55, 2.3, .08], [3.1, 3.66, .07], [3.66, 3.1, .07]]) buis(k, a, y + r * .8, b, r, '#4c9a48');
}
const COUL = [['#ff5f7a', '#ffffff'], ['#ffd23f', '#ff8a3c'], ['#8f6be0', '#ffffff'], ['#ff5f7a', '#ffd23f']];
function parterre(k, q) {
  const f = contour(0), lo = p => p.map(([x, z]) => [x, -z]); k.plaque('lisse', C.clair, lo(contour(-.09)), .1, 0, .02, 0, { rx: -PI / 2 }); k.plaque('terre', '#7a5236', lo(contour(.03)), .1, 0, .035, 0, { rx: -PI / 2 }); k.plaque('lisse', '#f6dfb4', lo(contour(.44)), .1, 0, .055, 0, { rx: -PI / 2 });
  ruban(k, contour(.09), .15, .27, C.buis, { courbe: false, ferme: true, y: .03 }); ruban(k, contour(.47), .11, .2, C.buisC, { courbe: false, ferme: true, y: .05 });
  /* plate-bande de fleurs entre les deux haies basses */ ruban(k, contour(.28), .13, .16, '#4f9a48', { courbe: false, ferme: true, y: .03 }); const P = [...contour(.28)], [c1, c2] = COUL[q], r = hasard(7); P.push(P[0]); let d = 0; for (let i = 0; i + 1 < P.length; i++) { const L = hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), n = max(1, round(L / .17)); for (let j = 0; j < n; j++, d++) { const x = mix(P[i][0], P[i + 1][0], j / n), z = mix(P[i][1], P[i + 1][1], j / n); k.boule('lisse', d % 3 ? c1 : c2, .066, x + r(-.03, .03), .2 + r(0, .035), z + r(-.03, .03), { n: 5, sy: .75 }); } }
  broderie(k); ifCone(k, 4.22, .03, 4.27, 1.35, .27); ifCone(k, 1.33, .03, 4.27, 1.05, .22); ifCone(k, 4.22, .03, .83, 1.05, .22); { const a = PI / 4, r = R0 + .28; ifBoules(k, cos(a) * r, .03, sin(a) * r, .95); }
}
export function jardin(k) {
  for (const [q, a, b] of [[0, 1, -1], [1, -1, -1], [2, 1, 1], [3, -1, 1]]) k.etire(a, 1, b, () => parterre(k, q < 2 ? 0 : 1));
  /* bassin : margelle ronde, groupe doré */ rev(k, 'lisse', C.clair, [[1.72, -.1], [1.72, .24], [1.68, .28], [1.42, .28], [1.4, .24], [1.4, -.1]], 48); rev(k, 'lisse', '#5fb3cc', [[1.42, .04], [0, .04]], 32); rev(k, 'pierre', C.blond2, [[1.76, -.1], [1.76, .1], [1.7, .12]], 48);
  rev(k, 'lisse', C.clair, [[.46, .04], [.4, .2], [.26, .28], [.2, .46], [.34, .58], [.5, .66], [.5, .72], [.2, .68]], 24); for (let i = 0; i < 4; i++) k.dans(0, 0, 0, i * PI / 2 + PI / 4, 1, () => { k.tube('metal', C.or, [[0, .22, .36], [0, .42, .56], [0, .5, .78], [0, .34, .96]], .07, 8, 7); k.boule('metal', C.or, .11, 0, .36, .94, { n: 8, sy: .8 }); k.plaque('metal', C.or, [[-.14, .1], [0, 0], [.14, .1], [.05, -.02], [-.05, -.02]], .03, 0, .24, .34, { rx: .6 }); }); // quatre dauphins
  rev(k, 'metal', C.or, [[.12, .68], [.14, .76], [.08, .86], [.06, .98], [.1, 1.04], [0, 1.06]], 12);
  /* allées : orangers, statues des quatre saisons, bancs, charmilles basses, balustrade du bout */
  for (const s of [-1, 1]) { for (const w of [-4.15, -2.95, 2.95, 4.15]) boisCaisse(k, s * 5.1, 0, w, .95); statue(k, s * 5.1, 0, -1.15, -s * PI / 2, { s: 1.15, attribut: s < 0 ? 'corne' : 'couronne', bras: s < 0 ? 0 : 1 }); statue(k, s * 5.1, 0, 1.15, -s * PI / 2, { s: 1.15, attribut: s < 0 ? 'globe' : 'corne', bras: s < 0 ? 1 : 0 });
    ruban(k, [[s * 5.62, -4.9], [s * 5.62, -.75]], .26, .5, C.buisF, { courbe: false }); ruban(k, [[s * 5.62, .75], [s * 5.62, 4.9]], .26, .5, C.buisF, { courbe: false }); for (const w of [-4.9, -.75, .75, 4.9]) buis(k, s * 5.62, .56, w, .2, C.buis);
    balustrade(k, s * 5.7, 5.12, s * 1.15, 5.12, 0, 0, { h: .46, pas: .2, milieu: 8, c: C.clair }); vase(k, s * 1.15, .53, 5.12, .9, { fleur: '#ff5f7a' }); vase(k, s * 5.7, .53, 5.12, .9, { fleur: '#ff5f7a' }); banc(k, s * .72, 0, 4.35, -s * PI / 2, .8);
    k.boite('lisse', C.blond, .42, .5, .42, s * 1.35, -.02, -5); k.boite('lisse', C.clair, .52, .07, .52, s * 1.35, .46, -5); vase(k, s * 1.35, .52, -5, 1, { fleur: '#ffd23f' }); }
  /* promeneurs et jardinier */
  gens(k, .35, 0, -2.6, 2.9, { genre: 'dame', c: '#d86a9a', c2: '#fff0dc', ch: 1, mains: [[.2, .62, .04], [-.14, .36, .1]] }); k.cyl('bois', C.boisC, .012, .012, .5, 5, .55, .58, -2.62); rev(k, 'tissu', '#fff0dc', [[.34, 0], [.2, .13], [.03, .18]], 12, .55, 1, -2.62); gens(k, -.22, 0, -2.55, 3.1, { c: '#3a7a5a', c2: '#e9ddc4', tete: 'tricorne', mains: [[.14, .34, .05], [-.2, .42, .12]] });
  gens(k, -4.72, 0, 2.2, 1.9, { genre: 'ouvrier', c: '#e8dcc0', c2: '#6a5a44', p: 1, tete: 'plume', ct: '#c9a05a', tablier: '#5f7f4a', mains: [[.07, .62, .22], [-.07, .62, .22]] }); for (const s of [-1, 1]) barre(k, 'metal', '#8d95a5', [-4.5, .62, 2.12 + s * .02], [-4.24, .68, 2.05 - s * .06], .025); // cisailles de jardinier
  gens(k, .1, 0, 3.1, .3, { genre: 'dame', c: '#4a68b8', c2: '#f7e2b0', ch: 3, mains: [[.12, .4, .14], [-.12, .4, .14]], tete: 'coiffe' }); gens(k, -.42, 0, 3.6, 1.1, { s: .72, c: '#d9863a', c2: '#8a5a3a', ch: 2, mains: [[.16, .5, .12], [-.14, .34, .05]] }); k.tore('bois', C.boisC, .2, .014, -.14, .2, 3.75, { ry: 1.1, n: 18 }); // l'enfant au cerceau
}
export const JETS = (x, y, z) => [{ x, y: y + 1.02, z, vx: 0, vy: 4.1, vz: 0, n: 90, vie: 1.75 }, ...[0, 1, 2, 3].map(i => { const a = i * PI / 2 + PI / 4; return { x: x + sin(a) * .98, y: y + .42, z: z + cos(a) * .98, vx: -sin(a) * .5, vy: 1.7, vz: -cos(a) * .5, n: 16, vie: .8 }; })];
export function eauBassin(ev, x, y, z) { ev.disque(x, y + .2, z, 1.41).disque(x, y + .7, z, .47).cloche(x, y + .72, z, .5, .7, .5); }
