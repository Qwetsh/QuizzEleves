/* LE PLAN DE L'ÎLE : une ville de nuit semée de scènes de crime, et le grand tableau de l'enquête planté au fond. Un fil rouge, tendu de punaise géante en punaise géante, relie toutes les scènes en une boucle que suit l'inspecteur.
   Au fond, d'est en ouest : les collines de San Francisco, le tableau et la pyramide du Louvre, New York et son métro aérien, la neige de l'Orient-Express et de Fargo. Devant, d'ouest en est : la grange amish, la banque de Bonnie et Clyde,
   le diner des gangsters, la rangée de suspects, le jardin du Parrain et la baie d'Alcatraz. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const TABLEAU = [4.8, -10.7, .14, 0], LOUVRE = [1.2, -5.6, .12, 0], TAXI = [-6.2, -5.7, .12, 0], METRO = [-6.6, -9.6, .12, 0], ORIENT = [-15.0, -6.7, .12, 0], FARGO = [-15.6, -2.5, .12, .2], FRISCO = [14.6, -5.4, 0, 0], CABINE = [9.4, -2.9, .12, -.4],
  GRANGE = [-16.4, 6.6, .12, 0], BANQUE = [-11.6, 10.0, .12, .12], DINER = [-6.0, 8.0, .12, 0], SUSPECTS = [.6, 10.6, .12, 0], PARRAIN = [6.6, 9.0, .12, -.1], CELLULE = [11.2, 6.2, .12, -.35], AEROPORT = [1.4, 5.2, .12, 0];
export const BAIE = { x: 15.8, z: 5.0, rx: 3.3, rz: 2.5, creux: 1.0, y: 0 }, ALCATRAZ = [16.3, 4.9];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* La rue en pente de San Francisco : altitude le long de x, deux bosses */
export const pente = x => .25 + .95 * Math.exp(-((x - 12.4) ** 2) / 2.2) + 1.15 * Math.exp(-((x - 16.6) ** 2) / 2.6), RUE_Z = -5.1;
/* La boucle de l'enquête : le chemin de l'inspecteur, sous le fil rouge */
export const BOUCLE = [[5.4, -8.6], [2.8, -7.6], [-.6, -7.4], [-3.6, -7.5], [-8.6, -7.4], [-11.8, -5.6], [-14.2, -4.5], [-17.4, -4.4], [-19.6, -2.6], [-20.2, .6], [-19.6, 3.6], [-16.6, 4.3], [-13.6, 4.7], [-12.0, 6.0], [-10.6, 6.6], [-8.6, 5.3], [-4.6, 5.4], [-2.6, 7.6], [-1.8, 12.0], [2.8, 12.2], [3.8, 9.4], [4.6, 6.8], [8.2, 6.4], [9.6, 4.4], [12.2, 2.1], [15.8, 1.6], [19.4, 2.0], [20.4, -1.0], [19.6, -3.6], [16.6, -3.6], [12.8, -3.7], [9.8, -4.6], [7.6, -6.4]];
export const SENTIER = lisserPoints([...BOUCLE, BOUCLE[0]], 220);
/* Les punaises géantes du fil rouge, dans l'ordre de la boucle [x, z, taille] ; le fil part du coin gauche du tableau et revient à son coin droit */
export const PUNAISES = [[2.0, -8.1, 1], [-1.6, -6.7, 1], [-4.4, -8.1, 1], [-9.3, -8.0, 1], [-12.3, -4.7, 1], [-17.2, -3.7, 1], [-20.3, -2.4, 1.35], [-20.2, 3.4, 1.35], [-14.9, 3.9, 1], [-11.4, 5.5, 1], [-9.0, 4.7, 1], [-4.2, 4.8, 1], [-1.7, 8.0, 1], [-2.5, 12.6, 1], [3.4, 12.7, 1], [3.1, 9.3, 1], [5.4, 5.9, 1], [9.3, 5.9, 1], [10.9, 4.3, 1], [12.6, 1.4, 1], [16.0, 1.0, 1], [20.3, 2.4, 1.35], [19.0, -2.6, 1.35], [16.6, -3.05, 1], [12.8, -2.9, 1], [9.0, -4.4, 1], [7.4, -7.2, 1]];
const rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b)), rect = (x, z, a, b, l, p, m = .35) => (1 - lisse(l - m, l + m, Math.abs(x - a))) * (1 - lisse(p - m, p + m, Math.abs(z - b)));
const sf = (x, z) => lisse(9.2, 10.6, x) * lisse(-3.0, -4.2, z);
export const relief = (x, z) => .06 + .22 * (fbm(x * .17 + 3, z * .17 + 8, 2) - .45) + sf(x, z) * (pente(x) - .2) * (1 - .15 * lisse(-6.6, -9, z)) + .35 * Math.exp(-((x + 18.6) ** 2 / 2 + (z + 3.6) ** 2 / 3)) + .3 * Math.exp(-((x - 19.6) ** 2 / 2 + (z - 3.2) ** 2 / 2));
export const PLATS = [[...TABLEAU, 3.2], [...LOUVRE, 2.0], [...TAXI, 1.8], [...METRO.slice(0, 3), 0, 2.0], [-2.8, -9.6, .12, 0, 1.8], [-10.2, -9.6, .12, 0, 1.6], [...ORIENT, 3.0], [...FARGO, 1.8], [...CABINE, .9], [...GRANGE, 2.4], [...BANQUE, 2.0], [...DINER, 3.2], [...SUSPECTS, 2.0], [...PARRAIN, 2.6], [...CELLULE, 1.2], [...AEROPORT, 2.4]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1, reserve: false }));
export function sol(x, z) {
  const s = distPolyligne(SENTIER, x, z)[0], neige = Math.max(rect(x, z, -15.4, -5.0, 4.8, 3.6, 1.2), rond(x, z, -18.8, -2.6, 1.8, 1)) * lisse(-.4, -1.4, z - zRoute(x)), ville = Math.max(rect(x, z, -5.8, -8.4, 5.6, 4.0, .6), rect(x, z, 4.4, -8.6, 3.6, 3.0, .6), rect(x, z, 14.6, -5.8, 5.2, 1.4, .6), rect(x, z, DINER[0], DINER[1] + .8, 3.6, 2.6, .5), rect(x, z, SUSPECTS[0], SUSPECTS[1] + .1, 2.0, 1.2, .3)), pre = rect(x, z, PARRAIN[0], PARRAIN[1], 2.4, 1.9, .5), champ = rond(x, z, GRANGE[0], GRANGE[1], 2.6, .8), net = 1 - Math.max(neige, ville);
  return { neige: 2.4 * neige, dalle: 1.9 * ville * (1 - neige), terre: (1.3 * lisse(.55, .3, s) + .6 * champ) * net, foret: .6 * pre * net, sable: .5 * rond(x, z, BAIE.x, BAIE.z, 4.0, .6) * net };
}
