/* LE PLAN DE L'ÎLE : un samedi soir à la télé. Au fond, de gauche à droite : les gradins du public, le grand jeu de la roue dans son téléviseur géant (le phare), la météo, les fauteuils et le chanteur de salle de bains,
   le mot à trouver et sa grille, le fort en pleine mer. Devant : l'île des aventuriers et son conseil, le journal, le fauteuil des millions, la cuisine, la villa de la télé-réalité, la danse, le tapis rouge, le camion-laboratoire, le téléachat, l'arène de la vachette. [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const PLATEAU = [-6.6, -7.5, .3, 0], PUBLIC = [-15.2, -5.7, .3, 1.12], METEO = [-1.6, -2.75, .22, -.08], FAUTEUILS = [2.7, -8.1, .3, 0], LOTO = [6.0, -4.8, .25, 0], FORT = [13.6, -7.3, .48, 0], MER = [13.2, -6.6];
export const LAGON = [-16.7, 5.5], CABANE = [-18.0, 2.5, .3, .35], CAMP = [-13.6, 4.4, .22, 0], CONSEIL = [-12.2, 8.2, .2, .2], JOURNAL = [-8.9, 5.4, .2, 0], MILLIONS = [-8.9, 9.6, .2, 0], CUISINE = [-4.3, 6.8, .2, 0], VILLA = [-3.6, 10.6, .2, 0], DANSE = [2.7, 2.6, .2, 0], TAPIS = [4.7, 7.9, .2, 0], LABO = [9.9, 3.5, .2, -.1], ACHAT = [11.1, 9.3, .2, -.12], ARENE = [14.8, 6.1, .22, 0], CIRE = [17.75, 3.4, .22, -.3], GRUE = [-11.4, -2.9, .25, -.35], LOGE = [17.6, -1.75, .32, -.12], DOUBLURE = [-12.7, 10.2, .18, .1], TOTEM = [-15.0, 2.3, .22, .15], GRILLE = [6.7, -6.35, -.06];
export const RUS = [[[-17.6, 5.6, 0], [-19.4, 5.9, 0], [-22.5, 6.4, 0]], [[17.8, -6.8, .46], [19.6, -6.4, .4], [22.8, -6.2, .3]]];
export const CHEMINS = [
  [[[-6.6, 1.8], [-6.6, 0], [-6.6, -3.0]], 2.2], [[[-13.2, -3.6], [-10.6, -2.6], [-7.6, -1.6]], 1.2], [[[-6, -1.6], [-4, -1.9], [-2.6, -1.8]], 1.0], [[[2.7, -1.6], [2.7, -3], [2.7, -5]], 1.4], [[[2.9, -3.6], [4.8, -4.0], [6.4, -3.8]], .9], [[[11.0, .2], [11.2, -1.4], [11.6, -2.6]], 1.1],
  [[[-12.6, -.6], [-12.4, 1.4], [-12.0, 3.4], [-11.2, 5.4], [-10.4, 7.4]], 1.0], [[[-10.4, 7.4], [-7.6, 7.9], [-5, 8.6], [-1.6, 8.8]], 1.1], [[[-7.2, 2.4], [-7.0, 4.4], [-6.6, 6.6], [-6.4, 8.0]], 1.0], [[[.4, 0], [.2, 2.4], [-.4, 5], [-.8, 7.4], [-1.4, 9.4]], 1.2], [[[7.2, -2.0], [7.0, .4], [7.0, 2.6], [7.4, 4.6]], 1.1], [[[17.0, 1.4], [17.3, .2], [17.5, -1.0]], 1.0], [[[8.6, 5.4], [10.4, 5.9], [12, 6.4]], .9], [[[9.4, 6.0], [9.8, 7.4], [10.6, 8.4]], .9], [[[17.4, 1.9], [17.8, 2.6], [18.2, 3.4]], .9]
].map(([p, l]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b)), oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v);
export function relief(x, z) {
  let h = .08 + .5 * (fbm(x * .16 + 3, z * .16 + 8, 2) - .42);
  h = Math.max(h, .62 * lisse(1.5, 1.08, oval(x, z, MER[0], MER[1], 5.9, 4.1)));
  return h + .8 * lisse(8.5, 11.5, -z) * rond(x, z, .5, -12, 2.4, 3.5) + .35 * rond(x, z, 19.8, -2.6, 1.2, 1.6);
}
export const PLATS = [[...PLATEAU, 5.0], [...PUBLIC, 2.7], [...METEO, 1.6], [...FAUTEUILS, 2.6], [...LOTO, 1.4], [...CABANE, 1.3], [...CAMP, 1.5], [...CONSEIL, 1.4], [...JOURNAL, 1.7], [...MILLIONS, 1.6], [...CUISINE, 1.8], [...VILLA, 2.2], [...DANSE, 1.8], [...TAPIS, 4.2], [...LABO, 1.7], [...ACHAT, 1.5], [...ARENE, 2.8], [...CIRE, 1.3], [LOTO[0] + 1.25, LOTO[1] + 1.05, .25, 0, 1.35], [...GRUE, 1.1], [...LOGE, 1.4], [...DOUBLURE, 1.0]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.0, reserve: false }));
export function sol(x, z, h, pente) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .16 * (fbm(x * 2, z * 2, 2) - .5)));
  d = Math.max(d, rond(x, z, LOTO[0], LOTO[1], 1.2), rond(x, z, CUISINE[0], CUISINE[1], 1.7), rond(x, z, CONSEIL[0], CONSEIL[1], 1.1), 1 - lisse(.95, 1.02, oval(x, z, TAPIS[0], TAPIS[1] - .2, 4.6, 3.1)), 1 - lisse(.95, 1.02, oval(x, z, PLATEAU[0], PLATEAU[1] + .6, 5.6, 4.2)), 1 - lisse(.95, 1.04, oval(x, z, TAPIS[0] - .2, TAPIS[1] + 2.75, 5.3, 1.05)));
  const n = fbm(x * .4 + 11, z * .4 + 3, 3), s = Math.max(1 - lisse(.9, 1.12, oval(x, z, -16.2, 4.7, 5.1, 3.9) + .16 * (n - .5)), rond(x, z, ARENE[0], ARENE[1], 2.5, .15), .9 * (1 - lisse(1.0, 1.2, oval(x, z, MER[0], MER[1], 5.9, 4.1))));
  return { dalle: 1.5 * d * (1 - .6 * s), sable: 1.6 * s * (1 - d * .5), foret: (1 - d) * (1 - s) * (.85 * lisse(.44, .58, n) + .5 * lisse(-8.5, -11, z)), terre: 0, roche: z < -3 ? .8 * lisse(.9, 1.6, pente) : 0 };
}
