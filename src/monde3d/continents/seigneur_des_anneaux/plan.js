/* LE PLAN DE L'ÎLE : la route est le voyage de la Communauté. Elle part de la Comté, vert tendre et ensoleillée, à l'ouest ; longe la montagne de la Moria, le fleuve des rois de pierre, le Rohan et la cité blanche,
   et finit au Mordor, cendres et lave, sous un ciel qui noircit. Derrière la route, les grands décors en silhouette ; devant, les scènes basses. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const FETE = [-19.6, -2.7, .16, .25], CULDESAC = [-15.4, -5.9, .2, 0], PORTE = [-12.1, -7.5, .14, .3], MONT = [-9.3, -9.9, .4, 0], PONT = [-5.1, -7.0, .12, 0], ARGONATH = [.9, -8.9, -.1, 0], GOUFFRE = [7.2, -7.0, .15, 0], MINAS = [12.8, -7.0, .16, 0], DESTIN = [17.6, -5.6, .1, 0], BARAD = [20.5, -3.4, .2, 0],
  TROUS = [-19.3, 4.7, .15, -.15], CAVALIER = [-15.6, 8.1, .12, 0], TROLLS = [-10.8, 4.9, .12, .3], ISENGARD = [-5.8, 9.9, .02, 0], GOLLUM = [1.8, 6.8, 0, 0], TRESOR = [-2.2, 4.4, .12, 0], VENTEUX = [1.0, 10.8, .1, 0], CHARGE = [7.0, 8.6, .12, 0], OLIFANT = [13.6, 8.2, .12, -.2], ARAIGNEE = [17.8, 4.4, .15, -.3];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* Le fleuve des rois : il naît derrière la route et tombe par-dessus le bord ; trois lacs (la mare du Guetteur, la mare de Gollum, Isengard noyée) */
export const RIVIERE = [[.5, -3.4, 0], [.6, -5.3, 0], [.8, -7.2, 0], [.9, -8.9, 0], [1.0, -10.8, 0], [1.1, -12.4, 0], [1.15, -13.4, 0]];
export const LACS = [{ x: -11.45, z: -5.35, rx: 1.3, rz: .75, creux: .7 }, { x: 1.8, z: 6.8, rx: 1.35, rz: .9, creux: .6 }, { x: ISENGARD[0], z: ISENGARD[1], rx: 2.05, rz: 1.75, creux: .5 }];
export const SENTIERS = [[[-15.4, -4.3], [-15.2, -2.0], [-14.9, .6]], [[-19.6, -1.3], [-19.4, -.1]], [[12.8, -4.3], [12.8, -2.6]], [[-12.5, -6.7], [-13.1, -5.3], [-12.7, -1.2]]].map(p => lisserPoints(p, 8));
/* La file de la Communauté marche devant la route, de la montagne au fleuve */
export const FILE = [-10.8, -.8, 1.75];
/* Les feux d'alerte, de la cité vers l'ouest : [x, z, hauteur du piton] */
export const FEUX = [[9.9, -11.2, 3.6], [5.0, -11.7, 3.0], [-4.4, -11.3, 3.2]];
const g2 = (x, z, a, b, u, v) => Math.exp(-((x - a) ** 2 / u + (z - b) ** 2 / v)), rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b));
export function relief(x, z) {
  let h = .06 + .22 * (fbm(x * .16 + 3, z * .16 + 8, 2) - .45);
  h += lisse(-10.5, -13.5, x) * .45 * (fbm(x * .28 + 7, z * .28 + 1, 2) - .38) + .9 * g2(x, z, -15.4, -8.4, 4, 2.4) + .5 * g2(x, z, -19.6, 5.6, 2.5, 1.2);
  h += 1.1 * g2(x, z, -9.3, -10.2, 5, 3.6) + .45 * g2(x, z, -6.2, -9.6, 3, 2) + .8 * g2(x, z, 7.2, -10.4, 7, 2.2) + .6 * g2(x, z, 12.8, -9.6, 5, 2.2);
  h += .6 * g2(x, z, 17.6, -5.6, 4, 3) + lisse(14.5, 17, x) * .35 * (fbm(x * .5 + 2, z * .5 + 9, 2) - .4);
  return h;
}
export const PLATS = [[...FETE, 2.0], [...CULDESAC, 1.5], [-15.3, -3.6, .16, 0, 1.0], [...PORTE, 1.2], [...PONT, 2.6], [-1.15, -8.9, -.05, 0, 1.0], [2.95, -8.9, -.05, 0, 1.0], [...GOUFFRE, 3.0], [7.2, -4.2, .14, 0, 2.6], [...MINAS, 2.6], [12.8, -3.9, .14, 0, 1.0], [...BARAD, 1.0],
  [...TROUS, 1.6], [...CAVALIER, 1.6], [...TROLLS, 1.5], [...TRESOR, 1.8], [...VENTEUX, 1.8], [...CHARGE, 3.0], [...OLIFANT, 2.4], [...ARAIGNEE, 1.9]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1, reserve: false }));
/* Le sol : chemins de terre clairs dans la Comté, roche autour de la montagne et des gorges, dalles devant la cité blanche, cendre au Mordor */
export function sol(x, z) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), bord = lisse(.985, .9, Math.hypot(x / 22, z / 14)), mordor = lisse(14.6, 16.8, x) * bord, roc = Math.max(rond(x, z, -9.3, -9.9, 3.2, .9), rond(x, z, -5.1, -7.0, 2.7, .7), .8 * rond(x, z, 7.2, -9.2, 3.4, 1), .7 * rond(x, z, 12.8, -9.6, 2.8, 1)) * (1 - mordor), dalle = Math.max(rond(x, z, 12.8, -3.8, 1.4, .4), rond(x, z, 7.2, -4.6, 2.6, .8) * .55), foret = Math.max(rond(x, z, -15.0, 7.4, 2.4, .9), .8 * rond(x, z, -5.8, 9.9, 3.3, .8), .6 * rond(x, z, 17.8, 4.4, 2.2, .7));
  return { neige: 2.6 * mordor, roche: 1.3 * roc, dalle: 1.6 * dalle * (1 - mordor), terre: (1.3 * lisse(.6, .34, s) + .5 * rond(x, z, 13.6, 7.4, 3.0, 1) + .4 * rond(x, z, 7.0, 8.6, 3.4, 1)) * (1 - mordor), foret: .9 * foret, sable: .55 * lisse(3.4, 5, x) * lisse(11.5, 9.5, x) * (z > zRoute(x) ? 1 : 0) };
}
