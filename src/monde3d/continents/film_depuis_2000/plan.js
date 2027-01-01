/* LE PLAN DE L'ÎLE : une carte du monde en relief, que la route traverse d'ouest en est. Au nord-ouest la neige de l'Alaska, à l'ouest les canyons rouges et le désert, au sud Hollywood, le lagon du naufragé et la Floride ;
   au nord le fleuve de New York et ses gratte-ciel, puis l'aéroport, l'Irlande, Paris et Londres ; au sud-est le village minier anglais et Bombay. Le nord est au fond, le sud vers le joueur.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const ALASKA = [-15.6, -5.0, .3, .3], CANYON = [-18.4, 5.1, .16, .2], VAN = [-12.8, 7.3, .14, -.25], HOLLY = [-7.0, 6.4, .14, .08], FLORIDE = [5.6, 8.5, .14, -.08],
  SCENE = [-9.1, -4.6, .14, .1], BATTERIE = [-3.4, -5.0, .14, 0], AEROPORT = [3.5, -4.9, .14, -.06], IRLANDE = [9.8, -7.4, .34, 0], GARE = [15.3, -6.4, .14, -.12], MICRO = [17.6, 1.3, .14, -.6],
  MINE = [12.1, 6.0, .14, .04], PATIN = [10.6, 9.6, .14, -.1], TENNIS = [-8.7, 10.8, .14, .08], BOMBAY = [16.2, 5.5, .14, .2];
/* Le lagon du naufragé (lac) et son îlot ; le fleuve de New York, qui naît sous les glaciers de l'Alaska et tombe par-dessus le bord */
export const LAC = { x: -.7, z: 8.9, rx: 3.3, rz: 2.5, y: 0, creux: .9 }, ILOT = [-.3, 9.1];
export const FLEUVE = [[-14.6, -8.2, .32], [-12.0, -8.3, .14], [-8.6, -8.4, .02], [-5.2, -8.6, -.02], [-1.8, -8.9, -.04], [1.4, -9.6, -.08], [2.6, -11.4, -.14], [3.2, -14.6, -.3]];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
export const SENTIERS = [[[-15.8, 1.0], [-15.6, -2.6]], [[-18.0, 2.4], [-18.6, 3.4]], [[-13.6, 1.8], [-13.0, 5.4]], [[-7.6, -1.0], [-7.4, 3.0]], [[-9.0, -2.4], [-9.0, -3.4]], [[-3.4, -2.8], [-3.4, -3.6]], [[3.4, .9], [3.5, -3.4]], [[4.8, 3.4], [5.2, 6.6]], [[9.6, 1.0], [9.8, -4.6]], [[15.2, -2.8], [15.2, -4.4]], [[11.4, .6], [11.8, 3.6]], [[16.3, -.2], [16.2, 2.6]]].map(p => lisserPoints(p, 8));
const rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b)), rect = (x, z, a, b, l, p, m = .35) => (1 - lisse(l - m, l + m, Math.abs(x - a))) * (1 - lisse(p - m, p + m, Math.abs(z - b))), g2 = (x, z, a, b, u, v) => Math.exp(-((x - a) ** 2 / u + (z - b) ** 2 / v));
/* Le relief : le grand pic enneigé de l'Alaska et son voisin, la colline irlandaise qui finit en falaise */
export const relief = (x, z) => .06 + .3 * (fbm(x * .17 + 9, z * .17 + 4, 2) - .45) + 2.9 * g2(x, z, -18.6, -7.9, 3.2, 2.6) + 1.5 * g2(x, z, -15.4, -9.6, 2.4, 1.4) + .7 * g2(x, z, 10.8, -11.2, 6, 1.6);
export const PLATS = [[...ALASKA, 2.6], [...CANYON, 2.0], [...VAN, 2.2], [...HOLLY, 3.2], [...FLORIDE, 2.8], [...SCENE, 2.0], [...BATTERIE, 2.1], [...AEROPORT, 2.6], [5.6, -7.8, .14, 0, 1.4], [...IRLANDE, 2.8], [...GARE, 2.2], [...MICRO, 1.1], [...MINE, 2.8], [...BOMBAY, 2.4], [...PATIN, 1.5], [...TENNIS, 1.5], [-5.0, -11.6, .2, 0, 2.6], [-1.0, -11.6, .2, 0, 1.6]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1, reserve: false }));
export function sol(x, z) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), neige = Math.max(rond(x, z, -16.4, -6.4, 4.4, .9), lisse(1.2, 2.2, relief(x, z)) * (x < -12 ? 1 : 0)), rouge = Math.max(rond(x, z, -18.6, 5.2, 2.8, .7), rond(x, z, -16.6, 5.0, 1.4, .5)), desert = rond(x, z, -12.8, 7.4, 3.3, .9);
  const ville = Math.max(rect(x, z, -6.0, -5.1, 5.0, 1.2), rect(x, z, -3.6, -11.6, 5.6, 1.4), rect(x, z, AEROPORT[0] + .8, -5.6, 2.8, 2.0), rect(x, z, GARE[0], -5.4, 2.0, 1.6), rect(x, z, MICRO[0], MICRO[1], 1.0, 1.0), rect(x, z, MINE[0], MINE[1] - .4, 2.6, .6), rect(x, z, FLORIDE[0], FLORIDE[1] - 1.0, 2.6, 1.2)), poussiere = rond(x, z, BOMBAY[0], BOMBAY[1], 2.6, .7), net = 1 - Math.max(neige, ville);
  return { neige: 2.4 * neige, roche: 1.6 * rouge * (1 - neige), sable: 1.8 * desert * net, dalle: 1.8 * ville * (1 - neige), terre: (Math.max(1.3 * lisse(.6, .36, s), 1.4 * poussiere, .9 * rond(x, z, HOLLY[0] + 1.6, HOLLY[1] + 1.4, .9, .4))) * net * (1 - rouge) };
}
/* Ce que l'herbe et les arbres contournent : [x, z, rayon] */
export const PRIS = [[ALASKA[0], ALASKA[1], 2.6], [CANYON[0], CANYON[1], 2.0], [-16.9, 4.3, .9], [-16.1, 5.5, .5], [VAN[0], VAN[1], 2.2], [-14.3, 6.0, 1.0], [HOLLY[0], HOLLY[1], 3.0], [-4.2, 4.8, .5], [-9.9, 6.0, .5],
  [FLORIDE[0], FLORIDE[1], 2.7], [ILOT[0], ILOT[1], 1.4], [-5, -11.6, 3.0], [-1.2, -11.9, 2.0], [-8.0, -11.4, 1.3], [.6, -11.5, .9],
  [SCENE[0], SCENE[1] - .4, 1.9], [BATTERIE[0], BATTERIE[1], 1.6], [-1.5, -5.4, 1.1], [AEROPORT[0], AEROPORT[1] - .3, 1.8], [6.2, -5.7, 1.3], [5.6, -7.8, .7], [-.6, -4.6, 1.0],
  [IRLANDE[0], IRLANDE[1], 2.5], [GARE[0], GARE[1], 2.1], [MICRO[0], MICRO[1], 1.0], [16.5, 2.3, .45], [MINE[0], MINE[1], 2.6], [BOMBAY[0], BOMBAY[1], 2.3], [PATIN[0], PATIN[1], 1.5], [TENNIS[0], TENNIS[1], 1.5]];
/* Les points de vue de la promenade */
export const VUES = {
    alaska: { cible: [-15.6, 1.0, -5.0], dist: 10, az: 10, el: 18 }, desert: { cible: [-15.4, .7, 6.4], dist: 10, az: -6, el: 22 }, hollywood: { cible: [-7.6, .7, 7.6], dist: 9.5, az: 8, el: 28 },
    naufrage: { cible: [-.4, .4, 9.0], dist: 6.5, az: 0, el: 20 }, floride: { cible: [5.6, 1.0, 7.6], dist: 8, az: -6, el: 18 }, hudson: { cible: [-4.6, .9, -9.2], dist: 10, az: 6, el: 20 },
    broadway: { cible: [-6.6, .8, -5.6], dist: 10.5, az: 4, el: 22 }, terminal: { cible: [4.2, .7, -5.4], dist: 7.5, az: -8, el: 24 }, irlande: { cible: [9.8, .9, -7.6], dist: 7, az: 4, el: 20 },
    hugo: { cible: [15.3, 1.0, -6.6], dist: 6.5, az: -6, el: 16 }, billy: { cible: [11.6, .6, 7.2], dist: 9, az: 0, el: 26 }, bombay: { cible: [16.8, .7, 4.0], dist: 8.5, az: -12, el: 24 } };
