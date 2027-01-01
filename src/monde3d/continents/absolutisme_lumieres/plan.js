/* LE PLAN DE L'ÎLE : DU SOLEIL AUX LUMIÈRES. Un seul rai d'or part du soleil posé sur le toit de Versailles, traverse l'île par-dessus la route, frappe le prisme de Newton et s'ouvre en sept couleurs ; chacune tombe sur un lieu des Lumières et y allume sa lanterne.
   À gauche, la lumière d'un seul : le château ouvert comme une maison de poupée (lever, bal, ballet), le jardin à la française, le bassin d'Apollon, Molière et les mousquetaires. Au milieu, Newton, la pomme et Émilie du Châtelet. À droite, la lumière de tous : le chantier de Pierre le Grand, la montgolfière, le café, l'enfant Mozart, l'Encyclopédie, les pommes de terre gardées, le cerf-volant de Franklin.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const PALAIS = [-8.2, -6.9, .1, 0], JARDIN = [-8.2, -2.1, .1, 0], APOLLON = [-8.2, 6.75, .1, 0], MOLIERE = [-15.0, 6.8, .12, .12], MOUSQ = [-1.9, 6.2, .12, 0], NEWTON = [2.2, -5.9, .14, 0],
  CHANTIER = [9.0, -6.7, .12, 0], BALLON = [16.0, -5.3, .14, 0], CAFE = [4.5, 3.1, .12, .05], MOZART = [3.4, 8.5, .12, 0], ENCYCLO = [10.0, 5.3, .12, 0], CANAL = [-8.2, 10.45, .1, 0], TULIPES = [-1.3, 10.3, .12, 0], MAGDEBOURG = [9.9, 9.4, .12, -.03], PATATES = [15.6, 5.3, .12, -.08], FRANKLIN = [18.5, 2.3, .14, 0];
export const AMPLITUDE = -2.0, ONDES = 1, zRoute = x => AMPLITUDE * Math.sin(x / 22 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
/* La lumière : du soleil au prisme, puis du prisme aux sept lanternes (rouge en haut, violet en bas, comme dans le vrai arc-en-ciel) */
export const SOLEIL = [-8.2, 6.5, -7.7], PRISME = [3.5, 5.75, -7.0];
export const LANTERNES = [['#ff3b30', [13.3, 3.3, -5.4]], ['#ff8a1e', [17.1, 2.0, 1.1]], ['#ffe03a', [13.4, 1.9, 3.5]], ['#42d84a', [9.0, 2.2, 3.2]], ['#3aa8ff', [6.95, 2.3, 1.5]], ['#4a5cff', [5.0, 2.2, -4.5]], ['#b052ff', [1.0, 1.9, 7.2]]];
export const CHEMINS = [ // [points, largeur, gravier ?]
  [[[-8.2, 1.2], [-8.2, -.6], [-8.2, -4.2]], 1.5, 1], [[[-8.2, 2.4], [-8.2, 3.4], [-8.2, 4.2]], 1.6, 1], [[[-14.6, 2.4], [-14.9, 3.4], [-15.1, 4.4]], 1.2, 0], [[[-2.2, 1.0], [-2.1, 2.8], [-1.9, 4.6]], 1.1, 0], [[[2.0, -1.2], [2.1, -2.6], [2.2, -3.8]], 1.3, 0],
  [[[9.0, -2.6], [9.0, -3.4], [9.0, -4.2]], 1.8, 0], [[[15.9, -2.0], [16.2, -2.8], [16.4, -3.4]], 1.6, 0], [[[4.3, -.4], [4.4, .6], [4.5, 1.4]], 1.3, 1], [[[7.9, -.9], [8.0, 1.0], [7.7, 3.4], [6.6, 5.6], [4.9, 7.0]], 1.0, 0], [[[8.0, 1.0], [9.2, 2.2], [10.0, 3.2]], .9, 0], [[[14.6, -.8], [14.9, 1.0], [15.3, 2.8]], 1.1, 0], [[[18.3, .2], [18.3, .6], [18.3, 1.1]], .8, 0]
].map(([p, l, d]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, d, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const relief = (x, z) => .05 + .34 * (fbm(x * .16 + 2, z * .16 + 7, 2) - .42);
/* Aplats : [x, z, altitude, rayon] */
export const PLATS = [[-13, -6.9, .1, 2.4], [-8.2, -7.2, .1, 3.2], [-3.4, -6.9, .1, 2.4], [-12, -1.9, .1, 2.5], [-8.2, -2.2, .1, 3.0], [-4.4, -1.9, .1, 2.5], [-9.6, 6.6, .1, 2.7], [-6.8, 6.6, .1, 2.7], [-15.0, 7.0, .12, 2.9], [-1.9, 6.2, .12, 2.2], [2.2, -5.9, .14, 2.4], [7.4, -6.6, .12, 2.5], [10.6, -6.6, .12, 2.5], [16.0, -5.3, .14, 2.4], [4.5, 3.1, .12, 2.2], [3.4, 8.5, .12, 2.2], [10.0, 5.4, .12, 2.8], [15.6, 5.2, .12, 2.5], [18.5, 2.3, .14, 1.4], [-10.2, 10.4, .1, 1.4], [-8.2, 10.4, .1, 1.4], [-6.2, 10.4, .1, 1.4], [-1.3, 10.4, .12, 2.1], [8.4, 9.4, .12, 1.7], [11.4, 9.4, .12, 1.7], [-17.8, -1.7, .1, 1.5]].map(([x, z, h, r]) => ({ x, z, h, r, marge: .9, reserve: false }));
const carre = (x, z, a, b, u, v) => Math.max(Math.abs(x - a) / u, Math.abs(z - b) / v), oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v);
export function sol(x, z) {
  let t = 0, s = 0; for (const { p, l, d, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) { const q = 1 - lisse(l * .5 - .12, l * .5 + .14, distPolyligne(p, x, z)[0] + (d ? 0 : .25 * (fbm(x * 2, z * 2, 2) - .5))); d ? s = Math.max(s, q) : t = Math.max(t, q); }
  const n = .2 * (fbm(x * 1.2, z * 1.2, 2) - .5), a = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.9, 1.08, oval(x, z, P[0] + dx, P[1] + dz, u, v) + n), c = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.97, 1.03, carre(x, z, P[0] + dx, P[1] + dz, u, v));
  s = Math.max(s, c(JARDIN, 6.3, 2.35, 0, .05), a(APOLLON, 4.3, 3.1), c(CANAL, 3.9, 1.05)); t = Math.max(t, .85 * a(MOLIERE, 2.5, 1.9, 0, .5), .8 * a(MOUSQ, 2.3, 1.7), .9 * a(CHANTIER, 4.2, 2.3), .7 * a(BALLON, 2.5, 1.8), .7 * a(TULIPES, 2.3, 1.4), .8 * a(MAGDEBOURG, 3.1, 1.0), 1.1 * c(PATATES, 1.95, 1.4, 0, .15));
  const d = Math.max(c(CAFE, 2.3, 1.5), a(MOZART, 2.5, 1.6), .0);
  return { terre: 1.1 * t * (1 - Math.max(s, d)), sable: 1.35 * s * (1 - d), dalle: 1.3 * d, foret: .35 * lisse(.55, .75, fbm(x * .35 + 4, z * .35 + 2, 2)) * (1 - Math.max(t, s, d)) };
}
