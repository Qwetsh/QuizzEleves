/* LE PLAN DE L'ÎLE : le jour du départ. Emplacements [x, z, altitude, rotation].
   Au fond à gauche, le fjord entre ses deux parois et le grand navire à quai, proue vers l'ouest ; au fond à droite, la halle et l'église en bois debout. Devant, de gauche à droite : le chantier naval, le métier à voiles, le hnefatafl géant, le marché, la pierre aux serpents, la forge, le navire de pierres et les bains du samedi.
   Derrière, dans le ciel : l'Islande, le Groenland, le Vinland. Tout autour, le serpent-monde se mord la queue. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const EAU = -.12, NAVIRE = [-6.3, -6.5, EAU, Math.PI + .1], QUAI = [-5.5, -3.85, 0, 0], HALLE = [8.9, -6.9, .3, 0], EGLISE = [16.9, -6.0, .8, -.24], SECHOIR = [-15.4, -3.75, .14, 0], BARQUE = [-17.0, -7.05, EAU, Math.PI - .1],
  CHANTIER = [-14.7, 4.7, .16, .1], METIER = [-8.9, 7.0, .14, .22], VOILERIE = [-8.6, 9.9, .12, 0], OPERA = [-4.9, 4.6, .14, .1], TAFL = [-1.7, 8.2, .14, .12], MARCHE = [4.5, 3.4, .12, 0], PIERRE = [10.7, 5.6, .16, -.18], FORGE = [16.2, 6.0, .2, -.2], NEF = [6.2, 10.0, .3, .04], BAINS = [13.0, 9.2, .16, -.15], PECHE = [2.5, 13.1, 0, 0], PRE = [-13.7, 9.5, .12, .1];
export const LAC = { x: -5.8, z: -6.2, rx: 9.0, rz: 3.2, y: 0, creux: 1.35 }, SORTIE = [[-11.6, -6.6, 0], [-14.4, -6.8, 0], [-17.4, -7.0, 0], [-20, -7.3, 0], [-22.4, -7.7, 0]];
export const zRoute = x => -2.1 * Math.sin(x / 22 * 2 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
export const CHEMINS = [ // [points, largeur]
  [[[-5.2, 1.6], [-5.3, -.2], [-5.4, -2.6]], 2.2], [[[9.2, -1.2], [9.3, -2.8], [9.3, -4.6]], 1.7], [[[17.2, .8], [16.7, -1.2], [16.4, -3.4]], 1.3], [[[-14.6, -.6], [-14.8, .8], [-15.0, 2.6]], 1.3], [[[-9.2, 2.4], [-9.4, 3.9], [-9.4, 5.6]], 1.1], [[[-3.6, 2.6], [-2.8, 4.4], [-2.2, 5.8]], 1.1],
  [[[3.4, -1.4], [3.9, .2], [4.4, 2.0]], 1.8], [[[10.6, .4], [10.7, 2.4], [10.7, 4.4]], 1.0], [[[15.6, 2.4], [15.9, 3.4], [16.0, 4.8]], 1.1], [[[11.4, 5.4], [12.4, 6.8], [12.8, 8.0]], .9], [[[4.6, 5.6], [5.2, 7.0], [5.8, 8.2]], .9]
].map(([p, l]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
/* Les parois du fjord : deux massifs, une brèche au milieu où la voile se découpe sur le ciel. paroi(x, t) : altitude à la fraction t entre le pied (0) et le bord de l'île (1) */
const cime = (x, c, l, h) => h * Math.exp(-(((x - c) / l) ** 2));
export const crete = x => cime(x, -12.6, 2.9, 7.6) + cime(x, 1.1, 3.1, 9.6) + cime(x, -16.6, 1.7, 2.6) + cime(x, 6.2, 2.6, 3.6) + cime(x, 11.5, 3.4, 1.5);
export const pied = x => { const q = 1 - ((x - LAC.x) / LAC.rx) ** 2, lac = LAC.z - LAC.rz * Math.sqrt(Math.max(0, q)) - .1; return x > -3 ? Math.min(lac, -9.45 * lisse(-1, 4, x) - 8.3 * (1 - lisse(-1, 4, x))) : Math.min(lac, -8.75); };
export function paroi(x, t, z) {
  const n = fbm(x * .55 + 2, z * .4 + 7, 3), c = Math.abs(fbm(x * 1.25 + 11, z * .5, 3) - .5) * 2, H = crete(x) * (.74 + .5 * n), m = .7 * lisse(0, .42, t + .22 * (n - .5)) + .3 * lisse(.36, .88, t) - .1 * lisse(.85, 1, t), h = H * m;
  return h + Math.min(1, h * .6) * (.17 * Math.sin(h * 3.7 + 5 * n) + .75 * (.32 - c) * (1 - .5 * t));
}
export function relief(x, z) { return .04 + .42 * (fbm(x * .15 + 8, z * .15 + 3, 2) - .42) + .3 * lisse(17, 20, Math.abs(x)) + .45 * Math.min(2.4, crete(x)) * lisse(-9.8, -11.6, z); }
export const PLATS = [[...HALLE, 3.6], [HALLE[0] - 3.2, HALLE[1], HALLE[2], 0, 2.3], [HALLE[0] + 3.2, HALLE[1], HALLE[2], 0, 2.3], [...EGLISE, 3.1], [-17, 4.9, .16, 0, 1.9], [-13.2, 4.6, .16, 0, 1.9], [...METIER, 1.9], [...VOILERIE, 1.8], [...OPERA, 1.5], [...TAFL, 2.6], [2.2, 3.6, .12, 0, 1.7], [4.5, 3.6, .12, 0, 2.2], [7.0, 3.6, .12, 0, 1.7], [...PIERRE, 1.4], [...FORGE, 1.9], [...NEF, 1.7], [NEF[0] - 2.2, NEF[1], .22, 0, 1.5], [NEF[0] + 2.2, NEF[1], .22, 0, 1.5], [...BAINS, 2.0], [...SECHOIR, .6], [...PRE, 1.4]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: .9, reserve: false }));
const oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v);
export function sol(x, z, h) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .16, l * .5 + .2, distPolyligne(p, x, z)[0] + .3 * (fbm(x * 2, z * 2, 2) - .5)));
  const n = .16 * (fbm(x * 1.3, z * 1.3, 2) - .5), a = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.9, 1.08, oval(x, z, P[0] + dx, P[1] + dz, u, v) + n);
  d = Math.max(d, a(CHANTIER, 4.6, 2.5, 0, .5), a(MARCHE, 4.2, 2.5, 0, .2), a(FORGE, 2.2, 1.9), a(BAINS, 2.0, 1.6), a(OPERA, 1.7, 1.2), a(HALLE, 5.0, 2.6, 0, .6), a(METIER, 1.7, 1.1, 0, .4));
  const plage = Math.max(a(QUAI, 6.6, 1.5, 0, .5), a(SECHOIR, 3.6, 1.5)) * (1 - d);
  return { terre: 1.1 * d, sable: 1.2 * plage, foret: .5 * lisse(.52, .72, fbm(x * .35 + 4, z * .35 + 9, 2)) * (1 - d) * (1 - plage), roche: z < -8.8 ? .5 * lisse(.5, 1.6, h) : 0 };
}
