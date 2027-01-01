/* LE PLAN DE L'ÎLE : LA CARTE DU MONDE SE DESSINE TOUTE SEULE. À gauche, devant, le monde n'est qu'un parchemin : des monstres de papier, des vents joufflus et une plume géante qui trace la côte d'Amérique. Au milieu, la mer devient vraie et une grande nao à croix rouges la traverse. À droite, le globe est complet, et la Victoria en fait le tour.
   Au fond, de gauche à droite : la tour de Belém, le quai aux épices, la nao, le géant du cap des Tempêtes, le globe. Devant : le rhinocéros de Dürer, la carte, l'école des cartographes, la plage des Taïnos, le marché de Calicut, la porte sur l'océan, la balance des deux mondes, la ville effacée et ses peintres, le détroit aux manchots.
   Emplacements [x, z, altitude, rotation]. rive(x, z) = distance au rivage, négative dans l'eau. */
import { lisse, fbm } from '../../socle/index.js';
const { hypot, min, max, PI, sin, abs } = Math;
export const NIVEAU = -.12, AMPLITUDE = -2.2, ONDES = 1;
export const zRoute = x => AMPLITUDE * sin(x / 22 * PI) * (1 - .55 * abs(x / 22) ** 4);
export const BELEM = [-15.7, -6.2, .1, 0], ADIEUX = [-13.9, -1.7, .16, 0], EPICES = [-9.0, -2.0, .16, 0], NAO = [-2.7, -7.9, NIVEAU, -.72], CAP = [9.1, -8.5, NIVEAU, 0], GLOBE = [16.1, -6.3, .16, 0],
  RHINO = [-17.5, 3.9, .2, .12], ECOLE = [-5.7, 4.75, .15, 0], TAINOS = [-1.2, 6.6, .2, 0], CALICUT = [6.3, 1.9, .16, 0], PORTE = [7.9, 7.0, .2, 0], BALANCE = [12.7, 3.7, .16, 0], VILLE = [17.8, 3.3, .18, -.1], DETROIT = [14.1, 9.3, NIVEAU, 0];
/* La feuille : de x0 à x1, de z0 au bord de l'île, d'où elle pend. Carte plate : longitude -98..58, latitude 66..-40 */
export const FEUILLE = { x0: -15.5, x1: -7.3, z0: 4.05, zc: 4.5, e: .0525 };
export const surCarte = (lo, la) => [FEUILLE.x0 + .1 + (lo + 98) * FEUILLE.e, FEUILLE.zc + (64 - la) * FEUILLE.e];
const ov = (x, z, [a, b, u, v]) => (hypot((x - a) / u, (z - b) / v) - 1) * min(u, v);
/* [x, z, demi-longueur, demi-profondeur] */
export const MERS = [[-3.2, -9.3, 12.0, 5.7], [-16.2, -8.4, 4.9, 4.4], [8.2, -9.8, 4.6, 5.0], [3.6, 11.0, 6.4, 4.5], [14.2, 9.7, 4.1, 2.7]], TERRES = [];
export function rive(x, z) { let d = 9; for (const m of MERS) d = min(d, ov(x, z, m)); for (const t of TERRES) d = max(d, -ov(x, z, t)); return d + .45 * (fbm(x * .55 + 4, z * .55 + 9, 2) - .5); }
export function relief(x, z) { const d = rive(x, z), r = hypot(x / 22, z / 14); if (d < 0) return -1.1 * lisse(0, 1.7, -d) * (1 - .62 * lisse(.8, .96, r)); return .12 * lisse(0, 2.2, d) + .22 * lisse(1.5, 5, d) * (fbm(x * .22 + 3, z * .22, 2) - .4); }
export const PLATS = [[...ADIEUX, 1.9], [-10.6, -2.0, .16, 0, 1.6], [-7.8, -2.1, .16, 0, 1.4], [...GLOBE, 3.0], [...RHINO, 2.0], [...ECOLE, 1.9], [-10, 6.2, .15, 0, 3.0], [-13, 6.0, .15, 0, 2.6], [...TAINOS, 1.6], [5.3, 1.9, .16, 0, 2.0], [7.6, 1.9, .16, 0, 1.9], [...PORTE, .8], [...BALANCE, 2.4], [...VILLE, 2.3]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.0, reserve: false }));
export const surFeuille = (x, z) => x > FEUILLE.x0 - .2 && x < FEUILLE.x1 + .2 && z > FEUILLE.z0 - .15;
const oval = (x, z, [a, b], u, v, n = 0) => 1 - lisse(.86, 1.1, hypot((x - a) / u, (z - b) / v) + n);
export function sol(x, z) {
  const d = rive(x, z), n = .3 * (fbm(x * .9, z * .9, 2) - .5), sab = 1 - lisse(.5, 1.4, d + n * 1.5), f = surFeuille(x, z) ? 1 : 0;
  const neige = oval(x, z, [13.7, 8.9], 5.0, 3.3, n), dal = max(oval(x, z, [-9.3, -2.2], 3.9, 1.7, n), oval(x, z, GLOBE, 3.6, 3.3, n * .5), oval(x, z, [-16.2, -3.0], 2.6, 1.6, n)), ter = max(oval(x, z, CALICUT, 3.9, 2.2, n), oval(x, z, VILLE, 2.3, 2.1, n), .8 * oval(x, z, ECOLE, 2.4, 1.6, n), .9 * oval(x, z, RHINO, 2.6, 1.9, n), .7 * oval(x, z, BALANCE, 2.6, 1.8, n)), pla = oval(x, z, [-2, 7.2], 3.6, 2.7, n);
  return { neige: 1.8 * neige * (1 - f), dalle: 1.4 * dal * (1 - neige), sable: 1.4 * max(f, sab * (1 - neige) * (1 - dal), pla), terre: 1.1 * ter * (1 - f) * (1 - neige), foret: .45 * lisse(.55, .75, fbm(x * .35 + 4, z * .35 + 9, 2)) * (1 - max(f, sab, neige, dal, ter, pla)) };
}
