/* LE PLAN DE L'ÎLE. Au fond, de gauche à droite : maison des jeux, bonhomme de buis, cités en tuiles, planète, marcheurs et ferme.
   Devant : volière et échecs, île aux hexagones et sa rivière, arche de cartes, table des trains, quartier des zombies, tour à dés.
   Emplacements [x, z, altitude, rotation], chemins, relief et sols : tout ce qui se place se lit ici. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const PLANETE = [-.3, -7.9, .15, 0], THERMO = [6.75, -6.7, .15, -.1], PLATEAU = [3.7, -2.3, .12, -.1], MARCHEUR = [11.2, -7.0, .2, -.26], FERME = [17.0, -6.7, .45, -.35], PETIT = [19.4, -4.3, .4, -.5];
export const CITES = [-9.9, -7.6, .14, 0], BUIS = [-14.9, -7.9, .35, .16], CAFE = [-18.3, -4.6, .2, .3], PLACE = [-14.05, -2.55, .12, 0];
export const HEXAS = [-5.5, 5.1, .1, 0], TRAINS = [6.2, 8.6, .12, 0], ZOMBIES = [15.75, 4.15, .12, 0], TOUR = [12.9, 9.0, .14, -.3], VOLIERE = [-17.3, 5.7, .16, .2], ECHECS = [-13.3, 7.3, .14, .12], ARCHE = [-.05, 9.9, .12, 0], GRILLE = [17.45, 7.05, .13, -.3];
export const RIVIERE = [[-5.5, 9.0, .02], [-5.6, 10.2, .0], [-5.2, 11.6, 0], [-5.5, 13.8, -.06]];
export const CHEMINS = [ // [points, largeur]
  [[[-.6, .2], [-.42, -1.2], [-.35, -2.65]], 1.6], [[[1.2, .9], [2.2, -.4], [3.4, -1.4]], 1.1],
  [[[-16.4, 1.2], [-16.8, -.4], [-17.6, -2.2]], 1.5], [[[-12.6, .6], [-13.2, -.8], [-14.2, -2.2], [-14.9, -4.6], [-14.9, -6.4]], 1.2], [[[-10, -.9], [-10.3, -2.4], [-9.9, -4.2]], 1.2],
  [[[9.6, .6], [10.2, -1], [11, -2.8], [11.8, -4.4]], 1.1], [[[16.4, -2.2], [16.6, -3.6], [17, -4.8]], 1],
  [[[.4, .5], [.35, 3], [0, 5.6], [0, 8.4], [-.1, 11.4]], 1.3], [[[-.1, 11.2], [2.4, 12.4], [6, 12.6], [9.2, 11.9], [11.6, 10.6]], .95], [[[13.8, -.9], [13.9, .4], [14.0, 1.6]], 1.3],
  [[[-14.6, 1.7], [-14.6, 3.2], [-15.2, 4.6], [-15.6, 5.6]], 1.1], [[[-15.2, 4.6], [-13.7, 5], [-13, 5.6]], .9], [[[10.3, 8.6], [11.2, 8.8], [12, 9]], .9]
].map(([p, l]) => { const q = lisserPoints(p, 14), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b)), boite = (x, z, a, b, c, d, m) => Math.min(lisse(a - m, a, x), 1 - lisse(b, b + m, x), lisse(c - m, c, z), 1 - lisse(d, d + m, z));
export const depuis = ([X, Z, , ry], u, v) => { const c = Math.cos(ry), s = Math.sin(ry); return [X + u * c + v * s, Z - u * s + v * c]; };
export const vers = ([X, Z, , ry], x, z) => { const c = Math.cos(ry), s = Math.sin(ry), a = x - X, b = z - Z; return [a * c - b * s, a * s + b * c]; };
export const relief = (x, z) => .05 + .4 * (fbm(x * .17 + 3, z * .17 + 8) - .4) + .5 * lisse(14, 18, x) * lisse(-3, -6, z) + .35 * lisse(-12, -16, x) * lisse(-5, -8, z);
export const PLATS = [[...PLANETE, 4.8], [...THERMO, .9], [...PLATEAU, 1.7], [...MARCHEUR, 2.2], [...FERME, 1.7], [...PETIT, .9], [...CITES, 4.1], [-7.4, -5.2, .14, 0, .8], [...BUIS, 1.6], [...CAFE, 2.3], [...PLACE, 1.9], [...HEXAS, 4.9], [...TRAINS, 4.7], [3, 10.8, .12, 0, 1.2], [9.4, 6.6, .12, 0, 1.2], [14.4, 4, .12, 0, 3.2], [17.4, 3.4, .12, 0, 2.2], [13.4, 6.2, .12, 0, 1.4], [...TOUR, 1.5], [...VOLIERE, 1.6], [...ECHECS, 2.4], [...ARCHE, 1.5], [...GRILLE, 1.2]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.0, reserve: false }));
/* Champ de blé (repère de l'île) : 1 dedans, 0 dehors ; fauche = part déjà moissonnée */
export const CHAMP = [[7.0, -1.9], [8.6, -1.0], [10.6, -3.2], [13.6, -4.0], [14.2, -6.2], [13.8, -10.0], [9.4, -11.3], [7.7, -9.0], [7.3, -5.6]];
export const dansPoly = (P, x, z) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
const bordPoly = (P, x, z) => distPolyligne([...P, P[0]], x, z)[0];
export function sol(x, z) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .1 * (fbm(x * 2, z * 2) - .5)));
  if (z < 1) d = Math.max(d, rond(x, z, PLANETE[0], PLANETE[1], 4.95, .2), rond(x, z, PLACE[0], PLACE[1], 2.0, .25), rond(x, z, CAFE[0] + .7, CAFE[1] + 1.6, 1.7, .25), boite(x, z, -13.2, -6.6, -10.9, -4.3, .15) * .9);
  else d = Math.max(d, rond(x, z, HEXAS[0], HEXAS[1], 4.55, .2), boite(x, z, 1.7, 10.7, 5.3, 12, .2), rond(x, z, TOUR[0], TOUR[1], 1.6), rond(x, z, VOLIERE[0], VOLIERE[1], 1.7), rond(x, z, ARCHE[0], ARCHE[1], 1.5), rond(x, z, GRILLE[0], GRILLE[1], .95, .2), boite(x, z, -15.1, -11.5, 5.5, 9.1, .2));
  let terre = 0, neige = 0; if (x > 6 && z < 1) { if (dansPoly(CHAMP, x, z)) terre = Math.min(1, bordPoly(CHAMP, x, z) * 2); neige = 1.5 * lisse(14.2, 15.8, x + .9 * (fbm(x * .8, z * .8) - .5) * 2 - .25 * z - 1.2) * lisse(-2.2, -3.4, z); }
  return { dalle: 1.5 * d * (1 - Math.min(1, neige) * .75), terre: 1.1 * terre * (1 - d) * (1 - Math.min(1, neige)), neige, foret: .5 * lisse(-9.5, -11.5, z) * (1 - d) };
}
