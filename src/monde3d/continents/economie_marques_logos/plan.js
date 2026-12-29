/* LE PLAN DE L'ÎLE, une ville marchande où l'on suit une pièce d'or, du champ au coffre. Au fond, de gauche à droite : le grand coffre et sa piscine, le bas de laine, la bourse dont les colonnes sont un histogramme, le port et son portique.
   Devant : le pré, la chaîne de la laine, le troc, le nuage du banquier, la boulangerie de l'inflation, la rue des enseignes, la mine de monnaie numérique, la réclame. Emplacements [x, z, altitude, rotation].
   Les six étapes de la pièce : 1 le pré, 2 l'usine, 3 le port, 4 la boutique, 5 la bourse, 6 le coffre. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const COFFRE = [-11.9, -7.4, .25, 0], PISCINE = [-12.0, -3.05, .15, 0], PARADIS = [-21.6, -5.4, 3.4, .35], BAS = [-5.3, -6.5, .22, 0], BOURSE = [2.0, -8.2, .28, 0], CORBEILLE = [1.9, -3.7, .16, 0], BASCULE = [6.9, -2.9, .16, -.12],
  PORT = [14.2, -6.4, .18, 0], PORTIQUE = [10.2, -7.0, .18, 0], QUAI = [14.8, -4.1, .18, 0];
export const PRE = [-17.6, 5.4, .22, .3], USINE = [-9.3, 8.9, .16, -.15], TROC = [-12.4, 4.4, .16, .1], MUSEE = [-7.0, 4.8, .15, 0], NUAGE = [-3.0, 2.0, .14, 0], INFLATION = [-.9, 7.2, .16, .12], FUITE = [.4, 11.2, .16, 0], RUE = [8.4, 9.0, .16, 0], TRANCHE = [5.7, 5.0, .15, 0], OIE = [10.1, 3.6, .15, -.15],
  MINE = [18.0, 2.9, .22, -.15], RECLAME = [15.8, 6.2, .18, -.2], DUCK = [17.1, -4.35, .18, -.1], OFFRE = [-18.1, -3.7, .2, .2], CODE = [-8.3, 11.1, .12, -.08];
/* Les boutiques, en arc au bord de l'île : [x, z, rotation] */
export const BOUTIQUES = [[3.6, 9.55, -.06], [5.85, 9.45, .02], [8.1, 9.1, .12], [10.25, 8.45, .22], [12.2, 7.45, .36]];
export const LACS = [{ x: 14.9, z: -6.9, rx: 3.6, rz: 1.75, y: -.04, creux: .9 }], CANAL = [[16.8, -6.7, -.04], [18.6, -6.1, -.05], [20.2, -5.5, -.07], [22.6, -4.7, -.1]];
export const CHEMINS = [ // [points, largeur]
  [[[-12.0, .4], [-12.0, -.6], [-12.0, -1.4]], 2.0], [[[-5.6, -2.4], [-5.5, -3.4], [-5.4, -4.6]], 1.3], [[[1.4, .6], [1.6, -.8], [1.9, -2.2]], 1.9], [[[6.2, 1.9], [6.6, .2], [6.9, -1.6]], 1.2], [[[12.6, -1.0], [12.8, -2.2], [13.0, -3.4]], 1.8], [[[9.0, -5.2], [10.8, -4.4], [13.0, -4.0], [18.0, -4.1]], 1.7],
  [[[-16.6, 1.9], [-17.0, 3.0], [-17.4, 4.4]], 1.2], [[[-12.2, .6], [-12.3, 2.4], [-12.4, 4.2], [-11.6, 6.0], [-10.4, 7.2]], 1.3], [[[-11.8, 5.6], [-9.4, 5.4], [-7.0, 5.4], [-4.8, 5.0], [-3.4, 3.2]], 1.2], [[[-4.6, -2.0], [-3.8, -.4], [-3.0, 1.4], [-2.2, 4.2], [-1.2, 6.0]], 1.3], [[[-1.0, 7.6], [-.4, 9.2], [.4, 10.6]], 1.1],
  [[[1.6, 1.0], [2.0, 3.0], [2.3, 5.4], [2.2, 8.0], [2.6, 10.8], [5.0, 11.2], [8.4, 10.9], [11.2, 10.0], [13.4, 8.6], [14.4, 7.0], [14.6, 4.6], [14.4, 1.6], [14.2, -.6]], 1.35], [[[2.4, 5.2], [5.7, 5.0], [8.6, 4.4], [11.0, 3.8], [14.2, 3.4]], 1.15], [[[14.6, 3.0], [16.2, 3.4], [17.4, 3.8]], 1.0]
].map(([p, l]) => { const q = lisserPoints(p, 20), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b)), oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v);
export function relief(x, z) { return .02 + .4 * (fbm(x * .15 + 6, z * .15 + 2, 2) - .42) + .5 * lisse(-10, -12.6, z) * (.6 + .4 * Math.sin(x * .6)) + .2 * lisse(17, 20, Math.abs(x)); }
export const PLATS = [[-13.4, -7.2, .25, 0, 2.9], [-10.4, -7.2, .25, 0, 2.9], [-13.4, -3.1, .15, 0, 1.9], [-10.8, -3.1, .15, 0, 1.9], [...BAS, 2.1], [-1.4, -8.4, .28, 0, 2.2], [2, -8.4, .28, 0, 2.6], [5.4, -8.4, .28, 0, 2.2], [...CORBEILLE, 1.9], [...BASCULE, 1.6], [...PORTIQUE, 1.8], [13, -4.1, .18, 0, 1.0], [15.4, -4.1, .18, 0, 1.0], [17.4, -4.1, .18, 0, 1.0],
  [...PRE, 1.9], [-13.4, 8.3, .16, 0, 1.5], [-10.6, 8.7, .16, 0, 1.6], [-7.8, 9.1, .16, 0, 1.6], [-5.2, 9.5, .16, 0, 1.5], [...TROC, 1.7], [...MUSEE, 1.6], [...NUAGE, 1.5], [...INFLATION, 1.7], [...FUITE, 1.6], ...BOUTIQUES.map(([x, z]) => [x, z, .16, 0, 1.5]), [8.4, 11, .16, 0, 1.6], [5, 11.4, .16, 0, 1.5], [...TRANCHE, 1.4], [...OIE, 1.4], [...MINE, 1.7], [...RECLAME, 1.5], [...OFFRE, 1.8], [-10.3, 10.9, .12, 0, 1.2], [-8.6, 11.0, .12, 0, 1.2], [-6.9, 11.1, .12, 0, 1.2]
].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.1, reserve: false }));
export function sol(x, z) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .12 * (fbm(x * 2, z * 2, 2) - .5)));
  d = Math.max(d, 1 - lisse(.94, 1.03, oval(x, z, COFFRE[0], -5.6, 4.7, 4.2)), 1 - lisse(.94, 1.03, oval(x, z, BOURSE[0], -7.6, 5.3, 2.7)), rond(x, z, CORBEILLE[0], CORBEILLE[1], 1.9), 1 - lisse(.95, 1.03, oval(x, z, 8.2, 10.3, 6.4, 1.9)), 1 - lisse(.95, 1.03, oval(x, z, 14.6, -4.2, 4.4, 1.0)), rond(x, z, PORTIQUE[0], PORTIQUE[1], 1.7), rond(x, z, NUAGE[0], NUAGE[1], 1.3));
  const terre = Math.max(rond(x, z, PRE[0], PRE[1], 1.7, .6) * .75, .8 * (1 - lisse(.9, 1.05, oval(x + (z - 8.9) * .15, z - (x + 9.3) * .15, USINE[0], USINE[1], 5.6, 1.25))), rond(x, z, MINE[0], MINE[1], 1.7, .5), rond(x, z, FUITE[0], FUITE[1], 1.5, .4) * .7);
  return { dalle: 1.5 * d, terre: terre * (1 - d), roche: 0 };
}
