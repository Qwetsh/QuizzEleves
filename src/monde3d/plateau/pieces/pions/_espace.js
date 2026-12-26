/* OUTILS DE LA TROUPE DE L'ESPACE (robot, drone, pilote, cosmonaute, singe) : coques lisses et pièces qui épousent leur surface. */
import { THREE, V3, galet, corne } from './communs.js';
import { allege } from '../../../socle/index.js';
const fin = (n, min) => allege() ? Math.max(min, Math.ceil(n * .6)) : n; // rendu léger : mêmes formes, moins de facettes
/* Coque : ellipsoïde plus ou moins carré (e = 2 rond … 4 carré), déformable. r = rayons, c = centre, f(v, q) modifie le point local (q = hauteur de −1 à 1)
   .dir(d) point dans une direction ; .az(a, h) longitude, latitude ; .arc(u, v) u = vers le côté, v = du front (0) au sommet (π/2) puis à la nuque (π) */
export function coque(r, c = [0, 0, 0], e = 2, f = null) {
  const dir = d => { const l = e === 2 ? Math.hypot(d.x / r[0], d.y / r[1], d.z / r[2]) : (Math.abs(d.x / r[0]) ** e + Math.abs(d.y / r[1]) ** e + Math.abs(d.z / r[2]) ** e) ** (1 / e), v = V3(d.x / l, d.y / l, d.z / l); if (f) f(v, v.y / r[1]); return v.set(v.x + c[0], v.y + c[1], v.z + c[2]); };
  return { dir, c, az: (a, h) => dir({ x: Math.sin(a) * Math.cos(h), y: Math.sin(h), z: Math.cos(a) * Math.cos(h) }), arc: (u, v) => dir({ x: Math.sin(u), y: Math.cos(u) * Math.sin(v), z: Math.cos(u) * Math.cos(v) }) };
}
export const poser = (k, m, c, C, n = 9) => galet(k, m, c, d => { const p = C.dir(d); d.set(p.x - C.c[0], p.y - C.c[1], p.z - C.c[2]); }, ...C.c, fin(n, 2));
/* Bloc rond : coque posée d'un coup */
export const pave = (k, m, c, r, p, e = 3.4, n = 6, f = null) => poser(k, m, c, coque(r, p, e, f), n);
export function normale(S, u, v, d = 1e-3) { const a = S(u + d, v).sub(S(u - d, v)), b = S(u, v + d).sub(S(u, v - d)); return a.cross(b).normalize(); }
export const decale = (S, h) => (u, v) => S(u, v).addScaledVector(normale(S, u, v), h);
/* Contour d'une pièce : B = [u0, v0, demi-largeur, demi-hauteur] ; e = 2 ovale … 8 rectangle ; f(x, y) → [x, y] tord le contour (−1 … 1) */
const bord = (B, t, e, f) => { const c = Math.cos(t), s = Math.sin(t), l = (Math.abs(c) ** e + Math.abs(s) ** e) ** (1 / e); return q => { let x = c / l * q, y = s / l * q; if (f) [x, y] = f(x, y); return [B[0] + x * B[2], B[1] + y * B[3]]; }; };
const ANNEAUX = [[0, 1], [.5, 1], [.8, .93], [.94, .66], [1, .15], [1.012, -.5]];
/* Pièce bombée posée sur la surface S(u, v) ; h = épaisseur ; creux > 0 : le centre se creuse */
export function piece(k, m, c, S, B, { e = 3, h = .008, n = 26, f = null, creux = 0 } = {}) {
  n = fin(n, 10);
  const P = [], I = [], A = ANNEAUX.length; for (const [q, a] of ANNEAUX) for (let j = 0; j < n; j++) { const [u, v] = bord(B, j / n * 6.28319, e, f)(q), p = S(u, v).addScaledVector(normale(S, u, v), h * (a - creux * (1 - q * q))); P.push(p.x, p.y, p.z); }
  for (let i = 0; i + 1 < A; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; if (i) I.push(a, b + n, b); I.push(a, a + n, b + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal, w = V3(); for (let j = 0; j < n; j++) w.add(V3().fromBufferAttribute(N, j)); w.normalize(); for (let j = 0; j < n; j++) N.setXYZ(j, w.x, w.y, w.z); return k.add(m, g, c);
}
/* Longue bande bombée le long de v (u0, v0, demi-largeur, demi-longueur), assez fine pour suivre la courbure */
export function bande(k, m, c, S, [u0, v0, U, V], { h = .009, n = 30, bout = .03 } = {}) {
  n = fin(n, 8);
  const X = [[-1.02, -.5], [-1, .2], [-.94, .7], [-.8, .94], [-.4, 1], [.4, 1], [.8, .94], [.94, .7], [1, .2], [1.02, -.5]], W = X.length, P = [], I = [], L = [-V, -V + bout * .25, -V + bout, ...Array.from({ length: n - 1 }, (_, i) => -V + bout + (i + 1) / n * 2 * (V - bout)), V - bout, V - bout * .25, V], Q = L.length;
  L.forEach((v, i) => { const e = Math.min(i, Q - 1 - i), a = e === 0 ? -.5 : e === 1 ? .6 : 1; for (const [x, b] of X) { const u = u0 + x * U * (e ? 1 : .94), w = v0 + v, p = S(u, w).addScaledVector(normale(S, u, w), h * Math.min(a, b)); P.push(p.x, p.y, p.z); } });
  for (let i = 0; i + 1 < Q; i++) for (let j = 0; j + 1 < W; j++) { const a = i * W + j; I.push(a, a + 1, a + W + 1, a, a + W + 1, a + W); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return k.add(m, g, c);
}
/* Jonc qui suit le contour d'une pièce */
export function jonc(k, m, c, S, B, r, { e = 3, f = null, h = 0, n = 48, rad = 7 } = {}) { n = fin(n, 18); rad = fin(rad, 5); const T = decale(S, h), L = Array.from({ length: n }, (_, j) => T(...bord(B, j / n * 6.28319, e, f)(1))); return k.add(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L, true), n * 1.5 | 0, r, rad, true), c); }
/* Couture : fil le long d'une suite de points (u, v) de la surface */
export function couture(k, m, c, S, L, r, h = .0012, n = 24) { n = fin(n, 4); const T = decale(S, h); return k.add(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(q => T(...q))), n, r, 5), c); }
/* Repère posé sur la surface, +z vers l'extérieur */
export function ancre(k, S, u, v, h, f, rz = 0) { const p = decale(S, h)(u, v), n = normale(S, u, v); k.pousse(p.x, p.y, p.z, Math.atan2(n.x, n.z), 1, -Math.asin(n.y), rz); f(); k.tire(); }
/* Rondelle tournée vers +z du repère courant : profil [[rayon, avancée], …] */
export const rond = (k, m, c, P, n = 24) => k.tour(m, c, P, n, 0, 0, 0, { rx: Math.PI / 2 });
/* Oreillette ronde sur le côté s : L = [[matière, couleur, profil], …] */
export function oreillette(k, s, x, y, z, L, n = 30, ry = 0) { k.pousse(s * x, y, z, s * (Math.PI / 2 - ry)); for (const [m, c, P] of L) rond(k, m, c, P, n); k.tire(); }
/* Tube à rayon variable : rf(t) = rayon, t de 0 à 1 */
export function gaine(k, m, c, pts, rf, n = 20, rad = 16, bouts = true) {
  n = fin(n, 3); rad = fin(rad, 6);
  const cu = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), g = new THREE.TubeGeometry(cu, n, 1, rad), p = g.attributes.position, o = V3(); for (let i = 0; i <= n; i++) { cu.getPointAt(i / n, o); const q = rf(i / n); for (let j = 0; j <= rad; j++) { const a = i * (rad + 1) + j; p.setXYZ(a, o.x + (p.getX(a) - o.x) * q, o.y + (p.getY(a) - o.y) * q, o.z + (p.getZ(a) - o.z) * q); } }
  g.deleteAttribute('normal'); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i <= n; i++) { const a = i * (rad + 1), b = a + rad, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  k.add(m, g, c); if (bouts) { k.boule(m, c, rf(0), ...pts[0], { n: 14 }); k.boule(m, c, rf(1), ...pts.at(-1), { n: 14 }); }
}
/* Yeux lumineux sur une visière S : halo bleu, cœur presque blanc */
export function yeuxLumineux(k, S, a, h, U, V, { c = '#0b78ff', c2 = '#9fd0ff', e = 2.6, f = null } = {}) { const q = k.eclat; for (const s of [-1, 1]) { k.eclat = 1.35; piece(k, 'lumineux', c, S, [s * a, h, U, V], { e, h: .0035, n: 24, f }); k.eclat = 1.5; piece(k, 'lumineux', c2, S, [s * a, h + V * .08, U * .56, V * .64], { e, h: .0058, n: 20, f }); } k.eclat = q; }
/* Reflets d'une visière : une grande virgule et un point, en haut à droite du héros */
export function reflets(k, S, u, v, t = 1, c = '#5f7ea8', m = 'cristal') { piece(k, m, c, S, [u, v, .15 * t, .05 * t], { e: 2, h: .0028, n: 22, f: (x, y) => [x, y * (1 - .5 * x) - .7 * x * x + .9 * x] }); piece(k, m, c, S, [u - .19 * t, v - .13 * t, .032 * t, .038 * t], { e: 2, h: .0028, n: 14 }); }
/* Main gantée : paume, quatre doigts repliés, pouce. s = côté, m = poignet */
export function main(k, m, c, s, p, { ech = 1, c2 = c } = {}) { k.pousse(...p, 0, ech, -.3, s * .1); pave(k, m, c, [.026, .032, .036], [0, -.03, .002], 2.6, 4); for (let i = 0; i < 4; i++) { const z = (i - 1.5) * .0185 + .003; corne(k, m, c2, [[s * .008, -.05, z], [s * .009, -.078, z + .002], [-s * .004, -.095, z + .004], [-s * .018, -.09, z + .005]], .0115, .0095, 6, 7); k.boule(m, c2, .0095, -s * .018, -.09, z + .005, { n: 7 }); } corne(k, m, c2, [[-s * .008, -.018, .03], [-s * .018, -.04, .047], [-s * .024, -.062, .044]], .0125, .0105, 5, 8); k.boule(m, c2, .0105, -s * .024, -.062, .044, { n: 8 }); k.tire(); }
/* Clignement : 1 = ouvert ; environ toutes les quatre secondes */
export const cligne = (t, d) => 1 - .92 * Math.max(0, Math.sin(t * 1.55 + d * 3)) ** 260;
