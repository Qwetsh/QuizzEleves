/* LE PLAN DE L’ÎLE : le repaire du méchant. Au fond, au milieu, le volcan creux et sa fusée ; de gauche à droite derrière la route, le désert des camions de guerre, la tour de bureaux en feu le soir de Noël,
   le volcan, la mine aux wagonnets et le trois-mâts aux voiles noires qui file vers le bout du monde. Devant, les cascades : l'autocar au bord du vide et les trois petites voitures, l'atelier des gadgets,
   la course de rue, le barrage du saut à l'élastique, la salle blanche, les deux gentlemen, la plage du karaté et sa lagune au paquebot retourné et au surfeur, l'autoroute coupée du bus, les chasseurs de tempête, la crique aux noix de coco et le radeau.
   Dans le ciel, les chasseurs gris et les vieilles machines volantes. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const DESERT = [-14.6, -5.6, .15, 0], TOUR = [-5.8, -8.7, .14, 0], VOLCAN = [3.6, -7.7, .14, 0], MINE = [10.9, -7.9, .14, 0], PERLE = [14.8, -6.45, -.1, .2],
  MINIS = [-14.3, 4.8, .12, 0], LABO = [-11.2, 5.7, .12, .15], BARRAGE = [-5.4, 10.0, .02, 0], COFFRE = [-6.0, 3.9, .12, -.12], KARATE = [.3, 7.7, .1, 0], SPEED = [8.2, 7.4, .1, -.42], FERME = [11.8, 4.5, .1, 0], COURSE = [-12.3, 9.75, .1, 0], COSTUMES = [-2.7, 4.4, .1, 0], CRIQUE = [14.2, 6.9, 0, 0];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* Piste des camions du désert (ellipse [x, z, demi-axes]) et rivière qui file au bout du monde [x, z, altitude] */
export const PISTE = [-14.6, -5.6, 3.6, 2.1];
export const RIVIERE = [[13.0, -6.2, .0], [15.0, -6.5, -.05], [17.0, -6.9, -.1], [18.8, -7.3, -.16], [20.6, -7.8, -.3], [22.4, -8.4, -.5]];
export const LAC = { x: -5.6, z: 10.75, rx: 2.3, rz: 1.05, y: 0, creux: .9 }, LAGUNE = { x: 2.0, z: 10.95, rx: 3.7, rz: 1.2, y: 0, creux: .75 };
/* Angles du bord (paramètre de ile.bord) : le barrage, l'autocar */
export const A_BARRAGE = 1.83, A_AUTOCAR = 2.42;
export const SENTIERS = [[[-11.6, 1.4], [-11.4, 3.6]], [[-6.2, -.4], [-6.0, 2.4]], [[-.2, 1.9], [.2, 4.6], [.1, 6.5]], [[-5.6, -4.0], [-5.8, -6.9]], [[3.4, .4], [3.5, -2.6]], [[10.8, -1.4], [10.9, -4.8]], [[13.6, .4], [14.6, 3.6], [15.4, 5.4]]].map(p => lisserPoints(p, 8));
const rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b)), g2 = (x, z, a, b, u, v) => Math.exp(-((x - a) ** 2 / u + (z - b) ** 2 / v));
export function relief(x, z) {
  const d = Math.hypot(x - VOLCAN[0], z - VOLCAN[1]), e = Math.abs(Math.hypot((x - PISTE[0]) / PISTE[2], (z - PISTE[1]) / PISTE[3]) - 1) * PISTE[3];
  let h = .06 + .28 * (fbm(x * .17 + 9, z * .17 + 4, 2) - .45) + .55 * Math.exp(-((d - 4.7) ** 2) / 1.3) * lisse(3.9, 4.4, d);
  if (x < -10.5 && z < zRoute(x) - 1.6) h += (.32 + .2 * Math.sin(x * 1.3 + z * .7)) * lisse(-10.5, -12.5, x) * lisse(.3, 1.1, e) * lisse(zRoute(x) - 1.6, zRoute(x) - 3.2, z);
  return h + 1.15 * g2(x, z, 16.8, 7.4, 2.6, 1.6) + .7 * g2(x, z, -18.6, -7.6, 2.4, 1.6) + .5 * g2(x, z, 13.6, -10.6, 2, 1.4);
}
export const PLATS = [[...TOUR, 2.0], [-5.2, -5.6, .13, 0, 1.4], [...VOLCAN, 4.1], [...MINE, 1.5], [...MINIS, 1.5], [-15.6, 8.0, .12, 0, 1.2], [...LABO, 2.2], [...COFFRE, 1.7], [...KARATE, 1.4], [...SPEED, 2.4], [...FERME, 1.5], [-10.4, 9.75, .1, 0, 2.3], [...COSTUMES, 1.4]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1, reserve: false }));
export function sol(x, z) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), [a, b, u, v] = PISTE, e = Math.abs(Math.hypot((x - a) / u, (z - b) / v) - 1) * Math.min(u, v);
  const desert = lisse(-10.2, -12.2, x) * (z < zRoute(x) - .9 ? 1 : 0), plage = Math.max(rond(x, z, 1.8, 9.9, 3.6, .9), rond(x, z, 14.3, 7.0, 1.7, .7)), dalle = Math.max(rond(x, z, TOUR[0], TOUR[1] + 1.2, 2.6, .5), rond(x, z, LABO[0], LABO[1], 2.3, .4), rond(x, z, COFFRE[0], COFFRE[1], 1.6, .3)), noir = rond(x, z, VOLCAN[0], VOLCAN[1], 5.6, 1.1), jungle = lisse(8.4, 10.4, x) * (z < zRoute(x) - 1.2 ? 1 : 0) * (1 - rond(x, z, MINE[0], MINE[1], 2.9, .6));
  return { sable: 1.7 * Math.max(desert * (1 - .6 * lisse(.5, .2, e)), plage), terre: Math.max(1.3 * lisse(.55, .3, e) * desert, 1.3 * lisse(.6, .35, s), 1.2 * noir, 1.4 * rond(x, z, MINE[0], MINE[1], 2.6, .6)), dalle: 1.8 * dalle, foret: 1.3 * jungle, roche: 2.2 * rond(x, z, 16.9, 7.6, 1.7, .6) };
}
