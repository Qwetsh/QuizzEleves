/* Pièces communes de l'île « Maths et logique » : pierre blanche, toits bleu canard, laiton, jaune soleil et orange. */
import { THREE, Kit as KitSocle, allege, seg, feuillage } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
export const C = { pierre: '#c4bfb3', clair: '#dcd7ca', blanc: '#e2dfd5', ombre: '#9b9a98', canard: '#1f97a3', petrole: '#0d5a70', nuit: '#0a3547', jaune: '#ffc21f', orange: '#f2761d', brique: '#d5522a', laiton: '#ffc452', laitonF: '#b9822e', bois: '#8a5530', boisF: '#5a3420', haie: '#3f7d34', haie2: '#5c9a3c', lueur: '#ffc766', fer: '#4d6470' };
export const PI = Math.PI, TAU = PI * 2;
const boites = memoire({});
/* Kit du socle, allégé : les pièces fines perdent leur biseau invisible, les petites boules leurs facettes inutiles */
export class Kit extends KitSocle {
  boite(m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { if (Math.min(l, h, p) > .11) return super.boite(m, c, l, h, p, x, y, z, ry, rx, rz); const q = [l, h, p].map(v => v.toFixed(3)).join(); return this.add(m, boites[q] ||= new THREE.BoxGeometry(l, h, p).toNonIndexed(), c, { x, y: y + h / 2, z, ry, rx, rz }); }
  boule(m, c, r, x = 0, y = 0, z = 0, t = {}) { return super.boule(m, c, r, x, y, z, { ...t, n: t.n ?? Math.min(26, Math.round(8 + r * 26)) }); }
}
export const tourne = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * TAU, i); };
/* Profil tourné à arêtes vives : chaque segment garde ses propres normales. n ≤ 8 : prisme à pans plats */
export function vif(k, m, c, pts, n = 32, x = 0, y = 0, z = 0, t = {}) {
  n = n > 8 ? seg(n) : n; const P = [], N = []; for (let i = 0; i + 1 < pts.length; i++) { const [r, h] = pts[i], [R, H] = pts[i + 1], dr = R - r, dh = H - h, l = Math.hypot(dr, dh); if (l < 1e-6) continue; const nr = dh / l, ny = -dr / l;
    for (let j = 0; j < n; j++) { const a = j / n * TAU, b = (j + 1) / n * TAU, e = n <= 8 ? (a + b) / 2 : null, S = [Math.sin(a), Math.sin(b)], K = [Math.cos(a), Math.cos(b)], v = (q, u, w) => { P.push(S[q] * u, w, K[q] * u); const A = e ?? (q ? b : a); N.push(Math.sin(A) * nr, ny, Math.cos(A) * nr); }; if (r > 1e-4) { v(0, r, h); v(1, r, h); v(1, R, H); } if (R > 1e-4) { v(0, r, h); v(1, R, H); v(0, R, H); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return k.add(m, g, c, { ...t, x, y, z });
}
export const anneau = (k, m, c, ri, re, h, x = 0, y = 0, z = 0, n = 48, t = {}) => vif(k, m, c, [[ri, 0], [re, 0], [re, h], [ri, h], [ri, 0]], n, x, y, z, t);
export const tore = (k, m, c, R, r, x = 0, y = 0, z = 0, t = {}) => k.add(m, new THREE.TorusGeometry(R, r, allege() ? 5 : r / R > .06 ? 8 : 6, seg(t.n || 28), t.arc || TAU), c, { ...t, x, y, z });
/* Faces plates quelconques : polygones [[x,y,z]…] tournés dans le sens direct */
export function faces(k, m, c, L) { const P = []; for (const f of L) for (let i = 1; i + 1 < f.length; i++) P.push(...f[0], ...f[i], ...f[i + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return k.add(m, g, c); }
/* Cylindre droit entre deux points */
export function barre(k, m, c, a, b, r, n = 6, r2 = r) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(), g = new THREE.CylinderGeometry(r2, r, L, n, 1); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...a); return k.add(m, g, c); }
/* DALLE taillée : polygone [[x,z]…] posé sur le sol. sol(x,z) = altitude ; e = épaisseur qui dépasse ; joint = retrait vers le centre ; chant abattu */
export function dalle(k, m, c, pts, sol, { e = .05, joint = .015, bas = .1, biseau = .018 } = {}) {
  let cx = 0, cz = 0, S = 0; for (const p of pts) { cx += p[0] / pts.length; cz += p[1] / pts.length; } for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; S += a[0] * b[1] - b[0] * a[1]; } if (S > 0) pts = [...pts].reverse();
  const n = pts.length, retrait = d => pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), n1 = [u[1] / lu, -u[0] / lu], n2 = [v[1] / lv, -v[0] / lv], q = 1 + n1[0] * n2[0] + n1[1] * n2[1], s = Math.sign((cx - p[0]) * (n1[0] + n2[0]) + (cz - p[1]) * (n1[1] + n2[1])) || 1; return [p[0] + s * (n1[0] + n2[0]) / q * d, p[1] + s * (n1[1] + n2[1]) / q * d]; });
  const A = retrait(joint), F = [], al = allege(), B = al ? A : retrait(joint + biseau), y = p => sol(p[0], p[1]) + e, ht = B.map(p => [p[0], y(p), p[1]]); F.push(ht);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = A[i], b = A[j], ya = y(a) - (al ? 0 : biseau), yb = y(b) - (al ? 0 : biseau); if (!al) F.push([[a[0], ya, a[1]], [b[0], yb, b[1]], ht[j], ht[i]]); F.push([[a[0], ya - e - bas, a[1]], [b[0], yb - e - bas, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]]]); }
  return faces(k, m, c, F);
}
/* ---- CHIFFRES ET SYMBOLES : traits de pinceau, dans une case de hauteur 1 (origine en bas à gauche) ---- */
const arc = (cx, cy, rx, ry, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * PI / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }), rond = (cx, cy, rx, ry, n = 26) => Object.assign(arc(cx, cy, rx, ry, 0, 360 * (n - 1) / n, n - 1), { ferme: true }), point = (x, y) => Object.assign([[x, y]], { point: true });
const TRAITS = {
  0: [.62, [rond(.31, .5, .25, .45)]], 1: [.5, [[[.1, .74], [.3, .95], [.3, .03]]]], 2: [.62, [[...arc(.3, .69, .24, .26, 165, -38), [.06, .05], [.58, .05]]]], 3: [.6, [arc(.27, .72, .22, .23, 150, -88), arc(.27, .27, .26, .235, 88, -150)]], 4: [.66, [[[.44, .03], [.44, .95], [.05, .3], [.62, .3]]]], 5: [.6, [[[.52, .95], [.14, .95], ...arc(.27, .32, .27, .28, 122, -148)]]],
  6: [.62, [[[.47, .94], [.3, .82], [.15, .62], [.07, .4], [.06, .3]], rond(.31, .29, .25, .25)]], 7: [.58, [[[.04, .95], [.54, .95], [.2, .03]]]], 8: [.6, [rond(.3, .73, .2, .21), rond(.3, .28, .25, .245)]], 9: [.62, [[[.15, .05], [.32, .17], [.47, .37], [.55, .6], [.56, .7]], rond(.31, .7, .25, .25)]],
  '+': [.8, [[[.4, .12], [.4, .84]], [[.04, .48], [.76, .48]]]], '−': [.8, [[[.04, .48], [.76, .48]]]], '×': [.72, [[[.08, .2], [.64, .76]], [[.08, .76], [.64, .2]]]], '÷': [.8, [[[.04, .48], [.76, .48]], point(.4, .82), point(.4, .14)]], '=': [.8, [[[.04, .64], [.76, .64]], [[.04, .32], [.76, .32]]]],
  '√': [1.1, [[[.0, .46], [.12, .54], [.3, .05], [.52, .95], [1.1, .95]]]], 'π': [.92, [[[.0, .7], [.08, .82], [.2, .86], [.92, .86]], [[.3, .86], [.28, .5], [.14, .04]], [[.64, .86], [.63, .45], [.68, .04]]]], '∞': [1.4, [Object.assign(Array.from({ length: 44 }, (_, i) => { const a = i / 44 * TAU, d = 1 + Math.sin(a) ** 2; return [.7 + .64 * Math.cos(a) / d, .48 + .78 * Math.sin(a) * Math.cos(a) / d]; }), { ferme: true })]], '°': [.3, [rond(.15, .85, .1, .1, 14)]], ' ': [.35, []],
};
/* contour d'un trait épaissi */
function ruban(L, e) { const n = L.length, G = [], D = []; for (let i = 0; i < n; i++) { const a = L.ferme ? L[(i + n - 1) % n] : L[Math.max(0, i - 1)], b = L.ferme ? L[(i + 1) % n] : L[Math.min(n - 1, i + 1)], p = L[i], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]]; const lu = Math.hypot(...u), lv = Math.hypot(...v), U = lu ? u.map(q => q / lu) : v.map(q => q / lv), V = lv ? v.map(q => q / lv) : U, nx = -(U[1] + V[1]), ny = U[0] + V[0], q = Math.max(.35, (nx * nx + ny * ny) / 2), w = e / 2 / q; G.push([p[0] + nx * w, p[1] + ny * w]); D.push([p[0] - nx * w, p[1] - ny * w]); } return [G, D]; }
export const largeurTexte = (s, esp = .14) => [...String(s)].reduce((t, q) => t + TRAITS[q][0] + esp, -esp);
/* Écrit s (chiffres, symboles) debout, face à +z, centré en x ; h = hauteur, e = graisse, p = épaisseur. t.bord arrondit le chant. */
export function ecrire(k, m, c, s, h = 1, { e = .15, p = .1, x = 0, y = 0, z = 0, esp = .14, bord = 0, ...t } = {}) {
  s = String(s); let u = -largeurTexte(s, esp) / 2; k.pousse(x, y, z, t.ry || 0, 1, t.rx || 0, t.rz || 0);
  for (const q of s) { const [l, T] = TRAITS[q]; for (const L of T) { const S = Object.assign(L.map(a => [(a[0] + u) * h, a[1] * h]), { ferme: L.ferme }); if (L.point) { k.add(m, new THREE.CylinderGeometry(e * h * .68, e * h * .68, p + bord * 2, 14).rotateX(PI / 2), c, { x: S[0][0], y: S[0][1] }); continue; } const [G, D] = ruban(S, e * h); if (L.ferme) { const ext = Math.hypot(G[0][0] - S.reduce((a, b) => a + b[0], 0) / S.length, G[0][1] - S.reduce((a, b) => a + b[1], 0) / S.length) > Math.hypot(D[0][0] - S.reduce((a, b) => a + b[0], 0) / S.length, D[0][1] - S.reduce((a, b) => a + b[1], 0) / S.length); if (q === '∞') { ruban8(k, m, c, G, D, p + bord * 2); continue; } k.plaque(m, c, ext ? G : D, p, 0, 0, 0, { trous: [ext ? D : G], bord }); } else k.plaque(m, c, [...G, ...D.reverse()], p, 0, 0, 0, { bord }); } u += l + esp; }
  return k.tire();
}
/* le 8 couché se croise : on le bâtit tronçon par tronçon */
function ruban8(k, m, c, G, D, p) { const n = G.length, F = [], q = p / 2; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = G[i], b = G[j], d = D[j], e = D[i]; F.push([[a[0], a[1], q], [e[0], e[1], q], [d[0], d[1], q], [b[0], b[1], q]], [[b[0], b[1], -q], [d[0], d[1], -q], [e[0], e[1], -q], [a[0], a[1], -q]], [[a[0], a[1], -q], [a[0], a[1], q], [b[0], b[1], q], [b[0], b[1], -q]], [[d[0], d[1], -q], [d[0], d[1], q], [e[0], e[1], q], [e[0], e[1], -q]]); } faces(k, m, c, F); }
/* Couché sur le sol, lisible depuis la route (haut du signe vers le fond) */
export const ecrireSol = (k, m, c, s, h, o = {}) => ecrire(k, m, c, s, h, { ...o, rx: -PI / 2 });
/* ---- ARCHITECTURE ---- */
export function colonne(k, x, y, z, h, r = .13, { c = C.blanc, or = true, n = 14 } = {}) {
  k.boite('lisse', c, r * 3, r * .6, r * 3, x, y, z); k.tour('lisse', c, [[r * 1.35, 0], [r * 1.4, r * .35], [r * 1.1, r * .7], [r, r], [r * .97, h * .4], [r * .82, h - r * 2.2], [r * 1.02, h - r * 2], [r * .9, h - r * 1.7], [r * 1.35, h - r * .9]], n, x, y + r * .5, z);
  k.boite('lisse', c, r * 3, r * .55, r * 3, x, y + h - r * .55, z); if (or) tore(k, 'metal', C.laiton, r * 1.02, r * .18, x, y + h - r * 1.75, z, { rx: PI / 2, n: 14 });
}
export const arche = (l, h, n = 10) => { const r = l / 2, P = [[-r, 0], [r, 0]]; for (let i = 0; i <= n; i++) { const a = i / n * PI; P.push([Math.cos(a) * r, h - r + Math.sin(a) * r]); } return P; };
export function fenetre(k, l = .4, h = .85, { c = C.blanc, lueur = C.lueur, appui = true } = {}) {
  k.plaque('lisse', c, arche(l + .16, h + .1), .12, 0, -.02, .02, { trous: [arche(l, h).map(p => [p[0], p[1] + .02])] }); k.plaque('lumineux', lueur, arche(l, h), .02, 0, 0, .012);
  k.boite('lisse', C.petrole, .035, h, .035, 0, 0, .035); for (const y of [.33, .64]) k.boite('lisse', C.petrole, l, .03, .035, 0, h * y, .035); if (appui) k.boite('lisse', c, l + .26, .07, .22, 0, -.08, .05);
}
export function porte(k, l = .6, h = 1, { c = C.blanc, bois = C.petrole } = {}) {
  k.plaque('lisse', c, arche(l + .24, h + .14), .2, 0, 0, .04, { trous: [arche(l, h).map(p => [p[0], p[1] + .001])] }); k.plaque('planches', bois, arche(l, h), .05, 0, 0, .02); k.boite('metal', C.laiton, .03, h - .02, .03, 0, 0, .055);
  for (const s of [-1, 1]) { for (const y of [.2, .62]) k.boite('metal', C.laiton, l * .34, .035, .025, s * l * .27, h * y, .055); k.boule('metal', C.laiton, .035, s * .08, h * .42, .075, { n: 8 }); } k.boite('lisse', C.jaune, .14, .2, .26, 0, h + .02, .06);
}
/* Volée de marches : du haut (z = 0, y = h) au bas (z = p). l0/l1 : largeurs haut et bas ; bas : profondeur sous le sol */
export function marches(k, l0, l1, h, p, n, { m = 'pierre', c = C.pierre, bas = .4 } = {}) { for (let i = 0; i < n; i++) { const y = h * (n - i) / (n + 1), l = l0 + (l1 - l0) * i / (n - 1 || 1), e = p / n; k.boite(m, c, l, y + bas, e + .02, 0, -bas, (i + .5) * e); k.boite('lisse', C.blanc, l + .05, .045, e + .05, 0, y - .015, (i + .5) * e + .02); } }
export function balustrade(k, x0, z0, x1, z1, y0 = 0, y1 = y0, { h = .42, pas = .28, c = C.blanc, bouts = true } = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / pas)), a = Math.atan2(-(z1 - z0), x1 - x0), p = Math.atan2(y1 - y0, L); k.boite('lisse', c, Math.hypot(L, y1 - y0), .09, .17, (x0 + x1) / 2, (y0 + y1) / 2 + h - .09, (z0 + z1) / 2, a, 0, p);
  for (let i = 0; i <= n; i++) { const q = i / n, x = x0 + (x1 - x0) * q, z = z0 + (z1 - z0) * q, y = y0 + (y1 - y0) * q; if (i === 0 || i === n) { if (!bouts) continue; k.boite('lisse', c, .22, h + .08, .22, x, y, z, a); k.add('lisse', new THREE.OctahedronGeometry(.13), C.jaune, { x, y: y + h + .2, z, ry: a }); } else k.boite('lisse', c, .07, h - .06, .07, x, y, z, a + PI / 4); }
}
/* Épi de faîtage : boule, pointe */
export function epi(k, x, y, z, s = .5, c = C.laiton) { k.tour('metal', c, [[.12 * s, 0], [.16 * s, .1 * s], [.05 * s, .2 * s], [.05 * s, .32 * s], [.17 * s, .5 * s], [.05 * s, .68 * s], [.025 * s, .75 * s], [.002, 1.35 * s]], 10, x, y, z); }
/* Toit à quatre pans (tuiles bleu canard, arêtes de laiton) */
export function croupe(k, l, p, h, y = 0, { c = C.canard, faite = null, or = C.laiton, epis = .5 } = {}) {
  const X = l / 2, Z = p / 2, f = faite ?? Math.max(0, l - p) / 2, A = [-X, y, Z], B = [X, y, Z], D = [X, y, -Z], E = [-X, y, -Z], F = [-f, y + h, 0], G = [f, y + h, 0], e = .1, bas = q => [q[0], q[1] - e, q[2]];
  faces(k, 'tuile', c, f ? [[A, B, G, F], [D, E, F, G], [B, D, G], [E, A, F]] : [[A, B, G], [B, D, G], [D, E, G], [E, A, G]]); faces(k, 'lisse', C.blanc, [[bas(A), bas(B), B, A], [bas(B), bas(D), D, B], [bas(D), bas(E), E, D], [bas(E), bas(A), A, E], [bas(E), bas(D), bas(B), bas(A)]]);
  for (const [a, b] of [[A, F], [B, G], [D, G], [E, F], ...(f ? [[F, G]] : [])]) barre(k, 'lisse', C.petrole, a, b, .04); if (epis) for (const q of f ? [F, G] : [G]) epi(k, q[0], q[1] - .03, 0, epis, or);
}
/* Fanion triangulaire : mât fixe, étoffe à part (animée dans maths_logique.js) */
export function mat(k, h = 2.6) { k.boite('pierre', C.pierre, .4, .3, .4, 0, -.08, 0); k.boite('lisse', C.blanc, .46, .06, .46, 0, .2, 0); k.cyl('metal', C.laiton, .03, .045, h, 8, 0, .2, 0); epi(k, 0, h + .15, 0, .4); k.boite('metal', C.laiton, .86, .035, .035, .4, h - .02, 0); }
/* Haie taillée au cordeau, droite de a à b */
export function haieDroite(k, a, b, h = .45, e = .3, y = 0, c = C.haie, plus = 0) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) + plus; k.boite('mousse', c, L, h + .1, e, (a[0] + b[0]) / 2, y - .1, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0])); }
/* ---- VÉGÉTAUX TAILLÉS ---- */
export function bac(k, s = .5, c = C.blanc) { k.boite('lisse', c, s, s * .8, s, 0, 0, 0); k.boite('lisse', C.canard, s * 1.12, s * .16, s * 1.12, 0, s * .72, 0); k.boite('lisse', '#6a4a30', s * .9, .02, s * .9, 0, s * .88, 0); for (const a of [0, 1, 2, 3]) k.dans(0, 0, 0, a * PI / 2, 1, () => k.boite('lisse', C.jaune, s * .3, s * .3, .02, 0, s * .22, s * .5, 0, 0, PI / 4)); }
export function oranger() { const k = new Kit(41); bac(k, .56); k.cyl('feuille', '#7a5638', .05, .065, .62, 7, 0, .45, 0); feuillage(k, '#4d8a34', .47, 0, 1.36, 0, 1, { sy: .95 }); k.varie = .1; for (let i = 0; i < 17; i++) { const y = 1 - 2 * (i + .5) / 17, a = i * 2.4, r = Math.sqrt(1 - y * y) * .46; k.boule('lisse', '#ff8a1c', .066, Math.cos(a) * r, 1.36 + y * .42, Math.sin(a) * r, { n: 7 }); } return k.groupe(); }
/* Arbres taillés en solides : 0 boule, 1 cône, 2 cube, 3 trois boules, 4 pyramide */
export function taille(v) { const k = new Kit(50 + v), c = [C.haie2, C.haie, '#4f8d3a', C.haie2, '#468438'][v]; const T = v === 0 || v === 3 ? 'feuille' : 'mousse'; if (v !== 1 && v !== 4) k.cyl(T, '#7a5638', .06, .09, v === 2 ? 1 : .7, 7, 0, -.1, 0);
  if (v === 0) feuillage(k, c, .62, 0, 1.15, 0, 2, { sy: 1 }); if (v === 1) { k.cyl(T, '#7a5638', .06, .08, .3, 7, 0, -.1, 0); vif(k, 'mousse', c, [[0, .12], [.5, .14], [.52, .22], [.03, 2.15], [0, 2.17]], 20); } if (v === 2) k.boite('mousse', c, 1.05, 1.05, 1.05, 0, .8, 0); if (v === 3) for (const [y, r] of [[.5, .46], [1.12, .34], [1.6, .23]]) feuillage(k, c, r, 0, y, 0, 3, { sy: .95, leger: true }); if (v === 4) { k.cyl(T, '#7a5638', .06, .08, .3, 7, 0, -.1, 0); vif(k, 'mousse', c, [[0, .1], [.72, .12], [.72, .2], [.02, 1.6]], 4, 0, 0, 0, { ry: PI / 4 }); } return k.groupe(); }
/* Arbre à fleurs jaunes (mimosa) : la note de couleur de l'île */
export function mimosa(v) { const k = new Kit(60 + v), s = v % 2 ? -1 : 1; k.tube('feuille', '#6b4a35', [[0, -.25, 0], [.08 * s, .5, 0], [-.05 * s, 1.2, .05]], .12, 6, 7); for (const q of [-1, 1]) k.tube('feuille', '#6b4a35', [[0, .7, 0], [q * .3, 1.15, q * .1], [q * .52, 1.55, q * .12]], .055, 4, 5); const c = ['#f7bd22', '#ffd04a', '#eda51c']; for (const [x, y, z, r, q] of [[0, 2.02, 0, .68, 0], [.58, 1.7, .15, .47, 1], [-.56, 1.72, -.05, .46, 2], [.08, 1.6, .55, .44, 1], [-.12, 1.68, -.52, .44, 0], [.2 * s, 2.45, .05, .38, 1]]) feuillage(k, c[(q + v) % 3], r, x, y, z, q + v, { sy: .8, leger: q > 0 }); return k.groupe(); }
/* Réverbère : un dodécaèdre lumineux dans sa cage */
export function reverbere() { const k = new Kit(70); k.eclat = 1.9; k.boite('pierre', C.pierre, .3, .22, .3, 0, -.08, 0); k.tour('lisse', C.petrole, [[.1, .14], [.07, .24], [.035, .34], [.03, 1.5], [.07, 1.56], [.09, 1.62]], 8); k.add('lumineux', new THREE.DodecahedronGeometry(.16), C.lueur, { y: 1.78 }); k.cone('lisse', C.petrole, .2, .16, 6, 0, 1.92, 0); k.boule('metal', C.laiton, .035, 0, 2.1, 0, { n: 6 }); return k.groupe(); }
/* Géomètre au travail, 1,1 de haut. outil : 'equerre' | 'compas' | 'regle' | null */
export function geometre(k, robe = C.canard, { peau = '#e2b48c', cheveux = '#4b3226', chapeau = false, outil = null, barbe = false } = {}) {
  k.tour('tissu', robe, [[.23, 0], [.2, .2], [.14, .5], [.17, .66], [.13, .76], [.06, .8]], 12); tore(k, 'lisse', C.jaune, .148, .02, 0, .48, 0, { rx: PI / 2, n: 14 }); k.boule('lisse', peau, .12, 0, .9, 0, { n: 12 }); for (const s of [-1, 1]) { k.tube('tissu', robe, [[s * .13, .7, 0], [s * .22, .56, .06], [s * .16, .46, .19]], .05, 5, 6); k.boule('lisse', peau, .04, s * .15, .46, .2, { n: 7 }); }
  if (barbe) k.boule('lisse', '#f0ece4', .09, 0, .83, .07, { n: 9, sy: 1.2 }); k.boule('lisse', cheveux, .125, 0, .93, -.02, { n: 11 }); if (chapeau) { k.cyl('lisse', C.petrole, .11, .125, .09, 12, 0, .97, 0); k.boite('lisse', C.petrole, .32, .03, .32, 0, 1.06, 0, PI / 4); k.boule('lisse', C.jaune, .025, 0, 1.1, 0, { n: 6 }); }
  if (outil === 'equerre') k.plaque('planches', C.jaune, [[-.02, -.05], [.45, -.05], [-.02, .5]], .03, .1, .42, .24, { trous: [[[.06, .03], [.24, .03], [.06, .25]]], rz: .15 }); if (outil === 'compas') { k.boule('metal', C.laiton, .035, .15, .78, .26, { n: 7 }); barre(k, 'metal', C.laiton, [.15, .78, .26], [.05, .38, .26], .014); barre(k, 'metal', C.laiton, [.15, .78, .26], [.27, .38, .26], .014); } if (outil === 'regle') k.boite('planches', C.jaune, .75, .1, .02, .02, .42, .25);
}
