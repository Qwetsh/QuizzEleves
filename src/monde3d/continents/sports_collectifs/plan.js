/* LE PLAN DE L'ÎLE. Au fond, de gauche à droite : vestiaire et bus, grand stade, place de la Coupe et des ballons, salle de basket.
   Devant : handball, volley, fontaine et rivière, rugby, terrain de quartier ; au bord : maison de l'arbitre, atelier des maillots, buvette.
   Emplacements [x, z, altitude, rotation], chemins, relief et sols : tout ce qui se place se lit ici. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const STADE = [-4.9, -5.9, .12, 0], SALLE = [13.4, -4.15, .14, -.2], COUPE = [6.35, -6.6, .16, 0], VEST = [-17.3, -5.3, .2, .2], BUS = [-13.95, -3.75, .12, .1];
export const RUGBY = [5.75, 5.0, .1, 0], HAND = [-14.55, 3.75, .1, -.14], VOLLEY = [-6.5, 6.75, .1, .07], CITY = [15.72, 5.62, .1, -.13];
export const FONTAINE = [-1.55, 4.75, .1, 0], ARBITRE = [2.35, 10.55, .12, .1], ATELIER = [7.0, 10.75, .12, -.06], BUVETTE = [11.3, 9.75, .12, -.3], PIQUE = [-12.9, 8.6, .12, .2], GLACE_P = [-6.7, 11.35, .14, -.05];
/* Lieux où rien ne pousse : [lieu, demi-largeur, demi-profondeur] */
export const PRIS = [[STADE, 7.3, 5.0], [SALLE, 5.1, 4.0], [COUPE, 2.5, 2.5], [VEST, 2.5, 1.8], [BUS, 1.6, 1.0], [RUGBY, 5.85, 3.55], [HAND, 4.4, 2.45], [VOLLEY, 3.6, 2.1], [CITY, 2.9, 2.1], [FONTAINE, 1.0, 1.0], [ARBITRE, 1.3, .9], [ATELIER, 2.3, .8], [BUVETTE, 1.3, 1.1], [PIQUE, .8, .8], [GLACE_P, 2.35, 1.25]];
/* Petits tableaux de marque et gradins de bois [x, z, altitude, rotation, longueur] */
export const MARQUE_R = [10.35, 1.45, .12, 0], MARQUE_H = [-18.55, 1.05, .12, .1], MARQUE_V = [-9.15, 4.75, .12, .12];
export const GRADIN_R = [5.6, 1.02, .1, 0, 4.6], GRADIN_H = [-14.6, .98, .1, -.14, 3.4];
PRIS.push([MARQUE_R, 1, .2], [MARQUE_H, 1, .2], [MARQUE_V, 1, .2], [GRADIN_R, 2.3, .45], [GRADIN_H, 1.7, .45]);
export const RIVIERE = [[-1.55, 5.9, .02], [-1.75, 7.6, 0], [-1.3, 9.6, 0], [-1.7, 11.6, -.02], [-1.6, 13.9, -.08]];
export const CHEMINS = [ // [points, largeur]
  [[[-4.9, 1.9], [-4.9, .4], [-4.9, -1.6]], 2.4], [[[5.9, -2.4], [6.1, -3.6], [6.3, -4.6]], 1.7], [[[13.2, 1.2], [13.4, .2], [13.6, -.6]], 1.8],
  [[[-17.6, -1.8], [-17.4, -2.9], [-17.2, -3.6]], 1.3], [[[-17.2, -3.2], [-15.4, -2.95], [-12.9, -2.7]], 1.1],
  [[[-12.6, -.5], [-12.9, .6], [-13.1, 1.4]], 1.2], [[[-6.2, 2.4], [-6.3, 3.6], [-6.4, 4.4]], 1.2], [[[-2.4, 1.6], [-2.0, 2.6], [-1.7, 3.6]], 1.2],
  [[[.6, .3], [.1, 2.2], [-.25, 4.4], [-.3, 6.6], [.1, 8.8], [.9, 10.2], [2.6, 11.7], [5, 12.1], [7.6, 12.1], [9.8, 11.3], [11.8, 10.9], [13.4, 9.3], [13.1, 7.4], [12.6, 5.4], [12.5, 3.2], [12.6, 1.6]], 1.05],
  [[[-9.6, 1.1], [-9.9, 2.8], [-10.1, 5.0], [-10.6, 7.2], [-11.4, 8.2]], 1.0], [[[-10.4, 7.0], [-9.7, 8.9], [-8.2, 9.45], [-6.4, 9.5], [-4.2, 9.4], [-2.6, 9.7]], .9], [[[12.7, 5.6], [13.2, 5.7], [13.8, 5.8]], 1.1]
].map(([p, l]) => { const q = lisserPoints(p, 16), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const depuis = ([X, Z, , ry], u, v) => { const c = Math.cos(ry), s = Math.sin(ry); return [X + u * c + v * s, Z - u * s + v * c]; };
/* Réserve : aucun brin d'herbe, aucune fleur sur les terrains ni dans les maisons */
export function reserver(ile) { for (const [L, a, b] of PRIS) { const r = Math.min(a, b, 1.3), n = Math.max(1, Math.ceil((a - r * .7) / (r * 1.1))), m = Math.max(1, Math.ceil((b - r * .7) / (r * 1.1))); for (let i = -n; i <= n; i++) for (let j = -m; j <= m; j++) { const [x, z] = depuis(L, i / n * (a - r * .7), j / m * (b - r * .7)); ile.reserver(x, z, r); } } for (const { p, l } of CHEMINS) p.forEach((q, i) => i % 2 || ile.reserver(q[0], q[1], l * .55)); }
export const vers = ([X, Z, , ry], x, z) => { const c = Math.cos(ry), s = Math.sin(ry), a = x - X, b = z - Z; return [a * c - b * s, a * s + b * c]; };
/* Rectangle tourné : 1 dedans, 0 dehors */
const dalle = (L, a, b, x, z, m = .2) => { const [u, v] = vers(L, x, z); return (1 - lisse(a - m, a, Math.abs(u))) * (1 - lisse(b - m, b, Math.abs(v))); }, rond = (L, r, x, z, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - L[0], z - L[1]));
export const relief = (x, z) => .04 + .35 * (fbm(x * .17 + 5, z * .17 + 2) - .4) + .7 * lisse(-17.6, -20.2, x) * lisse(1.5, -4, z) + .55 * lisse(-7.4, -10, z) * lisse(-12.2, -14, x) + .35 * lisse(9.2, 12.5, z) * lisse(-11, -8, x) * lisse(-2.2, -4, x);
const P = (L, u, v, r, m = .9) => { const [x, z] = depuis(L, u, v); return [x, z, L[2], r, m]; };
export const PLATS = [P(STADE, -5.4, .5, 3.4), P(STADE, 0, -1.4, 5.6), P(STADE, 5.4, .5, 3.4), P(STADE, 0, 3.2, 3.2), P(SALLE, -2.4, 0, 3), P(SALLE, 2.4, 0, 3), P(SALLE, 0, 2.6, 2.4), P(COUPE, 0, 0, 3.1), P(VEST, 0, 0, 2.7), P(BUS, 0, 0, 1.6), P(RUGBY, -3.4, 0, 3.2), P(RUGBY, 0, 0, 3.6), P(RUGBY, 3.4, 0, 3.2), P(HAND, -2.6, 0, 2.5), P(HAND, 0, 0, 2.5), P(HAND, 2.6, 0, 2.5), P(VOLLEY, -1.8, 0, 2.3), P(VOLLEY, 1.8, 0, 2.3), P(CITY, -1.2, 0, 2.3), P(CITY, 1.2, 0, 2.3), P(CITY, 1.75, 1.15, 1.5), P(CITY, -1.75, 1.15, 1.5), P(FONTAINE, 0, 0, 1.4), P(ARBITRE, 0, 0, 1.4), P(ATELIER, 0, 0, 1.8), P(BUVETTE, 0, 0, 1.3), P(PIQUE, 0, 0, 1.2), P(GLACE_P, -1.3, 0, 1.5), P(GLACE_P, 1.3, 0, 1.5), P(HAND, -3.4, 1.2, 1.4), P(HAND, -3.4, -1.2, 1.4)].map(([x, z, h, r, marge]) => ({ x, z, h, r, marge, reserve: false }));
export function sol(x, z) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) { const e = distPolyligne(p, x, z)[0] - l * .5; if (e < -.16) return { dalle: 1.5, terre: 0 }; if (e < .18) d = Math.max(d, 1 - lisse(-.1, .12, e + .1 * (fbm(x * 2, z * 2) - .5))); }
  if (z < 1.6) d = Math.max(d, dalle(STADE, 7.2, 4.6, x, z), rond(COUPE, 2.75, x, z), dalle(SALLE, 4.9, 3.6, x, z), dalle(VEST, 2.7, 2.3, x, z)); else d = Math.max(d, rond(FONTAINE, 1.35, x, z), rond(ARBITRE, 1.25, x, z), rond(ATELIER, 1.6, x, z), rond(BUVETTE, 1.35, x, z));
  const t = Math.max(dalle(BUS, 1.9, 1.0, x, z), dalle(CITY, 2.55, 1.9, x, z), rond(PIQUE, 1.0, x, z) * .7);
  return { dalle: 1.5 * d, terre: 1.3 * t * (1 - d) };
}
