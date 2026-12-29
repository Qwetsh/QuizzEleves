/* LE GRAND STADE (monument phare) : fer à cheval de tribunes ouvert vers le joueur, qui monte vers le fond ; toit de dix pales suspendu par des haubans à une arche d'acier orange ; tableau de marque.
   Tout suit la ligne E(q) : q de 0 à 1 le côté droit, de 1 à 2 l'angle, de 2 à 3 le fond, de 3 à 4 l'angle gauche, de 4 à 5 le côté gauche ; r = distance vers l'extérieur. */
import { peau } from './ballons.js';
import { THREE, C, nappe, tige, pli, abri, mix, sin, cos, PI, atan2, hypot, sqrt, max, min, abs, floor, round, allege, seg } from './communs.js';
export const X0 = 5.42, Z0 = 3.72, RC = 1.1, ZF = 3.15;
export function E(q) { const cx = X0 - RC, cz = -(Z0 - RC); if (q <= 1) return { x: X0, z: mix(ZF, cz, q), dx: 1, dz: 0 }; if (q <= 2) { const a = -(q - 1) * PI / 2; return { x: cx + cos(a) * RC, z: cz + sin(a) * RC, dx: cos(a), dz: sin(a) }; } if (q <= 3) return { x: mix(cx, -cx, q - 2), z: -Z0, dx: 0, dz: -1 }; if (q <= 4) { const a = -PI / 2 - (q - 3) * PI / 2; return { x: -cx + cos(a) * RC, z: cz + sin(a) * RC, dx: cos(a), dz: sin(a) }; } return { x: -X0, z: mix(cz, ZF, q - 4), dx: -1, dz: 0 }; }
export const P = (q, r, y) => { const e = E(q); return [e.x + e.dx * r, y, e.z + e.dz * r]; };
/* Travées : [début, fin, rangs du haut]. Le haut descend en marches vers l'ouverture du fer à cheval. */
const DEMI = [[0, .25, 0], [.25, .5, 2], [.5, .75, 4], [.75, 1, 6], [1, 1.5, 7], [1.5, 2, 7], [2, 2.5, 7]];
export const TRAVEES = [...DEMI, ...DEMI.slice().reverse().map(([a, b, n]) => [5 - b, 5 - a, n])];
export const BAS = { r: .14, y: .42, n: 6, dr: .2, dy: .17 }, HAUT = { r: 1.56, y: 2.0, dr: .19, dy: .235 }, GAL = 1.44, fin = n => n ? HAUT.r + n * HAUT.dr : 1.66, sommet = n => n ? HAUT.y + n * HAUT.dy : GAL + .2;
const pas = (a, b) => { const L = [a]; for (let i = 1; i <= 8; i++) for (const o of [1, 3]) { const q = o + i / 8; if (q > a + .02 && q < b - .02) L.push(q); } for (const q of [1, 2, 3, 4]) if (q > a + .02 && q < b - .02) L.push(q); L.push(b); return [...new Set(L)].sort((x, y) => x - y); };
const bande = (k, m, c, r1, y1, r2, y2, sens, a, b) => { const Q = pas(a, b), V = sens === 'haut' ? [0, 1, 0] : sens === 'bas' ? [0, -1, 0] : null, s = sens === 'dehors' ? 1 : -1, e = E((a + b) / 2); nappe(k, m, c, [Q.map(q => P(q, r1, y1)), Q.map(q => P(q, r2, y2))], V || [e.dx * s, 0, e.dz * s]); };
export function tribunes(k) {
  const T1 = '#e9ddc6', T2 = '#d6c6a8', CM = '#bba98a';
  for (const [a, b, n] of TRAVEES) {
    for (let i = 0; i < BAS.n; i++) { const r = BAS.r + i * BAS.dr, y = BAS.y + i * BAS.dy; bande(k, 'lisse', i % 2 ? T1 : T2, r, y, r + BAS.dr, y, 'haut', a, b); if (i) bande(k, 'lisse', CM, r, y - BAS.dy, r, y, 'dedans', a, b); }
    bande(k, 'lisse', T1, BAS.r + 6 * .2, GAL, 1.7, GAL, 'haut', a, b); bande(k, 'lisse', CM, BAS.r + 6 * .2, GAL - .17, BAS.r + 6 * .2, GAL, 'dedans', a, b);
    if (n) { bande(k, 'lisse', C.marine, 1.6, GAL, 1.6, HAUT.y - .05, 'dedans', a, b); bande(k, 'lisse', C.creme, 1.46, HAUT.y - .12, 1.46, HAUT.y + .16, 'dedans', a, b); bande(k, 'lisse', C.creme, 1.46, HAUT.y + .16, 1.56, HAUT.y + .16, 'haut', a, b); bande(k, 'lisse', C.orange, 1.452, HAUT.y - .02, 1.452, HAUT.y + .06, 'dedans', a, b); bande(k, 'lisse', '#8a7a68', 1.46, HAUT.y - .12, 1.6, HAUT.y - .12, 'bas', a, b);
      k.eclat = 1.1; const m = max(2, round((b - a) * (a >= 1 && a < 2 || a >= 3 && a < 4 ? 7 : 11))); for (let i = 0; i < m; i++) bande(k, 'lumineux', '#ffdca0', 1.59, GAL + .1, 1.59, HAUT.y - .2, 'dedans', mix(a, b, (i + .18) / m), mix(a, b, (i + .82) / m)); k.eclat = 1.35;
      for (let i = 0; i < n; i++) { const r = HAUT.r + i * HAUT.dr, y = HAUT.y + i * HAUT.dy; bande(k, 'lisse', i % 2 ? T2 : T1, r, y, r + HAUT.dr, y, 'haut', a, b); if (i) bande(k, 'lisse', CM, r, y - HAUT.dy, r, y, 'dedans', a, b); } }
    /* mur du fond de la travée, façade de brique, lisse blanche et baies */
    const R = fin(n), S = sommet(n); bande(k, 'lisse', C.creme, R, S - .25, R, S + .18, 'dedans', a, b); bande(k, 'lisse', C.creme, R, S + .18, R + .16, S + .18, 'haut', a, b); bande(k, 'brique', C.brique, R + .1, -.7, R + .1, S + .1, 'dehors', a, b); for (const [y, h] of [[-.7, .9], [GAL - .02, .12], [S - .12, .3]]) bande(k, 'platre', C.creme, R + .16, y, R + .16, y + h, 'dehors', a, b);
    const m = round((b - a) * (a >= 1 && a < 2 || a >= 3 && a < 4 ? 6 : 8)) || 1; k.eclat = 1.05; for (let i = 0; i < m; i++) { bande(k, 'lumineux', '#ffcf8a', R + .115, .42, R + .115, 1.15, 'dehors', mix(a, b, (i + .26) / m), mix(a, b, (i + .74) / m)); if (n > 3) bande(k, 'lumineux', '#ffcf8a', R + .115, 1.75, R + .115, min(S - .4, 2.6), 'dehors', mix(a, b, (i + .26) / m), mix(a, b, (i + .74) / m)); } k.eclat = 1.35;
    for (let i = 0; i <= m; i++) { const e = E(mix(a, b, i / m)); k.dans(e.x, 0, e.z, atan2(-e.dz, e.dx), 1, () => k.plaque('platre', C.creme2, [[R + .1, -.7], [R + .42, -.7], [R + .3, 1.2], [R + .2, S + .08], [R + .1, S + .08]], .09)); }
  }
  /* murs qui ferment les marches du haut, travée après travée ; proues du fer à cheval */
  for (let i = 1; i < TRAVEES.length; i++) { const [q, , n] = TRAVEES[i], p = TRAVEES[i - 1][2]; if (n === p) continue; const N = max(n, p), m = min(n, p), e = E(q), L = [[fin(m) - .02, sommet(m) - .1]]; if (!m) L.push([1.56, GAL], [1.56, HAUT.y + .16]); for (let j = m; j < N; j++) L.push([HAUT.r + j * .19, HAUT.y + j * .235 + .14], [HAUT.r + (j + 1) * .19, HAUT.y + j * .235 + .14]); L.push([fin(N) + .16, sommet(N) + .18], [fin(N) + .16, -.6], [fin(m), -.6]); k.dans(e.x, 0, e.z, atan2(-e.dz, e.dx), 1, () => k.plaque('platre', C.creme, L, .12)); }
  for (const q of [0, 5]) { const e = E(q), t = q ? 1 : -1, L = [[0, -.7], [0, BAS.y + .2], [.14, BAS.y + .2]]; for (let i = 0; i < 6; i++) L.push([.14 + i * .2, BAS.y + i * .17 + .2], [.34 + i * .2, BAS.y + i * .17 + .2]); L.push([1.82, GAL + .38], [2.08, -.7]);
    k.dans(e.x, 0, e.z, atan2(-e.dz, e.dx), 1, () => { k.plaque('platre', C.creme, L, .2, 0, 0, -t * .1); const f = -t * .215; for (const [i, c] of [[0, q ? C.orange : C.bleu], [1, C.or], [2, q ? C.orange2 : C.ciel]]) k.plaque('lisse', c, [[.1 + i * .2, .06], [.26 + i * .2, .06], [1.42 + i * .1, 1.22 - i * .1], [1.42 + i * .1, 1.4 - i * .1]], .02, 0, 0, f); k.boite('lisse', C.nuit, .4, .62, .03, 1.62, -.02, f); k.boite('lisse', C.creme2, .5, .06, .16, 1.62, .6, f); }); }
  /* mur du bord de pelouse : marine, chevrons de couleur */
  bande(k, 'lisse', C.marine, 0, 0, 0, BAS.y + .12, 'dedans', 0, 5); bande(k, 'lisse', C.creme, 0, BAS.y + .12, .14, BAS.y + .12, 'haut', 0, 5); bande(k, 'lisse', CM, .14, BAS.y + .12, .14, BAS.y, 'dehors', 0, 5);
  const chevron = (q0, q1, n, C2) => { for (let i = 0; i < n; i++) { const a = mix(q0, q1, i / n), b = mix(q0, q1, (i + 1) / n), A = P(a, -.012, .06), B = P(b, -.012, .06), M = P((a + b) / 2, -.012, .44), e = E((a + b) / 2); const g = new THREE.BufferGeometry(), s = (B[0] - A[0]) * -e.dz + (B[2] - A[2]) * e.dx; g.setAttribute('position', new THREE.Float32BufferAttribute(s > 0 ? [...A, ...M, ...B] : [...A, ...B, ...M], 3)); g.computeVertexNormals(); k.add('lisse', g, C2[i % C2.length]); } };
  chevron(.03, 1, 12, [C.bleu, C.ciel, C.creme]); chevron(2, 3, 26, [C.orange, C.creme, C.bleu, C.creme]); chevron(4, 4.97, 12, [C.orange, C.or, C.creme]);
  /* escaliers entre les travées, bouches d'entrée */
  for (const [a, , n] of TRAVEES.slice(1)) { const e = E(a), ry = atan2(-e.dz, e.dx); for (let i = 0; i < 6; i++) { const r = BAS.r + i * .2; k.boite('lisse', C.or, .025, .012, .2, e.x + e.dx * (r + .02), BAS.y + i * .17, e.z + e.dz * (r + .02), ry); k.boite('lisse', C.creme2, .1, .085, .2, e.x + e.dx * (r + .15), BAS.y + i * .17, e.z + e.dz * (r + .15), ry); } for (let i = 0; i < n; i++) { const r = HAUT.r + i * .19; k.boite('lisse', C.or, .025, .012, .2, e.x + e.dx * (r + .02), HAUT.y + i * .235, e.z + e.dz * (r + .02), ry); k.boite('lisse', C.creme2, .095, .115, .2, e.x + e.dx * (r + .14), HAUT.y + i * .235, e.z + e.dz * (r + .14), ry); } }
}
/* Sièges et public. Travées de gauche : orange ; de droite : bleu ; un rang crème sur trois. */
export function places(k, foule) {
  const S = [], al = allege(), d = al ? .29 : .212, w = k.M.at(-1), v = new THREE.Vector3(), r = foule.r, ry0 = atan2(w.elements[8], w.elements[0]), LT = [1, .29, 1.72, .29, 1]; // LT : poids de chaque côté dans la vague
  const tot = LT.reduce((a, b) => a + b), onde = q => { const i = min(4, floor(q)); return (LT.slice(0, i).reduce((a, b) => a + b, 0) + LT[i] * (q - i)) / tot; };
  for (const [a, b, n] of TRAVEES) for (const [T, N] of [[BAS, 6], [HAUT, n]]) for (let i = 0; i < N; i++) { const R = T.r + (i + .5) * T.dr, y = T.y + i * T.dy, co = a >= 1 && a < 2 || a >= 3 && a < 4, l = (b - a) * (co ? PI / 2 * (RC + R) : a >= 2 && a < 3 ? 2 * (X0 - RC) : ZF + Z0 - RC), m = floor((l - .24) / d); for (let j = 0; j < m; j++) { const q = mix(a, b, (.12 + (j + .5) * (l - .24) / m) / l), e = E(q), camp = q > 2.5 ? 0 : 1, creme = (i + (T === HAUT ? 1 : 0)) % 3 === 2; v.set(e.x + e.dx * R, y, e.z + e.dz * R).applyMatrix4(w); const ry = atan2(-e.dx, -e.dz) + ry0; S.push({ x: v.x, y: v.y, z: v.z, ry, c: creme ? C.creme : camp ? (i % 3 ? C.bleu : '#1f49b8') : (i % 3 ? C.orange : C.orange2) }); if (r() < (al ? .74 : .8)) foule.assoir(v.x, v.y + .05, v.z, ry, { camp, onde: onde(q), teintes: creme ? [C.creme, C.blanc, C.or] : camp ? [C.bleu, C.ciel, '#1f49b8'] : [C.orange, C.abricot, C.orange2] }); } }
  return S;
}
/* L'arche : une poutre en treillis, trois membrures ; at(a) donne un point de son axe */
const AX = 7.95, AY = 9.0, AZ = -4.95; export const arc = a => [cos(a) * AX, sin(a) * AY - .5, AZ - .07 * sin(a) * AY];
export function arche(k) {
  const n = allege() ? 22 : 34, L = [[], [], []]; for (let i = 0; i <= n; i++) { const a = PI * i / n, [x, y, z] = arc(a), l = hypot(cos(a) / AX, sin(a) / AY), nx = cos(a) / AX / l, ny = sin(a) / AY / l, w = .17 + .1 * sin(a); L[0].push([x + nx * w, y + ny * w, z]); L[1].push([x - nx * w * .7, y - ny * w * .7, z + w]); L[2].push([x - nx * w * .7, y - ny * w * .7, z - w]); }
  for (const l of L) k.tube('lisse', C.orange, l, .062, allege() ? 30 : 60, 7); for (let i = 0; i < n; i++) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { tige(k, 'lisse', '#ff9040', L[a][i], L[b][i], .026, .026, 4); tige(k, 'lisse', '#ff9040', i % 2 ? L[a][i] : L[b][i], i % 2 ? L[b][i + 1] : L[a][i + 1], .024, .024, 4); }
  for (const s of [0, PI]) { const p = arc(s); k.boite('platre', C.creme2, 1.0, 1.1, .9, p[0], -.75, p[2]); k.boite('platre', C.creme, .8, .16, .72, p[0], .35, p[2]); k.cyl('metal', C.acier, .3, .36, .14, 14, p[0], .5, p[2]); }
  k.eclat = 1.6; for (let i = 3; i <= n - 3; i += 2) k.boule('lumineux', '#ffe3a6', .055, ...L[0][i], { n: 6 }); k.eclat = 1.35;
}
/* Le toit : pales cintrées, orange et crème, relevées vers la pelouse ; haubans vers l'arche, tirants vers l'arrière */
const PALES = [.62, 1, 1.5, 2, 2.25, 2.5, 2.75, 3, 3.5, 4, 4.38];
export function toit(k) {
  const RA = 3.08, RV = .66, ya = 4.12, yv = 5.2, pt = (a, b, u, v, d = 0) => { const q = mix(a, b, u), e = E(q), t = mix(RA, RV, v), y = mix(ya, yv, v) + .24 * sin(PI * u) * (.4 + .6 * v) + .16 * sin(PI * v) + d; return [e.x + e.dx * t, y, e.z + e.dz * t]; };
  PALES.slice(0, -1).forEach((a0, i) => { const b0 = PALES[i + 1], j = .012 * (a0 >= 2 && a0 < 3 ? .5 : 1), a = a0 + j, b = b0 - j, nu = allege() ? 4 : 8, nv = allege() ? 3 : 6, c = i % 2 ? C.creme : C.orange, c2 = i % 2 ? C.orange : C.creme, G = (d, v0, v1, n = nv) => Array.from({ length: n + 1 }, (_, v) => Array.from({ length: nu + 1 }, (_, u) => pt(a, b, u / nu, mix(v0, v1, v / n), d)));
    nappe(k, 'lisse', c, G(0, 0, .82), [0, 1, 0], true); nappe(k, 'lisse', c2, G(0, .82, 1, 2), [0, 1, 0], true); nappe(k, 'lisse', '#cdb893', G(-.09, 0, 1), [0, -1, 0], true); const e = E((a + b) / 2);
    nappe(k, 'lisse', c2, [0, -.09].map(d => Array.from({ length: nu + 1 }, (_, u) => pt(a, b, u / nu, 1, d))), [-e.dx, 0, -e.dz]); nappe(k, 'lisse', c, [0, -.09].map(d => Array.from({ length: nu + 1 }, (_, u) => pt(a, b, u / nu, 0, d))), [e.dx, 0, e.dz]);
    for (const [u, s] of [[0, -1], [1, 1]]) { const e2 = E(u ? b : a), f = E((a + b) / 2); nappe(k, 'lisse', C.creme2, [0, -.09].map(d => Array.from({ length: nv + 1 }, (_, v) => pt(a, b, u, v / nv, d))), [e2.x + e2.dx - f.x - f.dx, 0, e2.z + e2.dz - f.z - f.dz]); }
    k.eclat = 1.5; for (const u of a0 >= 2 && a0 < 3 ? [.3, .7] : [.5]) { const p = pt(a, b, u, .97, -.13); k.dans(...p, atan2(-e.dx, -e.dz), 1, () => { k.boite('lisse', C.nuit, .2, .08, .08, 0, -.03, 0, 0, .5); k.boite('lumineux', '#fff0c8', .17, .055, .015, 0, -.02, .045, 0, .5); }); } k.eclat = 1.35; });
  for (const q of PALES) { const av = pt(q, q, 0, .98, .03), mi = pt(q, q, 0, .5, .03), ar = pt(q, q, 0, .03, .0), e = E(q), x = av[0] * .86, a = Math.acos(max(-.94, min(.94, x / AX))), h = arc(a); tige(k, 'metal', '#f3efe6', av, h, .018, .018, 4); tige(k, 'metal', '#f3efe6', mi, h, .015, .015, 4); tige(k, 'lisse', C.creme, [ar[0], ar[1] - .05, ar[2]], [e.x + e.dx * (RA - .12), q > .7 && q < 4.3 ? 3.5 : 2.6, e.z + e.dz * (RA - .12)], .045, .045, 6); k.boule('metal', C.or, .05, ...av, { n: 6 }); }
  for (const a of [.62, .82, 1.02, PI - 1.02, PI - .82, PI - .62]) { const h = arc(a); tige(k, 'metal', '#f3efe6', h, [h[0] * .8, 3.2, -Z0 - 3.15], .016, .016, 4); }
}
/* Tableau de marque pendu sous l'arche : deux cases de couleur, un ballon entre les deux ; les chiffres viennent de l'afficheur */
export const TABLEAU = { x: 0, y: 5.62, z: -5.0, l: 3.9, h: 1.7 };
export function tableau(k) {
  const { x, y, z, l, h } = TABLEAU; k.boite('lisse', C.nuit, l, h, .22, x, y, z); for (const s of [-1, 1]) { k.boite('lisse', C.creme, .1, h + .1, .3, x + s * l / 2, y - .05, z); k.boite('lisse', s < 0 ? C.orange2 : '#1f49b8', 1.36, h - .34, .03, x + s * 1.1, y + .17, z + .115); tige(k, 'metal', C.acier, [x + s * 1.4, y, z], [x + s * 1.2, 4.6, z - .6], .05, .05, 6); const a = PI / 2 - s * .22; tige(k, 'metal', '#f3efe6', [x + s * 1.75, y + h, z], arc(a), .018, .018, 4); tige(k, 'metal', '#f3efe6', [x + s * .6, y + h, z], arc(a), .018, .018, 4); }
  for (const v of [0, h]) k.boite('lisse', C.creme, l + .1, .1, .3, x, y - .05 + v, z); k.dans(x, y + h / 2, z + .16, 0, 1, () => peau.foot(k, .26));
}
/* Devant : muret bas, portique d'entrée ouvert, bancs de touche au pied de la tribune du fond */
export function parvis(k) {
  for (const s of [-1, 1]) { k.boite('brique', C.brique, 3.75, .3, .16, s * 3.32, -.08, ZF + .75); k.boite('platre', C.creme, 3.85, .06, .24, s * 3.32, .22, ZF + .75); for (const x of [1.45, 5.2]) { k.boite('platre', C.creme, .3, .56, .3, s * x, -.08, ZF + .75); k.boule('lisse', s < 0 ? C.orange : C.bleu, .15, s * x, .62, ZF + .75, { n: 12 }); } }
  k.dans(-2.1, .0, -Z0 + .3, 0, .82, () => abri(k, 1.9, C.orange)); k.dans(2.1, .0, -Z0 + .3, 0, .82, () => abri(k, 1.9, C.bleu));
}
