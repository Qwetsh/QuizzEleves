/* LE PLAN DE L'ÎLE : un boulevard d'affiches que la route traverse d'ouest en est, bordé de trottoirs et de colonnes Morris. Derrière la route, les grands panneaux sur pieds, d'où la scène sort en volume ;
   devant, les affiches collées à même le sol, d'où la scène se lève. Le camp des colleurs est au coin ouest. Emplacements [x, z, altitude, rotation] ; le repère de chaque lieu a son affiche vers -z. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const INTER = [-16.0, -6.7, .14, .14], INCEP = [-9.4, -7.4, .14, .04], FANTO = [-2.6, -9.6, .14, 0], PANDO = [5.0, -8.6, .14, -.04], TRUMAN = [12.6, -9.9, .12, -.06], JURA = [17.7, -5.5, .14, -.28],
  COLLEURS = [-17.8, 5.5, .12, .3], GLADIA = [-11.4, 5.7, .12, 0, 1.15], FUTUR = [-4.2, 4.7, .12, 0], BUDA = [1.6, 6.8, .12, 0, 1.15], EDWARD = [7.9, 6.9, .12, 0, 1.2], PI = [13.8, 4.9, .1, 0], AGNEAUX = [18.2, 3.6, .12, -.35, 1.1];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* L'eau : la planète océan, la mare de Pandora, la baie du décor de ciel, la mer du canot */
export const LAC_INTER = { x: -16.1, z: -4.3, rx: 2.5, rz: 1.25, creux: .45 }, LAC_PANDO = { x: 5.0, z: -6.9, rx: 2.1, rz: 1.05, creux: .55 }, LAC_TRUMAN = { x: 12.6, z: -9.3, rx: 2.8, rz: 1.45, creux: 1.0 }, LAC_PI = { x: 13.9, z: 4.9, rx: 2.5, rz: 1.55, creux: .7 };
export const SENTIERS = [[[-17.4, 3.4], [-17.9, 4.4]], [[-11.2, 1.4], [-11.3, 3.3]], [[-4.3, -1.0], [-4.3, 3.0]], [[1.6, 1.9], [1.6, 4.3]], [[7.9, 2.9], [7.9, 4.6]], [[-9.4, -2.2], [-9.4, -4.6]], [[-2.6, -3.0], [-2.6, -6.4]], [[5.0, .6], [5.0, -5.4]], [[12.6, -2.2], [12.6, -6.9]], [[17.0, -3.4], [17.2, -4.4]]].map(p => lisserPoints(p, 8));
const rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b)), g2 = (x, z, a, b, u, v) => Math.exp(-((x - a) ** 2 / u + (z - b) ** 2 / v));
/* Quelques bosses douces entre les lieux, pour que l'île ne soit pas une table */
export const relief = (x, z) => .06 + .3 * (fbm(x * .17 + 11, z * .17 + 3, 2) - .45) + .7 * g2(x, z, -13.0, -10.4, 3, 1.6) + .55 * g2(x, z, 1.4, -12.6, 2.6, 1.2) + .8 * g2(x, z, 9.0, -12.0, 2, 1.3) + .6 * g2(x, z, 20.0, -6.4, 1.4, 2) + .4 * g2(x, z, -1.8, 12.6, 3, 1) + .35 * g2(x, z, 11.0, 11.4, 2, 1) + .5 * g2(x, z, -20.2, -2.2, 1.4, 2);
export const PLATS = [[INTER, 2.6], [INCEP, 3.0], [FANTO, 3.0], [PANDO, 3.2], [TRUMAN, 2.6], [JURA, 2.4], [COLLEURS, 2.0], [GLADIA, 2.8], [FUTUR, 3.2], [BUDA, 2.8], [EDWARD, 2.6], [PI, 2.6], [AGNEAUX, 2.0]].map(([[x, z, h, , s = 1], r]) => ({ x, z, h, r: r * s, marge: 1, reserve: false }));
export function sol(x, z) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), d = Math.abs(z - zRoute(x)), trottoir = lisse(.95, 1.15, d) * lisse(1.85, 1.6, d), arene = rond(x, z, GLADIA[0], GLADIA[1] - .15, 2.6, .5), plage = Math.max(rond(x, z, LAC_TRUMAN.x, LAC_TRUMAN.z + .5, 3.0, .7), rond(x, z, LAC_PI.x, LAC_PI.z, 3.0, .6)) * (1 - rond(x, z, PI[0] - 2.2, PI[1] + 1.2, 1, .5)),
    glace = rond(x, z, LAC_INTER.x, LAC_INTER.z - .8, 3.3, .8), jungle = rond(x, z, PANDO[0], PANDO[1] + .4, 3.6, .9), rue = Math.max(rond(x, z, FANTO[0], FANTO[1] + .8, 2.6, .6), rond(x, z, INCEP[0], INCEP[1] + 1.4, 2.0, .6)), net = 1 - Math.max(arene, glace);
  return { dalle: 2 * Math.max(trottoir, rue) * net, sable: 1.6 * Math.max(arene, plage), neige: 1.8 * glace, foret: 1.7 * jungle * net, terre: 1.3 * lisse(.55, .32, s) * (1 - trottoir) * net };
}
