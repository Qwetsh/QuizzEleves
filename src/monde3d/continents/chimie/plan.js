/* PLAN de l'île « Chimie » : où est chaque lieu, le relief, les chemins, les eaux. Tout le reste s'y réfère. */
import { lisse, distPolyligne } from '../../socle/index.js';
const { abs, exp, sin, hypot, PI, min, max } = Math;
export const route = x => 2.3 * sin(x / 22 * PI * 2) * (1 - .55 * abs(x / 22) ** 4);
export const L = { labo: [-2, -8.35], table: [5.6, -.35], sel: [15.4, -6.0], saline: [12.0, -8.7], loupe: [12.5, -3.7], alambics: [-12.6, -6.3], lavande: [-11.5, -2.6], ph: [-17.4, -.9], electrolyse: [8.5, -8.9], classe: [-4.6, 2.3], balance: [1.3, 5.0], molecules: [-2.4, 8.6], flammes: [5.6, 7.4], mousse: [10.4, 4.6], savons: [16.2, 3.4], serre: [-15.2, 6.2], chroma: [-6.8, 7.6], cristal: [10.2, 9.2], teinture: [-18.7, 4.7] };
/* la source sort des rochers derrière le laboratoire, longe les alambics, passe sous la route et tombe du bord */
export const AMONT = [[-8.9, -9.3, 1.25], [-8.7, -8.2, 1.1], [-9.3, -7.0, .35], [-9.0, -5.4, .16], [-9.6, -3.9, .08], [-9.3, -2.9, .04]], AVAL = [[-9.3, .45, 0], [-9.0, 2.2, -.02], [-10.1, 4.3, -.05], [-9.6, 6.6, -.08], [-10.6, 8.8, -.12], [-10.2, 11, -.16], [-10.6, 14, -.22]];
export const BASSIN = { x: -10.0, z: 5.6, rx: 1.75, rz: 1.35, y: -.07, creux: .7 };
/* promenade qui suit le bord avant */
export const BORD = [[-7.6, 9.6], [-6, 10.6], [-3, 11.3], [0, 11.5], [3.6, 11.6], [7.2, 11], [10.4, 10.3], [12.8, 8.6], [14.9, 6.6]];
export const CHEMINS = [[[-4.5, -2.6], [-4.6, -4.2], [-4.6, -5.4]], [[-13, .2], [-13.1, -1.2], [-14.6, -3.2]], [[-14.6, -3.2], [-14.2, -4.6], [-12.6, -4.9]], [[-17.4, .7], [-17.4, -1.6]], [[11.4, -.9], [11.6, -2.4], [10.9, -4.8], [9.0, -6.6]], [[14.8, -2.6], [15.4, -3.8]], [[-4.6, -1.2], [-4.6, 1]], [[-4.0, 4.6], [-3.2, 6.4]], [[-5, 5.4], [-6.4, 6.4]], [[.6, 1.2], [1.2, 3.6]], [[1.4, 5.6], [.6, 7.6], [-.4, 8.6]], [[5.6, 3.2], [5.6, 5.4]], [[1.8, 5.6], [4, 7]], [[7.4, 7.2], [8.8, 6.2]], [[11, .9], [10.8, 2.6]], [[16.2, -1], [16, 1.2]], [[12.4, 5], [14, 4.4]], [[10.4, 6.6], [10.3, 8]], [[-15.6, 2.8], [-15.4, 4.4]], [[-16.4, 3.4], [-18, 3.9]], [[-13.2, 6], [-12.2, 5.8]], BORD, [[-6.6, 8.6], [-6.4, 10.3]], [[10.4, 10.2], [10.6, 10.0]], [[15.2, 5.2], [14.9, 6.6]]];
for (const l of CHEMINS) l.boite = [0, 1].flatMap(i => [min(...l.map(p => p[i])) - .9, max(...l.map(p => p[i])) + .9]);
export const surChemin = (x, z) => { let c = 9; for (const l of CHEMINS) { const b = l.boite; if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) c = min(c, distPolyligne(l, x, z)[0]); } return c; };
/* places dallées rondes : [x, z, rayon] */
export const PLACES = [[L.classe[0], L.classe[1] + .3, 2.75], [L.molecules[0], L.molecules[1], 2.3], [L.ph[0], L.ph[1] - 1.5, 2.6], [L.alambics[0], L.alambics[1] + .9, 1.9], [L.electrolyse[0], L.electrolyse[1], 2.1], [L.flammes[0], L.flammes[1], 1.8], [L.savons[0], L.savons[1], 2.2], [L.balance[0], L.balance[1], 1.2]];
export const dansPlace = (x, z) => { let d = 9; for (const [a, b, r] of PLACES) d = min(d, hypot(x - a, z - b) - r); return d; };
export function relief(x, z) {
  let h = 1.9 * exp(-(((x + 9.0) / 1.7) ** 2 + ((z + 10.2) / 1.5) ** 2)); // butte de la source
  h += .55 * exp(-(((x - 12.5) / 5) ** 2 + ((z + 11) / 2.2) ** 2)) + .5 * exp(-(((x + 16) / 4) ** 2 + ((z + 8.5) / 2) ** 2));
  h += .28 * exp(-(((x - 15.5) / 3) ** 2 + ((z - 8.4) / 2) ** 2)) - .12 * lisse(9.5, 13, z);
  return h;
}
