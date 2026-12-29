/* LE PLAN DE L'ÎLE, l'atelier d'un cartographe géant. Au fond, de gauche à droite : la tour des capitales, l'éléphant en ballon, la gare-aéroport du monde, l'étagère aux boules à neige et son chat.
   Devant : l'igloo-ambassade, la carte du monde en relief, le carrefour au feu rouge, les villes jumelles, le marché du monde. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const TOUR = [-13.2, -5.9, .2, 0], GARE = [1.6, -7.9, .22, 0], ETAGERE = [13.4, -7.4, .25, -.1], CARTE = [-5.6, 5.85, .12, 0], IGLOO = [-16.4, 5.9, .3, .25], FEU = [4.9, 6.5, .14, 0], MARCHE = [14.4, 4.2, .2, 0], VILLES = [8.6, 10.6, .2, 0], BALLON = [-5.4, -8.2, .3, 0], PISTE = [6.9, -2.75, .16, 0];
export const RUISSEAU = [[-10.5, 10.6, .02], [-10.5, 11.4, 0], [-10.7, 12.4, -.02], [-11, 15, -.06]];
export const CHEMINS = [ // [points, largeur]
  [[[-13.2, .9], [-13.2, -.2], [-13.2, -1.4]], 1.7], [[[-1.6, -1.6], [-1.2, -2.6], [-.6, -3.6]], 1.4], [[[7.6, 1.0], [7.4, -.6], [6.6, -2.0], [5.4, -3.2]], 1.3], [[[13.0, -1.6], [13.1, -3], [13.3, -5.2]], 1.6],
  [[[2.9, 2.2], [2.6, 3.6], [2.4, 5.2], [2.0, 7.4], [1.8, 9.4], [.6, 11.2]], 1.15], [[[13.9, -.6], [14, .8], [14.2, 2.2]], 1.6], [[[8.2, 2.8], [8.6, 4.4], [8.8, 6.6], [8.7, 8.8]], 1.05], [[[-14.6, 2.6], [-15.3, 3.4], [-15.8, 4.2]], 1.1], [[[2.0, 10.2], [4.4, 11.0], [7.0, 11.0]], .95], [[[10.2, 9.6], [12.4, 8.4], [13.8, 6.8]], .95], [[[-12.6, 9.9], [-10.5, 11.1], [-7.6, 11.4], [-3.4, 11.3], [.2, 11.2]], .95]
].map(([p, l]) => { const q = lisserPoints(p, 14), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
/* La rue du carrefour : en diagonale devant la route, de gauche à droite */
export const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b)), oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v), boite = (x, z, a, b, c, d, m) => Math.min(lisse(a - m, a, x), 1 - lisse(b, b + m, x), lisse(c - m, c, z), 1 - lisse(d, d + m, z));
export function relief(x, z) { return .02 + .5 * (fbm(x * .15 + 4, z * .15 + 9, 2) - .42) + .8 * lisse(-9.6, -12.4, z) * (.6 + .4 * Math.sin(x * .5)) + .35 * lisse(16, 19, Math.abs(x)); }
export const PLATS = [[...TOUR, 4.7], [...GARE, 4.6], [-2.4, -6.6, .22, 0, 2.4], [5.6, -6.6, .22, 0, 2.4], [...ETAGERE, 4.3], [-9.4, 5.4, .12, 0, 3.9], [-5.6, 5.85, .12, 0, 4.4], [-1.8, 5.9, .12, 0, 3.9], [...IGLOO, 2.3], [...FEU, 3], [...MARCHE, 3.9], [...VILLES, 2], [13.7, 9.1, .2, 0, 1.6], [...PISTE, 2]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.1, reserve: false }));
export function sol(x, z, h, pente) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .12 * (fbm(x * 2, z * 2, 2) - .5)));
  d = Math.max(d, rond(x, z, TOUR[0], TOUR[1], 4.75), 1 - lisse(.95, 1.03, oval(x, z, GARE[0] + .3, -5.6, 5.4, 3.0)), 1 - lisse(.94, 1.02, oval(x, z, MARCHE[0], MARCHE[1], 4.5, 3.3)), rond(x, z, VILLES[0], VILLES[1], 1.9));
  const neige = rond(x, z, IGLOO[0], IGLOO[1], 2.5, .6), pi = 1 - lisse(.9, 1.05, oval(x, z, PISTE[0], PISTE[1], 2.5, 1.9));
  return { dalle: 1.5 * d * (1 - neige), neige: 1.7 * neige, terre: .5 * pi * (1 - d), roche: 0 };
}
