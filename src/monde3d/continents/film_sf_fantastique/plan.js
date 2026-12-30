/* LE PLAN DE L’ÎLE : une planète rouge que la route traverse d'ouest en est comme une frise du temps, de l'aube de l'humanité (le monolithe) à la mégapole sous la pluie,
   en passant sous le vaisseau-mère. Emplacements [x, z, altitude, rotation]. Au fond le grand décor, devant les scènes basses : la plage, la soucoupe, le labyrinthe, la lune, le visiteur, le rideau de code. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const AUBE = [-15.6, -4.6, .35, .1], VER = [-7.0, -8.7, .5, 0], BOSSE = [-10.4, -8.9, .4, .12], MONT = [4.9, -8.6, .25, 0], SIGNAL = [5.0, -2.5, .15, 0], PUREE = [.4, -3.6, .15, .2], CITE = [15.0, -6.5, .15, 0], TRONE = [10.2, -3.9, .2, .05],
  SOUCOUPE = [-5.7, 3.3, .12, 0], LABY = [-6.6, 9.6, .14, 0], LUNE = [4.0, 9.2, .14, 0], VISITEUR = [9.9, 6.1, .18, 0], CODE = [15.1, 5.8, .14, 0], STATUE = [-13.7, 8.9, .1, .22], CAVALIER = [-12.2, 5.6, .16, 0], ARMOIRE = [.2, 6.3, .14, 0];
export const MER = { x: -17.1, z: 6.3, rx: 1.9, rz: 1.9, y: -.02, creux: .7 }, CHUTE = [[-17.4, 7.2, -.04], [-18.0, 8.4, -.08], [-18.8, 10.2, -.16]];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* Sentiers, plus étroits que la route */
export const SENTIERS = [[[-15.6, 1.4], [-15.6, -.6]], [[-14.6, 3.4], [-13.6, 5.2]], [[-7.6, -1.6], [-7.4, .2]], [[-6.2, 6.2], [-6.5, 7.0]], [[4.9, 1.2], [5.0, -.6]], [[10.3, -.6], [10.2, -2.0]], [[3.6, 3.2], [3.9, 6.4]], [[10.2, 1.4], [9.9, 3.8]], [[12.9, .4], [12.2, 3.0], [12.7, 5.0]], [[1.0, 1.6], [.4, 4.6]]].map(p => lisserPoints(p, 8));
const rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b));
export const relief = (x, z) => .05 + .35 * (fbm(x * .16 + 3, z * .16 + 8, 2) - .45) + (x < -1.5 ? .9 * Math.exp(-((x + 12.6) ** 2 / 5 + (z + 9.4) ** 2 / 1.6)) + .55 * Math.exp(-((x + 3.4) ** 2 / 2.2 + (z + 10.2) ** 2 / 1.6)) + .22 * Math.max(0, Math.sin(x * .9 + z * 1.7)) * lisse(-3, -5.5, z) : 0);
export const PLATS = [[...AUBE, 3], [...VER, 1.8], [...BOSSE, 1.6], [...MONT, 4], [...SIGNAL, 2.6], [...PUREE, 1.2], [...CITE, 4], [12.4, -8.4, .15, 0, 2], [17.6, -5.6, .15, 0, 2], [...TRONE, 1.7], [...SOUCOUPE, 3.3], [...LABY, 2.9], [...LUNE, 2.7], [...VISITEUR, 2.4], [...CODE, 2.7], [...STATUE, 1.3], [...CAVALIER, 1], [...ARMOIRE, 1.2]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1, reserve: false }));
export function sol(x, z) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), ville = Math.max(rond(x, z, 15.2, -6.6, 4.9, .4), rond(x, z, 12.2, -8.6, 2.6, .4), rond(x, z, 18.4, -4.8, 2, .4)), lune = rond(x, z, LUNE[0], LUNE[1] - .1, 2.9, .5), neige = rond(x, z, ARMOIRE[0], ARMOIRE[1] + .5, 1.45, .3), pre = Math.max(rond(x, z, VISITEUR[0], VISITEUR[1], 2.5, .6), rond(x, z, LABY[0], LABY[1], 3.0, .3)), net = Math.max(ville, lune, neige, pre);
  const desert = Math.max(lisse(-.2, -2.6, z - zRoute(x)) * lisse(10.5, 8, x), rond(x, z, -14.6, 7.6, 4.6, 1), rond(x, z, SOUCOUPE[0], SOUCOUPE[1], 3.4, .8));
  return { dalle: 1.6 * ville, neige: 1.4 * Math.max(lune, neige), foret: 1.3 * pre, sable: 1.4 * desert * (1 - net), terre: 1.5 * lisse(.62, .4, s) * (1 - net) };
}
