/* LE COL : une montagne claire, alpages en bas, calcaire au milieu, neige en haut ; la route en lacets y est taillée. Au sommet, le vélo géant, le portique et la foule. */
import { THREE, PI, TAU, sin, cos, abs, max, min, hypot, mix, lisse, borne, fbm, hach, hasard, geo, coul, allege, ruban, barre, perche, poser, une, tuyau, K, D2 } from './outils.js';
import { montagne, COL as R } from './plan.js';
const lot = () => [[], []];
export function relief_(moitie) { // la maille de la montagne, en deux moitiés
  const pas = allege() ? .3 : .18, X0 = -20.9, Z0 = -12.4, nx = Math.ceil(16.3 / pas), nz = Math.ceil(11.5 / pas), i0 = moitie ? nx >> 1 : 0, i1 = moitie ? nx : nx >> 1, S = { roche: lot(), neige: lot(), terre: lot() }, C = { a: coul('#d9cfc6'), b: coul('#8f8aa6'), t: coul('#c9b48e'), v: coul('#83b04a'), v2: coul('#a8c458'), w: coul('#fbfdff'), w2: coul('#cfe0f8'), r: coul('#b9ab98') }, c = new THREE.Color(), U = new THREE.Vector3(), V = new THREE.Vector3(), W = nx + 1, pts = [];
  for (let j = 0; j <= nz; j++) for (let i = i0; i <= i1; i++) { const x = X0 + (i + .45 * (hach(i, j, 1) - .5)) * pas, z = Z0 + (j + .45 * (hach(i, j, 2) - .5)) * pas; pts[j * W + i] = [x, montagne(x, z), z]; }
  const face = (A, B, D, id) => { const hm = (A[1] + B[1] + D[1]) / 3; if (max(A[1], B[1], D[1]) < .05) return; U.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]); V.set(D[0] - A[0], D[1] - A[1], D[2] - A[2]); U.cross(V).normalize(); const X = (A[0] + B[0] + D[0]) / 3, Z = (A[2] + B[2] + D[2]) / 3, [d] = R.dist(X, Z), n = fbm(X * .8 + 3, Z * .8, 3) - .5, neige = lisse(5.6, 7.4, hm + 2.6 * n) * lisse(.2, .5, U.y + .4 * lisse(7.4, 9.6, hm)); let L;
    if (d < .56 && neige < .9 && U.y > .55) { L = S.terre; c.copy(C.r).multiplyScalar(.92 + .12 * hach(id, 1)); } else if (neige > .5) { L = S.neige; c.copy(C.w2).lerp(C.w, lisse(.45, .9, U.y)); } else if (U.y > .3 + .06 * hm - .5 * n && hm < 7.0) { L = S.terre; c.copy(C.v).lerp(C.v2, borne(.5 + 2.2 * n)).lerp(C.t, lisse(4.6, 7.2, hm)).multiplyScalar(.88 + .2 * hach(id, 2)); } else { L = S.roche; c.copy(C.b).lerp(C.a, borne(.28 + .7 * U.y + .4 * hach(id, 3) - .1)); }
    for (const P of [A, B, D]) { L[0].push(P[0], P[1] - (P[1] < .03 ? .3 : 0), P[2]); L[1].push(c.r, c.g, c.b); } };
  for (let j = 0; j < nz; j++) for (let i = i0; i < i1; i++) { const q = j * W + i, A = pts[q], B = pts[q + 1], D = pts[q + W], E = pts[q + W + 1]; if (abs(A[1] - E[1]) < abs(B[1] - D[1])) { face(A, D, E, q); face(A, E, B, q + .5); } else { face(A, D, B, q); face(B, D, E, q + .5); } }
  return k => { for (const [m, [P, Q]] of Object.entries(S)) if (P.length) { const g = geo(P); g.setAttribute('color', new THREE.Float32BufferAttribute(Q, 3)); poser(k, m, g); } };
}
export const versantOuest = k => relief_(0)(k);
export const versantEst = k => relief_(1)(k);
/* La chaussée, ses bords blancs, ses murets de pierre du côté du vide */
export function route(k0) {
  const k = k0.fins, L = R.L, w = R.largeur / 2; ruban(k, 'lisse', R, .05, L - .1, -w, w, .012, (i) => i % 2 ? '#7f859c' : '#767c93', .2); for (const v of D2) ruban(k, 'lisse', R, .05, L - .1, v * (w - .045) - .014, v * (w - .045) + .014, .02, '#f2efe9', .3); for (let s = 1; s < L - 1; s += .8) ruban(k, 'lisse', R, s, s + .4, -.014, .014, .021, '#f2efe9', .4);
}
export function murets(k) {
  for (let s = 6; s < R.L - 2.2; s += .42) { const p = R.at(s), g = montagne(p.x + p.tz * .95, p.z - p.tx * .95), d = montagne(p.x - p.tz * .95, p.z + p.tx * .95), v = d < g ? 1 : -1; if (min(d, g) > p.y - .12) continue; const [x, yy, z] = R.pt(s, v * (R.largeur / 2 + .1)), i = Math.round(s / .42); if (i % 9 === 8) continue; k.boite('pierre', hach(i) > .5 ? '#e9dfcd' : '#d5c8b3', .38, .2, .12, x, yy - .06, z, Math.atan2(-p.tz, p.tx), 0, Math.atan(p.pe)); }
}
