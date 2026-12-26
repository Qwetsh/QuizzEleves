/* SCULPTURE : des formes pleines décrites par leur distance, fondues ou creusées l'une dans l'autre, puis habillées d'une peau de triangles.
   Une forme = { f(x,y,z) → distance (< 0 dedans), k = largeur du fondu, op = '+' ajoute | '-' creuse | '&' garde l'intérieur, c = couleur ou fonction (x,y,z) → Color }.
   sculpter({ min, max, pas, F:[formes dans l'ordre], relief(x,y,z,d) → d, teinte(x,y,z,n,c) → c, flou }) → géométrie colorée ; poser(k, matière, géométrie, t) la verse dans un Kit. */
import { THREE, coul, allege, matUnique, enrichir } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
const { sqrt, abs, min, max, cos, sin, PI, hypot, floor } = Math;
export { sqrt, abs, min, max, cos, sin, PI, hypot, floor };
/* --- Formes --- */
const F = (f, o) => ({ k: .08, op: '+', c: null, ...o, f });
export const boule = (x, y, z, r, o) => F((a, b, c) => sqrt((a - x) ** 2 + (b - y) ** 2 + (c - z) ** 2) - r, o);
/* Ellipsoïde ; o.ry, o.rx, o.rz le tournent (ordre YXZ) */
export function ell(x, y, z, a, b, c, o = {}) {
  const e = (X, Y, Z) => { const p = X / a, q = Y / b, r = Z / c, k0 = sqrt(p * p + q * q + r * r), k1 = sqrt((p / a) ** 2 + (q / b) ** 2 + (r / c) ** 2); return k1 < 1e-6 ? -min(a, b, c) : k0 * (k0 - 1) / k1; };
  if (!o.rx && !o.ry && !o.rz) return F((X, Y, Z) => e(X - x, Y - y, Z - z), o);
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')).elements;
  return F((X, Y, Z) => { X -= x; Y -= y; Z -= z; return e(m[0] * X + m[1] * Y + m[2] * Z, m[4] * X + m[5] * Y + m[6] * Z, m[8] * X + m[9] * Y + m[10] * Z); }, o);
}
/* Segment arrondi de A (rayon r) à B (rayon s) ; o.v = renflement au milieu, o.w = place du renflement (0..1), o.p = aplatissement en z local non géré */
export function seg3(A, B, r, s = r, o = {}) {
  const [x, y, z] = A, u = B[0] - x, v = B[1] - y, w = B[2] - z, l = u * u + v * v + w * w || 1e-9, g = o.v || 0, m = o.w ?? .5, e = Math.log(.5) / Math.log(m);
  return F((a, b, c) => { a -= x; b -= y; c -= z; let t = (a * u + b * v + c * w) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; const R = r + (s - r) * t + (g ? g * sin(PI * t ** e) ** 1.4 : 0); return sqrt((a - u * t) ** 2 + (b - v * t) ** 2 + (c - w * t) ** 2) - R; }, o);
}
/* Suite de segments : P = [[x,y,z,r], …] */
export const chaine = (P, o) => P.slice(1).map((b, i) => seg3(P[i], b, P[i][3], b[3], o));
export const plan = (nx, ny, nz, d, o) => { const l = hypot(nx, ny, nz); return F((x, y, z) => (nx * x + ny * y + nz * z - d) / l, o); };
/* Prisme sur un contour plan [[x,y],…], de z0 à z1, bords arrondis r. Un contour riche est d'abord mesuré sur une grille : on y lit ensuite la distance, dix fois plus vite. */
export function prisme(P, z0, z1, r = 0, o) {
  const n = P.length, dis = (x, y) => { let d = 1e9, s = 1; for (let i = 0, j = n - 1; i < n; j = i++) { const a = P[i], b = P[j], ex = b[0] - a[0], ey = b[1] - a[1], wx = x - a[0], wy = y - a[1]; let t = (wx * ex + wy * ey) / (ex * ex + ey * ey); t = t < 0 ? 0 : t > 1 ? 1 : t; const p = wx - ex * t, q = wy - ey * t, e = p * p + q * q; if (e < d) d = e; const A = y >= a[1], B = y < b[1], C = ex * wy > ey * wx; if ((A && B && C) || (!A && !B && !C)) s = -s; } return s * sqrt(d) - r; };
  let g = dis; if (n > 12) { const X = P.map(p => p[0]), Y = P.map(p => p[1]), m = .7, x0 = min(...X) - m, y0 = min(...Y) - m, e = .05, nx = Math.ceil((max(...X) + m - x0) / e) + 1, ny = Math.ceil((max(...Y) + m - y0) / e) + 1, T = new Float32Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) T[i + nx * j] = dis(x0 + i * e, y0 + j * e); g = (x, y) => { let u = (x - x0) / e, v = (y - y0) / e; u = u < 0 ? 0 : u > nx - 1.001 ? nx - 1.001 : u; v = v < 0 ? 0 : v > ny - 1.001 ? ny - 1.001 : v; const i = u | 0, j = v | 0, k = i + nx * j; u -= i; v -= j; return (T[k] * (1 - u) + T[k + 1] * u) * (1 - v) + (T[k + nx] * (1 - u) + T[k + nx + 1] * u) * v; }; }
  return F((x, y, z) => { const d = g(x, y), e = z0 - z > z - z1 ? z0 - z : z - z1; return d > e ? d : e; }, o);
}
export const libre = (f, o) => F(f, o);
/* Contour lissé : quelques points → courbe fermée de n points */
export const contour = (P, n = 40) => new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], p[1], 0)), true, 'centripetal').getSpacedPoints(n).slice(0, n).map(v => [v.x, v.y]);
/* --- Peau --- */
export function sculpter({ min: A, max: B, pas, F: L, relief = null, teinte = null, flou = .015, blanc = '#ffffff', marge = 0, lisser = 0, leger = 1.75 }) {
  if (allege()) pas *= leger; // leger : de combien la maille grossit en mode allégé
  const h = pas, N = [0, 1, 2].map(i => Math.ceil((B[i] - A[i]) / h) + 1), [nx, ny, nz] = N, T = new Float32Array(nx * ny * nz), Q = 5, bx = Math.ceil(nx / Q), by = Math.ceil(ny / Q), bz = Math.ceil(nz / Q), G = new Array(bx * by * bz), ro = Q * h * 1.04 + 1.3 * h, W = L.map(f => f.k), teintes = new Map(L.map(f => [f, typeof f.c === 'function' ? f.c : coul(f.c || blanc)])), Dp = [], Dd = [];
  const valeur = (l, x, y, z) => { let d = 1e3; for (let i = 0; i < l.length; i++) { const p = l[i], e = p.f(x, y, z), k = p.k; if (p.op === '+') { const q = d - e; if (q >= k) d = e; else if (q > -k) { const m = k - abs(q); d = min(d, e) - m * m / (4 * k); } } else { const g = p.op === '-' ? -e : e, q = g - d; if (q >= k) d = g; else if (q > -k) { const m = k - abs(q); d = max(d, g) + m * m / (4 * k); } } } return relief ? relief(x, y, z, d) : d; };
  for (let k = 0; k < bz; k++) for (let j = 0; j < by; j++) for (let i = 0; i < bx; i++) {
    const x = A[0] + (i * Q + Q / 2 - .5) * h, y = A[1] + (j * Q + Q / 2 - .5) * h, z = A[2] + (k * Q + Q / 2 - .5) * h, l = [], c = valeur(L, x, y, z); let pres = abs(c) < ro + marge; if (pres) for (let q = 0; q < L.length; q++) { const p = L[q]; if (p.op === '&' || (p.op === '-' ? p.f(x, y, z) : p.f(x, y, z)) < ro * 1.1 + W[q] + marge) l.push(p); }
    if (pres) G[i + bx * (j + by * k)] = l; const i1 = min(nx, i * Q + Q), j1 = min(ny, j * Q + Q), k1 = min(nz, k * Q + Q);
    for (let c2 = k * Q; c2 < k1; c2++) for (let b = j * Q; b < j1; b++) for (let a = i * Q; a < i1; a++) { const o = nx * (b + ny * c2); if (!pres) { T[a + o] = c; continue; } const v = T[a + o] = valeur(l, A[0] + a * h, A[1] + b * h, A[2] + c2 * h); if (v > 1.7 * h || v < -1.7 * h) { const s = v > 0 ? h : -h; for (let q = 1, m = min(3, floor(abs(v) / (h * 1.3)) - 0); q < m && a + 1 < i1; q++) { a++; T[a + o] = v - s * q; } } } // loin de la peau, le signe est sûr : on saute
  }
  const P = [], C = [], NO = [], I = [], id = new Int32Array(nx * ny * nz).fill(-1), at = (i, j, k) => T[i + nx * (j + ny * k)], grad = [0, 0, 0], e = h * .3;
  const gr = (l, x, y, z) => { const a = valeur(l, x + e, y - e, z - e), b = valeur(l, x - e, y - e, z + e), c = valeur(l, x - e, y + e, z - e), d = valeur(l, x + e, y + e, z + e); grad[0] = a - b - c + d; grad[1] = -a - b + c + d; grad[2] = -a + b - c + d; const q = sqrt(grad[0] ** 2 + grad[1] ** 2 + grad[2] ** 2) || 1; grad[0] /= q; grad[1] /= q; grad[2] /= q; return (a + b + c + d) / 4; }, coin = new THREE.Color(), O = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], AR = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v8 = new Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const l = G[(i / Q | 0) + bx * ((j / Q | 0) + by * (k / Q | 0))]; if (!l) { i += Q - 1 - i % Q; continue; }
    let s = 0; for (let q = 0; q < 8; q++) if ((v8[q] = at(i + O[q][0], j + O[q][1], k + O[q][2])) < 0) s++; if (!s || s === 8) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of AR) if ((v8[a] < 0) !== (v8[b] < 0)) { const t = v8[a] / (v8[a] - v8[b]); x += O[a][0] + (O[b][0] - O[a][0]) * t; y += O[a][1] + (O[b][1] - O[a][1]) * t; z += O[a][2] + (O[b][2] - O[a][2]) * t; n++; }
    x = A[0] + (i + x / n) * h; y = A[1] + (j + y / n) * h; z = A[2] + (k + z / n) * h;
    { const d = max(-.6 * h, min(.6 * h, gr(l, x, y, z))); x -= grad[0] * d; y -= grad[1] * d; z -= grad[2] * d; } // la forme est déjà presque juste : une correction suffit, et sa pente sert de normale
    let r = 0, g = 0, b = 0, w = 0, m = 1e9; let nd = 0; for (let q = 0; q < l.length; q++) { const p = l[q]; if (p.op !== '&' && p.c !== null) { const d = abs(p.f(x, y, z)); Dp[nd] = p; Dd[nd++] = d; if (d < m) m = d; } } for (let q = 0; q < nd; q++) { const u = m + 5 * flou < Dd[q] ? 0 : Math.exp((m - Dd[q]) / flou); if (u > .01) { let c = teintes.get(Dp[q]); if (typeof c === 'function') c = c(x, y, z); r += c.r * u; g += c.g * u; b += c.b * u; w += u; } } if (w) coin.setRGB(r / w, g / w, b / w); else coin.set(blanc);
    const c = teinte ? teinte(x, y, z, grad, coin) || coin : coin; id[i + nx * (j + ny * k)] = P.length / 3; P.push(x, y, z); NO.push(grad[0], grad[1], grad[2]); C.push(c.r, c.g, c.b);
  }
  const quad = (a, b, c, d, s) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; s ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); }, V = (i, j, k) => id[i + nx * (j + ny * k)];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = at(i, j, k) < 0; if (a !== at(i + 1, j, k) < 0) quad(V(i, j - 1, k - 1), V(i, j, k - 1), V(i, j, k), V(i, j - 1, k), a); if (a !== at(i, j + 1, k) < 0) quad(V(i - 1, j, k - 1), V(i - 1, j, k), V(i, j, k), V(i, j, k - 1), a); if (a !== at(i, j, k + 1) < 0) quad(V(i - 1, j - 1, k), V(i, j - 1, k), V(i, j, k), V(i - 1, j, k), a); }
  if (lisser) { // adoucir les creux raides : chaque point glisse vers la moyenne de ses voisins
    const n = P.length / 3, S = new Float32Array(P.length), K = new Uint16Array(n); for (let t = 0; t < lisser; t++) { S.fill(0); K.fill(0); for (let i = 0; i < I.length; i += 3) for (let q = 0; q < 3; q++) { const a = I[i + q], b = I[i + (q + 1) % 3]; S[a * 3] += P[b * 3]; S[a * 3 + 1] += P[b * 3 + 1]; S[a * 3 + 2] += P[b * 3 + 2]; K[a]++; } for (let i = 0; i < n; i++) if (K[i]) for (let c = 0; c < 3; c++) P[i * 3 + c] += .5 * (S[i * 3 + c] / K[i] - P[i * 3 + c]); }
    return geo(P, null, C, I);
  }
  return geo(P, NO, C, I);
}
export function geo(P, N, C, I) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (C) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); if (I) g.setIndex(I); if (!N) g.computeVertexNormals(); return g; }
/* Verse une géométrie colorée dans un Kit (la couleur c, s'il y en a une, la multiplie) */
export function poser(k, m, g, t = null, c = '#ffffff') {
  if (!t && k.M.length === 1 && c === '#ffffff' && g.index && g.attributes.color) { const L = k.lots[m] ||= { p: [], n: [], c: [] }, I = g.index.array, P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array; for (let i = 0; i < I.length; i++) { const a = I[i] * 3; L.p.push(P[a], P[a + 1], P[a + 2]); L.n.push(N[a], N[a + 1], N[a + 2]); L.c.push(C[a], C[a + 1], C[a + 2]); } return k; } // déjà en place : sans matrice, trois fois plus vite
  t ||= {}; if (g.index) g = g.toNonIndexed(); const d = k.lots[m]?.c.length || 0, va = k.varie; k.varie = 0; k.add(m, g, c, t); k.varie = va; const L = k.lots[m].c, A = g.attributes.color?.array; if (A) for (let i = 0; i < A.length; i++) L[d + i] *= A[i]; return k; }
/* Ne garde que ce qui regarde vers l'avant : le dos des organes est toujours caché dans le corps */
export function devant(g, s = -.5) { const I = g.index.array, N = g.attributes.normal.array, J = []; for (let i = 0; i < I.length; i += 3) if (N[I[i] * 3 + 2] > s || N[I[i + 1] * 3 + 2] > s || N[I[i + 2] * 3 + 2] > s) J.push(I[i], I[i + 1], I[i + 2]); g.setIndex(J); return g; }
/* Surface paramétrée f(u,v) → [x,y,z] ; teinte(u,v) → couleur ; inverse retourne les faces */
export function nappe(f, nu, nv, { teinte = null, inverse = false, soude = false } = {}) {
  const P = [], C = [], I = [], c = new THREE.Color(); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...f(i / nu, j / nv)); if (teinte) { c.set(teinte(i / nu, j / nv)); C.push(c.r, c.g, c.b); } if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; inverse ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = geo(P, null, teinte ? C : null, I); if (soude) { const N = g.attributes.normal; for (let i = 0; i <= nu; i++) { const a = i * (nv + 1), b = a + nv, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } } return g;
}
/* Tuyau de section variable : pts, rayon r(u, angle), bouts fermés ; angle 0 = vers le haut du repère local */
export function tuyau(pts, r, { n = 40, rad = 10, teinte = null, ferme = true } = {}) {
  if (allege()) { n = max(4, Math.round(n * .55)); rad = max(5, Math.round(rad * .6)); }
  const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), P = cu.getSpacedPoints(n), T = P.map((_, i) => cu.getTangentAt(i / n)), U = [], R = typeof r === 'function' ? r : u => (Array.isArray(r) ? r[0] + (r[1] - r[0]) * u : r); let u = new THREE.Vector3(0, 1, 0); if (abs(T[0].y) > .9) u.set(0, 0, 1);
  for (let i = 0; i <= n; i++) { u = u.clone().addScaledVector(T[i], -u.dot(T[i])).normalize(); U.push(u); } const w = new THREE.Vector3(), tot = ferme ? n + 2 : n;
  return nappe((a, v) => { let i = Math.round(a * tot) - (ferme ? 1 : 0), q = 1; if (i < 0) { i = 0; q = 0; } if (i > n) { i = n; q = 0; } const an = v * 2 * PI, s = R(i / n, an) * q, p = P[i]; w.crossVectors(T[i], U[i]); return [p.x + s * (U[i].x * cos(an) + w.x * sin(an)), p.y + s * (U[i].y * cos(an) + w.y * sin(an)), p.z + s * (U[i].z * cos(an) + w.z * sin(an))]; }, tot, rad, { teinte: teinte && ((a, v) => teinte(max(0, min(1, (a * tot - (ferme ? 1 : 0)) / n)), v)), inverse: true, soude: true });
}
/* Matières lisses de modèle d'anatomie : vernies (organes) ou satinées (corps) */
const M = memoire({});
export const matVernis = () => M.v ||= matUnique('lisse', { roughness: .3 });
export const matNacre = () => M.n ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), { cle: 'chs-nacre', couleur: 'diffuseColor.rgb*=.93+.1*vn3(vLoc*1.7);gR=.1*vn3(vLoc*6.)-.05;', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.03;' });
/* Rend le groupe d'un Kit en donnant aux lots « vernis » et « nacre » leur matière */
export function finir(k, o) { const g = k.groupe(o); g.traverse(m => { if (m.name === 'vernis') m.material = matVernis(); else if (m.name === 'nacre') m.material = matNacre(); }); return g; }
/* Distance d'un assemblage (pour poser des vaisseaux à sa surface) et projection d'un point, à une petite distance e de la peau */
/* Ombre à bon compte : la même forme, grossière et légèrement rentrée, donc cachée dedans ; elle seule est redessinée dans les cartes d'ombre */
export function ombreur(o, retrait = .035) { const m = new THREE.Mesh(sculpter({ ...o, pas: o.pas / (allege() ? 1.75 : 1), lisser: 0, teinte: null, flou: 1e-4, relief: (x, y, z, d) => d + retrait }), matNacre()); m.name = 'ombreur'; m.castShadow = true; m.receiveShadow = false; return m; }
export const champ = L => (x, y, z) => { let d = 1e3; for (const p of L) { const e = p.f(x, y, z), k = p.k; if (p.op === '+') { const q = d - e; if (q >= k) d = e; else if (q > -k) d = min(d, e) - (k - abs(q)) ** 2 / (4 * k); } else { const g = p.op === '-' ? -e : e, q = g - d; if (q >= k) d = g; else if (q > -k) d = max(d, g) + (k - abs(q)) ** 2 / (4 * k); } } return d; };
export function projeter(d, [x, y, z], e = 0) { const h = .01; for (let i = 0; i < 6; i++) { const v = d(x, y, z) - e, a = d(x + h, y, z) - d(x - h, y, z), b = d(x, y + h, z) - d(x, y - h, z), c = d(x, y, z + h) - d(x, y, z - h), l = hypot(a, b, c) || 1; x -= a / l * v; y -= b / l * v; z -= c / l * v; } return [x, y, z]; }
