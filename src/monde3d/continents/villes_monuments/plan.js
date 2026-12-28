/* LE PLAN DE L'ÎLE. Au fond, de gauche à droite : Londres et la Tamise, Paris au centre, Kyoto, Agra, Pétra.
   Devant : la Grande Muraille sur sa crête, Venise, la place à la rose des vents, la pyramide maya, Rome, la Liberté, Pise.
   Emplacements [x, z, altitude, rotation], cours d'eau, chemins, relief et sols : tout ce qui se place se lit ici. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const EIFFEL = [0, -8.5, .16, 0], TAJ = [10.7, -7.25, .3, -.2], BEN = [-7.3, -8.2, .2, .06], PONT = [-14, -5.3, 0, .08], PAGODE = [5.1, -7.5, .26, -.08], PETRA = [17.7, -6.0, .2, -.4];
export const COLISEE = [12.9, 5.8, .14, 0], PISE = [18.45, 5.0, .16, 0], LIBERTE = [16.7, 8.5, .16, -.25], MAYA = [8.1, 10.1, .16, -.12], PLACE = [2.9, 7.5, .12, 0];
export const TAMISE = [[-13.3, -7.9, 0], [-13.6, -6.8, 0], [-14, -5.3, 0], [-14.4, -3.7, 0]], EXUTOIRE = [[-14.2, -3.2, 0], [-16.4, -2.6, 0], [-19, -2.55, 0], [-22.6, -2.9, -.05]];
export const CANAL = [[-2.9, 4.9, 0], [-5.4, 4.95, 0], [-7.3, 5.7, 0], [-7.7, 7.6, 0], [-7.6, 9.8, 0], [-7.4, 13.8, -.06]], CANAL2 = [[-11.6, 4.95, 0], [-9.4, 4.95, 0], [-6.6, 5.1, 0]];
/* Crête de la Grande Muraille : [x, z, altitude] */
export const CRETE = [[-20.7, 3.4, .25], [-19.4, 4.4, .5], [-18.0, 6.0, .72], [-16.6, 7.3, .8], [-15.0, 8.6, 1.35], [-13.5, 9.9, .8], [-12.5, 11.3, .3]];
const crete = lisserPoints(CRETE, 60), hauteurCrete = k => { const n = CRETE.length - 1, i = Math.min(n - 1, k * n | 0), f = lisse(0, 1, k * n - i); return CRETE[i][2] + (CRETE[i + 1][2] - CRETE[i][2]) * f; };
export const CHEMINS = [ // [points, largeur]
  [[[-9.2, -1.4], [-9, -3.4], [-8.2, -5.2], [-7.4, -6.6]], 1.25], [[[-8.7, -4.4], [-9.4, -5.2]], 1],
  [[[3.4, .8], [4.2, -1.4], [4.9, -3.6], [5, -5.2]], 1.05], [[[15.6, -2.4], [16.3, -3.6], [16.9, -4.6]], 1.2],
  [[[12.2, -.4], [12.5, 1.2], [12.8, 3]], 1.5], [[[17.7, -1.4], [18.4, .6], [18.6, 2.2], [18.5, 3.8]], 1.1], [[[18, 5.7], [17.5, 6.5], [17, 7.4]], .9],
  [[[3.6, 2.6], [3.2, 4], [2.9, 5.2]], 1.7], [[[5.1, 8.3], [6.2, 8.5], [7.3, 8.3]], .95], [[[5.2, 6.7], [7.2, 6.1], [9.4, 5.8]], .95], [[[.6, 7.2], [-1.4, 7.5], [-3.6, 7.9], [-5.2, 8.6]], 1.05],
  [[[-4.7, -1.2], [-3.4, .6], [-2.2, 2.6], [-1.5, 5], [-1.2, 7.4]], 1.15], [[[-14.8, 2.9], [-15.6, 4], [-16.7, 4.9]], .85], [[[.2, 8.8], [-.4, 10.4], [1.4, 11.7], [4, 11.9], [5.4, 11]], .9]
].map(([p, l]) => { const q = lisserPoints(p, 14), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
const boite = (x, z, a, b, c, d, m) => Math.min(lisse(a - m, a, x), 1 - lisse(b, b + m, x), lisse(c - m, c, z), 1 - lisse(d, d + m, z)), rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b));
/* du repère de l'île à celui d'un lieu tourné, et retour */
export const vers = ([X, Z, , ry], x, z) => { const c = Math.cos(ry), s = Math.sin(ry), a = x - X, b = z - Z; return [a * c - b * s, a * s + b * c]; }, depuis = ([X, Z, , ry], u, v) => { const c = Math.cos(ry), s = Math.sin(ry); return [X + u * c + v * s, Z - u * s + v * c]; };
export function relief(x, z) {
  let h = .02 + .45 * (fbm(x * .16 + 4, z * .16 + 9) - .42) + .55 * lisse(-9.5, -12.5, z) * lisse(-10.2, -7.5, x);
  if (x < -10.5 && z > 1.5) { const [d, k] = distPolyligne(crete, x, z), e = .35 * (fbm(x * .9, z * .9 + 5) - .5); h = Math.max(h, hauteurCrete(k) * (1 - lisse(.55, 2.35, d + e)) + .08); }
  return h;
}
export const surCrete = k => { const i = Math.min(crete.length - 2, k * (crete.length - 1) | 0), f = k * (crete.length - 1) - i; return [crete[i][0] + (crete[i + 1][0] - crete[i][0]) * f, crete[i][1] + (crete[i + 1][1] - crete[i][1]) * f]; };
/* PLATS : [x, z, rayon, altitude, marge] */
export const PLATS = [[...EIFFEL, 3.4], [0, -3.6, .1, 0, 2.6], [...TAJ, 5], [9.9, -2.7, .14, 0, 2], [...BEN, 2.6], [-8.9, -9.2, .2, 0, 2.2], [...PAGODE, 2.7], [...PETRA, 3], [...COLISEE, 4], [...PISE, 1.9], [...LIBERTE, 1.9], [...MAYA, 2.5], [...PLACE, 3.3], [-10.2, -5.4, .16, 0, 1.4], [-18.9, -5.4, .16, 0, 1.3]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.1, reserve: false }));
/* Sols : dalles blondes des chemins et des places, sable rose de Pétra, sous-bois au pied de la Muraille */
export function sol(x, z) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .12 * (fbm(x * 2, z * 2) - .5)));
  if (z < 0) { const esp = boite(x, z, -2.55, 2.55, -11.2, -1.1, .15), gz = Math.max(boite(x, z, -.72, .72, -5.9, -2.3, .06), z < -4.7 ? 0 : 0); d = Math.max(d, esp * (1 - gz)); const [u, v] = vers(TAJ, x, z); if (v > 3 && v < 7) d = Math.max(d, boite(u, v, -1.0, 1.0, 3, 6.6, .08)); d = Math.max(d, rond(x, z, BEN[0], BEN[1] + .8, 1.5), rond(x, z, -9.9, -5.5, .9)); }
  else { const e = Math.hypot((x - COLISEE[0]) / 4.35, (z - COLISEE[1]) / 3.65); d = Math.max(d, 1 - lisse(1, 1.06, e), rond(x, z, PLACE[0], PLACE[1], 3.0), rond(x, z, PISE[0], PISE[1], 1.05), rond(x, z, LIBERTE[0], LIBERTE[1], 1.5), boite(x, z, 4.5, 7.0, 3.6, 5.3, .15)); d = Math.max(d, boite(x, z, -11.9, -2.0, 2.6, 6.6, .25), boite(x, z, -10.2, -4.4, 6, 11.2, .3)); }
  const P = Math.hypot(x - PETRA[0] + .4, z - PETRA[1] - .4), sable = 1.4 * (1 - lisse(2.6, 3.9, P + 1.2 * (fbm(x * .8, z * .8) - .5))) * lisse(-1.6, -2.6, z);
  let bois = 0; if (x < -11 && z > 2) bois = .7 * (1 - lisse(1.6, 3, distPolyligne(crete, x, z)[0]));
  const paris = z < 0 ? boite(x, z, -2.5, 2.5, -11.1, -1.5, .2) : 0, rose = Math.min(1, sable), antique = rond(x, z, COLISEE[0], COLISEE[1], 4.6, 1);
  return { dalle: 1.5 * d * (1 - .85 * rose) * (1 - .9 * paris) * (1 - .45 * antique), sable: sable * (1 - d * .4) + 1.5 * paris * d, terre: .55 * rose + .7 * antique * d, foret: Math.max(bois, .8 * rond(x, z, MAYA[0], MAYA[1], 2.2, 1.2)) * (1 - d) };
}
