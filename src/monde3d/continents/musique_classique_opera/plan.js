/* LE PLAN DE L'ÎLE : le soir de première. Emplacements [x, z, altitude, rotation].
   Au fond, de gauche à droite : l'opéra en coupe (phare), la harpe géante et l'hôtel des compositeurs, le grand orgue-montagne (second repère). Devant : le carnaval des animaux, l'orchestre symphonique, les petites scènes du milieu, le lac aux cygnes. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const OPERA = [-10.9, -6.7, .5, .04], HARPE = [-3.0, -7.2, .45, .1], SALON = [2.6, -9.0, .5, -.03], PIANO = [.5, -4.6, .4, 0], BRODERIE = [4.9, -3.2, .3, 0], ORGUE = [13.0, -7.7, .5, -.12],
  ORCHESTRE = [-5.3, 8.0, .16, 0], PUBLIC = [-5.6, 11.5, .16, 0], CARNAVAL = [-16.2, 5.9, .2, .22], PIERRE = [-12.0, 9.5, .18, .15], LAC = [13.9, 5.5, .0, 0], BALAIS = [11.9, 9.7, .16, 0], LUNE = [19.0, 3.7, .24, -.35],
  CANONS = [1.9, 10.3, .16, 0], BUFFET = [2.3, 6.2, .15, 0], BARBIER = [6.9, 6.6, .15, -.1], WALKYRIES = [7.0, 10.4, .15, 0], SINGE = [18.9, -4.6, .45, -.3], VIOLON = [-18.8, -2.3, .4, .35];
export const BASSIN = { x: 13.9, z: 5.5, rx: 3.9, rz: 2.4, y: .02, creux: .75 }, RUISSEAU = [[15.3, 7.0, 0], [15.9, 8.0, -.02], [16.4, 9.0, -.05], [17.0, 10.6, -.1]];
export const CHEMINS = [ // [points, largeur]
  [[[-11, -.4], [-11, -1.6], [-11, -3]], 2.4], [[[-.7, -.6], [-.3, -2], [.1, -3.4]], 1.4], [[[11.4, -.6], [12.1, -2], [12.7, -3.6]], 1.5], [[[-3, -1], [-1.9, .6], [-1.0, 2.6], [-.7, 5], [-.8, 8.2]], 1.15], [[[-10.7, .6], [-10.5, 3], [-10, 6.6]], 1.15],
  [[[-1, 8.2], [.8, 8.3], [3, 8.3], [5.6, 8.4], [8.2, 8.5]], 1.05], [[[5, 3], [4.8, 4.6], [4.7, 6.4], [4.8, 8.2]], 1.15], [[[10.4, .8], [10.9, 1.9], [11.3, 2.8]], 1.2], [[[8.2, 8.5], [9.6, 9], [11.4, 9.6]], 1], [[[-15.3, 2.4], [-15.6, 3.4], [-15.8, 4.4]], 1.4],
  [[[-9.9, 6.8], [-10.6, 8], [-11.4, 8.8]], .95], [[[-3.3, -2.4], [-3.2, -3.8], [-3, -5.4]], 1], [[[18, -2.2], [18.5, -3], [18.8, -3.8]], 1], [[[-18.4, .8], [-18.6, -.4], [-18.7, -1.4]], 1], [[[4.7, .8], [4.8, -.6], [4.9, -1.6]], 1.1], [[[-9.4, 9.6], [-7.6, 10.4], [-3.4, 10.4], [-1.6, 9.4], [-1, 8.4]], 1]
].map(([p, l]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const zRoute = x => 2.3 * Math.sin(x / 22 * 2 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
export const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b)), oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v), carre = (x, z, a, b, u, v, m = .25) => (1 - lisse(u, u + m, Math.abs(x - a))) * (1 - lisse(v, v + m, Math.abs(z - b)));
export const relief = (x, z) => .05 + .45 * (fbm(x * .15 + 4, z * .15 + 9, 2) - .42) + .5 * lisse(-8, -12, z) + .5 * lisse(8.5, 13, x) * lisse(-4, -9, z) + .25 * lisse(17, 20, Math.abs(x));
export const PLATS = [[...OPERA, 3.4], [-14.6, -6.3, .5, 0, 3], [-7.4, -6.9, .5, 0, 3], [-11, -4.6, .5, 0, 2.6], [...HARPE, 1.7], [...SALON, 3], [.6, -8.4, .5, 0, 2.4], [4.8, -8.5, .5, 0, 2.4], [...PIANO, 1.8], [3.4, -3.2, .3, 0, 1.4], [4.9, -3.2, .3, 0, 1.5], [6.4, -3.2, .3, 0, 1.4], [...ORGUE, 3.4], [12.6, -4.6, .45, 0, 2], [15.4, -5.4, .45, 0, 1.7],
  [-5.3, 5.2, .16, 0, 3.9], [-5.3, 8.4, .16, 0, 3], [-7.8, 7, .16, 0, 2.4], [-2.8, 7, .16, 0, 2.4], [...PUBLIC, 1.6], [-7.4, 11, .16, 0, 1.2], [-3.4, 11.2, .16, 0, 1.2], [...CARNAVAL, 2.9], [...PIERRE, 1.8], [...BALAIS, 1.9], [...LUNE, 1.2], [...CANONS, 2], [...BUFFET, 1.6], [...BARBIER, 1.8], [...WALKYRIES, 2], [...SINGE, 1.3], [...VIOLON, 1.3]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.0, reserve: false }));
export function sol(x, z) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .12 * (fbm(x * 2, z * 2, 2) - .5)));
  d = Math.max(d, carre(x, z, -11, -4.9, 5.2, 1.3), rond(x, z, HARPE[0], HARPE[1], 1.5), carre(x, z, 1.6, -5.9, 3.6, 1.0), carre(x, z, .3, -4.4, 1.5, 1.3), rond(x, z, 12.7, -4.2, 1.5), rond(x, z, BUFFET[0], BUFFET[1], 1.25), rond(x, z, BARBIER[0], BARBIER[1], 1.5), rond(x, z, VIOLON[0], VIOLON[1], .9), rond(x, z, SINGE[0], SINGE[1], 1), 1 - lisse(.95, 1.03, oval(x, z, CARNAVAL[0], CARNAVAL[1], 2.6, 1.9)));
  /* gravier doré : autour de la clé brodée, et sous les canons */
  const s = Math.max(carre(x, z, BRODERIE[0], BRODERIE[1], 2.45, 1.3, .08), rond(x, z, CANONS[0], CANONS[1], 1.5)) * (1 - d);
  /* sous-bois sombre au pied de la montagne */
  const f = .9 * lisse(9.4, 11.4, x) * lisse(-4.8, -6.4, z);
  return { dalle: 1.5 * d, sable: 1.3 * s, foret: f * (1 - d), roche: 0 };
}
export const CITROUILLE = [-14.3, -1.35, .32, .12], PANTOUFLE = [-8.9, -1.7, .3, .3], FILET = [-9.6, 11.9, .15, 0], ECHARPE = [[-7.12, .42, 11.9], [-7.0, .14, 12.3], [-7.35, .1, 12.8], [-7.05, .1, 13.25], [-7.2, -.15, 13.75], [-7.15, -1.4, 13.95], [-7.3, -3.2, 13.9]];
