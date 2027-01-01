/* LE PLAN DE L'ÎLE : une ville coupée en deux par la ligne du crépuscule (nuit.js). À l'ouest, Gotham dans sa nuit perpétuelle, sous l'orage et le signal de la chauve-souris ; à l'est, la grande ville au soleil,
   ses tours de verre, le globe du grand journal, la tour des Avengers et, tout au bout, la montagne du Wakanda dont la chute tombe de l'île. Sur la ligne, le titan violet claque des doigts.
   Devant la route, de l'ouest à l'est : la mare gelée du Pingouin, le camion qui se retourne, la Batmobile, les mutants, le cercle des Avengers, le marteau que personne ne soulève, l'arbre qui danse.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const TOURS = [-16.6, -6.0, .14, 0], ESCALIER = [-10.7, -6.4, .14, 0], SIGNAL = [-6.2, -7.8, .14, 0], THANOS = [-1.6, -8.3, .3, 0], PLANET = [6.3, -8.4, .14, 0], TOUR = [12.7, -8.4, .14, 0], WAKANDA = [17.2, -6.6, 0, 0],
  PINGOUIN = [-16.4, 5.7, .1, 0], CAMION = [-11.2, 7.4, .12, 0], BATMOBILE = [-7.4, 2.2, .12, .12], XMEN = [-5.0, 7.0, .12, 0], AVENGERS = [2.4, 7.6, .12, 0], MARTEAU = [8.9, 7.8, .02, 0], GROOT = [15.3, 4.4, .12, -.25];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* Abscisse de la ligne du crépuscule, au repos (la même formule vit dans nuit.js) */
export const crepuscule = z => -1.9 + .9 * Math.sin(z * .31 + .4);
/* Les flaques de lumière de la nuit (nuit.js) : [x, y, z, rayon] — le clown sur l'escalier, la Batmobile, les mutants, le Pingouin, le camion, le motard, le veilleur */
export const SPOTS = [[-10.7, 1.9, -5.7, 1.4], [-7.2, .7, 2.8, 2.0], [-5.0, 1.2, 7.0, 2.6], [-16.6, .4, 6.2, 2.4], [-10.4, .8, 7.4, 2.8], [-10.0, .6, 10.5, 2.3], [-16.35, 7.0, -7.22, 1.3]];
export const MARE = { x: -16.6, z: 6.6, rx: 1.7, rz: 1.1, y: 0, creux: .7 };
export const CHUTE = [[18.3, -6.0, 1.3], [19.3, -5.5, .8], [20.4, -5.0, .5], [21.6, -4.5, .4]];
export const SENTIERS = [[[-10.6, -3.0], [-10.5, -1.4]], [[-16.4, -2.4], [-16.6, .6]], [[-6.2, -5.6], [-6.0, -3.5]], [[6.3, -6.2], [6.2, .8]], [[12.6, -6.4], [12.4, -1.6]], [[15.2, 2.8], [15.5, .0]], [[2.4, 5.9], [2.6, 3.6]], [[8.9, 5.8], [8.6, 3.0]], [[-5.0, 5.2], [-4.6, 1.0]]].map(p => lisserPoints(p, 8));
const rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b)), rect = (x, z, a, b, l, p, m = .35) => (1 - lisse(l - m, l + m, Math.abs(x - a))) * (1 - lisse(p - m, p + m, Math.abs(z - b))), g2 = (x, z, a, b, u, v) => Math.exp(-((x - a) ** 2 / u + (z - b) ** 2 / v));
export function relief(x, z) {
  const c = Math.hypot(x - MARTEAU[0], z - MARTEAU[1]);
  return .06 + .26 * (fbm(x * .17 + 7, z * .17 + 3, 2) - .45) + 2.7 * g2(x, z, 17.2, -6.8, 3.2, 2.2) + .5 * g2(x, z, -16.6, -8.6, 9, 3) - .5 * Math.exp(-c * c / 1.1) + .2 * Math.exp(-((c - 1.75) ** 2) / .2);
}
export const PLATS = [[...TOURS, 3.4], [...ESCALIER, 2.2], [-10.6, -2.6, .14, 0, 1.1], [...SIGNAL, 2.2], [...THANOS.slice(0, 2), .2, 0, 2.6], [...PLANET, 2.4], [6.3, -5.4, .14, 0, 1.4], [...TOUR, 2.4], [12.6, -5.6, .14, 0, 1.4], [...PINGOUIN, 2.4], [...CAMION, 3.0], [-8.4, 7.4, .12, 0, 1.6], [-14.2, 7.6, .12, 0, 1.6], [...BATMOBILE, 1.6], [...XMEN, 2.4], [...AVENGERS, 2.2], [...GROOT, 2.2]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1, reserve: false }));
export function sol(x, z) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), bord = lisse(.93, .86, Math.hypot(x / 22, z / 14)), neige = rond(x, z, -16.4, 6.0, 3.2, .9) * bord,
    dalle = Math.max(rect(x, z, TOURS[0], -5.4, 3.6, 3.2), rect(x, z, ESCALIER[0], -5.6, 1.6, 3.4), rect(x, z, SIGNAL[0], -7.2, 2.0, 1.9), rect(x, z, CAMION[0], 7.4, 3.8, .9), rect(x, z, PLANET[0], -7.0, 2.4, 2.2), rect(x, z, TOUR[0], -7.0, 2.4, 2.2), rond(x, z, AVENGERS[0], AVENGERS[1], 2.0, .4), rect(x, z, BATMOBILE[0], BATMOBILE[1], 1.9, .9), .9 * lisse(.75, .45, s)),
    sable = rond(x, z, MARTEAU[0], MARTEAU[1], 2.5, .6), foret = lisse(14.4, 16.4, x) * lisse(-3.4, -5.4, z) * (1 - rond(x, z, 17.2, -6.8, 1.0, .5)), net = 1 - Math.max(neige, sable);
  return { neige: 2.2 * neige, dalle: 1.7 * dalle * net, sable: 1.8 * sable, foret: 1.3 * foret * net, terre: .5 * rond(x, z, THANOS[0], THANOS[1], 2.4, .6) * net };
}
