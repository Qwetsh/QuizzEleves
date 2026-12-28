/* PLAN de l'île : où est chaque lieu, le relief, les chemins de dalles. Fond : halle, restaurant-toque, four à pain, bol géant.
   Devant : chocolaterie, rizières en terrasses, place à la tasse, potager et verger, souk. */
import { distPolyligne } from '../../socle/index.js';
import { lisse, mix, sin, abs, max, min, hypot } from './communs.js';
/* [x, z, altitude, orientation] */
export const L = { resto: [0, -8.1, 1], bol: [14.5, -6.9, .75, -.12], halle: [-11.9, -7, .5, .06], four: [8.6, -7.9, .7, -.06], banquet: [5.6, -2.5, .12, -.2], moulin: [-18.3, -3.5, .45], choco: [-17.7, 5.6, .15, .3], place: [.5, 7.4, .12], potager: [9.4, 8.1, .12], souk: [16.9, 3.4, .15, -.22] };
/* Rizières : cinq gradins ; centre en x, demi-largeur et altitude de l'eau de chacun ; Z = limites au milieu, du haut vers le bas */
export const RIZ = { x: [-7.7, -8.1, -8.6, -9, -9.2], w: [2.5, 3.2, 3.8, 4.2, 4.3], h: [1.95, 1.55, 1.15, .75, .35], z: [2.3, 4.15, 5.8, 7.4, 9, 10.5] };
/* Diguette aval du gradin i (−1 : bord amont du premier) : elle suit la courbe de la colline */
export const digue = (i, x) => { const c = RIZ.x[max(0, i)], d = x - c; return i < 0 ? RIZ.z[0] + .1 * sin(x * 1.7) + .05 * d * d : RIZ.z[i + 1] - .055 * d * d + .16 * sin(x * 1.25 + i * 1.9) + .07 * sin(x * 2.9 + i); };
export const gradin = (x, z) => { for (let i = 0; i < 5; i++) if (abs(x - RIZ.x[i]) < RIZ.w[i] && z >= digue(i - 1, x) && z < digue(i, x)) return i; return -1; };
export function relief(x, z) {
  let h = 0; h += 1.1 * Math.exp(-((x + 17.5) ** 2 / 9 + (z + 8) ** 2 / 5)) + .9 * Math.exp(-((x - 18.5) ** 2 / 5 + (z + 5.5) ** 2 / 7)) + .5 * Math.exp(-((x - 4.6) ** 2 + (z + 11.5) ** 2) / 3);
  if (z > .6 && z < 12.5 && x > -16 && x < -2) { const g = gradin(x, z); let c = 0; if (g >= 0) return RIZ.h[g] - .32; const t = z < RIZ.z[0] ? lisse(RIZ.z[0] - 1.7, RIZ.z[0], z) : 1; let n = 0, q = 4; for (let i = 0; i < 5; i++) if (z < RIZ.z[i + 1] - .3) { q = i; break; } const f = min(1, max(0, (z - RIZ.z[q]) / (RIZ.z[q + 1] - RIZ.z[q]))), haut = mix(RIZ.h[q], RIZ.h[min(4, q + 1)], f), w = mix(RIZ.w[q], RIZ.w[min(4, q + 1)], f), cx = mix(RIZ.x[q], RIZ.x[min(4, q + 1)], f); h += (haut - .2) * t * (1 - lisse(w - .1, w + 1.5, abs(x - cx))) * (z > RIZ.z[5] ? 1 - lisse(RIZ.z[5], RIZ.z[5] + .8, z) : 1); }
  return h;
}
export const CHEMINS = [[[.1, -.9], [0, -2.4]], [[-11.4, -.6], [-11.7, -2.2], [-11.8, -4]], [[-6.6, -5.2], [-7.4, -3.6], [-8.8, -2.6], [-11.4, -2]], [[8.5, .7], [8.6, -2], [8.6, -5]], [[14.7, -2.2], [14.6, -4.2]], [[6.4, -5.4], [7.6, -4.6], [8.6, -4]], [[.5, 1.2], [.6, 2.8], [.5, 4.4]], [[3.6, 7.2], [5, 7.3], [6.2, 7]], [[16.6, -.6], [16.7, .8], [16.8, 2]], [[-17.6, 3], [-17.6, 4.2]], [[-18.3, .6], [-18.4, -1.6]], [[-2.8, 8.4], [-3.9, 9.3], [-4.2, 11]], [[12.6, 7.4], [14, 6.6], [15.2, 5.2]], [[10.8, -4.6], [12.6, -4.2], [14.4, -4]]];
for (const l of CHEMINS) l.boite = [0, 1].flatMap(i => [min(...l.map(p => p[i])) - .9, max(...l.map(p => p[i])) + .9]);
export const sentier = (x, z) => { let c = 9; for (const l of CHEMINS) if (x > l.boite[0] && x < l.boite[1] && z > l.boite[2] && z < l.boite[3]) c = min(c, distPolyligne(l, x, z)[0]); return c; };
const rond = (p, r, x, z, m = .35, a = 1) => 1 - lisse(r - m, r + m, hypot((x - p[0]) / a, z - p[1]));
/* Rangs du potager : terre nue sous les cultures */
export const POTAGER = { x0: 6.4, x1: 13.2, z0: 5.1, z1: 11.3 };
export const dansPotager = (x, z) => x > POTAGER.x0 - .1 && x < POTAGER.x1 + .1 - .28 * max(0, z - 8.6) && z > POTAGER.z0 - .2 && z < POTAGER.z1;
export function sol(x, z) {
  const s = {}, c = sentier(x, z); s.dalle = max(1.5 * lisse(.72, .46, c), 1.5 * rond([L.resto[0], -3.4], 2.5, x, z, .4, 1.5), 1.5 * rond([L.halle[0], -4.4], 1.7, x, z, .35, 2.5), 1.5 * rond(L.place, 3.5, x, z, .25), 1.4 * rond([L.bol[0], -5.4], 2.2, x, z), 1.4 * rond([L.four[0], -5.8], 1.8, x, z), 1.4 * rond(L.banquet, 1.75, x, z, .35, 1.8), 1.4 * rond([L.choco[0] + .2, L.choco[1] + .9], 1.8, x, z));
  s.terre = max(1.3 * rond(L.souk, 2.5, x, z, .4), 1.2 * rond(L.moulin, 1.9, x, z), dansPotager(x, z) ? 1.3 : 0, gradin(x, z) >= 0 ? 1.5 : 0); return s;
}
