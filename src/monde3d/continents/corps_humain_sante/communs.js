/* Pièces communes de l'île « Corps humain et santé » : pierre crème, toits corail, verre turquoise, laiton. Une façade se dessine dans le plan z = 0, +z dehors. */
import { THREE, Kit as KitSocle, coul, enrichir, seg, allege, feuillage, tronc, hasard } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
export const C = { pierre: '#d9c6a4', clair: '#e9dcc2', soub: '#b9a283', corail: '#e2604c', corailF: '#b7452f', rose: '#f0a28f', turq: '#5fc7c2', turqF: '#2b8f93', or: '#f0b64a', bois: '#8b5b3c', boisF: '#5f3d2a', fer: '#5b5964', lueur: '#ffbe6a', blanc: '#f0ead9', haie: '#4f8f3a', haie2: '#6aa844', vert: '#2fa35a' };
const { PI, sin, cos, hypot, atan2, max, min, round } = Math;
/* Kit du socle allégé : pas de biseau sur les pièces fines, boules à la mesure de leur taille */
const boites = memoire({});
export class Kit extends KitSocle {
  boite(m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { if (min(l, h, p) > .11) return super.boite(m, c, l, h, p, x, y, z, ry, rx, rz); return this.add(m, boites.u ||= new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), c, { x, y: y + h / 2, z, ry, rx, rz, sx: l, sy: h, sz: p }); }
  boule(m, c, r, x = 0, y = 0, z = 0, t = {}) { return super.boule(m, c, r, x, y, z, { ...t, n: t.n ?? min(28, round(8 + r * 28)) }); }
}
/* Profil tourné à arêtes vives : chaque segment garde ses normales. n ≤ 8 : facettes */
export function vif(k, m, c, pts, n = 32, x = 0, y = 0, z = 0, t = {}) {
  n = seg(n); const P = [], N = []; for (let i = 0; i + 1 < pts.length; i++) { const [r, h] = pts[i], [R, H] = pts[i + 1], dr = R - r, dh = H - h, l = hypot(dr, dh); if (l < 1e-6) continue; const nr = dh / l, ny = -dr / l;
    for (let j = 0; j < n; j++) { const a = j / n * PI * 2, b = (j + 1) / n * PI * 2, e = n <= 8 ? (a + b) / 2 : null, S = [sin(a), sin(b)], K = [cos(a), cos(b)], v = (q, u, w) => { P.push(S[q] * u, w, K[q] * u); const A = e ?? (q ? b : a); N.push(sin(A) * nr, ny, cos(A) * nr); }; if (r > 1e-4) { v(0, r, h); v(1, r, h); v(1, R, H); } if (R > 1e-4) { v(0, r, h); v(1, R, H); v(0, R, H); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return k.add(m, g, c, { ...t, x, y, z });
}
export const tore = (k, m, c, R, r, x = 0, y = 0, z = 0, t = {}) => k.add(m, new THREE.TorusGeometry(R, r, r / R > .06 ? 8 : 6, seg(t.n || 28), t.arc || 2 * PI), c, { ...t, x, y, z });
export const anneau = (k, m, c, ri, re, h, x = 0, y = 0, z = 0, n = 48, t = {}) => vif(k, m, c, [[ri, 0], [re, 0], [re, h], [ri, h], [ri, 0]], n, x, y, z, t);
export const tourne = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * PI * 2, i); };
export const surMur = (k, R, a, y, f, x = 0, z = 0) => k.dans(x + sin(a) * R, y, z + cos(a) * R, a, 1, f);
/* Barre droite entre deux points */
const H0 = new THREE.Vector3(0, 1, 0), Q0 = new THREE.Quaternion();
export function barre(k, m, c, a, b, e = .05, n = 0) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(); if (l < 1e-5) return k; const g = (n ? new THREE.CylinderGeometry(e / 2, e / 2, l, n, 1) : new THREE.BoxGeometry(e, l, e)).applyQuaternion(Q0.setFromUnitVectors(H0, d.clone().normalize())).translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2); return k.add(m, g, c); }
export function colonne(k, x, y, z, h, r = .13, { c = C.clair, or = true, n = 14 } = {}) {
  k.boite('lisse', c, r * 3, r * .6, r * 3, x, y, z); k.tour('lisse', c, [[r * 1.35, 0], [r * 1.4, r * .35], [r * 1.1, r * .7], [r, r], [r * .97, h * .4], [r * .82, h - r * 2.2], [r * 1.02, h - r * 2], [r * .9, h - r * 1.7], [r * 1.35, h - r * .9]], n, x, y + r * .5, z);
  k.boite('lisse', c, r * 3, r * .55, r * 3, x, y + h - r * .55, z); if (or) tore(k, 'metal', C.or, r * 1.02, r * .16, x, y + h - r * 1.75, z, { rx: PI / 2, n: 10 });
}
export const arche = (l, h, n = 10) => { const r = l / 2, P = [[-r, 0], [r, 0]]; for (let i = 0; i <= n; i++) { const a = i / n * PI; P.push([cos(a) * r, h - r + sin(a) * r]); } return P; };
/* Fenêtre cintrée : verre turquoise éclairé de l'intérieur, encadrement clair */
export function fenetre(k, l = .4, h = .85, { c = C.clair, lueur = C.lueur, appui = true, croise = true } = {}) {
  k.plaque('lisse', c, arche(l + .16, h + .1), .12, 0, -.02, .02, { trous: [arche(l, h).map(p => [p[0], p[1] + .02])] }); k.plaque('lumineux', lueur, arche(l, h), .02, 0, 0, .012);
  if (croise) { k.boite('lisse', C.turqF, .03, h, .035, 0, 0, .035); for (const y of [.36, .66]) k.boite('lisse', C.turqF, l, .028, .035, 0, h * y, .035); } k.boite('lisse', C.corail, .1, .14, .16, 0, h + .02, .04); if (appui) k.boite('lisse', c, l + .26, .07, .22, 0, -.08, .05);
}
/* Fenêtre droite à volets */
export function baie(k, x, y, l = .4, h = .5, { volets = null, fleurs = null, lueur = C.lueur, c = C.clair } = {}) {
  k.boite('lumineux', lueur, l, h, .02, x, y, .012); for (const s of [-1, 1]) { k.boite('lisse', c, .07, h + .12, .1, x + s * (l / 2 + .03), y - .05, .03); k.boite('lisse', c, l + .13, .07, .1, x, s < 0 ? y - .06 : y + h - .01, .03); } k.boite('lisse', C.turqF, .028, h, .04, x, y, .03); k.boite('lisse', C.turqF, l, .028, .04, x, y + h * .55, .03); k.boite('lisse', c, l + .24, .05, .18, x, y - .09, .06);
  if (volets) for (const s of [-1, 1]) { k.boite('planches', volets, l * .5, h + .04, .035, x + s * (l * .76 + .06), y - .02, .05); for (const v of [.2, .78]) k.boite('lisse', coul(volets).clone().multiplyScalar(.75), l * .44, .035, .02, x + s * (l * .76 + .06), y + h * v, .075); }
  if (fleurs) { k.boite('planches', C.bois, l + .14, .1, .13, x, y - .2, .13); for (let i = 0, n = round(l / .06) + 1; i < n; i++) { const X = x + (i / (n - 1) - .5) * (l + .06); k.boule('feuille', C.haie2, .05, X, y - .09, .13 + .03 * (i % 2), { n: 6 }); k.boule('lisse', fleurs, .036, X + .01, y - .045, .17 - .04 * (i % 2), { n: 6 }); } }
}
export function porte(k, l = .7, h = 1.1, { c = C.clair, bois = C.turqF, vitre = false } = {}) {
  k.plaque('lisse', c, arche(l + .24, h + .14), .2, 0, 0, .04, { trous: [arche(l, h).map(p => [p[0], p[1] + .001])] }); k.plaque(vitre ? 'lumineux' : 'planches', vitre ? C.lueur : bois, arche(l, h), .05, 0, 0, .02);
  k.boite('metal', C.or, .035, h - .02, .03, 0, 0, .055); for (const s of [-1, 1]) { for (const y of [.2, .62]) k.boite('metal', C.or, l * .34, .035, .025, s * l * .27, h * y, .055); k.boule('metal', C.or, .035, s * .08, h * .42, .075, { n: 8 }); } k.boite('lisse', C.corail, .14, .2, .26, 0, h + .02, .06);
}
/* Balustrades à balustres tournés : en arc (a0→a1) ou droite */
const balustre = (k, c, x, y, z, h) => k.tour('lisse', c, [[.06, 0], [.035, .05], [.07, .14], [.03, .25], [.05, h - .06]], 7, x, y, z);
export function balustradeArc(k, R, a0, a1, y = 0, { h = .42, pas = .3, c = C.clair, plots = 5, sz = 1, x = 0, z = 0 } = {}) {
  const n = max(2, round(Math.abs(a1 - a0) * R / pas)), at = i => { const a = a0 + (a1 - a0) * i / n; return [x + sin(a) * R, z + cos(a) * R * sz]; };
  for (let i = 0; i <= n; i++) { const [X, Z] = at(i); if (i < n) { const [U, V] = at(i + 1); k.boite('lisse', c, hypot(U - X, V - Z) + .05, .09, .17, (X + U) / 2, y + h - .09, (Z + V) / 2, atan2(-(V - Z), U - X)); } if (i % plots === 0 || i === n) { k.boite('lisse', c, .22, h + .06, .22, X, y, Z, a0 + (a1 - a0) * i / n); k.boule('lisse', c, .1, X, y + h + .13, Z, { n: 10 }); } else balustre(k, c, X, y, Z, h); }
}
export function balustrade(k, x0, z0, x1, z1, y0 = 0, y1 = y0, { h = .42, pas = .28, c = C.clair } = {}) {
  const L = hypot(x1 - x0, z1 - z0), n = max(2, round(L / pas)), a = atan2(-(z1 - z0), x1 - x0), p = atan2(y1 - y0, L); k.boite('lisse', c, hypot(L, y1 - y0), .09, .18, (x0 + x1) / 2, (y0 + y1) / 2 + h - .09, (z0 + z1) / 2, a, 0, p);
  for (let i = 0; i <= n; i++) { const q = i / n, x = x0 + (x1 - x0) * q, z = z0 + (z1 - z0) * q, y = y0 + (y1 - y0) * q; if (i === 0 || i === n) { k.boite('lisse', c, .22, h + .1, .22, x, y, z, a); k.boule('lisse', c, .1, x, y + h + .17, z, { n: 10 }); } else balustre(k, c, x, y, z, h); }
}
/* Marches : du haut (z = 0, y = h) vers le bas (z = p, y = 0) */
export function marches(k, l0, l1, h, p, n, { m = 'pierre', c = C.pierre, bas = .4 } = {}) { for (let i = 0; i < n; i++) { const y = h * (n - i) / (n + 1), l = l0 + (l1 - l0) * i / (n - 1 || 1), e = p / n; k.boite(m, c, l, y + bas, e + .02, 0, -bas, (i + .5) * e); k.boite('lisse', C.clair, l + .05, .045, e + .05, 0, y - .015, (i + .5) * e + .02); } }
/* --- Toits de tuiles, rangs en relief --- */
const RANG = .22;
export function toitCone(k, r, H, x, y, z, { c = C.corail, n = 28, q = .3, epi = 1, r1 = 0, t = {} } = {}) {
  const N = max(3, round(H / RANG)), R = s => r1 + (r - r1) * (1 - s) * (1 - q * s), p = [[r * .5, 0], [r + .035, -.02]]; for (let i = 0; i < N; i++) p.push([R(i / N) + .035, i / N * H], [R((i + 1) / N) + .006, (i + 1) / N * H]);
  vif(k, 'tuile', c, p, n, x, y, z, t); if (epi) { k.cyl('metal', C.or, .012, .03, .4 * epi, 6, x, y + H - .06, z); k.boule('metal', C.or, .065 * epi, x, y + H + .06, z, { n: 10 }); }
}
/* Anneaux rectangulaires [demi x, demi z, y] à arêtes vives */
export function gradins(L) {
  const P = [], N = [], A = new THREE.Vector3(), B = A.clone(), D = A.clone(), E = A.clone(), u = A.clone(), w = A.clone(), co = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  for (let i = 0; i + 1 < L.length; i++) for (let f = 0; f < 4; f++) { const p = co[f], q = co[(f + 1) % 4], [a, b, y] = L[i], [c, d, z] = L[i + 1]; A.set(p[0] * a, y, p[1] * b); B.set(q[0] * a, y, q[1] * b); D.set(q[0] * c, z, q[1] * d); E.set(p[0] * c, z, p[1] * d); u.subVectors(B, A).lengthSq() > 1e-8 ? 0 : u.subVectors(D, E); w.addVectors(D, E).sub(A).sub(B); u.cross(w).normalize(); for (const v of [A, B, D, A, D, E]) { P.push(v.x, v.y, v.z); N.push(u.x, u.y, u.z); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
}
/* Toit à quatre pans ; f = demi-faîtage le long de x */
export function croupe(k, l, p, H, x, y, z, { c = C.corail, f = 0, q = .2, ry = 0, epis = true } = {}) {
  const N = max(3, round(H / RANG)), a = s => f + (l / 2 - f) * (1 - s) * (1 - q * s), b = s => p / 2 * (1 - s) * (1 - q * s), L = [[l * .3, p * .3, -.02], [l / 2 + .035, p / 2 + .035, -.02]]; for (let i = 0; i < N; i++) L.push([a(i / N) + .035, b(i / N) + .035, i / N * H], [a((i + 1) / N) + .006, b((i + 1) / N) + .006, (i + 1) / N * H]);
  k.dans(x, y, z, ry, 1, () => { k.add('tuile', gradins(L), c); if (f) k.cyl('lisse', C.corailF, .06, .06, 2 * f + .1, 8, 0, H - f - .05, 0, { rz: PI / 2 }); if (epis) for (const s of f ? [-1, 1] : [0]) { k.cyl('metal', C.or, .012, .03, .34, 6, s * f, H - .02, 0); k.boule('metal', C.or, .055, s * f, H + .33, 0, { n: 8 }); } });
}
export function fronton(k, l, h, e, x, y, z, { c = C.clair, fond = C.pierre } = {}) { const w = l / 2; k.plaque('platre', fond, [[-w + .05, 0], [w - .05, 0], [0, h - .05]], e, x, y, z); const a = atan2(h, w), L = hypot(h, w); k.boite('lisse', c, l + .1, .09, e + .16, x, y - .06, z); for (const s of [-1, 1]) k.boite('lisse', c, L + .1, .09, e + .16, x + s * w / 2, y + h / 2 - .02, z, 0, 0, -s * a); }
/* --- Mobilier --- */
export function lampadaire(k, x, y, z, s = 1) { k.dans(x, y, z, 0, s, () => { k.tour('lisse', C.clair, [[.13, 0], [.13, .08], [.07, .13], [.05, .2]], 10); k.cyl('metal', C.turqF, .022, .035, 1.15, 7, 0, .15, 0); tore(k, 'metal', C.or, .05, .012, 0, 1.12, 0, { rx: PI / 2, n: 10 }); k.boule('lumineux', '#ffd59a', .1, 0, 1.4, 0, { n: 12 }); k.cone('metal', C.turqF, .13, .1, 10, 0, 1.47, 0); k.cyl('metal', C.turqF, .07, .03, .05, 8, 0, 1.29, 0); }); }
export function banc(k, x, y, z, ry = 0) { k.dans(x, y, z, ry, 1, () => { for (const s of [-1, 1]) { k.boite('lisse', C.clair, .09, .27, .3, s * .42, 0, 0); k.boite('lisse', C.clair, .07, .3, .07, s * .42, .25, -.15, 0, -.15); } for (let i = 0; i < 3; i++) k.boite('bois', C.corail, 1.05, .035, .085, 0, .28, -.09 + i * .1); for (let i = 0; i < 2; i++) k.boite('bois', C.corail, 1.05, .09, .03, 0, .38 + i * .12, -.17 - i * .02); }); }
export function pot(k, x, y, z, s = 1, f = C.corail) { k.dans(x, y, z, 0, s, () => { k.tour('lisse', C.clair, [[.12, 0], [.14, .04], [.1, .08], [.2, .26], [.24, .32], [.24, .37], [.19, .37]], 14); feuillage(k, C.haie2, .24, 0, .47, 0, x * 7 | 0, { leger: true }); if (f) for (let i = 0; i < 9; i++) { const a = i * 2.4, e = .1 + .13 * ((i * .618) % 1); k.boule('lisse', f, .035, cos(a) * e, .66 - e * .45, sin(a) * e, { n: 6 }); } }); }
/* Buis taillé en boule ou en cône, haie basse droite */
export const buis = (k, x, y, z, r = .3, c = C.haie) => feuillage(k, c, r, x, y + r * .72, z, x * 9 | 0, { leger: true, sy: .95 });
export function haie(k, x0, z0, x1, z1, y, { h = .34, e = .28, c = C.haie } = {}) { const L = hypot(x1 - x0, z1 - z0), n = max(1, round(L / .34)); for (let i = 0; i <= n; i++) feuillage(k, c, e * .68, x0 + (x1 - x0) * i / n, y + h * .52, z0 + (z1 - z0) * i / n, i, { leger: true, sy: h / e * .82 }); }
/* Bonhomme de 1,1 : { haut, bas, peau, cheveux, blouse, bras: [angle gauche, angle droit], assis } */
export function bonhomme(k, x, y, z, ry, { haut = C.corail, bas = '#4a5f8a', peau = '#e0a57c', cheveux = '#4a2f22', blouse = false, bras = [.25, .25], assis = false, s = 1, chapeau = null } = {}) {
  k.dans(x, y, z, ry, s, () => { const b = assis ? .16 : 0, B = blouse ? C.blanc : haut; for (const q of [-1, 1]) if (assis) { barre(k, 'lisse', bas, [q * .075, .34, 0], [q * .08, .34, .26], .105, 7); barre(k, 'lisse', bas, [q * .08, .35, .25], [q * .08, .04, .27], .085, 7); k.boite('lisse', C.boisF, .09, .06, .16, q * .08, 0, .31); } else { barre(k, 'lisse', bas, [q * .075, .44, 0], [q * .08, .05, 0], .1, 7); k.boite('lisse', C.boisF, .09, .06, .16, q * .08, 0, .03); }
    k.tour('tissu', B, [[.001, .38], [.13, .38], [.125, .5], [.15, .7], [.12, .8], [.05, .84]], 12, 0, assis ? -.06 : 0, 0, { sz: .78 }); if (blouse) k.tour('tissu', B, [[.17, .24], [.13, .42]], 12, 0, assis ? -.02 : 0, 0, { sz: .8 }); const Y = assis ? -.06 : 0; k.cyl('lisse', peau, .042, .042, .08, 8, 0, .81 + Y, 0); k.boule('lisse', peau, .125, 0, .97 + Y, 0, { n: 14, sy: 1.08 }); k.dome('lisse', cheveux, .134, 0, .985 + Y, -.012, { n: 14, rx: -.3 }); for (const q of [-1, 1]) k.boule('lisse', '#2a2024', .014, q * .045, .975 + Y, .118, { n: 6 });
    if (chapeau) { k.cyl('tissu', chapeau, .13, .135, .07, 12, 0, 1.05 + Y, 0); k.boite('tissu', chapeau, .16, .02, .12, 0, 1.05 + Y, .14); }
    [-1, 1].forEach((q, i) => { const a = bras[i], c = [q * (.17 + .16 * sin(Math.abs(a)) * (a > 1.2 ? 1 : .5)), .74 + Y - .2 * cos(a), .1 * sin(a)], d = [c[0] + q * .02, c[1] - .19 * cos(a * 1.3), c[2] + .16 * sin(a) + .02]; barre(k, 'tissu', B, [q * .14, .75 + Y, 0], c, .075, 7); barre(k, 'lisse', blouse ? B : peau, c, d, .06, 7); k.boule('lisse', peau, .042, ...d, { n: 7 }); }); });
}
/* --- Arbres propres à l'île : cerisiers blancs, tilleuls vert frais --- */
export function cerisierBlanc(v) { const k = new Kit(v + 40), s = v % 2 ? -1 : 1, b = '#6d4a40', c = ['#f3e3e0', '#f6ebe4', '#efd9d8'][v % 3], c2 = '#f8f0ea', L = { leger: true }; tronc(k, b, [[0, -.25, 0], [.13 * s, .55, 0], [-.05 * s, 1.15, .08], [.05, 1.7, 0]], .16, .07, { pied: .8 }); for (const [x, z] of [[.7, .2], [-.65, -.15], [.1, .6]]) tronc(k, b, [[0, .85, .03], [x * .5, 1.25, z * .5], [x, 1.65, z]], .075, .028, { n: 5, cotes: 6 }); feuillage(k, c, .78, 0, 2.05, 0, v, { sy: .72 }); for (const [C2, r, x, y, z, i] of [[c2, .54, .74 * s, 1.75, .2, 1], [c, .54, -.68 * s, 1.8, -.12, 2], [c, .46, .1, 1.68, .66, 3], [c2, .42, .2, 2.45, -.1, 4], [c, .4, -.1, 1.8, -.6, 5]]) feuillage(k, C2, r, x, y, z, v + i, { sy: .7, ...L }); return k.groupe(); }
export function tilleul(v) { const k = new Kit(v + 50), s = v % 2 ? -1 : 1, c = ['#6fae45', '#7fbb4c', '#5fa03f'][v % 3], L = { leger: true }; tronc(k, '#7a5a42', [[0, -.25, 0], [.05 * s, .6, 0], [-.03, 1.3, .04], [0, 2, 0]], .15, .07, { pied: .8 }); feuillage(k, c, .74, 0, 2.1, 0, v, { sy: 1.05 }); for (const [r, x, y, z, i] of [[.5, .5 * s, 1.75, .18, 1], [.5, -.48 * s, 1.82, -.15, 2], [.44, .06, 1.62, .5, 3], [.46, 0, 2.72, 0, 4], [.42, -.08, 1.8, -.5, 5]]) feuillage(k, c, r, x, y, z, v + i, L); return k.groupe(); }
/* --- Eau des vasques et des jets : la couleur du sommet donne la teinte, le mouvement vient du temps --- */
const M = memoire({});
export const matBassin = () => M.b ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .1, transparent: true, opacity: .86, depthWrite: false }), { cle: 'chs-bassin', couleur: '{vec2 q=vLoc.xz*1.7;float a=fb3(vec3(q+vec2(uT*.12,-uT*.08),uT*.22)),b=fb3(vec3(q*2.7+a,uT*.3+4.));gH=a+.5*b;diffuseColor.rgb*=.72+.62*a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,1.,.99),.8*smoothstep(.6,.72,b));}', normale: 'normal=bosse(-vViewPosition,normal,gH,.05,faceDirection);', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.1;' });
export const matJet = () => M.j ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .15, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { cle: 'chs-jet', couleur: '{float a=vn3(vec3(vLoc.x*7.,vLoc.y*5.+uT*7.,vLoc.z*7.)),b=vn3(vec3(vLoc.x*19.,vLoc.y*11.+uT*13.,vLoc.z*19.));float e=smoothstep(.35,.8,.6*a+.5*b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),.6*e);diffuseColor.a=.55+.4*e;}', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.18;' });
/* Rend le groupe d'un Kit en donnant aux lots « bassin » et « jet » leur matière (sans ombre) */
export function eaux2(k) { const g = k.groupe({ ombre: false }); g.traverse(m => { if (m.name === 'bassin') { m.material = matBassin(); m.renderOrder = 2; } else if (m.name === 'jet') { m.material = matJet(); m.renderOrder = 3; } }); return g; }
export { PI, sin, cos, hypot, atan2, max, min, round, THREE, coul, allege, hasard };
