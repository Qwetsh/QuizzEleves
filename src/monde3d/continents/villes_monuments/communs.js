/* Outils communs de l'île « Villes et monuments » : baies en arc, anneaux sur ellipse, profils tournés, visiteurs, toiles au vent, bassins.
   Convention : une façade se dessine dans le plan z = 0 de son repère, +z vers le dehors ; y = 0 est le bas. */
import { THREE, Kit as KitSocle, coul, allege, seg, hasard, hach, mix, lisse, borne, fbm, bruit, enrichir, lisserPoints, distPolyligne } from '../../socle/index.js';
import { feuillage, tronc } from '../../socle/nature.js';
import { memoire } from '../../socle/memoire.js';
const { PI, sin, cos, hypot, atan2, max, min, round, abs, sqrt } = Math, TAU = PI * 2;
export { PI, TAU, sin, cos, hypot, atan2, max, min, round, abs, sqrt, THREE, allege, seg, hasard, hach, mix, lisse, borne, fbm, bruit, coul, enrichir, feuillage, tronc, lisserPoints, distPolyligne };
export const C = {
  fer: '#a5714a', fer2: '#8a5b3c', marbre: '#efe7dc', marbre2: '#dcd3cb', ombre: '#b9b0bd', gres: '#b9573f', gres2: '#d98a68', traver: '#e6cb9c', traver2: '#cda873', traver3: '#a9825a', brique: '#b9634a',
  blond: '#e8cf9e', blond2: '#d2b078', portland: '#e9e2d2', or: '#ffc548', orF: '#c98f2e', noir: '#2a2430', bois: '#7a5232', boisC: '#b07f4e', boisF: '#553722', cuite: '#d0673c', cuite2: '#b4532e', ardoise: '#56627e',
  vermillon: '#d8402c', platre: '#f3ead9', gris: '#9b9a9c', gris2: '#77767e', jade: '#6fb39a', jade2: '#4f9682', turq: '#18b7c8', bleu: '#2a6fc4', bleuP: '#7fc0ea', rose: '#e58f86', lin: '#fbf3e2', maya: '#cfc6b0', maya2: '#aca48f'
};
const G = memoire({}); export const une = (cle, f) => G[cle + (allege() ? 'a' : '')] ||= f();
export class Kit extends KitSocle {
  /* Objets mobiles : fondre des matières voisines en une seule, pour ménager le nombre d'appels */
  fondre(o) { this.table = o; return this; }
  add(m, ...a) { return super.add(this.table?.[m] ?? m, ...a); }
  boite(m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { if (min(l, h, p) > .16) return super.boite(m, c, l, h, p, x, y, z, ry, rx, rz); return this.add(m, une('cube', () => new THREE.BoxGeometry(1, 1, 1).toNonIndexed()), c, { x, y: y + h / 2, z, ry, rx, rz, sx: l, sy: h, sz: p }); }
  boule(m, c, r, x = 0, y = 0, z = 0, t = {}) { return super.boule(m, c, r, x, y, z, { ...t, n: t.n ?? min(22, round(6 + r * 24)) }); }
  /* Ajoute une forme dont chaque sommet reçoit sa couleur : f(x, y, z, ny, i) → THREE.Color */
  peindre(m, g, f, t) { if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals(); const nom = this.table?.[m] ?? m, d = this.lots[nom]?.c.length || 0; this.add(m, g, '#ffffff', t); const L = this.lots[nom].c, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const w = f(p.getX(i), p.getY(i), p.getZ(i), n.getY(i), i); L[d + i * 3] = w.r; L[d + i * 3 + 1] = w.g; L[d + i * 3 + 2] = w.b; } return this; }
  etire(sx, sy, sz, f) { this.M.push(this.M.at(-1).clone().scale(new THREE.Vector3(sx, sy, sz))); f(this); return this.tire(); }
  penche(x, y, z, rx, ry, rz, f) { this.pousse(x, y, z, ry, 1, rx, rz); f(this); return this.tire(); }
  /* où se trouve, dans l'île, un point du repère courant */
  monde(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(this.M.at(-1)).toArray(); }
}
/* Groupe mobile posé à l'endroit courant du kit */
export const ancre = (k, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); k.pousse(x, y, z, ry); k.M.at(-1).decompose(g.position, g.quaternion, g.scale); k.tire(); return g; };
export const geo = (P, N) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); return g; };
/* Profil tourné à arêtes vives : pts = [[rayon, y], …] de bas en haut ; plat = facettes (octogone…) */
export function revG(pts, n = 24, { a0 = 0, a1 = TAU, plat = false } = {}) {
  if (!plat) n = seg(n); const P = [], N = [], v = (r, y, a) => P.push(sin(a) * r, y, cos(a) * r);
  for (let i = 0; i + 1 < pts.length; i++) { const [r0, y0] = pts[i], [r1, y1] = pts[i + 1], l = hypot(r1 - r0, y1 - y0); if (l < 1e-6) continue; const nr = (y1 - y0) / l, ny = (r0 - r1) / l, w = a => N.push(sin(a) * nr, ny, cos(a) * nr);
    for (let j = 0; j < n; j++) { const a = a0 + (a1 - a0) * j / n, b = a0 + (a1 - a0) * (j + 1) / n, q = (a + b) / 2, na = plat ? q : a, nb = plat ? q : b; if (r0 > 1e-4) { v(r0, y0, a); v(r0, y0, b); v(r1, y1, b); w(na); w(nb); w(nb); } if (r1 > 1e-4) { v(r0, y0, a); v(r1, y1, b); v(r1, y1, a); w(na); w(nb); w(na); } } }
  return geo(P, N);
}
export const rev = (k, m, c, pts, n = 24, x = 0, y = 0, z = 0, { a0, a1, plat, ...t } = {}) => k.add(m, revG(pts, n, { a0, a1, plat }), c, { ...t, x, y, z });
/* Profil tourné lissé (bulbes, urnes) */
export const lisseRev = (k, m, c, pts, n = 24, x = 0, y = 0, z = 0, t = {}) => k.tour(m, c, pts, n, x, y, z, t);
/* Anneaux rectangulaires [demi-largeur x, demi-profondeur z, y] de bas en haut : toits, gradins, corniches */
export function gradins(k, m, c, L, x = 0, y = 0, z = 0, t = {}) {
  const P = [], coins = [[-1, 1], [1, 1], [1, -1], [-1, -1]], q = (e, p) => [p[0] * e[0], e[2], p[1] * e[1]];
  for (let i = 0; i + 1 < L.length; i++) for (let f = 0; f < 4; f++) { const a = coins[f], b = coins[(f + 1) % 4], A = q(L[i], a), B = q(L[i], b), D = q(L[i + 1], a), E = q(L[i + 1], b); if (L[i][0] || L[i][1]) P.push(...A, ...B, ...E); if (L[i + 1][0] || L[i + 1][1]) P.push(...A, ...E, ...D); }
  return k.add(m, geo(P), c, { ...t, x, y, z });
}
/* Surface paramétrée f(u,v) → [x,y,z] */
export function nappe(f, nu, nv, inverse = false) { const P = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...f(i / nu, j / nv)); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; inverse ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
/* Boîte entre deux points */
export const barre = (k, m, c, a, b, w = .06, h = w) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = hypot(dx, dz); k.boite(m, c, hypot(q, dy), h, w, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h / 2, (a[2] + b[2]) / 2, atan2(-dz, dx), 0, atan2(dy, q)); };
/* Perche ronde droite entre deux points */
export const perche = (k, c, a, b, r = .03, r2 = r, m = 'metal', n = 6) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), l = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()), e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); k.add(m, une('p' + n + '|' + (r2 / r).toFixed(2), () => new THREE.CylinderGeometry(r2 / r, 1, 1, n, 1)), c, { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, z: (A.z + B.z) / 2, rx: e.x, ry: e.y, rz: e.z, sx: r, sy: l, sz: r }); };
export const tourne = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * TAU, i); };
/* Contour d'une baie, du bas à gauche au bas à droite. type : plein (cintre), ogive, accolade, bulbe (arc persan), droit */
export function contour(l, hs, type = 'plein', n = 8, ha = null) {
  const r = l / 2, H = ha ?? { plein: r, ogive: l * .8, accolade: l * .95, persan: l * .62, droit: 0 }[type], P = []; if (type === 'droit') return [[-r, 0], [-r, hs], [r, hs], [r, 0]];
  for (let i = 0; i <= n; i++) { const t = i / n; let x, y; if (type === 'plein') { const a = PI * (1 - t); x = cos(a) * r; y = sin(a) * H; } else { const q = 1 - abs(2 * t - 1), s = t < .5 ? -1 : 1; if (type === 'ogive') { x = s * r * (1 - q ** 1.75); y = H * sin(q * PI / 2) ** .9; } else if (type === 'persan') { x = s * r * (1 - q ** 2.1); y = H * (1 - (1 - q) ** 2.2) * (.9 + .1 * q ** 3); } else { x = s * r * (q < .55 ? 1 - .5 * (q / .55) ** 2 : .5 * (1 - (q - .55) / .45) ** 1.35); y = H * (q < .55 ? .62 * sin(q / .55 * PI / 2) : .62 + .38 * ((q - .55) / .45) ** 1.5); } } P.push([x, hs + y]); }
  return [[-r, 0], ...P, [r, 0]];
}
/* Panneau percé d'une baie : l × h, épaisseur e (de z = 0 à z = -e) ; o = { lo, hs, yb, type, n, ha, dos, dessus } */
export function baieG(l, h, e, { lo = l * .6, hs = h * .5, yb = 0, type = 'plein', n = 8, ha = null, dos = false, dessus = false } = {}) {
  return une(['ba', l, h, e, lo, hs, yb, type, n, ha, dos, dessus].map(v => typeof v === 'number' ? v.toFixed(3) : v).join(), () => {
    if (allege()) n = max(4, round(n * .6 / 2) * 2); const O = contour(lo, hs, type, n, ha).map(p => [p[0], p[1] + yb]), P = [], N = [], X = l / 2, q = (a, b, c, d, m) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) N.push(...m); };
    const face = (z, s) => { const R = (x0, y0, x1, y1, y2 = y0, y3 = y1) => { const A = [x0, y0, z], B = [x1, y2, z], D = [x1, y3, z], E = [x0, y1, z]; s > 0 ? q(A, B, D, E, [0, 0, 1]) : q(B, A, E, D, [0, 0, -1]); }; if (X - lo / 2 > 1e-4) { R(-X, 0, -lo / 2, h); R(lo / 2, 0, X, h); } if (yb > 0) R(-lo / 2, 0, lo / 2, yb); for (let i = 1; i + 2 < O.length; i++) { const a = O[i], b = O[i + 1]; if (b[0] - a[0] > 1e-5) R(a[0], a[1], b[0], h, b[1], h); } };
    face(0, 1); if (dos) face(-e, -1);
    for (let i = 0; i + 1 < O.length; i++) { const a = O[i], b = O[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], g = hypot(dx, dy); if (g < 1e-6) continue; q([a[0], a[1], 0], [a[0], a[1], -e], [b[0], b[1], -e], [b[0], b[1], 0], [dy / g, -dx / g, 0]); }
    if (yb > 0) q([-lo / 2, yb, 0], [lo / 2, yb, 0], [lo / 2, yb, -e], [-lo / 2, yb, -e], [0, 1, 0]); if (dessus) q([-X, h, 0], [X, h, 0], [X, h, -e], [-X, h, -e], [0, 1, 0]);
    return geo(P, N);
  });
}
export const baie = (k, m, c, l, h, e, o, x = 0, y = 0, z = 0, ry = 0) => k.add(m, baieG(l, h, e, o), c, { x, y, z, ry });
/* Remplissage plat d'une baie (vitrail, ombre, porte), à poser derrière l'ouverture */
export const vitre = (k, m, c, lo, hs, type = 'plein', x = 0, y = 0, z = 0, ry = 0, ha = null, n = 8) => k.add(m, une(['vi', lo, hs, type, ha, n].map(v => typeof v === 'number' ? v.toFixed(3) : v).join(), () => { const O = contour(lo, hs, type, allege() ? 4 : n, ha), P = []; for (let i = 0; i + 1 < O.length; i++) { const a = O[i], b = O[i + 1]; P.push(0, 0, 0, b[0], b[1], 0, a[0], a[1], 0); } return geo(P); }), c, { x, y, z, ry });
/* Encadrement saillant qui suit la baie */
export function archivolte(k, m, c, lo, hs, type, w = .03, e = .03, x = 0, y = 0, z = 0, ry = 0, ha = null) {
  k.add(m, une(['av', lo, hs, type, w, e, ha].map(v => typeof v === 'number' ? v.toFixed(3) : v).join(), () => { const O = contour(lo, hs, type, allege() ? 4 : 8, ha), n = O.length, E = O.map((p, i) => { const a = O[max(0, i - 1)], b = O[min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], g = hypot(dx, dy) || 1; return i === 0 ? [p[0] - w, p[1]] : i === n - 1 ? [p[0] + w, p[1]] : [p[0] - dy / g * w, p[1] + dx / g * w]; }), P = [], q = (a, b, d, f) => P.push(...a, ...b, ...d, ...a, ...d, ...f); for (let i = 0; i + 1 < n; i++) { const a = O[i], b = O[i + 1], d = E[i + 1], f = E[i]; q([...a, e], [...b, e], [...d, e], [...f, e]); q([...f, e], [...d, e], [...d, 0], [...f, 0]); q([...b, e], [...a, e], [...a, 0], [...b, 0]); } return geo(P); }), c, { x, y, z, ry });
}
/* Colonnette : base, fût, chapiteau ; r = rayon, h = hauteur (y = bas) */
export const colonne = (k, m, c, x, y, z, h, r = .03, n = 8) => k.add(m, une('col' + n, () => revG([[1.5, 0], [1.5, .03], [1.15, .06], [1, .075], [.88, .87], [1.05, .885], [1.0, .9], [1.55, .97], [1.55, 1]], n)), c, { x, y, z, sx: r, sy: h, sz: r });
/* Anneau sur une ellipse a × b : profil = [[écart au contour, y], …] de l'intérieur bas vers l'extérieur… dans le sens antihoraire vu en coupe (dehors à droite) ; a0..a1 angles, 0 = +x, PI/2 = +z */
export function anneau(k, m, c, a, b, prof, a0 = 0, a1 = TAU, n = 64, t = {}) {
  n = seg(n); const P = [], N = [], pt = (A, d) => { const x = cos(A) * a, z = sin(A) * b, nx = cos(A) / a, nz = sin(A) / b, l = hypot(nx, nz); return [x + nx / l * d, z + nz / l * d, nx / l, nz / l]; };
  for (let j = 0; j + 1 < prof.length; j++) { const [d0, y0] = prof[j], [d1, y1] = prof[j + 1], l = hypot(d1 - d0, y1 - y0) || 1, h = (y1 - y0) / l, v = (d0 - d1) / l; for (let i = 0; i < n; i++) { const A = a0 + (a1 - a0) * i / n, B = a0 + (a1 - a0) * (i + 1) / n, p = pt(A, d0), q = pt(B, d0), r = pt(B, d1), s = pt(A, d1); P.push(p[0], y0, p[1], r[0], y1, r[1], q[0], y0, q[1], p[0], y0, p[1], s[0], y1, s[1], r[0], y1, r[1]); for (const w of [p, r, q, p, s, r]) N.push(w[2] * h, v, w[3] * h); } }
  if (t.bouts) for (const [A, s] of [[a0, -1], [a1, 1]]) for (let j = 1; j + 1 < prof.length; j++) { const V = i => { const p = pt(A, prof[i][0]); return [p[0], prof[i][1], p[1]]; }, L = [V(0), V(j), V(j + 1)]; if (s < 0) L.reverse(); P.push(...L.flat()); const u = [-sin(A) * a * s, 0, cos(A) * b * s], g = hypot(u[0], u[2]); for (let w = 0; w < 3; w++) N.push(u[0] / g, 0, u[2] / g); }
  return k.add(m, geo(P, N), c, { x: t.x, y: t.y, z: t.z });
}
/* Point de l'ellipse et angle (ry) de la façade qui regarde dehors */
export const surEllipse = (a, b, A, d = 0) => { const nx = cos(A) / a, nz = sin(A) / b, l = hypot(nx, nz); return [cos(A) * a + nx / l * d, sin(A) * b + nz / l * d, atan2(nx, nz)]; };
/* Volée de marches : du haut (z = 0, y = h) vers le bas (z = p, y = 0) */
export function marches(k, m, c, l, h, p, n, bas = .3) { for (let i = 0; i < n; i++) k.boite(m, c, l, h * (n - i) / (n + 1) + bas, p / n + .01, 0, -bas, (i + .5) * p / n); }
/* Un ruban posé sur le sol, le long de points [[x, z], …] : bordures, allées ; h(x,z) = altitude */
export function ruban(k, m, c, L, l, h, y = .03) { const P = [], at = i => { const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)], g = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / g, nz = (b[0] - a[0]) / g; return [1, -1].map(s => { const x = L[i][0] + nx * s * l / 2, z = L[i][1] + nz * s * l / 2; return [x, h(x, z) + y, z]; }); }; for (let i = 0; i + 1 < L.length; i++) { const [a, b] = at(i), [d, e] = at(i + 1); P.push(...a, ...d, ...b, ...b, ...d, ...e); } k.add(m, geo(P), c); }
/* ---------- Toiles qui battent au vent : tout ce qui flotte (fanions, linge) tient dans un maillage. poids 0 = attaché, 1 = libre ---------- */
export class Voiles {
  constructor() { this.P = []; this.C = []; this.F = []; this.I = []; }
  pose(k, f, nu, nv, c, poids = (u) => u, ph = 0) { const d = this.P.length / 3, w = new THREE.Vector3(), q = new THREE.Color(), M = k.M.at(-1); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv; w.set(...f(u, v)).applyMatrix4(M); this.P.push(w.x, w.y, w.z); q.copy(coul(typeof c === 'function' ? c(u, v) : c)); this.C.push(q.r, q.g, q.b); this.F.push(poids(u, v), ph, u); if (i < nu && j < nv) { const a = d + i * (nv + 1) + j, b = a + nv + 1; this.I.push(a, b, a + 1, a + 1, b, b + 1); } } return this; }
  /* fanion à deux pointes, attaché en x = 0 : l × h */
  fanion(k, x, y, z, l, h, c, c2, ph = 0) { /* flamme en pointe, talon d'une autre couleur : aucun pays */ const Y = (u, v) => y - h / 2 + (.5 - v) * h * (1 - .86 * u); for (const [a, b, n, q] of [[0, .24, 2, c2], [.24, 1, 6, c]]) this.pose(k, (u, v) => { const w = mix(a, b, u); return [x + w * l * 1.15, Y(w, v), z]; }, n, 1, q, u => mix(a, b, u), ph); return this; }
  maille() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(this.F, 3)); g.setIndex(this.I); g.computeVertexNormals(); const o = new THREE.Mesh(g, enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide }), { cle: 'vm-voile', teteV: 'attribute vec3 aF;', sommet: '{float t=uT*2.6+aF.y*4.-aF.z*4.2;transformed.z+=aF.x*.075*sin(t);transformed.y+=aF.x*.03*sin(t*.8+1.);}' })); o.castShadow = true; o.receiveShadow = true; o.name = 'voiles'; return o; }
}
/* ---------- Bassins : eau calme à bords droits (miroir du Taj Mahal, vasques). Un seul maillage. ---------- */
export class Bassins {
  constructor() { this.P = []; this.I = []; }
  rect(k, x, y, z, l, p) { return this.poly(k, [[x - l / 2, y, z + p / 2], [x + l / 2, y, z + p / 2], [x + l / 2, y, z - p / 2], [x - l / 2, y, z - p / 2]]); }
  disque(k, x, y, z, r, n = 24, rz = r) { return this.poly(k, Array.from({ length: n }, (_, i) => [x + cos(-i / n * TAU) * r, y, z + sin(-i / n * TAU) * rz])); }
  poly(k, L) { const d = this.P.length / 3; for (const p of L) this.P.push(...k.monde(...p)); for (let i = 1; i + 1 < L.length; i++) this.I.push(d, d + i, d + i + 1); return this; }
  maille() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setIndex(this.I); g.computeVertexNormals(); const o = new THREE.Mesh(g, enrichir(new THREE.MeshStandardMaterial({ roughness: .06, color: '#1f8fae' }), { cle: 'vm-bassin', couleur: '{vec2 p=vLoc.xz;float a=fb3(vec3(p*2.6+vec2(uT*.1,uT*.07),uT*.16)),b=fb3(vec3(p*7.-uT*.12,uT*.3));gH=.7*a+.4*b;diffuseColor.rgb*=.72+.6*a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.93,.97),.55*smoothstep(.62,.72,b*.6+a*.4));}', normale: 'normal=bosse(-vViewPosition,normal,gH,.03,faceDirection);', emission: '{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*.09+vec3(.34,.3,.6)*fr*.4;}' })); o.receiveShadow = true; o.name = 'bassins'; return o; }
}
/* ---------- Visiteurs : ≈ 0,62 de haut (les monuments sont des maquettes) ---------- */
const PEAUX = ['#f0c8a2', '#d39a6a', '#a8714a', '#7a4c30', '#e9b98c', '#8f5c3a'], CHEV = ['#2a1c18', '#5a3620', '#8f5a2c', '#1c1a20', '#d2a552', '#b8b2ac'], HAUTS = ['#e8503a', '#ffb52e', '#1fa3c4', '#f3ead9', '#5fae5a', '#e58fae', '#6a62c0', '#f28a3a'], BASD = ['#3d5a8a', '#7a6248', '#2f4668', '#c9b58c', '#54424e'];
const POSES = { bas: [[.14, .4, .01], [.13, .28, .05]], leve: [[.18, .6, .02], [.16, .78, .04]], photo: [[.15, .46, .1], [.045, .63, .17]], montre: [[.16, .52, .1], [.13, .56, .26]], carte: [[.15, .41, .06], [.07, .43, .2]], pousse: [[.13, .43, .1], [.09, .4, .24]] };
export function gens(k, x, y, z, ry = 0, { s = .74, p = 0, ch = 0, c = null, c2 = null, bas = null, g = 'bas', d = 'bas', assis = false, robe = false, long = false, chapeau = null, sac = null, tient = null, enfant = false } = {}) {
  const pe = PEAUX[p % 6], cv = CHEV[ch % 6], H = c || HAUTS[(p * 3 + ch) % 8], B = bas || BASD[(p + ch * 2) % 5]; k.dans(x, y, z, ry, s * (enfant ? .74 : 1), () => {
    const dy = assis ? -.18 : 0;
    if (assis) for (const v of [-1, 1]) { barre(k, 'tissu', robe ? H : B, [v * .055, .11, 0], [v * .06, .13, .19], .08); barre(k, 'tissu', robe ? pe : B, [v * .06, .13, .19], [v * .055, -.05, .21], .06); k.boite('lisse', '#4a2f20', .06, .035, .11, v * .055, -.08, .235); }
    else for (const v of [-1, 1]) { k.cyl(robe ? 'lisse' : 'tissu', robe ? pe : B, robe ? .032 : .047, robe ? .028 : .04, .32, 5, v * .052, .02, 0); k.boite('lisse', ['#4a2f20', '#f3ead9', '#c94a3a'][ch % 3], .065, .05, .13, v * .053, 0, .02); }
    k.pousse(0, dy, 0); rev(k, 'tissu', H, robe ? [[.15, assis ? .27 : .2], [.1, .38], [.108, .5], [.076, .575], [.034, .6]] : [[.094, .3], [.1, .38], [.108, .5], [.078, .575], [.034, .6]], 9, 0, 0, 0, { sz: .8 }); if (robe) k.cyl('tissu', c2 || C.lin, .104, .106, .026, 9, 0, .37, 0, { sz: .84 });
    for (const [v, n] of [[1, d], [-1, g]]) { const [m, f] = POSES[n].map(q => [q[0] * v, q[1], q[2]]); barre(k, 'tissu', H, [v * .098, .535, 0], m, .05); barre(k, 'lisse', long ? H : pe, m, f, .038); k.boule('lisse', pe, .028, ...f, { n: 5 }); }
    k.cyl('lisse', pe, .03, .034, .06, 5, 0, .585, 0); const T = .705; k.boule('lisse', pe, .093, 0, T, 0, { n: 8, sy: 1.08 }); for (const v of [-1, 1]) k.boule('lisse', '#241a1a', .012, v * .035, T + .008, .087, { n: 4 }); k.boule('lisse', pe, .015, 0, T - .014, .094, { n: 4 });
    k.boule('lisse', cv, .1, 0, T + .028, -.022, { n: 7 }); if (robe && ch % 2) k.boite('lisse', cv, .16, .17, .06, 0, T - .12, -.065); else if (robe) k.boule('lisse', cv, .05, 0, T + .06, -.105, { n: 6 });
    if (chapeau === 'paille') { k.cyl('chaume', '#e6c472', .17, .175, .016, 11, 0, T + .055, 0); k.cyl('chaume', '#e6c472', .08, .1, .075, 9, 0, T + .06, 0); k.cyl('tissu', C.vermillon, .101, .102, .022, 9, 0, T + .062, 0); } else if (chapeau === 'canotier') { k.cyl('chaume', '#f2dfa8', .15, .15, .016, 12, 0, T + .06, 0); k.cyl('chaume', '#f2dfa8', .092, .094, .06, 10, 0, T + .07, 0); k.cyl('tissu', C.vermillon, .096, .096, .026, 10, 0, T + .074, 0); } else if (chapeau) { k.dome('tissu', chapeau, .108, 0, T + .02, -.01, { n: 9, sy: .85 }); k.boite('tissu', chapeau, .13, .018, .1, 0, T + .03, .11, 0, .15); }
    if (sac) { k.boite('tissu', sac, .15, .2, .09, 0, .36, -.125); k.boite('tissu', coul(sac).clone().multiplyScalar(.75), .11, .08, .04, 0, .38, -.18); }
    if (tient === 'appareil') { k.boite('lisse', C.noir, .1, .065, .045, 0, .625, .16); k.cyl('lisse', '#4a4858', .022, .024, .04, 7, 0, .635, .185, { rx: PI / 2 }); } else if (tient === 'carte') { k.boite('tissu', C.lin, .17, .006, .12, 0, .44, .21, 0, .7); k.boite('tissu', C.jade, .06, .007, .05, .03, .455, .215, 0, .7); } else if (tient === 'ombrelle') { const f = POSES[d][1]; perche(k, C.boisC, [f[0], f[1] - .1, f[2]], [f[0], 1.05, f[2]], .009); k.cone('tissu', c2 || C.vermillon, .27, .13, 10, f[0], .98, f[2]); } else if (tient === 'plateau') { const f = POSES[d][1]; k.cyl('metal', '#d9dbe2', .1, .1, .012, 10, f[0], f[1] + .02, f[2]); k.cyl('lisse', C.lin, .025, .02, .04, 6, f[0] + .03, f[1] + .03, f[2]); k.cyl('lisse', C.lin, .025, .02, .04, 6, f[0] - .04, f[1] + .03, f[2] + .02); } else if (tient === 'ballon') { const f = POSES[d][1]; perche(k, C.lin, f, [f[0], f[1] + .5, f[2]], .003); k.boule('lisse', c2 || C.turq, .09, f[0], f[1] + .58, f[2], { n: 10, sy: 1.15 }); }
    k.tire();
  });
}
/* Lampadaire : pied de fonte et lanterne chaude */
export function reverbere(k, x, y, z, h = 1.5, c = '#2f5a56') { k.dans(x, y, z, 0, 1, () => { rev(k, 'metal', c, [[.1, 0], [.1, .05], [.06, .1], [.045, .28], [.024, .34], [.018, h - .06], [.03, h - .03], [.03, h]], 8); k.cyl('metal', c, .09, .05, .03, 6, 0, h, 0); k.cyl('lumineux', '#ffd488', .07, .05, .14, 6, 0, h + .03, 0); k.cone('metal', c, .1, .09, 6, 0, h + .17, 0); k.boule('metal', C.or, .018, 0, h + .27, 0, { n: 5 }); }); }
export function banc(k, x, y, z, ry = 0, c = '#3f7f62') { k.dans(x, y, z, ry, 1, () => { for (let i = 0; i < 3; i++) k.boite('bois', c, .62, .02, .06, 0, .18, -.06 + i * .07); for (let i = 0; i < 2; i++) k.boite('bois', c, .62, .05, .02, 0, .26 + i * .08, -.12 - i * .02); for (const v of [-1, 1]) { k.boite('metal', '#33383e', .025, .19, .2, v * .25, 0, 0); k.boite('metal', '#33383e', .025, .2, .025, v * .25, .18, -.12); } }); }
/* Jardinière ou caisse d'oranger */
export function caisse(k, x, y, z, s = 1, f = '#4f8a34', fr = '#ff9a2e') { k.dans(x, y, z, 0, s, () => { k.boite('bois', '#e9efe6', .26, .24, .26, 0, .02, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.boite('bois', '#3f7f62', .035, .3, .035, a * .125, 0, b * .125); k.boule('metal', C.or, .02, a * .125, .31, b * .125, { n: 5 }); } k.cyl('bois', C.bois, .016, .02, .26, 5, 0, .24, 0); feuillage(k, f, .21, 0, .6, 0, x * 3 | 0, { sy: 1, leger: true }); if (fr) for (let i = 0; i < 7; i++) k.boule('lisse', fr, .03, cos(i * 2.4) * .18, .52 + .035 * i, sin(i * 2.4) * .18, { n: 5 }); }); }
