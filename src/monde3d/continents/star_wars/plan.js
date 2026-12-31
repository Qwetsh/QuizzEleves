/* LE PLAN DE L'ÎLE : une galaxie de poche. Chaque région est une planète de la saga, avec son sol et sa lumière ; la route passe de l'une à l'autre d'ouest en est.
   Derrière la route : Tatooine et ses deux soleils, la plaine gelée de Hoth et ses quadripodes, la forêt d'Endor, la Cité des nuages de Bespin, le volcan de Mustafar.
   Devant : le Mandalorien dans les dunes, la grotte du wampa, le marais de Dagobah, la fête des Ewoks, la chambre de carbonite, le duel sur la lave. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const FERME = [-17.8, -3.4, .3, 0], LUKE = [-18.7, -6.4, 0, 0], JAWAS = [-14.2, -7.6, .22, 0], MANDO = [-15.8, 4.6, .2, 0], KRAYT = [-19.5, 4.1, 0, 2.72], TUSKEN = [-17.8, 6.3, 0, .5], HOTH = [-7.8, -7.6, .14, 0], WAMPA = [-11.3, 5.6, .16, 0], DAGOBAH = [-4.3, 6.7, -.05, 0],
  VILLAGE = [2.2, -8.0, .16, 0], EWOKS = [1.6, 8.9, .14, 0], ATST = [6.6, 7.9, .14, 0], CITE = [10.1, -7.4, .16, 0], CARBONITE = [10.4, 6.3, .2, 0], VOLCAN = [16.6, -6.5, 0, 0], HUTTE = [-2.6, 10.2, 0, -.3], TAUNTAUN = [-9.0, 3.6, .16, -.4], POIRIER = [-7.0, 4.6, .08, 0];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* Le marais de Dagobah (l'eau de l'île), les coulées de lave de Mustafar [x, z] et le promontoire du duel */
export const MARAIS = { x: -4.3, z: 6.7, rx: 2.5, rz: 2.0, y: -.05, creux: 1.0 };
export const LAVES = [[[16.25, -6.1], [16.9, -5.1], [17.9, -4.4], [19.0, -4.5], [19.9, -5.0], [20.9, -5.7]], [[16.0, -6.3], [15.3, -5.6], [14.7, -5.4]], [[14.5, 3.1], [15.7, 3.7], [17.1, 4.5], [18.1, 5.5], [18.9, 6.5], [19.9, 7.4]]].map(p => lisserPoints(p, 30));
export const PROMONTOIRE = [19.3, 3.6];
export const SENTIERS = [[[-16.9, 1.0], [-16.8, -1.4]], [[-16.0, 3.2], [-16.4, 4.4]], [[-11.0, 1.3], [-11.2, 3.6]], [[-7.6, .2], [-7.0, 3.6], [-6.8, 4.8]], [[2.4, 3.6], [2.3, 6.8]], [[1.8, -1.2], [2.0, -4.8]], [[10.2, 1.7], [10.3, 3.8]], [[10.1, -1.2], [10.0, -4.4]]].map(p => lisserPoints(p, 8));
const rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b)), g2 = (x, z, a, b, u, v) => Math.exp(-((x - a) ** 2 / u + (z - b) ** 2 / v));
/* Distance aux coulées : le lit est creusé, la lave passe dedans */
export const dLave = (x, z) => x < 13.6 ? 9 : Math.min(...LAVES.map(p => distPolyligne(p, x, z)[0]));
export function relief(x, z) {
  let h = .05 + .28 * (fbm(x * .17 + 3, z * .17 + 8, 2) - .45);
  if (x < -12.5) h += (.22 * Math.sin(x * 1.25 + z * .55) + .12 * Math.sin(x * .6 - z * 1.3)) * lisse(-12.5, -14.5, x) + .75 * g2(x, z, -18.8, -6.6, 1.6, .7); // dunes, et la crête d'où Luke regarde les soleils
  if (x > -14 && x < -1 && z < zRoute(x)) h += 1.5 * g2(x, z, -9.6, -11.6, 6, 1.6) + 1.2 * g2(x, z, -3.4, -12.4, 4, 1.4) + .5 * g2(x, z, -13.2, -9.6, 2, 2); // congères au fond de Hoth
  if (x > 13) h += 2.7 * g2(x, z, VOLCAN[0], VOLCAN[1], 3.4, 3.0) - 1.1 * g2(x, z, 16.3, -6.3, .35, .35) + 1.05 * g2(x, z, ...PROMONTOIRE, .9, .7) + .45 * g2(x, z, 14.0, 2.9, .5, .5);
  return h - .3 * lisse(.75, .3, dLave(x, z));
}
export const PLATS = [[...FERME, 2.4], [...JAWAS, 2.8], [...MANDO, 2.4], [...HOTH, 4.2], [-11.4, -6.2, .14, 0, 2], [...WAMPA, 2.2], [...TAUNTAUN, 1.2], [...POIRIER, 1.2], [...VILLAGE, 4.4], [...EWOKS, 2.8], [...ATST, 1.8], [...CITE, 3.2], [...CARBONITE, 2.6], [12.8, 4.4, .16, 0, 1.0]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1, reserve: false }));
/* Les planètes : de quel côté de la route, entre quelles longitudes */
const bande = (x, a, b, m = .7) => lisse(a - m, a + m, x) * (1 - lisse(b - m, b + m, x));
export function planetes(x, z) {
  const f = lisse(-.4, .4, z - zRoute(x)), d = (u, v) => u * (1 - f) + v * f, w = x + .75 * Math.sin(z * .5 + 1) + .4 * Math.sin(z * 1.4 + 2); // frontières ondulées
  return { tatooine: d(1 - lisse(-13.0, -11.8, w), 1 - lisse(-14.3, -13.0, w)), hoth: d(bande(w, -12.4, -1.8), bande(w, -13.6, -8.7)), dagobah: f * bande(w, -8.7, -.8), endor: d(bande(w, -1.8, 6.4), bande(w, -.8, 8.4)), bespin: d(bande(w, 6.4, 13.4), bande(w, 8.4, 13.5)), mustafar: lisse(12.8, 14.2, w) };
}
export function sol(x, z) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), P = planetes(x, z), boue = Math.max(rond(x, z, MARAIS.x, MARAIS.z, 3.4, 1.1), rond(x, z, -7.0, 9.4, 1.6, .8)) * P.dagobah, chambre = rond(x, z, CARBONITE[0], CARBONITE[1], 2.5, .4), lave = lisse(1.1, .45, dLave(x, z));
  const clair = rond(x, z, EWOKS[0], EWOKS[1], 2.4, .8) * P.endor;
  return { sable: 2.4 * P.tatooine, neige: 2.4 * P.hoth, foret: (1.3 * P.dagobah * (1 - boue) + .9 * P.endor * (1 - clair)) * (1 - lisse(.62, .4, s)), terre: 1.4 * boue + .7 * P.dagobah + 1.4 * lisse(.62, .38, s) * (1 - P.tatooine - P.hoth) + .8 * clair, dalle: 2.2 * P.bespin * (1 - lisse(.55, .35, s)) + 2 * chambre, roche: 2.6 * P.mustafar + 1.6 * lave };
}
