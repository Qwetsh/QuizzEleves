/* LE PLAN DE L'ÎLE : on traverse le siècle de gauche (1900) à droite (années 1990). Emplacements [x, z, rotation], chemins, places, voies, relief. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const L = {
  kiosque: [-17.4, -4.7, 0], tacot: [-14.6, -1.9, .35], metro: [-17, 4.6, .75], colonne: [-14.3, 3.75, 0], cinema: [-13.4, -7.3, .1], immeuble: [-8.8, -8.9, 0], fontaine: [-11, 4.1, 0],
  tour: [.4, -8.3, 0], micro: [.4, -3.6, 0], station: [-5.2, 3.5, 0], piscine: [-4.9, 8, 0], caravane: [-7.9, 7.6, .25], diner: [1.7, 6.5, 0],
  cite: [6.1, -9.9, 0], place: [5.6, -4.8, 0], cabine: [7.45, -4, -.15], tele: [6.65, 7.15, 0], module: [11.4, -6.9, 0], disco: [10.8, 5.45, 0], cassette: [15.6, 1.8, -.06], ordinateur: [16.7, -5.35, -.1], mur: [15.45, 4.95, -.05],
};
export const JALONS = [['1900', -18.7, -.55], ['1920', -12.4, -1.75], ['1930', -7.1, -3.9], ['1950', -2.5, -3.2], ['1960', 3.9, .35], ['1970', 9.4, -1.2], ['1980', 13.7, -3.1], ['1990', 18.3, -3.5]];
export const RUE = lisserPoints([[-19.9, -1.7], [-17, -2.2], [-14, -3.2], [-11, -4.7], [-8, -5.6], [-5, -5.9], [-3.4, -5.9]], 50);              // la rue du tramway
export const RAIL = lisserPoints([[-16.6, 7.6], [-13, 9.2], [-9, 10.35], [-4.5, 11.05], [0, 11.3], [4.5, 11.05], [9, 10.25], [12.7, 9.1], [16, 7.6]], 90); // la voie du train rapide
export const RUISSEAU = [[-11, 6.4, -.02], [-11, 7.1, -.025], [-10.95, 8.2, -.04], [-10.8, 9.4, -.06], [-10.6, 10.6, -.09], [-10.4, 11.8, -.12], [-10.2, 13.2, -.15]];
export const TUNNELS = [[-16.9, 7.4], [16.2, 7.5]];
const PROM = RAIL.filter((_, i) => i > 21 && i < 69 && i % 4 === 1).map(([x, z]) => [x * 1.01, z + 1.42 - .012 * Math.abs(x)]); // la promenade du bord, entre la voie et la falaise
export const CHEMINS = [ // [points, largeur]
  [[[-17.2, -2.6], [-16.9, -.8], [-16.6, 1.2]], 1.3], [[[-16, 5.4], [-15.2, 5.3], [-14, 5.1], [-12.6, 4.8]], 1.3], [[[-14.8, 1.8], [-14.5, 3.2], [-14, 5]], 1.1], [[[-11, 1], [-11, 3]], 1.4], [[[-8.9, -5], [-8.6, -3.6], [-8, -1.6]], 1.5], [[[.4, -1.4], [.4, -3], [.4, -5]], 2], [[[-2.9, -3.4], [-3.8, -4.4], [-4.2, -5.6]], .9],
  [[[1.8, 1.8], [1.7, 3.4], [1.7, 5]], 1.2], [[[5.4, .6], [5.5, -1.2], [5.6, -3]], 1.5], [[[7.8, -3], [9.4, -2.7], [11.2, -2.9]], 1], [[[11.4, -.9], [11.4, -2.4], [11.4, -3.7]], 1.3], [[[16.8, -2.4], [16.7, -4]], 1.3], [[[13.6, 2.6], [13.9, 3.4], [14.6, 4]], .9], [[[12.8, .8], [13.3, 2], [13.5, 3.4]], 1.1], [[[4.9, 3.6], [4.7, 5], [4.6, 7]], .8], [[[-3, 8.6], [-.4, 8.7], [3, 8.9], [6, 9.1], [8.4, 8.6]], .9], [[[-.35, 8.8], [-.35, 10], [-.35, 11.4], [-.35, 12.6]], 1.1], [PROM, 1], [[[-13.3, -4.2], [-13.4, -5.6]], 1.6],
].map(([p, l]) => ({ p: lisserPoints(p, 12), l }));
/* Les esplanades, à la couleur de leur décennie : [x, z, demi-largeur, demi-profondeur, carré du contour, rotation, époque] */
export const ESPLANADES = [[-17.4, -4.6, 2.35, 2.25, 2, 0, 1900], [-14.45, 4.8, 1.25, 1.6, 2.2, 0, 1900], [-13.3, -5.7, 2.2, 1.05, 3, 0, 1930], [-8.8, -7, 2.2, 1.05, 3, 0, 1930], [-11, 4.15, 3, 2.35, 2.4, 0, 1930], [.4, -5.6, 2.75, 2.5, 2.4, 0, 1950], [1.55, 7.3, 2.85, 1.85, 3, 0, 1950],
  [5.6, -5.5, 2.75, 2.95, 3, 0, 1960], [6.65, 7.9, 1.95, 1.85, 3.4, 0, 1960], [10.8, 5.4, 2.7, 2.65, 5, 0, 1970], [15.6, 2.05, 1.95, 1.2, 3.4, -.06, 1970], [16.65, -5.1, 1.95, 1.75, 3.4, -.1, 1990], [15.4, 5.3, 2.4, 1.3, 3.4, -.05, 1990]];
/* 1 sur le contour, moins dedans */
export const esp = ([a, b, rx, rz, n, r], x, z) => { const X = x - a, Z = z - b, c = Math.cos(r), s = Math.sin(r); return (Math.abs((X * c - Z * s) / rx) ** n + Math.abs((X * s + Z * c) / rz) ** n) ** (1 / n); };
/* Le tour de la piscine et de la caravane : du sable */
export const SABLE = [-5.6, 8.1, 3.4, 1.75];
export const ellipse = (x, z, a, b, rx, rz) => Math.hypot((x - a) / rx, (z - b) / rz);
const bosse = (x, z, a, b, rx, rz, h, d = .35) => h * (1 - lisse(d, 1, ellipse(x, z, a, b, rx, rz)));
/* Une ville : le sol est presque plat ; collines plantées au fond, trémie du métro */
export function relief(x, z) {
  let h = 0; const v = .5 * (fbm(x * .16 + 3, z * .16 + 8) - .4);
  h += Math.max(0, v) * lisse(-10.5, -12.5, z) * 2 + 1.1 * lisse(-10.8, -13, z + .06 * Math.abs(x)) + bosse(x, z, 3.9, -12, 3, 2.2, .9) + bosse(x, z, -4.4, -10.6, 2.4, 2.4, 1.3) ;
  h += bosse(x, z, .4, -8.4, 3.7, 4.7, .5, .45);
  { const [a, b, r] = L.metro, X = x - a, Z = z - b, q = Math.max(Math.abs(X * Math.cos(r) - Z * Math.sin(r)) / .92, Math.abs(X * Math.sin(r) + Z * Math.cos(r) - .45) / .8); h -= 1.5 * (1 - lisse(.8, 1.08, q)); }
  return h;
}
export const PLATS = [[-17.4, -4.7, 2, .16], [-13.4, -7.3, 2, .12], [-8.8, -8.9, 2.2, .14], [6.1, -10, 2.6, .16], [5.6, -5.8, 2.5, .12], [11.4, -6.9, 3.2, .14], [16.7, -5.3, 1.9, .12], [-11, 4.4, 2.6, .1], [-5.2, 3.6, 2.8, .1], [1.7, 6.6, 2.4, .1], [6.7, 7.6, 2, .1], [10.8, 5.4, 2.6, .1], [15.6, 1.9, 1.6, .1], [15.4, 5.1, 1.8, .1], [-5.6, 8, 2, .1], [-7.9, 7.6, 1.4, .1]].map(([x, z, r, h]) => ({ x, z, r, h, reserve: false, marge: 1 }));
const E = CHEMINS.map(({ p }) => 1.5 + Math.max(...p.map(q => Math.hypot(q[0] - p[6][0], q[1] - p[6][1]))));
export function sol(x, z) {
  let d = 0; for (let i = 0; i < CHEMINS.length; i++) { const { p, l } = CHEMINS[i]; if (Math.abs(p[6][0] - x) < E[i] && Math.abs(p[6][1] - z) < E[i]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .1, distPolyligne(p, x, z)[0])); }
  for (const e of ESPLANADES) d = Math.max(d, 1 - lisse(.96, 1.02, esp(e, x, z)));
  const [a, b, rx, rz] = SABLE, s = 1 - lisse(.94, 1.03, ellipse(x, z, a, b, rx, rz)); return { dalle: d * 1.6 * (1 - s), sable: s * 1.8, foret: .5 * lisse(-10, -12, z) * (1 - d) };
}
