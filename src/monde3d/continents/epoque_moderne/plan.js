/* LE PLAN DE L'ÎLE « Époque moderne » : emplacements [x, z, rotation], chemins, relief, sols. Tout ce qui se place se lit ici.
   L'axe du palais (x = -5,5) passe la grille dorée, coupe la route et devient l'allée centrale du jardin. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const AXE = -5.5, COUR = .5, BUTTE = 2.1; // axe du palais et du jardin ; hauteur de la cour ; hauteur de la terrasse du savant
export const L = { palais: [AXE, -9.2, 0], jardin: [AXE, 6.1, 0], imprimerie: [4.65, -1.9, 0], observatoire: [4.7, -9, 0], port: [14.5, -6.6, -2.27], phare: [18.7, -7.35, 0], moulin: [-16.35, -4.9, 0], montgolfiere: [-19.1, -2.6, 0], inventeur: [-18.2, 4.85, .06], vis: [-16.35, 6.15, 0], aile: [-19.35, 6.05, .3], labyrinthe: [15.45, 8.65, 0], chaise: [8.35, 6.15, -.5], theatre: [5, 6.7, 0], cartographe: [11.7, 4.5, 0], encyclopedie: [11, 9.2, 0], amerique: [17.1, 3.7, -.12] };
export const RIVIERE = [[-14.7, -9.4, 2.75], [-14.5, -8.2, 2.68], [-14.3, -7, 2.5], [-14.1, -5.9, .5], [-14, -4.6, .1], [-13.9, -2.8, .04], [-13.9, -.8, 0], [-13.9, 1.5, 0], [-14, 3.8, 0], [-14.2, 6, -.03], [-14.4, 8.2, -.08], [-14.6, 10.4, -.14]];
export const CHENAL = [[14.6, -6.6, -.06], [16.6, -6, -.06], [18.6, -4.95, -.08], [20.3, -4.4, -.1], [22.6, -3.8, -.16]];
export const BASSIN = { x: 14.4, z: -6.75, rx: 4.9, rz: 3.15, y: -.02, creux: 1.2 };
export const routeZ = x => 2.3 * Math.sin(x / 22 * Math.PI * 2) * (1 - .55 * Math.abs(x / 22) ** 4);
export const CHEMINS = [ // [points, largeur]
  [[[AXE, -2.3], [AXE, -4.6]], 2.6], [[[AXE, -2.3], [AXE, .9]], 2.2], [[[.3, 6.1], [1.6, 6.4], [2.6, 7.6], [3.2, 9.3]], 1.1],
  [[[8.7, 1.5], [8.6, -1.2], [8.1, -3.1], [7.3, -4.3]], 1.2], [[[11, 0], [11.1, -1.8], [11.6, -3.2]], 1.5], [[[11.4, -.2], [11.7, 1.4], [11.7, 3]], 1.4],
  [[[17.2, -1.9], [17.1, -.2], [17, 1.6]], 1.4], [[[7, 9.4], [9, 8.4], [11, 7.2], [13, 6.9], [14.4, 7.2]], 1.1], [[[12.6, 6.9], [14, 6.1], [15, 5.4]], 1], [[[-16.3, 1.9], [-16.2, 3.4], [-16.3, 5]], 1.2],
  [[[-16.4, 6.4], [-16.2, 7.3], [-15.8, 7.85]], 1.05], [[[-13, 7.85], [-12, 7.1], [-11.2, 6.1]], 1.05], [[[-17.4, 1.7], [-17.2, 0], [-17, -1.8], [-16.6, -3]], 1.2] ].map(([p, l]) => ({ p: lisserPoints(p, 12), l }));
/* Allée de sable au bord avant : du belvédère du jardin au jeu de quilles */
export const ALLEE = lisserPoints([[-3.9, 11.75], [-2.2, 12.1], [-.2, 12.72], [2, 13.2], [4.6, 13.36], [6.6, 13.1], [7.7, 12.6]], 18);
export const PLACES = [[...L.theatre.slice(0, 2), 2.5], [5, 9.3, 1.7], [...L.cartographe.slice(0, 2), 2.1], [...L.encyclopedie.slice(0, 2), 2.1], [...L.montgolfiere.slice(0, 2), 1.7], [...L.labyrinthe.slice(0, 2), 1.75]];
export const boite = (x, z, a, b, c, d, m) => Math.min(lisse(a - m, a, x), 1 - lisse(b, b + m, x), lisse(c - m, c, z), 1 - lisse(d, d + m, z));
export function relief(x, z) {
  const plat = Math.max(boite(x, z, -11.6, .8, -4.4, 11.4, 1), boite(x, z, 1.6, 8, -4.2, 1.5, 1), boite(x, z, 9.6, 18.8, -4.6, -2, 1), boite(x, z, 2, 17.6, 3, 11, 1), boite(x, z, 14.4, 19.4, 1, 6.6, 1), boite(x, z, -20.4, -15.8, 3.2, 8.4, 1), boite(x, z, -21, -17.4, -4.4, -.6, 1), boite(x, z, -18, -15, -6.6, -2.6, 1));
  const source = 2.7 * Math.exp(-((((x + 15) / 2.5) ** 2 + ((z + 9.2) / 2.5) ** 2) ** 2)), fond = .5 * lisse(-9, -12, z) * (1 - plat);
  const cour = COUR * boite(x, z, -11.7, .7, -30, -4.9, .25), butte = BUTTE * (1 - lisse(2.9, 3.5, Math.hypot(x - L.observatoire[0], (z - L.observatoire[1]) * .95)));
  return Math.max(.6 * (fbm(x * .14 + 2, z * .14 + 5) - .4) * (1 - plat) + fond + source * (1 - plat), cour, butte) + .02;
}
export function sol(x, z) {
  let d = 0; for (const { p, l } of CHEMINS) if (Math.abs(p[6][0] - x) < 6 && Math.abs(p[6][1] - z) < 6) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0]));
  for (const [a, b, r] of PLACES) d = Math.max(d, 1 - lisse(r - .1, r + .12, Math.hypot(x - a, z - b)));
  d = Math.max(d, boite(x, z, -11.6, .6, -12.6, -4.6, .1), boite(x, z, 10, 19, -4.4, -3, .15), boite(x, z, -19.8, -16.5, 3.9, 6.1, .15));
  const jardin = boite(x, z, -11.2, .2, .7, 11.1, .12) * (1 - d), terre = boite(x, z, 14.8, 19.1, 2.2, 6.4, .2);
  const bv = Math.hypot((x + 5.5) / 2.2, (z - 11.2) / 1.3), allee = x > -8.2 && x < 8.6 && z > 11 ? Math.max(1 - lisse(.4, .6, distPolyligne(ALLEE, x, z)[0]), z > 11.2 ? 1 - lisse(.95, 1.08, bv) : 0) : 0;
  return { sable: Math.max(jardin, allee) * 1.6, dalle: d * 1.5, terre: terre * .6 * (1 - d), foret: .5 * lisse(-8, -11, z) * (1 - d) };
}
