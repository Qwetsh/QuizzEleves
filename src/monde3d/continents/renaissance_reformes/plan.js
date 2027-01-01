/* LE PLAN DE L'ÎLE : LES FEUILLES QUI S'ENVOLENT. À l'ouest, la presse de Gutenberg imprime ; le vent emporte les feuilles d'un bout à l'autre de l'île, et chaque lieu en attrape une.
   Au fond, de gauche à droite : Chambord et son double escalier, l'atelier où sourit Mona Lisa, la grande coupole de Florence en chantier et son campanile, le David dans sa cage de bois, la chapelle de Michel-Ange et l'éléphant du pape.
   Devant : l'imprimerie, la porte de Wittenberg, les saucisses de Zurich, la lagune de Venise, le Camp du Drap d'or, la ronde de Copernic, le rhinocéros de Dürer, le jeu de paume, le banquet des fraises.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const CHAMBORD = [-15.3, -6.5, .2, .06], ATELIER = [-7.1, -5.9, .16, .04], DOME = [1.3, -7.0, .18, 0], BOEUFS = [-3.0, -3.55, .14, 0], OEUF = [3.7, -2.0, .14, 0], DAVID = [10.1, -2.3, .16, 0], SIXTINE = [15.3, -5.0, .16, -.08], HANNO = [17.3, -1.75, .14, 0],
  PRESSE = [-16.7, 4.6, .16, .14], LUTHER = [-10.9, 4.3, .16, .06], SAUCISSES = [-12.9, 8.3, .12, .1], PALAIS = [-4.5, 4.55, .16, 0], PONT = [-4.72, 11.75, .1, 0], DRAP = [4.1, 6.9, .12, 0], COPERNIC = [11.5, 7.5, .1, 0], DURER = [17.2, 4.5, .14, -.16], FRAISES = [6.9, 11.35, .1, .04], PAUME = [.35, 10.7, .1, 0], VIGNE = [-9.7, 10.4, .12, .12];
export const AMPLITUDE = 2.1, ONDES = 1;
export const LAC = { x: -4.5, z: 7.75, rx: 4.3, rz: 2.55, y: 0, creux: 1.0 }, CANAL = [[-4.5, 9.2, 0], [-4.7, 11.0, 0], [-4.75, 12.6, -.03], [-4.8, 15, -.1]], LCANAL = 1.5;
export const CHEMINS = [ // [points, largeur, dallé ?]
  [[[-15.2, -1.9], [-15.2, -3.0], [-15.3, -4.2]], 1.6, 1], [[[-7.4, -1.9], [-7.3, -2.8], [-7.2, -3.8]], 1.3, 0], [[[1.2, .0], [1.25, -1.6], [1.3, -3.2]], 2.0, 1], [[[10.3, 1.8], [10.2, .4], [10.1, -.9]], 1.4, 1], [[[15.0, 1.5], [14.9, .0], [14.9, -2.6]], 1.7, 1],
  [[[-16.4, -1.4], [-16.7, .4], [-16.8, 2.0]], 1.2, 0], [[[-11.2, -2.0], [-11.0, .6], [-10.9, 3.4]], 1.5, 0], [[[-12.2, 4.4], [-12.9, 5.8], [-13.0, 7.2]], 1.0, 0], [[[-4.0, -1.0], [-4.3, 1.2], [-4.4, 3.8]], 1.3, 1], [[[3.0, .9], [3.5, 2.6], [3.9, 4.4]], 1.4, 0], [[[11.3, 2.3], [11.4, 3.6], [11.5, 4.8]], 1.3, 1], [[[16.9, 1.2], [17.3, 2.2], [17.6, 3.0]], 1.2, 0], [[[2.9, 8.4], [1.9, 8.8], [1.2, 9.4]], .9, 0], [[[3.4, .8], [3.6, -.2], [3.7, -1.2]], 1.0, 0]
].map(([p, l, d]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, d, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const relief = (x, z) => .05 + .34 * (fbm(x * .16 + 2, z * .16 + 7, 2) - .42);
export const PLATS = [[-17.2, -6.4, .2, 2.4], [-13.4, -6.5, .2, 2.4], [-15.3, -5.4, .2, 2.4], [...ATELIER.slice(0, 3), 2.7], [1.3, -7.0, .18, 4.0], [5.6, -7.0, .18, 2.6], [8.9, -7.0, .18, 1.3], [-3.0, -3.55, .14, 1.35], [3.7, -2.0, .14, 1.2], [10.1, -2.3, .16, 1.8], [13.6, -4.8, .16, 2.3], [17.0, -4.9, .16, 2.3], [17.2, -1.8, .14, 1.3],
  [...PRESSE.slice(0, 3), 2.5], [...LUTHER.slice(0, 3), 2.1], [...SAUCISSES.slice(0, 3), 1.6], [-6.3, 4.3, .16, 1.2], [-4.5, 4.3, .16, 1.2], [-2.7, 4.3, .16, 1.2], [...DRAP.slice(0, 3), 3.1], [...COPERNIC.slice(0, 3), 3.0], [...DURER.slice(0, 3), 2.2], [...FRAISES.slice(0, 3), 1.8], [-.7, 10.7, .1, 1.6], [1.4, 10.7, .1, 1.6], [...VIGNE.slice(0, 3), 1.6]].map(([x, z, h, r]) => ({ x, z, h, r, marge: .9, reserve: false }));
const oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v), carre = (x, z, a, b, u, v) => Math.max(Math.abs(x - a) / u, Math.abs(z - b) / v);
export function sol(x, z, h) {
  let t = 0, d = 0; for (const { p, l, d: dal, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) { const q = 1 - lisse(l * .5 - .14, l * .5 + .18, distPolyligne(p, x, z)[0] + .25 * (fbm(x * 2, z * 2, 2) - .5)); dal ? d = Math.max(d, q) : t = Math.max(t, q); }
  const n = .2 * (fbm(x * 1.2, z * 1.2, 2) - .5), a = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.9, 1.08, oval(x, z, P[0] + dx, P[1] + dz, u, v) + n), c = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.97, 1.04, carre(x, z, P[0] + dx, P[1] + dz, u, v));
  d = Math.max(d, c(DOME, 5.9, 3.0, 2.9, .7), c(SIXTINE, 3.1, 1.7, 0, .2), c(PALAIS, 3.4, .95, 0, .15), a(CHAMBORD, 4.9, 2.3, 0, .2), a(COPERNIC, 3.0, 2.9));
  t = Math.max(t, .9 * a(BOEUFS, 1.35, 1.1), .6 * a(ATELIER, 2.9, 1.9, 0, .6), .8 * a(DAVID, 2.0, 1.4), .8 * a(HANNO, 1.9, .9), .75 * a(PRESSE, 2.6, 2.0), .8 * a(LUTHER, 2.4, 1.6, 0, .6), .7 * a(SAUCISSES, 1.8, 1.2), .55 * a(DRAP, 1.7, 1.1, 0, .9), .6 * a(DURER, 2.1, 1.5), .7 * a(FRAISES, 2.3, .9), .6 * a(VIGNE, 1.7, 1.3));
  const r = Math.max(t, d); return { terre: 1.0 * t * (1 - d), dalle: 1.35 * d, foret: .45 * lisse(.55, .75, fbm(x * .35 + 9, z * .35 + 2, 2)) * (1 - r) };
}
