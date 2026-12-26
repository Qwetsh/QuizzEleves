/* LE PLAN DE L'ÎLE : emplacements [x, z, rotation], chemins, places, relief. Tout ce qui se place se lit ici. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const PAL = [3, -9], TER = { x0: -4.6, x1: 10.6, z0: -11.6, z1: -4.75, h: 1.35 };
export const L = { mairie: [-8.1, -7.6, .05], vote: [-5.75, -5.75, 0], tribunal: [13.3, -6.6, -.1], agora: [-1.6, 6.1, 0], caserne: [-16, 6.1, .12, .86], ecole: [11.3, 6, -.06], jardin: [5.6, 6.9, 0], kiosque: [-11, 4.9, 0], manege: [-7.4, 6.6, 0], marche: [-13.5, -2.55, 0], eolienne: [19.7, -4.2, -.2], fontG: [-1.2, -3.2, 0], fontD: [7.2, -3, 0] };
export const MAISONS = [[-18.6, -3.7, .78], [-16.75, -6.1, .5], [-14.55, -7.75, .24], [-11.95, -8.6, .06]];
export const CANAL = [[17.6, -9, 1.95], [17.4, -7.8, 1.9], [17.1, -6.6, 1.8], [16.8, -5.4, .3], [16.6, -4.2, .05], [16.5, -2.9, 0], [16.5, -1.5, 0], [16.4, 0, 0], [16.3, 1.6, 0], [16.1, 3.2, 0], [15.8, 4.8, -.02], [15.5, 6.4, -.05], [15.2, 8, -.08], [15, 9.4, -.12]];
export const RAIL = [[-13.4, 8.6], [-11.4, 9.5], [-8.5, 10.2], [-5, 10.75], [-1, 10.95], [3, 10.85], [6.6, 10.4], [9.8, 9.6], [12.6, 8.5]];
export const CHEMINS = [ // [points, largeur]
  [[[-7.9, -5.6], [-7.5, -3.8], [-7.2, -2]], 1.4], [[[-9.8, -4.6], [-7.6, -4], [-5, -4]], 1], [[[13.2, -4.6], [13, -2.6], [12.8, -.9]], 1.4], [[[10.4, -3.6], [11.6, -3.4], [13, -3.6]], 1], [[[-1.6, 1.8], [-1.6, 3.4]], 1.3], [[[-1.6, 8.4], [-1.6, 10]], 1.4], [[[-5.2, 5.4], [-6, 4.6], [-7.2, 3.6], [-8.4, 1.6], [-8.6, -.4]], 1], [[[-14, 7.4], [-13.8, 6.2], [-13.6, 4], [-13.9, 1.6]], 1.4], [[[2, 5.4], [3, 4.6], [3.6, 3], [3.5, 1.8]], .9], [[[8.3, 6.6], [8.9, 5], [9, 3], [9.2, 1.4]], 1], [[[18.8, .6], [19.2, -1.6], [19.6, -3]], .8], [[[9.2, 8], [11.6, 8.2], [13.4, 7.4]], .9] ].map(([p, l]) => ({ p: lisserPoints(p, 14), l }));
export const PLACES = [[...L.agora.slice(0, 2), 3.4], [...L.kiosque.slice(0, 2), 2.1], [...L.manege.slice(0, 2), 1.9], [-9.4, 5.4, 1.5], [...L.vote.slice(0, 2), 1.25], [...L.eolienne.slice(0, 2), .9]];
export const railP = lisserPoints(RAIL, 60);
const boite = (x, z, a, b, c, d, m) => Math.min(lisse(a - m, a, x), 1 - lisse(b, b + m, x), lisse(c - m, c, z), 1 - lisse(d, d + m, z));
export const ellipse = (x, z, a, b, rx, rz) => Math.hypot((x - a) / rx, (z - b) / rz);
/* Sol : partout doux ; plat sous les places et la voie ; terrasse du palais ; colline de la source et lisière du fond */
export function relief(x, z) {
  let m = 0; for (const [a, b, r] of [[...PLACES[0]], [...PLACES[1]], [...PLACES[2]], [-7.9, -7, 3], [13.3, -6, 2.8], [-16, 6.6, 2.6], [11.4, 6.4, 2.8], [5.6, 6.9, 2.6], ...MAISONS.map(q => [q[0], q[1], 1.6])]) m = Math.max(m, 1 - lisse(r, r + 1.4, Math.hypot(x - a, z - b)));
  m = Math.max(m, 1 - lisse(1, 1.4, ellipse(x, z, -13.6, -3.1, 4.4, 2.6)), z > 6 ? 1 - lisse(.8, 1.6, distPolyligne(railP, x, z)[0]) : 0, boite(x, z, -3.5, 10, -5.5, 1, 1));
  const fond = lisse(-9.5, -12.5, z) * .7 + 1.9 * Math.exp(-((((x - 18) / 2.6) ** 2 + ((z + 8.4) / 2.2) ** 2) ** 2)), T = TER, t = boite(x, z, T.x0 + .25, T.x1 - .25, -30, T.z1 - .3, .3);
  return Math.max(.75 * (fbm(x * .13 + 4, z * .13 + 9) - .42) * (1 - m) + fond * (1 - m * .5), T.h * t + .02);
}
export function sol(x, z) {
  let d = 0; for (const { p, l } of CHEMINS) if (Math.abs(p[7][0] - x) < 6 && Math.abs(p[7][1] - z) < 6) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0]));
  for (const [a, b, r] of PLACES) d = Math.max(d, 1 - lisse(r - .1, r + .12, Math.hypot(x - a, z - b)));
  d = Math.max(d, 1 - lisse(.96, 1.02, ellipse(x, z, -13.7, -3.2, 4.9, 2.7)) * 1, boite(x, z, -20, -9.9, -7, -4.2, .3) * lisse(9.6, 9, Math.hypot(x + 13, (z + 2) * 1.35)));
  const T = TER, t = boite(x, z, T.x0, T.x1, -11.2, T.z1, .1); const e = boite(x, z, -3.4, 9.6, -4.9, .9, .15) * (1 - d); return { sable: Math.max(t, e) * 1.5, dalle: d * (1 - t) * 1.5, foret: .5 * lisse(-7, -10, z) * (1 - Math.max(d, t)) };
}
