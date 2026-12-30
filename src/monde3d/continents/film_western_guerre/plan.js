/* LE PLAN DE L'ÎLE : une journée de tournage, que la route traverse d'ouest en est. À l'aube, le désert et l'allumette ; à midi, la vallée rouge et la rue du duel ; au couchant, la jungle et ses hélicoptères.
   Un seul train relie les films : il sort de la grande butte, passe la gare et la ville, franchit le pont de bois et rentre dans la montagne, avec une équipe de tournage sur son dernier wagon.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const AUBE = [-16.6, -1.7, .25, .35], BUTTE = [-8.7, -7.7, .1, 0], MESA = [-2.3, -9.3, .1, 0], GARE = [1.3, -3.9, .14, 0], VILLE = [7.1, -5.2, .15, 0], TOURNAGE = [7.4, -.4, .12, 0], PONT = [14.8, -5.9, 0, 0], ROC = [19.4, -6.3, .5, 0], ORAGE = [15.0, -14.6, 1.7, 0],
  DUEL3 = [-6.7, 8.7, .12, 0], CAMP = [-6.0, 2.5, .12, 0], PORTE = [-16.9, 6.7, .1, .12], BOUE = [-12.2, 7.0, .02, 0], PRAIRIE = [4.4, 9.2, .14, 0], TRANCHEE = [13.2, 9.0, .1, -.2], CHEVAL = [15.6, 4.7, .12, 0], BOMBE = [2.6, 8.7, -6.4, 0], TRONE = [-1.0, 10.3, .12, .12];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* Crête de la grande dune, piste de la diligence (ellipse autour de la butte), voie du train [x, z, altitude] */
export const crete = x => -5.4 + .45 * Math.sin(x * .75 + 1);
export const PISTE = [-8.7, -7.6, 4.15, 2.95];
export const VOIE = [[-2.6, -9.6, .16], [-1.25, -7.0, .16], [.35, -4.7, .16], [2.6, -2.95, .16], [5.4, -2.15, .16], [8.0, -2.4, .24], [10.0, -3.6, .78], [11.6, -5.1, 1.42], [13.2, -5.85, 1.72], [14.8, -5.9, 1.74], [16.6, -5.9, 1.74], [18.2, -6.0, 1.74], [20.2, -6.3, 1.74]];
export const RIVIERE = [[14.7, -9.9, .0], [15.0, -8.2, -.1], [14.8, -6.4, -.2], [15.2, -5.0, -.24], [17.0, -4.45, -.28], [19.2, -4.5, -.32], [21.3, -4.7, -.42]];
export const SENTIERS = [[[-16.6, .8], [-16.6, -1.2]], [[-15.6, 3.4], [-16.4, 5.4]], [[-13.4, 2.6], [-13.0, 4.4], [-12.0, 7.0], [-12.4, 10.0]], [[-7.6, -.4], [-7.0, 1.2]], [[-6.4, 4.4], [-6.7, 6.0]], [[5.4, .9], [6.8, -1.2]], [[7.1, -1.4], [7.1, -8.6]], [[4.2, 3.4], [4.2, 7.0]], [[12.4, .6], [13.2, 3.0], [15.4, 4.2]], [[12.6, 3.0], [11.8, 7.4]], [[12.4, -1.8], [12.4, -3.4]]].map(p => lisserPoints(p, 8));
const rail = lisserPoints(VOIE.map(p => [p[0], p[1]]), 40), rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b)), g2 = (x, z, a, b, u, v) => Math.exp(-((x - a) ** 2 / u + (z - b) ** 2 / v));
/* Tranchée : une ligne en dents de scie ; profondeur creusée par des plats */
export const LIGNE = [[10.5, 10.0], [11.7, 9.35], [12.7, 9.6], [13.9, 8.85], [14.9, 9.0], [15.9, 8.35]];
export const mielDe = (x, z) => distPolyligne(LIGNE, x, z)[0];
export function relief(x, z) {
  let h = .06 + .3 * (fbm(x * .17 + 5, z * .17 + 2, 2) - .45);
  if (x < -11.5) { const d = z - crete(x), e = lisse(-21.6, -18.6, x) * lisse(-12.0, -14.4, x); h += 2.15 * e * Math.exp(-((d / (d > 0 ? 1.75 : 1.05)) ** 2)) + .8 * g2(x, z, -19.6, -2.6, 2.2, .9) * e + .7 * g2(x, z, -18.6, 8.6, 2.6, 1) + .08 * Math.sin(x * 2.1 + z * 5 + Math.sin(x)) * lisse(-12.4, -14, x); }
  if (x > 9) h += 1.05 * g2(x, z, 11.9, -7.7, 1.7, 3) + 1.25 * g2(x, z, 18.4, -7.4, 2.6, 2.2) + .7 * g2(x, z, 16.9, -9.0, 2, 1.6);
  return h - .42 * lisse(.62, .34, mielDe(x, z)) + .1 * lisse(.45, .7, mielDe(x, z)) * lisse(1.3, .8, mielDe(x, z));
}
export const PLATS = [[...AUBE, 1.0], [...BUTTE, 2.6], [...MESA, 2.6], [...GARE, 1.5], [...VILLE, 3.2], [7.1, -9.6, .15, 0, 1.6], [...TOURNAGE, 1.9], [3.9, -.8, .12, 0, 1.2], [...DUEL3, 3.2], [...CAMP, 2.0], [-8.6, 3.0, .12, 0, 1.9], [-3.4, 2.6, .12, 0, 1.9], [...PORTE, 1.8], [...PRAIRIE, 2.6], [2.0, 8.6, .14, 0, 1.6], [7.6, 8.2, .14, 0, 2], [...CHEVAL, 2.2], [18.2, 3.9, .12, 0, 2.0], [...TRONE, 1.7], [12.6, -3.7, .12, 0, .9], [11.6, -3.4, .12, 0, .6]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1, reserve: false })).concat([0, 1, 2, 3, 4, 5, 6].map(i => ({ x: 10.9 + i * .717, z: 11.0 - i * .175, h: .1, r: .42, marge: .4, reserve: false })));
export function sol(x, z) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), [a, b, u, v] = PISTE, e = Math.abs(Math.hypot((x - a) / u, (z - b) / v) - 1) * Math.min(u, v), r = distPolyligne(rail, x, z)[0];
  const sable = Math.max(lisse(-11.6, -13.4, x) * (z < zRoute(x) ? 1 : 0), rond(x, z, -17.4, 6.6, 4.0, 1), .9 * rond(x, z, 15.6, 5.0, 2.6, .8), .8 * rond(x, z, 18.6, 4.2, 1.8, .8)), rouge = Math.max(rond(x, z, -8.7, -8.2, 5.4, .9), rond(x, z, -2.6, -9.2, 3.6, .9)), ville = Math.max(rond(x, z, 7.1, -5.2, 4.0, .8), rond(x, z, 7.1, -9, 2, .6)), jungle = lisse(10.4, 12.2, x) * lisse(-1.6, -3.4, z), pre = rond(x, z, -6, 2.6, 4.2, .9) * lisse(-1.2, -.2, z - zRoute(x)) + .9 * rond(x, z, -10, 3.4, 2, .8), boue = Math.max(lisse(.95, .5, distPolyligne(SENTIERS[2], x, z)[0]) * lisse(3.4, 4.4, z), lisse(1.15, .6, mielDe(x, z))) * lisse(.985, .945, Math.hypot(x / 22, z / 14)), cim = rond(x, z, DUEL3[0], DUEL3[1], 3.1, .3), net = 1 - Math.max(boue, cim);
  return { neige: 2.4 * boue, terre: (Math.max(1.6 * rouge, 1.1 * ville, 1.3 * lisse(.6, .35, e), 1.4 * lisse(.62, .36, s), 1.5 * lisse(.5, .3, r), 0)) * (1 - boue) + .9 * cim, sable: 1.5 * sable * net, foret: (1.5 * jungle + 1.2 * Math.min(1, pre)) * net };
}
