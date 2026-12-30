/* LE PLAN DE L'ÎLE. Au milieu du fond, le feu de la veillée ; de ses flammes sort le ruban du récit, qui part vers la gauche, se retourne au-dessus du Cyclope et traverse tout le ciel vers la droite.
   Derrière la route : Soundiata, le Cyclope, la forêt des cèdres, le scribe, le feu, la Table ronde, les moulins. Devant : l'entonnoir de Dante, les pèlerins de l'Ouest, l'étang de Renart, le pavillon du Genji, la mer et le pont des singes, le jeu de balle.
   Emplacements [x, z, altitude, rotation]. rive(x, z) = distance à la mer, négative dedans. */
import { lisse, fbm, hypot, min } from './base.js';
export const Y = .16, NIVEAU = -.1, AMPLITUDE = -2;
export const FEU = [1.7, -5.4, Y, 0], SCRIBE = [-4.6, -4.4, Y, .12], CEDRES = [-9.7, -5.6, Y, 0], CYCLOPE = [-15.6, -6.1, Y, .3], TABLE = [9.0, -6.2, Y, 0], EPEE = [5.9, -4.3, Y, 0], MOULIN1 = [17.0, -5.3, Y, -.14], MOULIN2 = [13.2, -9.0, Y, .1], MOULIN3 = [10.4, -10.3, Y, .15], QUICHOTTE = [13.0, -3.2, Y, 0],
  SOUNDIATA = [-11.4, 3.3, Y, .1], DANTE = [-16.0, 5.7, Y, 0], OUEST = [-7.6, 6.7, Y, 0], ETANG = [-12.2, 9.3, Y, 0], GENJI = [-2.9, 7.2, Y, .1], PANURGE = [-5.6, 11.0, Y, 0], PENELOPE = [2.6, 2.6, Y, 0], ALIBABA = [7.2, 1.7, Y, 0], SAMPO = [12.0, 3.6, Y, 0], BALLE = [15.7, 6.1, Y, -.12], OEUF = [19.75, -2.15, Y - .14, 0], ROLAND = [-9.0, 10.4, Y, 0],
  LANKA = [10.2, 9.2, -.1, 0], RIVAGE = [1.3, 8.4], HANUMAN = [6.7, 4.5, -8.8], ROC = [18.9, 6.6, -.9];
export const zRoute = x => AMPLITUDE * Math.sin(x / 22 * 2 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
const ov = (x, z, a, b, u, v) => (hypot((x - a) / u, (z - b) / v) - 1) * min(u, v);
export const rive = (x, z) => min(ov(x, z, 7.5, 10.6, 6.7, 5.5), ov(x, z, 4.6, 8.0, 3.2, 2.5)) + .4 * (fbm(x * .5 + 4, z * .5 + 9, 2) - .5);
export const TROU = 2.35, FOND = 2.9; // l'entonnoir de Dante
export function relief(x, z) {
  const d = rive(x, z), q = hypot(x - DANTE[0], z - DANTE[1]); let h = d < 0 ? .05 - .95 * lisse(-.1, 1.4, -d) * (1 - .5 * lisse(.84, .97, hypot(x / 22, z / 14))) : .05 + .55 * (fbm(x * .16 + 7, z * .16 + 3, 2) - .42) * lisse(.3, 2.5, d);
  if (q < TROU + .3) h = Math.min(h, Y - (FOND + .5) * lisse(TROU + .22, TROU - .35, q)); return h;
}
export const PLATS = [[...FEU, 3.3], [...SCRIBE, 1.7], [...CEDRES, 2.6], [...CYCLOPE, 2.9], [...SOUNDIATA, 1.7], [...TABLE, 2.6], [...EPEE, 1.0], [...MOULIN1, 1.8], [...MOULIN2, 1.5], [...MOULIN3, 1.2], [...QUICHOTTE, 1.4], [...OUEST, 2.3], [...ETANG, 1.3], [...ROLAND, 1.9, 2.4], [...GENJI, 2.2], [...PENELOPE, 1.5], [...ALIBABA, 1.9], [...SAMPO, 1.6], [...BALLE, 2.5], [...OEUF, 1.2]].map(([x, z, , , r, marge = 1]) => ({ x, z, h: Y, r, marge, reserve: false }));
export const sol = (x, z) => { const f = hypot(x - FEU[0], (z - FEU[1]) * 1.1), g = .8 * (fbm(x * .7, z * .7, 2) - .5), c = (p, r) => 1 - lisse(r - .4, r + .4, hypot(x - p[0], z - p[1]) + g); return { sable: rive(x, z) < .55 ? 1.5 : 1.3 * Math.max(1 - lisse(2.6, 3.7, f + g), c(BALLE, 2.7), c(ALIBABA, 1.8)), foret: .9 * c(CEDRES, 3.2), terre: .9 * Math.max(c(DANTE, 3.2), c(MOULIN1, 2.2), c(SOUNDIATA, 1.7)) }; };
