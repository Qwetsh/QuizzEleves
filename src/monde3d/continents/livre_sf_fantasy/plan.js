/* LE PLAN DE L'ÎLE : le bord du monde. Au fond à gauche la neige et le grand mur de glace, au centre la tortue qui porte le monde plat, à droite l'herbe rouge des Martiens ;
   devant : la lagune du dragon, le sphinx, les pompiers, la horde face au vent, le robot et ses moutons, le laboratoire, le ministère. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, hypot, distPolyligne } from './base.js';
export const TORTUE = [4.7, -7.4, .12, 0], TRONE = [-12.9, -4.0, .5, .12], OURS = [-18.0, -2.4, .55, 0], BALEINE = [-5.6, -5.9, .2, 0], TRIPODES = [15.6, -7.4, .3, 0],
  DRAGON = [-16.3, 6.6, -.05, 0], SPHINX = [-9.6, 5.8, .25, .12], POMPIERS = [-3.1, 3.6, .16, 0], VEILLEE = [-5.7, 9.6, .2, 0], HORDE = [1.0, 9.9, .3, 0], ROBOT = [4.6, 7.9, .2, 0], MOUTONS = [7.9, 10.4, .18, 0],
  LABO = [11.0, 4.9, .2, -.08], MINISTERE = [16.0, 5.9, .2, -.16], BAGAGE = [-.9, -1.9, .1, 0], INVISIBLE = [12.3, 9.3, .16, -.12];
export const AMPLITUDE = 2.3;
export const zRoute = x => AMPLITUDE * Math.sin(x / 22 * 2 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
export const LAGUNE = { x: -16.2, z: 6.9, rx: 4.0, rz: 2.55, y: -.05, creux: .9 }, DEVERSOIR = [[-17.6, 8.4, -.05], [-18.1, 9.6, -.08], [-18.8, 11.2, -.2]];
export const froid = (x, z) => 1 - lisse(.86, 1.06, hypot((x + 17) / 8.6, (z + 7.6) / 7.0) + .16 * (fbm(x * .5 + 7, z * .5, 2) - .5));
export const rouge = (x, z) => 1 - lisse(.8, 1.08, hypot((x - 16.6) / 6.6, (z + 7.6) / 5.2) + .22 * (fbm(x * .5 + 2, z * .5 + 5, 2) - .5));
export function relief(x, z) { return .06 + .42 * (fbm(x * .17 + 5, z * .17 + 2, 2) - .42) + .4 * froid(x, z) + .3 * rouge(x, z) + .25 * lisse(8.5, 11, z) * lisse(6, 1, Math.abs(x - 1)); }
export const PLATS = [[...TORTUE, 4.6], [...TRONE, 2.3], [...OURS, 1.5], [...BALEINE, 1.9], [15.6, -7.0, .35, 0, 3.2], [...SPHINX, 2.5], [-9.6, 2.9, .2, 0, 1.2], [...POMPIERS, 2.3], [...VEILLEE, 1.7], [-.9, 9.9, .3, 0, 1.6], [1.6, 9.9, .3, 0, 1.6], [...ROBOT, 1.4], [...MOUTONS, 2.1], [...LABO, 1.9], [...MINISTERE, 3.0], [...BAGAGE, .9], [...INVISIBLE, 1.6]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.0, reserve: false }));
export const SENTIERS = [[[-13.2, 1.3], [-13.1, -.4], [-12.9, -1.7]], [[-9.4, -.6], [-9.5, 1.4], [-9.6, 2.9]], [[-3.0, -1.0], [-3.1, .6], [-3.1, 2.1]], [[-3.9, 5.2], [-4.8, 6.8], [-5.4, 8.2]], [[.6, 1.0], [.5, 4.6], [.6, 8.0]], [[5.0, 2.8], [4.7, 6.0]], [[5.6, 8.0], [6.6, 8.6], [7.2, 9.2]], [[10.8, .6], [11.0, 2.2], [11.0, 3.2]], [[14.6, -1.2], [15.4, .8], [15.9, 2.6]], [[11.5, 6.6], [12.0, 7.6]], [[13.6, -2.4], [14.2, -3.4], [14.8, -4.4]], [[2.4, .6], [2.0, -1.2], [2.2, -2.8]], [[-5.6, -2.8], [-5.6, -4.2]]];
const B = SENTIERS.map(p => [Math.min(...p.map(a => a[0])) - 1, Math.max(...p.map(a => a[0])) + 1, Math.min(...p.map(a => a[1])) - 1, Math.max(...p.map(a => a[1])) + 1]);
export const sentier = (x, z) => { let d = 9; SENTIERS.forEach((p, i) => { const b = B[i]; if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.min(d, distPolyligne(p, x, z)[0]); }); return d; };
const rond = (x, z, [a, b], r, m = .25) => 1 - lisse(r - m, r + m, hypot(x - a, z - b));
export function sol(x, z) {
  const f = froid(x, z), w = rouge(x, z), se = 1 - lisse(.42, .7, sentier(x, z) + .14 * (fbm(x * 2, z * 2, 2) - .5)), da = Math.max(rond(x, z, SPHINX, 1.9, .2), rond(x, z, [16.0, 6.1], 2.4, .2)), brule = rond(x, z, [-2.0, 4.4], 1.3, .8);
  return { neige: 2.6 * f * (1 - .5 * se), foret: 1.05 * w * (1 - .5 * se), dalle: .8 * da * (1 - f) * (1 - w) * (1 - brule), terre: .85 * Math.max(se * (1 - f), .9 * brule) + .8 * rond(x, z, BALEINE, 1.7, .5), sable: 1.2 * (1 - lisse(1.02, 1.4, hypot((x - LAGUNE.x) / LAGUNE.rx, (z - LAGUNE.z) / LAGUNE.rz))) };
}
