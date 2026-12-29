/* LE PLAN DE L'ÎLE : une école de magie imaginée pour le jeu. Au fond, de gauche à droite : le lac et son serpent frileux, l'Académie sur son rocher, l'arbre-professeur,
   la cabane à pattes de poule, la chorale des légumes, le Grand Chaudron, la tour des avions de papier. Devant : la ruelle des boutiques, l'arrêt des tapis volants, les cours en plein air,
   le terrain des balais, la clinique des monstres. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const ECOLE = [-7.2, -8.0, 2.2, 0], LAC = [-16.4, -6.9], ARBRE = [1.0, -6.6, .3, 0], CABANE = [5.2, -8.0, .3, 0], CHORALE = [9.0, -4.3, .25, 0], CHAUDRON = [14.0, -7.0, 1.0, 0], CONTROLE = [19.3, -2.6, .3, -.3];
export const CHAPELIER = [-18.1, 4.75, .3, .3], NUAGES = [-14.7, 5.2, .28, .08], FOURNIL = [-11.0, 6.2, .26, -.1], ARRET = [-6.0, 7.3, .2, 0], LEVITE = [-3.4, 10.6, .2, 0], INVISIBLE = [1.4, 11.2, .2, 0], TERRAIN = [5.2, 5.5, .15, 0], MIROIR = [7.5, 11.0, .2, -.05], GENIE = [4.6, 10.9, .2, 0], RHUME = [10.7, 9.3, .22, .05], CLINIQUE = [14.4, 6.4, .25, -.1], MARE = [-9.0, 10.4];
export const RUS = [[-17.4, -6.7, 0], [-19.4, -6.0, 0], [-21.6, -5.4, 0], [-25, -4.8, -.05]];
export const CHEMINS = [
  [[[-7.0, 1.4], [-6.9, -.6], [-6.9, -2.2]], 1.8], [[[-14.2, -.8], [-14.6, 1.4], [-14.6, 3.6], [-14.6, 6.6]], 1.1], [[[-18.6, 6.4], [-16.6, 7.0], [-13.6, 7.6], [-10.6, 8.2]], 1.7], [[[-6.0, 3.0], [-6.0, 5], [-6.0, 6.6]], 1.2], [[[-10.4, 8.2], [-8.6, 8.2], [-7, 7.8]], 1.0], [[[-5, 8.2], [-3.8, 9.0], [-3.4, 10]], .9], [[[-2.4, 10.8], [-1, 11.2], [.6, 11.2]], .9],
  [[[1.0, -1.0], [1.0, -2.6], [1.0, -4.6]], 1.0], [[[5.2, -2.6], [5.2, -4.2], [5.2, -6.0]], 1.0], [[[9.4, -1.2], [9.2, -2.2], [9.0, -3.2]], .9], [[[13.6, 1.0], [13.8, -1.2], [14, -3.6]], 1.4], [[[18.6, .6], [19, -.6], [19.2, -1.6]], .9], [[[5.2, -1.8], [5.2, .4], [5.2, 2.6]], 1.2], [[[12.8, 1.8], [12.6, 3.6], [12.2, 6], [12.4, 8]], 1.1], [[[2.6, 11.4], [4.6, 12.2], [7.4, 12.4], [10.4, 11.2]], .9]
].map(([p, l]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b)), oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v);
export function relief(x, z) {
  let h = .06 + .5 * (fbm(x * .16 + 5, z * .16 + 2, 2) - .42);
  h = Math.max(h, (ECOLE[2] - .25) * lisse(1.16, .9, oval(x, z, ECOLE[0], ECOLE[1], 6.3, 3.9))); h = Math.max(h, CHAUDRON[2] * lisse(1.5, .95, oval(x, z, CHAUDRON[0], CHAUDRON[1], 4.2, 3.3)));
  return h + .7 * lisse(8.5, 11.5, -z) * rond(x, z, 1.5, -11.5, 3, 5);
}
export const PLATS = [[...CABANE, 2.0], [...ARBRE, 1.5], [...CHORALE, 1.4], [...CONTROLE, 1.2], [...CHAPELIER, 1.7], [...NUAGES, 1.5], [...FOURNIL, 1.6], [...ARRET, 1.4], [...LEVITE, 1.5], [...INVISIBLE, 1.6], [...TERRAIN, 3.9], [...MIROIR, 1.2], [...GENIE, 1.3], [...RHUME, 1.3], [...CLINIQUE, 2.4], [CHAUDRON[0], CHAUDRON[1], CHAUDRON[2], 0, 3.0]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.0, reserve: false }));
export function sol(x, z, h, pente) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .16 * (fbm(x * 2, z * 2, 2) - .5)));
  d = Math.max(d, rond(x, z, CHAUDRON[0], CHAUDRON[1], 3.1), rond(x, z, LEVITE[0], LEVITE[1], 1.7) * .9, rond(x, z, GENIE[0], GENIE[1], 1.4), rond(x, z, ARRET[0], ARRET[1], 1.25)); if (z < -3.2) d = Math.max(d, 1 - lisse(.93, 1, oval(x, z, ECOLE[0], ECOLE[1], 6.2, 3.8)));
  const s = 1 - lisse(.93, 1.0, oval(x, z, TERRAIN[0], TERRAIN[1], 3.9, 2.65)), n = fbm(x * .4 + 11, z * .4 + 3, 3);
  return { dalle: 1.5 * d * (1 - s), sable: 1.4 * s, foret: (1 - d) * (1 - s) * (.75 * lisse(.45, .6, n) + .8 * rond(x, z, ARBRE[0], ARBRE[1], 1.6, 1.2) + .8 * lisse(-7, -10, z)), terre: 1.2 * rond(x, z, CHORALE[0], CHORALE[1], 1.5, .5) * (1 - d) + .8 * rond(x, z, CABANE[0], CABANE[1], 1.9, .8) * (1 - d), roche: x < 0 && z < -3 ? .9 * lisse(.9, 1.6, pente) : 0 };
}
