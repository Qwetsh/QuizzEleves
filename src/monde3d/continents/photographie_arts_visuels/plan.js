/* LE PLAN DE L'ÎLE, un monde traversé par la lumière. La route ondule à l'envers des autres îles (amplitude négative) : elle s'avance à gauche au milieu et laisse la place à la colline du labo à droite.
   Au fond, de gauche à droite : le salon des photos ratées, le studio, la clairière de l'affût, le grand appareil, la photo de classe, la colline du laboratoire, la mariée et son chien.
   Devant : la vieille photo sépia, les jouets d'optique, les trois collines et le lac, le prisme, la rue des illusions, la plage de trois mètres carrés, les trois manèges de l'exposition. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const RATES = [-18.4, -4.5, .3, .16], STUDIO = [-13.1, -7.3, .22, .1], AFFUT = [-8.1, -4.4, .3, 0], APPAREIL = [-1.2, -6.9, .2, 0], CLASSE = [6.95, -6.55, .25, .04], LABO = [12.7, -7.8, 2.5, 0], NOCE = [18.9, -2.2, .3, -.35];
export const BACS = [[9.9, -4.0, 1.55, .14], [12.9, -3.35, .95, 0], [15.9, -3.9, .42, -.16]];
export const SEPIA_ = [-15.9, 4.5, .24, .1], JOUETS = [-9.2, 7.3, .2, 0], LAC = [-2.7, 8.7, .02, 0], CADRE = [-2.6, 11.7, .2, 0], PRISME = [3.45, 3.0, .2, 0], RUE = [4.3, 7.7, .18, 0], TRIBARRE = [8.0, 9.6, .2, 0], PLAGE = [10.6, 10.0, .2, -.2], DISPARU = [-13.6, 9.0, .22, .3], AUTRUCHE = [19.2, 4.5, .28, -.3], STATUE = [-5.5, -1.35, .3, .1];
export const MANEGES = [[12.0, 5.9, .2, 0], [16.3, 5.9, .24, 0], [14.2, 8.9, .2, 0]], COLLINES = [[-5.0, 6.2, 1.05, 1.5], [-2.7, 5.3, 1.75, 1.45], [-.4, 6.0, 1.25, 1.45]];
export const RUISSEAU = [[-4.3, 9.3, .0], [-4.9, 10.8, -.03], [-5.1, 12.2, -.06], [-5.4, 15, -.1]];
/* Axe de la route */
export const zRoute = x => -2.3 * Math.sin(x / 22 * 2 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
export const CHEMINS = [ // [points, largeur]
  [[[-13.4, -.6], [-13.3, -2.2], [-13.1, -4.6]], 1.5], [[[-16.4, -2.6], [-17.6, -2.9], [-18.6, -3.0]], 1.1], [[[-1.6, 1.0], [-1.3, -.8], [-1.2, -4.2]], 1.8], [[[5.4, -2.6], [6.0, -4.0], [6.6, -5.6]], 1.3], [[[10.6, .2], [9.6, -1.0], [7.4, -2.8], [7.2, -4.6], [8.2, -6.0], [9.4, -7.0], [11.2, -6.4]], 1.0], [[[18.0, 1.4], [18.5, .2], [18.7, -1.2]], 1.2],
  [[[-12.4, 1.0], [-12.0, 3.0], [-11.6, 5.2]], 1.2], [[[-11.4, 10.0], [-8.6, 10.9], [-5.4, 11.5], [-2.6, 12.4], [.6, 11.6], [2.4, 10.4]], 1.0], [[[1.2, -.2], [1.5, 2.6], [1.6, 5.2], [2.0, 8.6]], 1.1], [[[10.7, .3], [10.6, 2.6], [10.2, 5.6], [9.2, 7.6]], 1.0], [[[14.2, 2.2], [14.2, 4.0], [14.1, 6.4]], 1.4]
].map(([p, l]) => { const q = lisserPoints(p, 14), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b)), oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v);
export function relief(x, z) {
  let h = .04 + .4 * (fbm(x * .16 + 4, z * .16 + 9, 2) - .42) + .7 * lisse(-9.8, -12.6, z) * (.6 + .4 * Math.sin(x * .6)) + .3 * lisse(17, 20, Math.abs(x));
  h += 2.3 * lisse(1.35, .55, oval(x, z, LABO[0] + .2, LABO[1], 5.2, 3.9)); // la colline du labo
  return h;
}
export const PLATS = [[...RATES, 1.7], [...STUDIO, 3.2], [...AFFUT, 1.6], [APPAREIL[0] - 2.8, APPAREIL[1], .2, 0, 2.9], [APPAREIL[0] + 2.8, APPAREIL[1], .2, 0, 2.9], [APPAREIL[0], APPAREIL[1] + 1, .2, 0, 3], [...CLASSE, 2.1], [LABO[0] - 1.6, LABO[1], 2.5, 0, 2.2], [LABO[0] + 1.6, LABO[1], 2.5, 0, 2.2], [...NOCE, 1.5], ...BACS.map(([x, z, h]) => [x, z, h - .28, 0, 1.45]),
  [...SEPIA_, 2.9], [...JOUETS, 3.1], [...CADRE, 1.1], [...PRISME, 1.4], [6.8, 4.2, .2, 0, 2.0], [...RUE, 2.3], [4.3, 10.2, .18, 0, 2.2], [...TRIBARRE, 1.2], [...PLAGE, 1.4], [...DISPARU, 1.4], [...AUTRUCHE, 1.3], [...STATUE, .9], ...MANEGES.map(m => [...m, 1.6]), [.9, 9.4, .16, 0, 1.2], [1.25, 7.0, .18, 0, .9], [1.6, 12.2, .2, 0, 1.0], [17.2, -7.2, 1.7, 0, 1.0]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: .9, reserve: false }));
export function sol(x, z) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .12 * (fbm(x * 2, z * 2, 2) - .5)));
  d = Math.max(d, 1 - lisse(.95, 1.03, oval(x, z, APPAREIL[0], -5.0, 6.9, 2.6)), rond(x, z, JOUETS[0], JOUETS[1], 2.7), ...MANEGES.map(m => rond(x, z, m[0], m[1], 1.62)), rond(x, z, STATUE[0], STATUE[1], .85), rond(x, z, RATES[0], RATES[1] + .9, 1.5));
  const cour = 1 - lisse(.93, 1.05, oval(x, z, CLASSE[0], CLASSE[1] + .5, 2.5, 2.2)), s = rond(x, z, DISPARU[0], DISPARU[1], 1.1, .5), lab = lisse(1.25, .8, oval(x, z, LABO[0], LABO[1] + 1.6, 5.2, 4.4));
  return { dalle: 1.5 * d, sable: .9 * cour * (1 - d) + .4 * s, roche: .55 * lab * (1 - d), terre: .25 * lab * (1 - d) };
}
