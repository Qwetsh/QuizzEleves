/* L'EFFECTIF : toutes les personnes de l'île (joueurs, arbitres, entraîneurs, élèves), articulées à chaque image.
   Une seule troupe pour tout le monde : dix segments, cinq boules, un buste, une tête et une coiffure par personne, dans une dizaine de maillages instanciés.
   const p = E.ajouter({ s, maillot, short, bas, peau, poil, coiffe, … }) ; puis, à chaque image, on remplit p.x p.y p.z p.ry et p.P (la pose) et E.peindre() écrit tout.
   Pose P, en degrés : 0-2 jambe gauche (hanche vers l'avant, écart, genou), 3-5 jambe droite, 6-8 bras gauche (épaule, écart, coude), 9-11 bras droit,
   12 buste penché, 13 hauteur des hanches, 14 bascule avant, 15 bascule de côté, 16 torsion du buste, 17 saut, 18 part de la hauteur imposée (0 = pieds au sol tout seuls), 19 tête (haut-bas). */
import { THREE, mat } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
import { Kit, coul, allege, sin, cos, PI, hypot, min, max, round, C } from './communs.js';
export const PEAUX = ['#f3cba6', '#e2a97c', '#b97a50', '#7d4b30', '#eebd94', '#5c3826', '#c98d5e', '#8f5a3a'], POILS = ['#2a1a16', '#6b3d22', '#1b1518', '#d49a45', '#a5451f', '#3d2a22', '#17131a', '#8a5a30'];
export const NP = 20, R = PI / 180;
/* Écrit une pose lisible : { jg: [h, é, g], jd, bg, bd, p, h, rx, rz, tw, saut, t } */
export function pose(o = {}) { const P = new Float32Array(NP), m = (i, a) => { for (let j = 0; j < 3; j++) P[i + j] = a[j]; }; m(0, o.jg || [0, 5, 0]); m(3, o.jd || [0, 5, 0]); m(6, o.bg || [5, 14, 12]); m(9, o.bd || [5, 14, 12]); P[12] = o.p || 0; if (o.h !== undefined) { P[13] = o.h; P[18] = 1; } P[14] = o.rx || 0; P[15] = o.rz || 0; P[16] = o.tw || 0; P[17] = o.saut || 0; P[19] = o.t || 0; return P; }
export const melange = (O, A, B, k) => { for (let i = 0; i < NP; i++) O[i] = A[i] + (B[i] - A[i]) * k; return O; };
/* ---------- Les pièces ---------- */
const G = memoire({});
const piece = (nom, f) => G[nom] ||= (() => { const k = new Kit(1); k.varie = 0; f(k); const L = k.lots.lisse, g = new THREE.BufferGeometry(); for (const [n, a] of [['position', L.p], ['normal', L.n], ['color', L.c]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); return g; })();
const B = '#ffffff', PROFIL = [[.098, .03], [.108, .12], [.128, .24], [.115, .31], [.05, .345]];
const buste = k => { k.tour('lisse', B, [[.0001, .0], [.09, .01], ...PROFIL], allege() ? 7 : 10, 0, 0, 0, { sz: .78 }); };
/* Petite bille à normales lisses : yeux, nez, oreilles */
const grain = d => { const g = new THREE.OctahedronGeometry(1, d), n = g.attributes.normal; n.array.set(g.attributes.position.array); return g; };
const PIECES = {
  membre: k => k.tour('lisse', B, allege() ? [[.0001, -.02], [1, .06], [.8, .97], [.0001, 1.03]] : [[.0001, -.05], [.92, .02], [1, .16], [.76, .93], [.0001, 1.04]], allege() ? 5 : 6),
  boule: k => k.boule('lisse', B, 1, 0, 0, 0, { n: allege() ? 5 : 7 }),
  buste, rayures: k => { buste(k); for (let i = 0; i < 4; i++) { const y = .05 + i * .075, r = [.103, .1105, .1235, .1245][i]; k.tour('lisse', '#5a5a5a', [[r, y], [r + .003, y + .004], [[.108, .1185, .1285, .121][i] + .003, y + .034], [.1, y + .036]], allege() ? 7 : 10, 0, 0, 0, { sz: .79 }); } },
  tete: k => { const n = allege() ? 8 : 12; k.cyl('lisse', B, .042, .046, .1, 6, 0, -.125, -.008, { ouvert: true }); k.boule('lisse', B, .128, 0, 0, 0, { n }); const g = grain(1), g0 = grain(0), p = (c, r, x, y, z, sy = 1) => k.add('lisse', c === B ? g0 : g, c, { x, y, z, sx: r, sy: r * sy, sz: r }); p(B, .024, 0, -.02, .126); for (const s of [-1, 1]) { p(B, .031, s * .126, -.01, 0); p('#120d12', .0175, s * .046, .014, .117, 1.35); } k.add('lisse', new THREE.PlaneGeometry(.05, .011), '#7a3a34', { y: -.0605, z: .1145, rx: .3 }); },
  court: k => k.boule('lisse', B, .133, 0, .022, -.022, { n: allege() ? 8 : 10, sy: .96 }),
  queue: k => { k.boule('lisse', B, .133, 0, .022, -.022, { n: allege() ? 8 : 10, sy: .96 }); k.boule('lisse', B, .05, 0, .05, -.16, { n: 6 }); k.cyl('lisse', B, .048, .014, .19, 6, 0, -.145, -.185, { rx: .16 }); },
  long: k => { k.boule('lisse', B, .134, 0, .022, -.022, { n: allege() ? 8 : 10, sy: .97 }); k.boule('lisse', B, .125, 0, -.05, -.05, { n: 8, sx: 1.08, sy: 1.05, sz: .82 }); },
  boucles: k => { const n = allege() ? 6 : 7; k.boule('lisse', B, .15, 0, .045, -.03, { n: n + 2 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, e = .15 + (i % 3) * .33; k.boule('lisse', B, .06, cos(a) * cos(e) * .125, .05 + sin(e) * .115, -.035 + sin(a) * cos(e) * .11 - .015, { n }); } },
  chignon: k => { k.boule('lisse', B, .133, 0, .022, -.022, { n: allege() ? 8 : 10, sy: .96 }); k.boule('lisse', B, .062, 0, .145, -.06, { n: 7 }); },
  foulard: k => { k.boule('lisse', B, .143, 0, .012, -.02, { n: 9 }); k.boule('lisse', B, .1, 0, -.11, -.014, { n: 7, sy: .6 }); },
  casquette: k => { k.dome('lisse', B, .14, 0, .02, -.01, { n: 10, sy: .92 }); k.boite('lisse', B, .17, .018, .13, 0, .03, .15, 0, .14); }
};
const COIFFES = ['court', 'queue', 'long', 'boucles', 'chignon', 'foulard', 'casquette'], NM = 10, NB = 5;
export class Effectif {
  constructor() { this.L = []; this.r = 0; }
  /* coiffe : nom ou null (crâne rasé) ; l : carrure ; manches : longues ; gants, foulard, couvre : couleurs ; raye : maillot rayé ; ch : chaussures */
  ajouter(o = {}) { const n = this.L.length, p = { x: 0, y: 0, z: 0, ry: 0, s: 1, l: 1, vu: true, P: pose(), maillot: C.orange, short: C.blanc, bas: null, peau: PEAUX[n * 5 % 8], poil: POILS[n * 3 % 8], coiffe: ['court', 'queue', 'court', 'boucles', 'long', 'court', 'chignon', 'court'][n * 3 % 8], ch: '#f4f1ea', ...o, n }; this.L.push(p); return p; }
  fabriquer(parent) {
    const N = this.L.length, M = this.M = {}, inst = (nom, n) => { if (!n) return; const m = new THREE.InstancedMesh(piece(nom, PIECES[nom]), mat('lisse'), n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = /membre|buste|rayures|tete/.test(nom); m.receiveShadow = true; m.frustumCulled = false; m.name = 'effectif-' + nom; m.userData.vif = true; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); parent.add(m); return M[nom] = m; }, c = (m, i, q) => { const a = coul(q); m.instanceColor.array.set([a.r, a.g, a.b], i * 3); };
    const compte = {}, rang = nom => (compte[nom] = (compte[nom] ?? -1) + 1); for (const p of this.L) { p.ib = rang(p.raye ? 'rayures' : 'buste'); if (p.coiffe) p.ic = rang(p.coiffe); }
    inst('membre', N * NM); inst('boule', N * NB); inst('tete', N); for (const n of ['buste', 'rayures', ...COIFFES]) inst(n, (compte[n] ?? -1) + 1);
    for (const p of this.L) { const i = p.n * NM, j = p.n * NB, bas = p.bas || p.short;
      for (const s of [0, 1]) { c(M.membre, i + s, p.maillot); c(M.membre, i + 2 + s, p.manches ? p.maillot : p.peau); c(M.membre, i + 4 + s, p.short); c(M.membre, i + 6 + s, p.pantalon ? p.short : p.peau); c(M.membre, i + 8 + s, p.pantalon ? p.short : bas); c(M.boule, j + s, p.gants || p.peau); c(M.boule, j + 2 + s, p.ch); }
      c(M.boule, j + 4, p.short); c(M.tete, p.n, p.peau); c(M[p.raye ? 'rayures' : 'buste'], p.ib, p.maillot); if (p.coiffe) c(M[p.coiffe], p.ic, p.couvre || p.poil); }
    this.peindre(); return this;
  }
  peindre() { for (const p of this.L) ecrire(p, this.M); for (const m of Object.values(this.M)) m.instanceMatrix.needsUpdate = true; }
}
/* ---------- Le squelette : positions des articulations puis matrices, sans objet intermédiaire ---------- */
const W = new Float64Array(9), T = new Float64Array(9), K = new Float64Array(9); // repères : côté gauche, haut, avant (racine, buste, tête), déjà à l'échelle
let ox = 0, oy = 0, oz = 0, bx = 0, by = 0, bz = 0; // origine des hanches, base du cou
const J = new Float64Array(12), Q = new Float64Array(24); // points : [genou, cheville, coude, main] × 2 côtés × xyz
function segment(A, i, ax, ay, az, cx, cy, cz, r) { // segment de rayon r entre deux points
  const dx = cx - ax, dy = cy - ay, dz = cz - az; let ux = dy * W[2] - dz * W[1], uy = dz * W[0] - dx * W[2], uz = dx * W[1] - dy * W[0], l = hypot(ux, uy, uz); if (l < 1e-6) { ux = dy * W[8] - dz * W[7]; uy = dz * W[6] - dx * W[8]; uz = dx * W[7] - dy * W[6]; l = hypot(ux, uy, uz) || 1; } ux *= r / l; uy *= r / l; uz *= r / l;
  const d = hypot(dx, dy, dz) || 1, vx = (uy * dz - uz * dy) / d, vy = (uz * dx - ux * dz) / d, vz = (ux * dy - uy * dx) / d; i *= 16; // u × d : troisième axe, direct
  A[i] = ux; A[i + 1] = uy; A[i + 2] = uz; A[i + 3] = 0; A[i + 4] = dx; A[i + 5] = dy; A[i + 6] = dz; A[i + 7] = 0; A[i + 8] = vx; A[i + 9] = vy; A[i + 10] = vz; A[i + 11] = 0; A[i + 12] = ax; A[i + 13] = ay; A[i + 14] = az; A[i + 15] = 1;
}
function bloc(A, i, F, x, y, z, sx, sy, sz) { i *= 16; A[i] = F[0] * sx; A[i + 1] = F[1] * sx; A[i + 2] = F[2] * sx; A[i + 3] = 0; A[i + 4] = F[3] * sy; A[i + 5] = F[4] * sy; A[i + 6] = F[5] * sy; A[i + 7] = 0; A[i + 8] = F[6] * sz; A[i + 9] = F[7] * sz; A[i + 10] = F[8] * sz; A[i + 11] = 0; A[i + 12] = x; A[i + 13] = y; A[i + 14] = z; A[i + 15] = 1; }
/* Point (a, b, c) d'un repère F placé en (X, Y, Z), rangé dans Q */
const pt = (i, F, X, Y, Z, a, b, c) => { Q[i] = X + F[0] * a + F[3] * b + F[6] * c; Q[i + 1] = Y + F[1] * a + F[4] * b + F[7] * c; Q[i + 2] = Z + F[2] * a + F[5] * b + F[8] * c; };
export function articuler(p) { // remplit W, T, K, Q et l'origine
  const P = p.P, s = p.s, cy = cos(p.ry), sy = sin(p.ry), a = P[14] * R, b = P[15] * R, ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
  /* racine = lacet · roulis · tangage ; colonnes à l'échelle s */
  const col = (F, i, x, y, z) => { const X = cb * x - sb * (ca * y - sa * z), Y = sb * x + cb * (ca * y - sa * z), Z = sa * y + ca * z; F[i] = s * (cy * X + sy * Z); F[i + 1] = s * Y; F[i + 2] = s * (-sy * X + cy * Z); };
  col(W, 0, 1, 0, 0); col(W, 3, 0, 1, 0); col(W, 6, 0, 0, 1);
  let bas = 0;
  for (let j = 0; j < 2; j++) { const v = j ? -1 : 1, h = P[j * 3] * R, e = P[j * 3 + 1] * R, g = h - P[j * 3 + 2] * R, x0 = v * .07, kx = x0 + v * sin(e) * .21, ky = -cos(h) * cos(e) * .21, kz = sin(h) * cos(e) * .21, fx = kx + v * sin(e) * .21, fy = ky - cos(g) * cos(e) * .21, fz = kz + sin(g) * cos(e) * .21, k = j * 6; J[k] = kx; J[k + 1] = ky; J[k + 2] = kz; J[k + 3] = fx; J[k + 4] = fy; J[k + 5] = fz; const Y = (W[1] * fx + W[4] * fy + W[7] * fz) / s; if (Y < bas) bas = Y; }
  const h = -bas + .045; ox = p.x; oz = p.z; oy = p.y + s * (h + (P[13] - h) * P[18] + P[17]);
  for (let j = 0; j < 2; j++) { pt(j * 12, W, ox, oy, oz, J[j * 6], J[j * 6 + 1], J[j * 6 + 2]); pt(j * 12 + 3, W, ox, oy, oz, J[j * 6 + 3], J[j * 6 + 4], J[j * 6 + 5]); }
  /* buste : torsion puis inclinaison ; tête : l'inclinaison en est presque retirée */
  const rep = (F, i, x, y, z) => { F[i] = W[0] * x + W[3] * y + W[6] * z; F[i + 1] = W[1] * x + W[4] * y + W[7] * z; F[i + 2] = W[2] * x + W[5] * y + W[8] * z; }, repere = (F, q, w) => { const cq = cos(q), sq = sin(q), cw = cos(w), sw = sin(w); rep(F, 0, cw, sq * sw, -cq * sw); rep(F, 3, 0, cq, sq); rep(F, 6, sw, -sq * cw, cq * cw); };
  repere(T, P[12] * R, P[16] * R); repere(K, (P[12] * .25 + P[19]) * R, P[16] * .4 * R);
  for (let j = 0; j < 2; j++) { const v = j ? -1 : 1, h = P[6 + j * 3] * R, e = P[7 + j * 3] * R, g = h + P[8 + j * 3] * R, x0 = v * .125 * p.l, ex = x0 + v * sin(e) * .155, ey = .29 - cos(h) * cos(e) * .155, ez = sin(h) * cos(e) * .155; pt(j * 12 + 6, T, ox, oy, oz, ex, ey, ez); pt(j * 12 + 9, T, ox, oy, oz, ex + v * sin(e) * .155, ey - cos(g) * cos(e) * .155, ez + sin(g) * cos(e) * .155); }
  bx = ox + T[3] * .33; by = oy + T[4] * .33; bz = oz + T[5] * .33;
}
/* Milieu des mains (0), main gauche (1), main droite (2), pied droit (3), front (4) de la dernière personne articulée */
export function repereCorps(quoi, V) { if (quoi === 0) for (let i = 0; i < 3; i++) V[i] = (Q[9 + i] + Q[21 + i]) / 2; else if (quoi === 1) for (let i = 0; i < 3; i++) V[i] = Q[9 + i]; else if (quoi === 2) for (let i = 0; i < 3; i++) V[i] = Q[21 + i]; else if (quoi === 3) for (let i = 0; i < 3; i++) V[i] = Q[15 + i]; return V; }
function ecrire(p, M) {
  if (!p.vu) { const z = (m, i) => { if (m) m.instanceMatrix.array.fill(0, i * 16, i * 16 + 16); }; for (let j = 0; j < NM; j++) z(M.membre, p.n * NM + j); for (let j = 0; j < NB; j++) z(M.boule, p.n * NB + j); z(M.tete, p.n); z(M[p.raye ? 'rayures' : 'buste'], p.ib); if (p.coiffe) z(M[p.coiffe], p.ic); return; }
  articuler(p); const s = p.s, A = M.membre.instanceMatrix.array, D = M.boule.instanceMatrix.array, i = p.n * NM, j = p.n * NB, l = p.l;
  for (let q = 0; q < 2; q++) { const v = q ? -1 : 1, k = q * 12, hx = ox + W[0] * v * .07, hy = oy + W[1] * v * .07, hz = oz + W[2] * v * .07, ex = ox + T[0] * v * .118 * l + T[3] * .29, ey = oy + T[1] * v * .118 * l + T[4] * .29, ez = oz + T[2] * v * .118 * l + T[5] * .29;
    segment(A, i + q, ex, ey, ez, Q[k + 6], Q[k + 7], Q[k + 8], .052 * s); segment(A, i + 2 + q, Q[k + 6], Q[k + 7], Q[k + 8], Q[k + 9], Q[k + 10], Q[k + 11], .038 * s);
    const f = p.pantalon ? 1 : .66; segment(A, i + 4 + q, hx, hy, hz, hx + (Q[k] - hx) * f, hy + (Q[k + 1] - hy) * f, hz + (Q[k + 2] - hz) * f, .074 * s); segment(A, i + 6 + q, hx + (Q[k] - hx) * .45, hy + (Q[k + 1] - hy) * .45, hz + (Q[k + 2] - hz) * .45, Q[k], Q[k + 1], Q[k + 2], .054 * s); segment(A, i + 8 + q, Q[k], Q[k + 1], Q[k + 2], Q[k + 3], Q[k + 4], Q[k + 5], .049 * s);
    bloc(D, j + q, T, Q[k + 9], Q[k + 10], Q[k + 11], .041, .041, .041); bloc(D, j + 2 + q, W, Q[k + 3] + W[6] * .034 - W[3] * .008, Q[k + 4] + W[7] * .034 - W[4] * .008, Q[k + 5] + W[8] * .034 - W[5] * .008, .046, .04, .078); }
  bloc(D, j + 4, W, ox + W[3] * .02, oy + W[4] * .02, oz + W[5] * .02, .118 * (1 + (l - 1) * .8), .079, .096); bloc(M[p.raye ? 'rayures' : 'buste'].instanceMatrix.array, p.ib, T, ox, oy, oz, l, 1, 1 + (l - 1) * .7);
  const x = bx + K[3] * .125, y = by + K[4] * .125, z = bz + K[5] * .125; bloc(M.tete.instanceMatrix.array, p.n, K, x, y, z, 1, 1, 1); if (p.coiffe) bloc(M[p.coiffe].instanceMatrix.array, p.ic, K, x, y, z, 1, 1, 1);
}
