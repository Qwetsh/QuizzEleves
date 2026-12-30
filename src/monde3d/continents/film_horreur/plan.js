/* LE PLAN DE L'ÎLE. Au fond, de gauche à droite : le motel et sa maison, le manoir sur sa butte et la lune sur son mât, la tour du savant, l'hôtel sous la neige et son labyrinthe, la rue au réverbère.
   Devant : le lac et la colonie, la pause des monstres, le cimetière, le champ de maïs, le vaisseau échoué.
   Emplacements [x, z, altitude, rotation], chemins, relief et sols : tout ce qui se place se lit ici. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const MANOIR = [-6.5, -8.7, 1.9, .06], LUNE = [-1.7, -12.0, .3, 0], MOTEL = [-15.7, -3.5, .14, .16], MAISON = [-14.6, -8.5, 1.5, .12], HOTEL = [10.7, -9.7, .5, -.04], LABY = [9.6, -4.6, .16, 0], TOUR = [2.2, -8.7, .3, -.04], RUE = [18.3, -4.9, .16, -.3];
export const LAC = { x: -10.7, z: 6.5, rx: 5.0, rz: 3.1, creux: 1.1, y: 0 }, BOUEE = [-11.3, 6.3], PONTON = [-5.7, 6.0], CABANE = [-17.3, 4.9, .3, .95], CABANE2 = [-4.9, 11.0, .2, -.5], FEU = [-15.4, 8.4], TOMBES = [.7, 8.1, .14, 0], CHAMP = [9.0, 8.6], VAISSEAU = [16.1, 4.3, .1, 0], PAUSE = [-5.0, 1.15, .1, .06], PUITS = [.9, -3.6, .12, 0], BALLON = [5.2, 4.35, .1, 0], ETAL = [4.0, -3.0, .12, -.35], COULOIR = [14.85, -5.1, .3, -.06];
export const EXUTOIRE = [[-10.9, 8.4, -.02], [-10.6, 10.4, -.05], [-10.9, 13.4, -.14]];
const CH = [ // [points, largeur]
  [[[-1.9, -1.4], [-2.1, -2.7], [-2.7, -3.7]], 1.2], [[[-13.2, 1.0], [-13.4, -.6], [-14.2, -1.7]], 1.5], [[[1.6, 1.0], [2.3, -.9], [2.7, -3.2], [2.4, -5.8]], 1.05], [[[4.8, 2.0], [5.0, -.6], [5.3, -2.8], [5.7, -4.4]], 1.1],
  [[[.3, .4], [.7, 2.4], [.7, 4.6], [.7, 6.0]], 1.15], [[[.7, 6.0], [.7, 8.6], [1.0, 9.4]], .85], [[[-9.4, -.6], [-8.4, 1.2], [-7.3, 2.6], [-5.6, 4.0], [-5.0, 6.0]], 1.05], [[[-5.0, 6.0], [-4.6, 8.0], [-4.7, 9.6]], .85],
  [[[-16.4, 2.2], [-16.3, 3.2], [-16.2, 4.4], [-15.6, 6.4], [-15.4, 7.6]], .9], [[[13.7, -1.0], [14.0, .4], [14.6, 1.8]], 1.1], [[[17.4, -1.6], [17.7, -2.9], [18.0, -3.7]], 1.1], [[[4.6, 8.4], [5.4, 8.0], [6.2, 8.2]], .8], [[[5.0, 2.6], [5.2, 4.3], [5.0, 6.4], [5.4, 8.0]], .95]
].map(([p, l]) => { const q = lisserPoints(p, 14), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const CHEMINS = CH;
const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b)), boite = (x, z, a, b, c, d, m) => Math.min(lisse(a - m, a, x), 1 - lisse(b, b + m, x), lisse(c - m, c, z), 1 - lisse(d, d + m, z));
/* du repère de l'île à celui d'un lieu tourné, et retour */
export const vers = ([X, Z, , ry = 0], x, z) => { const c = Math.cos(ry), s = Math.sin(ry), a = x - X, b = z - Z; return [a * c - b * s, a * s + b * c]; }, depuis = ([X, Z, , ry = 0], u, v) => { const c = Math.cos(ry), s = Math.sin(ry); return [X + u * c + v * s, Z - u * s + v * c]; };
/* Nappe de neige : 1 au pied de l'hôtel, 0 dehors ; bord franc, comme la neige d'un décor */
export const neige = (x, z) => { const n = 1.1 * (fbm(x * .55 + 3, z * .55 + 8) - .5); return boite(x + n, z + n * .8, 6.0, 15.6, -15, -2.75, .7); };
export function relief(x, z) { return .02 + .4 * (fbm(x * .17 + 2, z * .17 + 5) - .42) + .5 * lisse(-9.6, -12.2, z) * lisse(-9, -11.5, x) + .35 * rond(x, z, 15.9, 7.6, .6, 2.2) + .22 * neige(x, z); }
/* PLATS : [x, z, rayon, altitude, marge] */
export const PLATS = [[MANOIR[0] - .7, MANOIR[1] - .2, 3.0, MANOIR[2], 1.15], [MANOIR[0] + 1.1, MANOIR[1], 2.9, MANOIR[2], 1.15], [MAISON[0], MAISON[1] - .2, 1.7, MAISON[2], 1.3], [MOTEL[0], MOTEL[1] + .3, 3.0, MOTEL[2], 1], [-13, -3.4, 1.6, MOTEL[2], 1], [8.2, -9.6, 2.1, HOTEL[2], 1], [10.7, -9.4, 2.4, HOTEL[2], 1], [13.2, -9.2, 2.0, HOTEL[2], 1], [7.6, -4.6, 2.2, LABY[2], .8], [9.6, -4.6, 2.3, LABY[2], .8], [11.7, -4.7, 2.2, LABY[2], .8], [TOUR[0], TOUR[1] + .2, 2.5, TOUR[2], 1], [RUE[0], RUE[1], 1.9, RUE[2], .8], [CABANE[0], CABANE[1], 1.2, CABANE[2], .8], [CABANE2[0], CABANE2[1], 1.1, CABANE2[2], .8], [TOMBES[0] - 1, TOMBES[1], 3.0, TOMBES[2], .9], [TOMBES[0] + 1, TOMBES[1], 3.0, TOMBES[2], .9], [CHAMP[0], CHAMP[1], 3.0, .12, 1], [VAISSEAU[0], VAISSEAU[1], 2.8, VAISSEAU[2], 1], [PAUSE[0], PAUSE[1], 1.7, PAUSE[2], .8], [PUITS[0], PUITS[1], 1.3, PUITS[2], .8], [ETAL[0], ETAL[1], 1.1, ETAL[2], .8], [LUNE[0], LUNE[1], .9, LUNE[2], .8], [COULOIR[0], COULOIR[1] - .7, 2.1, COULOIR[2], .8], [COULOIR[0], COULOIR[1] + .9, 2.0, COULOIR[2], .8]].map(([x, z, r, h, marge]) => ({ x, z, h, r, marge, reserve: false }));
/* Sols : dalles lilas des chemins, neige de l'hôtel, terre labourée du maïs, sillon du vaisseau, sous-bois violet */
export function sol(x, z) {
  let d = 0; for (const { p, l, b } of CH) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .14 * (fbm(x * 2, z * 2) - .5)));
  const n = neige(x, z), [mu, mv] = vers(MOTEL, x, z), bitume = boite(mu, mv, -3.2, 3.4, .75, 2.5, .15);
  const terre = Math.max(.95 * rond(x, z, CHAMP[0], CHAMP[1], 2.7, .5), .9 * Math.exp(-(((x - 15.2) * .5 + (z - 4.6) * .1) ** 2 + ((z - 3.6 - (x - 15) * .3) * .9) ** 2) / 2.2), .8 * rond(x, z, FEU[0], FEU[1], .8, .5), .5 * rond(x, z, TOMBES[0] - 1.6, TOMBES[1] + 1, 1.6, 1), .6 * rond(x, z, TOMBES[0] + 1.8, TOMBES[1] - .4, 1.4, 1));
  const bois = Math.max(.85 * lisse(-8.5, -11, z) * (1 - n), .8 * rond(x, z, MANOIR[0], MANOIR[1], 3.4, 1.4), .6 * rond(x, z, MAISON[0], MAISON[1], 1.4, 1.6), .55 * lisse(.55, .68, fbm(x * .35 + 6, z * .35 + 2)));
  d = Math.max(d, bitume, rond(x, z, PUITS[0], PUITS[1] + .3, 1.15), .9 * rond(x, z, PAUSE[0], PAUSE[1], 1.5), rond(x, z, TOUR[0], TOUR[1] + 1.4, 1.5), rond(x, z, RUE[0] - .1, RUE[1] + .9, 1.1));
  return { neige: 2.4 * n, dalle: 1.5 * d * (1 - .8 * n), terre: terre * (1 - d), foret: bois * (1 - d) * (1 - terre) };
}
