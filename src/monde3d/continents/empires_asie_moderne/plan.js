/* LE PLAN DE L'ÎLE : QUATRE PALAIS, UNE SEULE LUNE. Ce soir, d'Istanbul à Edo, tout le monde fait la fête sous la même lune, où un lapin pile le riz.
   Au fond, de gauche à droite : la mosquée de Soliman, le Taj Mahal posé devant la lune, la Cité interdite, le théâtre kabuki, le mont Fuji. Devant : le café et le théâtre d'ombres, les tulipes et leurs tortues à bougie, la marmite des janissaires, le bassin-miroir, les peintres de miniatures, l'éléphant chez le marchand de porcelaine, l'opéra de Pékin, la grande vague, l'îlot hollandais en éventail, les sumos ; tout au bord, les tapis d'Ispahan, le trône du Paon qu'on emporte sur la pointe des pieds, la grenouille de Bashō.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const LUNE = [-3.0, 6.5, -13.2], SULEY = [-13.9, -6.6, .42, 0], KIOSQUE = [-17.3, 4.5, .18, .3], CAFE = [-15.0, 1.75, .12, .04], KARAGOZ = [-10.0, 1.5, .12, 0], TULIPES = [-13.4, 6.9, .14, 0], JANIS = [-8.2, 7.0, .12, 0],
  TAJ = [-3.0, -7.3, .2, 0], MIROIR = [-3.0, 4.1, .1, 0], PEINTRES = [-3.1, 9.9, .12, 0], TAPIS = [-10.3, 10.2, .1, .06], PAON = [1.9, 10.2, .1, 0], HAIKU = [7.0, 10.4, .1, 0], PORCELAINE = [1.9, 5.5, .12, 0], CITE = [6.7, -6.3, .2, 0], OPERA = [6.5, 6.6, .12, 0],
  KABUKI = [13.0, -4.7, .16, 0], FUJI = [18.2, -5.8], DEJIMA = [11.6, 5.95, 0, 0], VAGUE = [15.5, 7.45, 0, 0], SUMO = [18.5, 3.5, .12, -.1];
export const AMPLITUDE = 2.2, ONDES = 1;
export const zRoute = x => AMPLITUDE * Math.sin(x / 22 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
export const LAC = { x: 13.5, z: 7.55, rx: 4.5, rz: 2.45, y: 0, creux: 1.0 };
export const CHEMINS = [ // [points, largeur, dallé ?]
  [[[-13.9, -2.2], [-13.9, -3.2], [-13.9, -4.0]], 1.8, 1], [[[-15.0, -1.6], [-15.0, -.4], [-15.0, .6]], 1.3, 1], [[[-10.0, -2.0], [-10.1, -.8], [-10.0, .2]], 1.2, 0], [[[-17.6, -1.0], [-17.9, 1.4], [-17.5, 3.0]], 1.0, 1], [[[-7.6, -1.9], [-7.3, 1.6], [-7.8, 4.8]], 1.1, 0],
  [[[-3.0, -1.0], [-3.0, -2.0], [-3.0, -2.8]], 2.2, 1], [[[-5.6, -1.4], [-5.7, 3.0], [-5.2, 7.2], [-4.0, 8.6]], .9, 1], [[[1.7, .6], [1.8, 2.0], [1.9, 3.6]], 1.2, 1], [[[6.6, 1.8], [6.7, .6], [6.7, -.6]], 2.2, 1], [[[6.2, 1.9], [6.3, 3.4], [6.4, 5.0]], 1.2, 0],
  [[[13.0, 2.0], [13.0, .4], [13.0, -1.0]], 1.5, 1], [[[11.5, 2.3], [11.6, 3.8], [11.6, 4.9]], 1.1, 1], [[[17.9, .9], [18.3, 1.8], [18.5, 2.4]], 1.1, 0]
].map(([p, l, d]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, d, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const relief = (x, z) => .05 + .34 * (fbm(x * .16 + 2, z * .16 + 13, 2) - .42);
/* Le Fuji : cône qui s'évase, cratère à peine creusé */
export function fuji(x, z) { const d = Math.hypot(x - FUJI[0], z - FUJI[1]), u = d / 3.85, a = Math.atan2(z - FUJI[1], x - FUJI[0]), n = fbm(Math.cos(a) * 3 + 7, Math.sin(a) * 3 + d * .35, 3) - .5; return d < .55 ? 4.72 - .3 * (1 - lisse(.1, .5, d)) + .3 * n : 6.05 * Math.max(0, 1 - u) ** 1.6 * (1 + .3 * n * lisse(0, .5, u)) ; }
export const PLATS = [[-13.9, -5.6, .42, 2.6], [-13.9, -7.9, .42, 2.4], [-17.3, 4.5, .18, 1.6], [-15.0, 1.9, .12, 1.7], [-10.0, 2.2, .12, 1.9], [-14.4, 6.9, .14, 1.9], [-12.2, 6.9, .14, 1.9], [-8.2, 7.0, .12, 2.1], [-5.2, -7.3, .2, 3.4], [-.8, -7.3, .2, 3.4], [-3.0, 2.6, .1, 2.0], [-3.0, 5.4, .1, 2.0], [-3.1, 9.9, .12, 1.9], [1.0, 5.5, .12, 1.7], [2.9, 5.5, .12, 1.7], [4.4, -6.3, .2, 2.7], [9.0, -6.3, .2, 2.7], [6.7, -2.4, .16, 2.6], [6.5, 6.6, .12, 2.1], [13.0, -4.7, .16, 2.2], [13.0, -2.0, .14, 1.4], [18.5, 3.5, .12, 1.6], [-11.0, 10.2, .1, 1.5], [-9.6, 10.2, .1, 1.5], [1.2, 10.2, .1, 1.5], [2.8, 10.2, .1, 1.5], [7.0, 10.4, .1, 1.9]].map(([x, z, h, r]) => ({ x, z, h, r, marge: .9, reserve: false }));
const oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v), carre = (x, z, a, b, u, v) => Math.max(Math.abs(x - a) / u, Math.abs(z - b) / v);
export function sol(x, z) {
  let t = 0, d = 0; for (const { p, l, d: dal, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) { const q = 1 - lisse(l * .5 - .14, l * .5 + .18, distPolyligne(p, x, z)[0] + .22 * (fbm(x * 2, z * 2, 2) - .5)); dal ? d = Math.max(d, q) : t = Math.max(t, q); }
  const n = .2 * (fbm(x * 1.2, z * 1.2, 2) - .5), a = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.9, 1.08, oval(x, z, P[0] + dx, P[1] + dz, u, v) + n), c = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.97, 1.04, carre(x, z, P[0] + dx, P[1] + dz, u, v));
  d = Math.max(d, c(SULEY, 3.3, 3.1, 0, 0), a(KIOSQUE, 1.9, 1.7), c(TAJ, 4.5, 4.5), c(MIROIR, 2.35, 3.1), c(CITE, 4.2, 5.2, 0, 1.9), c(KABUKI, 2.1, 3.0, 0, .8)); t = Math.max(t, .8 * a(CAFE, 2.2, 1.4), .8 * a(KARAGOZ, 2.2, 1.9, 0, .5), .9 * a(JANIS, 2.5, 1.7), .8 * a(PEINTRES, 2.3, 1.3), .8 * a(PORCELAINE, 2.4, 1.5), .7 * a(OPERA, 2.5, 1.8), .9 * a(SUMO, 1.9, 1.6), .8 * a(TAPIS, 2.3, 1.3), .8 * a(PAON, 2.5, 1.2), .5 * a(HAIKU, 2.0, 1.5));
  /* sous les cerisiers, le sol est rose de pétales : tout l'est de l'île */
  const r = Math.max(t, d), rose = lisse(8.5, 12.5, x + 2.5 * (fbm(x * .4 + 1, z * .4 + 5, 2) - .5)) * lisse(.3, .5, fbm(x * .5 + 4, z * .5 + 9, 2));
  return { terre: 1.1 * t * (1 - d), dalle: 1.35 * d, foret: 1.25 * rose * (1 - r) };
}
