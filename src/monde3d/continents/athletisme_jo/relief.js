/* RELIEF de l'île du Sport : la montagne enneigée au fond à gauche (crêtes, piste de slalom, tremplin), le reste presque plat. */
import { borne, mix, lisse, fbm, bruit } from '../../socle/index.js';
export const GRAINE = 177;
/* Tremplin : axe de A (départ) vers B (raquette d'arrêt) ; s = distance le long de l'axe */
export const TREMPLIN = { a: [-15.6, -9.1], b: [-8.4, -5.3], table: 3.1 }; { const T = TREMPLIN, dx = T.b[0] - T.a[0], dz = T.b[1] - T.a[1]; T.l = Math.hypot(dx, dz); T.u = [dx / T.l, dz / T.l]; }
export const surAxe = (s, t = 0) => [TREMPLIN.a[0] + TREMPLIN.u[0] * s - TREMPLIN.u[1] * t, TREMPLIN.a[1] + TREMPLIN.u[1] * s + TREMPLIN.u[0] * t];
const profil = L => s => { if (s <= L[0][0]) return L[0][1]; for (let i = 0; i + 1 < L.length; i++) if (s < L[i + 1][0]) { const [a, y] = L[i], [b, z] = L[i + 1], p = i ? (z - L[i - 1][1]) / (b - L[i - 1][0]) : (z - y) / (b - a), q = i + 2 < L.length ? (L[i + 2][1] - y) / (L[i + 2][0] - a) : (z - y) / (b - a), t = (s - a) / (b - a), h = b - a, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * y + (t3 - 2 * t2 + t) * h * p + (3 * t2 - 2 * t3) * z + (t3 - t2) * h * q; } return L.at(-1)[1]; };
export const elan = profil([[-.35, 6.95], [.4, 6.3], [1.2, 5.55], [2, 4.88], [2.6, 4.55], [3.1, 4.42]]); // piste d'élan, sur sa charpente : 40° puis la table presque plate
export const reception = profil([[2.7, 4.12], [3.3, 4.02], [3.9, 3.68], [4.55, 3.06], [5.2, 2.32], [5.8, 1.7], [6.3, 1.32], [6.8, 1.14], [7.3, 1.08], [9.6, 1.08]]);
export const SLALOM = [[-17.0, -8.0, 5.05], [-17.1, -7.0, 4.0], [-16.7, -6.0, 2.95], [-16.0, -5.1, 1.95], [-15.7, -4.4, 1.05], [-15.9, -3.75, .5]];
const CRETES = [
  [[-19.2, -5.8, 1.3], [-18.4, -7, 3.4], [-17.3, -8.4, 5.4], [-15.7, -9.7, 6.5], [-13.5, -10.5, 7.7], [-11.9, -10.8, 6.3], [-10.6, -10.9, 5.6], [-9.3, -10.7, 3.9], [-8, -10.4, 2.6]],
  [[-17.3, -8.4, 5.4], [-18, -6.6, 3.3], [-18.2, -5.2, 1.4]], [[-15.7, -9.7, 6.5], [-15.2, -8.2, 4.6], [-14.7, -6.7, 3.1], [-14.1, -5.2, 1.2]], [[-13.5, -10.5, 7.7], [-12.4, -9.4, 5.4], [-11.4, -8.4, 3.6]], [[-10.6, -10.9, 5.6], [-10, -9.6, 3.6], [-9.2, -8.4, 1.8]],
].map((c, n) => { let l = 0; return c.map((p, i) => { if (i) l += Math.hypot(p[0] - c[i - 1][0], p[1] - c[i - 1][1]); return [...p, l + n * 13.7]; }); });
const arete = v => 1 - Math.abs(2 * v - 1);
export function versLigne(L, x, z) { let m = 1e9, y = 0; for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = borne(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < m) { m = d; y = mix(a[2] ?? 0, b[2] ?? 0, t); } } return [m, y]; }
function massif(x, z) {
  const X = x + .5 * (fbm(x * .9 + 3, z * .9, 3) - .5), Z = z + .5 * (fbm(x * .9 + 40, z * .9 + 9, 3) - .5); let h = 0;
  for (const c of CRETES) for (let i = 0; i + 1 < c.length; i++) { const a = c[i], b = c[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = borne(((X - a[0]) * dx + (Z - a[1]) * dz) / (dx * dx + dz * dz)), d = Math.hypot(X - a[0] - dx * t, Z - a[1] - dz * t), y = mix(a[2], b[2], t); if (y - 1.1 * d < h) continue; const s = mix(a[3], b[3], t), cann = arete(bruit(s * 1.5, d * .3)); h = Math.max(h, y + .5 * (bruit(s * 1.9, 5) - .5) * Math.min(1, y * .3) - (1.95 * d - .1 * d * d) * (1.08 - .35 * cann * lisse(.1, .9, d))); }
  return h * lisse(-3.0, -4.4, z);
}
/* Bandes damées : distance de côté au tremplin et au slalom */
export function damage(x, z) { const T = TREMPLIN, dx = x - T.a[0], dz = z - T.a[1], s = dx * T.u[0] + dz * T.u[1], t = Math.abs(-dx * T.u[1] + dz * T.u[0]), l = .5 + .42 * lisse(4.2, 6.6, s), a = s > 2.7 && s < 7.75 ? t - l : 9, [d, y] = versLigne(SLALOM, x, z); return { s, a, d: d - .62, y }; }
export function relief(x, z) {
  let h = z < 0 && x < 0 ? massif(x, z) : 0;
  if (z < -2.5 && x < -6) { const q = damage(x, z); h = mix(h, q.y, 1 - lisse(0, .7, q.d)); h = mix(h, reception(q.s), 1 - lisse(0, .55, q.a)); const T = TREMPLIN; if (q.s > -.6 && q.s <= 2.9) { const t = Math.abs(-(x - T.a[0]) * T.u[1] + (z - T.a[1]) * T.u[0]); h = Math.min(h, mix(h, elan(q.s) - .55, 1 - lisse(.5, 1.1, t))); } }
  return h + .22 * (fbm(x * .22 + 50, z * .22, 3) - .5) * lisse(12, 9, Math.abs(x) * .5 + Math.abs(z) * .5);
}
