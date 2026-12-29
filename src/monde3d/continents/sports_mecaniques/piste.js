/* PISTES : une courbe mesurée en longueur d'arc, avec altitude et dévers, et l'horaire d'une voiture qui freine avant les virages.
   Repère d'un véhicule : +x vers l'avant, +y vers le haut, +z vers sa droite. Écart « o » positif = à droite du sens de roulage. */
import { THREE, borne, mix, lisse } from '../../socle/index.js';
const { sin, cos, abs, sqrt, max, min, hypot, PI, sign } = Math;
export class Piste {
  /* pts : [[x, z, altitude = 0, dévers en degrés = 0], …] ; dévers positif : le bord gauche monte (virage à droite) */
  constructor(pts, { largeur = 1.8, ferme = true, n = 720 } = {}) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[2] || 0, p[1])), ferme, 'centripetal'), d = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[3] || 0, 0, 0)), ferme, 'centripetal'), m = n * 3, P = [], S = [0]; // le dévers suit le même paramètre que la courbe, à peu près
    for (let i = 0; i <= m; i++) { P.push(c.getPoint(i / m)); if (i) S.push(S[i - 1] + P[i].distanceTo(P[i - 1])); }
    this.L = S[m]; this.n = n; this.largeur = largeur; this.ferme = ferme; this.P = []; let j = 0;
    for (let i = 0; i <= n; i++) { const s = i / n * this.L; while (j < m - 1 && S[j + 1] < s) j++; const u = borne((s - S[j]) / (S[j + 1] - S[j] || 1)), a = P[j], b = P[j + 1], v = (j + u) / m, N = pts.length - (ferme ? 0 : 1), k = v * N, q = Math.floor(k), D0 = pts[q % pts.length][3] || 0, D1 = pts[ferme ? (q + 1) % pts.length : min(q + 1, pts.length - 1)][3] || 0; this.P.push({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u), b: mix(D0, D1, lisse(0, 1, k - q)) * PI / 180 }); }
    const A = this.P, W = i => ferme ? A[((i % n) + n) % n] : A[borne(i, 0, n)];
    for (let i = 0; i <= n; i++) { const a = W(i - 1), b = W(i + 1), l = hypot(b.x - a.x, b.z - a.z) || 1, h = hypot(l, b.y - a.y); Object.assign(A[i], { tx: (b.x - a.x) / l, tz: (b.z - a.z) / l, pe: (b.y - a.y) / l }); }
    const e = max(2, Math.round(.45 / this.L * n)); for (let i = 0; i <= n; i++) { const a = W(i - e), b = W(i + e); A[i].k = (a.tx * b.tz - a.tz * b.tx) / (2 * e * this.L / n); } // courbure, positive vers la droite
    this.X = [min(...A.map(p => p.x)) - 2, max(...A.map(p => p.x)) + 2, min(...A.map(p => p.z)) - 2, max(...A.map(p => p.z)) + 2];
  }
  boucle(s) { return this.ferme ? ((s % this.L) + this.L) % this.L : borne(s, 0, this.L - 1e-4); }
  at(s) { s = this.boucle(s) / this.L * this.n; const i = Math.floor(s), u = s - i, a = this.P[i], b = this.P[i + 1] || a, o = {}; for (const k in a) o[k] = mix(a[k], b[k], u); const l = hypot(o.tx, o.tz) || 1; o.tx /= l; o.tz /= l; return o; }
  /* Point de la chaussée à l'écart o ; le bord bas d'un dévers reste à l'altitude de la courbe */
  pt(s, o = 0, h = 0) { const p = this.at(s), w = this.largeur / 2, y = p.y + w * sin(abs(p.b)) - o * sin(p.b); return [p.x - p.tz * o * cos(p.b), y + h, p.z + p.tx * o * cos(p.b)]; }
  /* Repère d'un véhicule, écrit dans une matrice ; cap : rotation en plus (dérapage), h : hauteur en plus */
  repere(M, s, o = 0, { cap = 0, h = 0, roulis = 0, tangage = 0, ech = 1 } = {}) {
    const p = this.at(s), [x, y, z] = this.pt(s, o, h), l = hypot(1, p.pe); F.set(p.tx / l, p.pe / l, p.tz / l); D.set(-p.tz * cos(p.b), -sin(p.b), p.tx * cos(p.b)); U.crossVectors(D, F).normalize(); D.crossVectors(F, U).normalize(); M.makeBasis(F, U, D);
    if (cap || roulis || tangage) { E.set(roulis, cap, tangage, 'YZX'); M.multiply(M2.makeRotationFromEuler(E)); } if (ech !== 1) M.scale(D.set(ech, ech, ech)); M.setPosition(x, y, z); return M;
  }
  /* Distance horizontale d'un point à l'axe, et abscisse la plus proche */
  dist(x, z) { const X = this.X; if (x < X[0] || x > X[1] || z < X[2] || z > X[3]) return [9, 0]; let m = 1e9, k = 0; for (let i = 0; i < this.n; i += 3) { const p = this.P[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) { m = d; k = i; } } return [sqrt(m), k / this.n * this.L]; }
  /* Horaire : vitesse limite dans les courbes, freinage et relance ; s(τ) pour τ en secondes sur un tour de durée T */
  horaire({ vmax = 6, adh = 7, frein = 6, relance = 3.5, vmin = 1.2 } = {}) {
    const n = this.n, ds = this.L / n, V = this.P.slice(0, n).map(p => max(vmin, min(vmax, sqrt(adh * (1 + 1.6 * sin(abs(p.b))) / max(abs(p.k), 1e-3)))));
    for (let t = 0; t < 2; t++) { for (let i = 0; i < n; i++) { const a = V[(i + n - 1) % n]; if (this.ferme || i) V[i] = min(V[i], sqrt(a * a + 2 * relance * ds)); } for (let i = n - 1; i >= 0; i--) { const a = V[(i + 1) % n]; if (this.ferme || i < n - 1) V[i] = min(V[i], sqrt(a * a + 2 * frein * ds)); } }
    const T = [0]; for (let i = 0; i < n; i++) T.push(T[i] + 2 * ds / (V[i] + V[(i + 1) % n])); const d = T[n], TB = [], M = 900; let j = 0; for (let i = 0; i <= M; i++) { const t = i / M * d; while (j < n - 1 && T[j + 1] < t) j++; TB.push((j + borne((t - T[j]) / (T[j + 1] - T[j]))) * ds); }
    return { T: d, s: t => { t = (((t % d) + d) % d) / d * M; const i = Math.floor(t); return mix(TB[i], TB[i + 1] ?? TB[M], t - i); }, v: s => { s = this.boucle(s) / ds; const i = Math.floor(s); return mix(V[i % n], V[(i + 1) % n], s - i); }, freine: s => { s = Math.floor(this.boucle(s) / ds); return V[(s + 4) % n] < V[s % n] - .06; } };
  }
}
const F = new THREE.Vector3(), D = new THREE.Vector3(), U = new THREE.Vector3(), E = new THREE.Euler(), M2 = new THREE.Matrix4();
