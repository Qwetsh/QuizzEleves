/* LE PLAN DE L'ÎLE. Au fond, de gauche à droite : la colline aux drapeaux et son grand mât (phare), l'atelier des tisserandes à la bobine géante, la citadelle des blasons au heaume (second repère).
   Devant : le port aux signaux et son phare, la place des symboles, le tournoi des chevaux de bois. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const COLLINE = [-13.3, -6.1, 0, 0], ATELIER = [-.6, -7.9, .25, 0], CITADELLE = [12.6, -7.4, .4, -.06], PORT = [-7.0, 6.7, 0, 0], PLACE = [3.9, 7.5, .16, 0], TOURNOI = [14, 3.9, .16, 0], LUNE = [-5.6, -9.4, 6.6, 0];
/* --- La colline : quatre terrasses en ellipse, plus ronde devant que derrière --- */
export const RX = 5.4, RZ = 5.1, RZA = 4.1, ETAGES = [[.8, 1.25], [.62, 2.2], [.44, 3.15], [.27, 4.1]], PIED = .3;
export const surColline = (x, z) => Math.hypot((x - COLLINE[0]) / RX, (z - COLLINE[1]) / (z > COLLINE[1] ? RZ : RZA));
/* --- Le bassin du port et son trop-plein --- */
export const LAC = { x: PORT[0], z: PORT[1], rx: 5.2, rz: 3.0, y: -.12, creux: .9 }, RUISSEAU = [[-7.4, 9.2, -.12], [-7.8, 10.6, -.14], [-8.3, 12.0, -.17], [-8.9, 14.8, -.22]];
export const CHEMINS = [ // [points, largeur]
  [[[-13.4, 1.0], [-13.5, 0], [-13.4, -1.5]], 1.5], [[[-3.4, -1.7], [-2.6, -3.2], [-1.6, -4.8]], 1.4], [[[11.0, .2], [11.8, -1.6], [12.4, -3.6]], 1.6], [[[4.4, 2.3], [4.3, 3.6], [4.1, 5.0]], 1.5], [[[13.4, -1.2], [13.6, .2], [13.8, 1.8]], 1.4],
  [[[-3.8, -1.8], [-3.4, .2], [-3.0, 2.2], [-1.8, 4.2], [-.8, 6.4], [.6, 7.6]], 1.1], [[[6.6, 8.2], [8.6, 7.6], [10.6, 7.0]], 1.1], [[[-14.6, 1.8], [-14.4, 3.6], [-13.6, 5.4], [-12.9, 7.2]], 1.05], [[[1.0, 9.4], [-1.6, 10.6], [-4.6, 11.0], [-6.4, 11.1]], 1.0]
].map(([p, l]) => { const q = lisserPoints(p, 14), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b)), oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v);
export function relief(x, z) {
  const q = surColline(x, z); let h = .02 + .5 * (fbm(x * .15 + 4, z * .15 + 9, 2) - .42) + .3 * lisse(16, 19, Math.abs(x)); if (q < 1.3) { h += (PIED - h) * (1 - lisse(1, 1.25, q)); let b = PIED; for (const [r, y] of ETAGES) { h += (y - b) * (1 - lisse(r - .035, r + .012, q)); b = y; } } return h;
}
export const PLATS = [[...ATELIER, 3.4], [2.6, -6.6, .25, 0, 2.4], [...CITADELLE, 4.4], [9.4, -5.6, .4, 0, 2], [15.6, -5.6, .4, 0, 2], [...PLACE, 3.4], [11.4, 3.6, .16, 0, 2.6], [14.4, 3.7, .16, 0, 2.8], [17, 4, .16, 0, 2.2], [-12.9, 8.5, .35, 0, 1.4], [-1.2, 5.4, .16, 0, 1.6], [4.8, -2.4, .16, 0, 2.6]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.1, reserve: false }));
export function sol(x, z, h, pente) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .12 * (fbm(x * 2, z * 2, 2) - .5)));
  const lac = oval(x, z, LAC.x, LAC.z, LAC.rx, LAC.rz), q = surColline(x, z);
  d = Math.max(d, rond(x, z, PLACE[0], PLACE[1], 3.3), rond(x, z, CITADELLE[0], CITADELLE[1] + .4, 4.4, .5), 1 - lisse(.94, 1.02, oval(x, z, ATELIER[0] + .4, ATELIER[1] + 1.6, 4.2, 2.6)), (lisse(1.0, 1.04, lac) - lisse(1.26, 1.32, lac)) * lisse(9.6, 8.8, z), .9 * (1 - lisse(.17, .2, q)));
  const lice = 1 - lisse(.93, 1.02, Math.max(Math.abs(x - TOURNOI[0]) / 5.2, Math.abs(z - TOURNOI[1] + .1) / 1.75));
  return { dalle: 1.5 * d * (1 - lice), sable: 1.6 * lice, terre: 0, roche: 0 };
}
/* Axe de la route */
export const zRoute = x => 2.3 * Math.sin(x / 22 * 2 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
