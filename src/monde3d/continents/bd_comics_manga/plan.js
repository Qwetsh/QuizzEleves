/* LE PLAN DE L'ÎLE : une planche vue de haut. La route et les gouttières de papier crème séparent les cases ; chaque case a son style de dessin.
   Au fond, de gauche à droite : rue franco-belge, grande planche debout, ville des super-héros. Devant : quartier manga, village gaulois, table du dessinateur, encre qui coule, Far West, science-fiction.
   Emplacements [x, z, altitude, rotation], gouttières, relief et sols : tout ce qui se place se lit ici. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const PLANCHE = [-1.3, -7.4, .3, 0], PARVIS = [-1.3, -2.9, .12, 0], FESTIVAL = [-5.9, -1.3, .1, .3];
export const VILLE = [14.2, -5.4, .3, 0], RUE = [-14.6, -5.9, .22, .06];
export const MANGA = [-14.9, 4.6, .12, 0], GAULOIS = [-5.6, 8.3, .16, 0], TABLE = [2.7, 6.1, .12, 0], PRESSE = [2.3, 11.2, .1, 0], ENCRIER = [7.2, 4.3, .12, 0];
export const OUEST = [11.7, 7.2, .14, 0], ESPACE = [17.5, 5.9, .16, 0], FEUILLE = [3.3, 1.15, .1, -.12], KIOSQUE = [18.1, -1.0, .26, -.2];
export const RIVIERE = [[7.5, 5.15, .03], [7.8, 5.9, .02], [8.2, 7.4, .01], [7.7, 9.6, 0], [8.0, 11.4, 0], [8.0, 13.6, -.06]];
/* Gouttières : [points, largeur] */
export const GOUTTIERES = [
  [[[-1.25, -.2], [-1.3, -1.6], [-1.3, -4.4]], 1.7], [[[-9.0, .4], [-9.1, -2], [-8.7, -5.5], [-9.0, -8.5], [-8.7, -12.1]], .8], [[[7.4, -2.6], [7.3, -5], [7.7, -8.5], [7.4, -12.2]], .8],
  [[[-9.4, 2.2], [-9.6, 4.5], [-9.0, 8], [-9.5, 11.9]], .85], [[[-2.0, 2.3], [-1.75, 5], [-2.3, 8.6], [-2.1, 13.2]], .85], [[[14.7, 3.0], [14.95, 5], [14.5, 7.6], [14.7, 9.8]], .8],
  [[[-14.2, -.6], [-14.4, -2.2], [-14.5, -3.4]], 1.2], [[[12.7, -.4], [12.8, -1.6], [12.8, -2.6]], 1.3]
].map(([p, l]) => { const q = lisserPoints(p, 26), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
const rond = (x, z, a, b, rx, rz, m = .12) => 1 - lisse(1, 1 + m, Math.hypot((x - a) / rx, (z - b) / rz)), boite = (x, z, a, b, c, d, m) => Math.min(lisse(a - m, a, x), 1 - lisse(b, b + m, x), lisse(c - m, c, z), 1 - lisse(d, d + m, z));
export const depuis = ([X, Z, , ry = 0], u, v) => { const c = Math.cos(ry), s = Math.sin(ry); return [X + u * c + v * s, Z - u * s + v * c]; };
export const relief = (x, z) => .05 + .3 * (fbm(x * .17 + 3, z * .17 + 8) - .4) + .25 * lisse(-8, -11, z);
export const PLATS = [[-4.6, -7.2, .3, 3.3], [2, -7.2, .3, 3.3], [-1.3, -5.6, .3, 2.6], [-4.4, -2.9, .12, 2.2], [11.2, -6, .3, 3.4], [16.4, -4.6, .3, 3.2], [14.4, -7.6, .3, 2.2], [13.6, -2.6, .24, 1.6],
  [-17.2, -6, .22, 2.2], [-14.2, -6.2, .22, 2.8], [-11, -6, .22, 2.2], [-16.8, 4.2, .12, 3], [-12.6, 4.4, .12, 2.8], [-14.6, 7, .12, 2.4], [-15.2, 8.9, .1, 1.6], [-12.2, 9.6, .1, 1.8], [-5.6, 8.3, .16, 3.0], [2.7, 6.1, .12, 3.4], [.4, 10.9, .1, 1.8], [4.4, 10.8, .1, 1.8], [6.9, 4.3, .12, 1.3], [3.3, 1.2, .1, 1.7], [17.8, -.9, .2, 1.5], [11.6, 7.0, .14, 2.6], [17.5, 5.9, .16, 2.5]
].map(([x, z, h, r]) => ({ x, z, h, r, marge: 1.0, reserve: false }));
const dansPoly = (P, x, z) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
const PAGE_MANGA = [[-19.4, .6], [-17.6, -.2], [-14, .6], [-11, 1.6], [-9.9, 2.4], [-10, 4.6], [-9.4, 8], [-9.8, 10.9], [-13.2, 9.7], [-16.4, 8.0], [-18.6, 5.8]], bordPoly = (P, x, z) => distPolyligne([...P, P[0]], x, z)[0];
export function sol(x, z) {
  let dalle = 0, neige = 0, sable = 0, terre = 0;
  if (z < 0) dalle = Math.max(rond(x, z, -1.3, -5.2, 7.0, 3.9), rond(x, z, 14, -5.4, 6.4, 5.6), boite(x, z, -19, -9.7, -6.6, -2.9, .3));
  if (x < -9 && dansPoly(PAGE_MANGA, x, z)) neige = Math.min(1, bordPoly(PAGE_MANGA, x, z) * 2.5);
  if (x > 8.5 && z > 2) sable = rond(x, z, 11.6, 7.2, 3.5, 4.4); 
  terre = .9 * rond(x, z, -5.6, 8.2, 2.4, 2.0, .3);
  return { dalle: 1.5 * dalle, neige: 1.6 * neige, sable: 1.5 * sable, terre, foret: .5 * lisse(-9.5, -11.5, z) * (1 - dalle) };
}
