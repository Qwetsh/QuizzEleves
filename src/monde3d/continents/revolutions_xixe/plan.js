/* LE PLAN DE L'ÎLE : emplacements [x, z, rotation], voie ferrée, canal, chemins, places, relief, nature des sols.
   Au fond, de gauche à droite : la place de la Liberté (1789), la filature à vapeur, la colline du télégraphe, la gare, les boulevards.
   Devant : le jardin ouvrier, le canal et son écluse, le métier à cartes, le kiosque, le laboratoire, les images, l'école. */
import { lisse, mix, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
const { max, min, hypot, abs, sin, cos } = Math;
export const L = {
  salle: [-4.9, -6.15, 0], ateliers: [-10.95, -6.45, 0], filature: [-8.7, -10.05, 0], place: [-16.6, -3.1, 0], chappe: [1, -10.3, .12], gare: [8.2, -8.1, -.24],
  boulevard: [[13.9, -5.75, .06], [16.05, -5.6, -.1], [18.05, -5.05, -.26]], metier: [-6.9, 1.95, 0], kiosque: [-1.3, 5.6, 0], labo: [4.6, 6.9, 0], images: [10.6, 5.5, -.06], ecole: [16.5, 3, -.05], jardin: [-17.4, 6, .12], serre: [6.6, 11.1, 0], eclusier: [-8.95, 5.1, -.57], guinguette: [-10.3, 10.7, .1],
};
/* Passe du repère d'un lieu à celui de l'île */
export const vers = ([x, z, r = 0], a, b) => [x + a * cos(r) + b * sin(r), z - a * sin(r) + b * cos(r)];
/* La voie : elle sort du fond de la gare, prend la courbe derrière la route et entre sous la colline du télégraphe */
export const VOIE = -1.2, RAIL = [...[-5, -3.8, -1.5, .8, 3].map(b => vers(L.gare, VOIE, b)), [5.75, -3.75], [4.95, -2.25], [3.5, -1.6], [2, -2.25], [1.2, -3.9], [1, -5.8], [1, -7.4], [1, -9.4]];
export const PORTAIL = [1, -7.35];
/* Le canal : bief d'amont, sas de l'écluse, bief d'aval plus bas de MARCHE, puis la chute */
export const MARCHE = .62, EAU = -.02, LARGE = 1.5;
export const AMONT = [[-15.6, 4.35], [-14.2, 4.75], [-12.8, 5.5], [-11.4, 6.4]], AVAL = [[-7.6, 8.84], [-6.3, 9.75], [-5.2, 10.9], [-4.5, 12.2], [-4.2, 13.6]];
export const SAS = [AMONT[3], AVAL[0]];
const l = (p, y) => p.map(([x, z]) => [x, z, y]);
export const RIVIERES = [{ pts: l([...AMONT, [-9.6, 7.55]], EAU + .16), largeur: LARGE * 1.12, creux: 1, chute: false }, { pts: l([[-9.3, 7.75], ...AVAL], EAU + .16 - MARCHE), largeur: LARGE * 1.12, creux: .6 }];
export const CHEMINS = [ // [points, largeur]
  [[[-16.5, 1.2], [-16.5, -.2]], 2.4], [[[-5.2, -2.6], [-5, -3.6], [-4.9, -4.8]], 2.6], [[[-10.9, -.6], [-10.9, -2.4], [-10.9, -4.4]], 1.3], [[[-.7, -.6], [-.9, -3], [-1.2, -5.6], [-1.3, -7.6]], 1], [[[10.6, -.4], [10.9, -2], [10.8, -4.4]], 1.9], [[[12.9, -3.7], [15.2, -3.95], [17.4, -3.6], [19.2, -2.7]], 1.9],
  [[[-3.7, -1], [-3.6, 1], [-2.8, 3], [-1.6, 4.4]], 1.5], [[[-3.4, 2.4], [-4.9, 4.2], [-6.1, 5.7], [-6.9, 7.1]], 1.1], [[[-1.2, 7], [-.6, 8.6], [1.4, 9.4], [4.4, 9.2], [8, 9], [11, 8.8], [14, 7.6], [16.4, 6.4]], 1.2], [[[4.4, 3.2], [4.5, 4.4], [4.6, 5.6]], 1.2], [[[10.4, 1.2], [10.5, 2.6], [10.5, 4]], 1.2], [[[14, -.6], [13.8, 1.4], [13.8, 4], [14.6, 5.4]], 1.2], [[[-17, 2.6], [-17.2, 3.6], [-17.3, 4.6]], 1],
].map(([p, w]) => ({ p: lisserPoints(p, 14), l: w }));
/* Places bâties [x, z, demi-largeur, demi-profondeur, carré du contour, rotation] */
export const AIRES = { place: [-16.6, -3, 3.1, 2.95, 2.4, 0], usine: [-7.9, -4.5, 6, 1.1, 4, 0], parvis: [10.8, -4, 1.9, 1.1, 3, -.1], metier: [-6.9, 2.4, 2.1, 1.55, 4, 0], kiosque: [-1.3, 5.6, 2.35, 2.2, 2, 0], labo: [4.6, 7.2, 2.5, 1.6, 4, 0], images: [10.6, 5.8, 2.9, 1.8, 4, -.06], ecole: [16.4, 4.4, 2.8, 2.1, 4, -.05] };
export const dansAire = ([a, b, rx, rz, n = 2, r = 0], x, z) => { const X = x - a, Z = z - b, c = cos(r), s = sin(r); return (abs((X * c - Z * s) / rx) ** n + abs((X * s + Z * c) / rz) ** n) ** (1 / n); };
const RL = lisserPoints(RAIL, 60);
export const surVoie = (x, z) => distPolyligne(RL, x, z)[0];
/* Le long de l'écluse : u = 0 aux portes d'amont, 1 à celles d'aval */
export const lelong = (x, z) => { const [[a, b], [c, d]] = SAS, X = c - a, Z = d - b; return ((x - a) * X + (z - b) * Z) / (X * X + Z * Z); };
export function relief(x, z) {
  let h = 1 * (fbm(x * .16 + 4, z * .16 + 9, 3) - .45) * lisse(-3, -8, z) * .6;
  const [cx, cz] = L.chappe, q = hypot((x - cx) / 3.3, (z - cz) / 3.1); h = mix(h, 3.1, (1 - lisse(.42, 1, q)) * lisse(-7.35, -8.3, z));
  h += .7 * lisse(-11.4, -13, z) * (1 - lisse(3, 6, abs(x - 1)) * .4);
  h -= (MARCHE - .06) * lisse(.95, 1.12, lelong(x, z)) * lisse(2.6, .2, x + (13 - z) * .4) * lisse(7.4, 8.8, z); return h; // la berge d'aval est plus basse
}
export const PLATS = [[-16.6, -3, 3, .12], [-4.9, -5.9, 3.3, .14], [-11, -6.4, 2.6, .14], [-8.7, -10, 2.4, .14], [-12.2, -9.8, 1.8, .14], [8.3, -8.2, 4.2, .12], [3.6, -3.6, 1.6, .1], [10.8, -4.6, 1.8, .12], [13.9, -5.4, 1.5, .12], [16, -5.2, 1.5, .12], [18, -4.7, 1.3, .12], [-6.9, 2.2, 1.9, .1], [-1.3, 5.6, 2.3, .1], [4.6, 7.1, 2.1, .1], [9.4, 5.8, 1.9, .1], [12, 5.6, 1.9, .1], [15.2, 4.2, 2, .1], [17.6, 4, 2, .1], [16.6, 5.4, 2.4, .1], [-17.4, 6, 1.9, .1], [-8.95, 5.1, 1.1, .1], [6.6, 11.1, 1.5, .08], [-10.5, 10.6, 1.4, .06]].map(([x, z, r, h]) => ({ x, z, r, h, marge: 1, reserve: false }));
const E = CHEMINS.map(({ p }) => 1.6 + max(...p.map(q => hypot(q[0] - p[7][0], q[1] - p[7][1]))));
export function sol(x, z) {
  let d = 0; for (let i = 0; i < CHEMINS.length; i++) { const { p, l } = CHEMINS[i]; if (abs(p[7][0] - x) < E[i] && abs(p[7][1] - z) < E[i]) d = max(d, 1 - lisse(l * .5 - .08, l * .5 + .1, distPolyligne(p, x, z)[0])); }
  for (const e of Object.values(AIRES)) d = max(d, 1 - lisse(.95, 1.02, dansAire(e, x, z)));
  const v = z < 0 && x > 0 && x < 10 ? 1 - lisse(.5, .7, surVoie(x, z)) : 0; const [gx, gz, gr] = L.gare, ga = (x - gx) * cos(gr) - (z - gz) * sin(gr), gb = (x - gx) * sin(gr) + (z - gz) * cos(gr), q = (1 - lisse(3.1, 3.4, abs(ga))) * (1 - lisse(3.3, 3.6, gb)) * lisse(-5.4, -5, gb), w = max(v, q); // le ballast sous la halle
  return { dalle: d * 1.7 * (1 - w), sable: w * 1.6, foret: .5 * lisse(-10.8, -12.4, z) * (1 - d) };
}
