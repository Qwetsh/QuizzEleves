/* LE PLAN DE L'ÎLE : LE VOYAGE DE L'EAU. Elle fond dans les Alpes, au fond à gauche, court sur l'aqueduc derrière toute la ville, tombe au château d'eau, chauffe les thermes, passe sous la voie, rince les latrines et sort par le Grand Égout, au bord de l'île, devant. Un petit bateau d'enfant fait tout le trajet.
   Au fond, de gauche à droite : les Alpes et Hannibal, le Colisée, le colosse du Soleil, les thermes, l'immeuble, le Vésuve. Devant : la louve, l'oie du Capitole, les bâtisseurs de route, l'école, le port d'Ostie, l'égout, le banquet, le Sénat, le cirque, la rue de Pompéi. Sous le bord gauche, dans la brume : le mur d'Hadrien.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const ALPES = [-16.0, -6.9], LEGION = [-14.6, -1.05, .12, .05], COLISEE = [-4.7, -4.9, .1, 0], SOLEIL = [2.4, -6.9, .16, 0], PEINTRES = [2.55, -3.85, .14, .05], THERMES = [7.95, -6.75, .16, 0], INSULA = [13.55, -6.4, .16, -.06], VESUVE = [18.0, -5.9],
  LOUVE = [-17.7, 5.3, .22, .3], OIES = [-13.9, 8.2, 1.75, .02], VOIE = [-11.3, 4.85, .12, .06], ECOLE = [-6.0, 4.15, .12, .1], PORT = [-9.3, 6.2, .14, 0], TESSONS = [-10.6, 9.5, .1, 0], LATRINES = [1.25, 4.0, .16, 0], EGOUT = [.62, 12.0, 0, 0],
  BANQUET = [5.35, 1.75, .14, -.05], SENAT = [10.4, 1.65, .14, 0], CIRQUE = [8.6, 7.7, .1, 0], POMPEI = [17.0, 3.1, .14, -.1], MUR = [17.0, 12.9, -3.5, -.28];
export const AMPLITUDE = -2.2, ONDES = 1;
export const zRoute = x => AMPLITUDE * Math.sin(x / 22 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
/* L'aqueduc : du flanc de la montagne au château d'eau ; YQ = hauteur du fond du canal */
export const AQ = { a: [-12.6, -9.75], b: [11.1, -10.15], n: 8, y0: 6.15, y1: 5.5 };
export const CANAL = [[1.45, 1.95, 0], [1.4, 3.2, 0], [1.2, 5.2, 0], [.9, 7.4, 0], [.7, 9.6, 0], [.62, 11.6, 0], [.6, 13.8, -.05]], LCANAL = 1.35;
export const LAC = { x: -5.5, z: 9.2, rx: 4.1, rz: 2.35, y: 0, creux: 1.1 };
/* La piste : deux lignes droites et deux virages ; sur(u, r) = point à la fraction u du tour, à r du bord de l'arête centrale */
export const PISTE = { l: 3.55, r0: .62, r1: 2.7 };
export function surPiste(u, r) { const { l } = PISTE, P = 4 * l + 2 * Math.PI * r; let d = ((u % 1) + 1) % 1 * P; if (d < 2 * l) return [l - d, -r, Math.PI]; d -= 2 * l; if (d < Math.PI * r) { const a = d / r; return [-l - Math.sin(a) * r, -Math.cos(a) * r, Math.PI + a]; } d -= Math.PI * r; if (d < 2 * l) return [-l + d, r, 0]; d -= 2 * l; const a = d / r; return [l + Math.sin(a) * r, Math.cos(a) * r, a]; }
/* Le col d'Hannibal : une corniche qui descend du sommet au pied des Alpes */
export const COL = [[-19.3, -6.7, 4.3], [-18.3, -5.2, 3.75], [-16.7, -4.5, 3.05], [-14.9, -4.75, 2.25], [-13.3, -5.0, 1.45], [-12.0, -4.6, .75], [-11.2, -3.7, .25]];
const col = lisserPoints(COL, 60); export const yCol = k => { const q = Math.min(COL.length - 1.001, Math.max(0, k * (COL.length - 1))), i = q | 0; return COL[i][2] + (COL[i + 1][2] - COL[i][2]) * (q - i); };
export const auCol = u => { const q = Math.min(59.99, Math.max(0, u * 60)), i = q | 0, f = q - i, a = col[i], b = col[i + 1]; return [a[0] + (b[0] - a[0]) * f, yCol(u), a[1] + (b[1] - a[1]) * f, Math.atan2(-(b[1] - a[1]), b[0] - a[0])]; };
const pic = (x, z, a, b, h, r) => h * Math.max(0, 1 - Math.hypot(x - a, z - b) / r) ** 1.25;
export function alpes(x, z) { const n = fbm(x * .7 + 3, z * .7 + 9, 4) - .5, c = Math.abs(fbm(x * 1.5, z * 1.5 + 7, 3) - .5); const h = Math.max(pic(x, z, -17.4, -7.7, 9.0, 5.4), pic(x, z, -13.6, -8.7, 8.3, 4.6), pic(x, z, -19.0, -6.0, 5.6, 3.4), pic(x, z, -15.4, -7.4, 6.2, 3.8)); const H = h * (1 + .5 * n) - 1.6 * c * Math.min(1, h / 3); const [d, k] = distPolyligne(col, x, z); return H + (yCol(k) - H) * (1 - lisse(.42, .95, d)); }
export function vesuve(x, z) { const d = Math.hypot(x - VESUVE[0], z - VESUVE[1]), u = d / 3.75, n = fbm(x * .9 + 5, z * .9, 3) - .5, h = 5.6 * Math.max(0, 1 - u) ** 1.35; return d < .62 ? 3.95 - 1.1 * (1 - lisse(.1, .62, d)) + .25 * n : Math.min(h, 4.05 + .35 * n) * (1 + .22 * n); }
export const CHEMINS = [ // [points, largeur, dallé ?]
  [[[-4.7, 1.0], [-4.7, .2], [-4.7, -.6]], 2.4, 1], [[[2.7, -1.0], [2.75, -2.2], [2.75, -3.4]], 1.4, 1], [[[7.6, -2.4], [7.6, -3.4], [7.6, -4.4]], 1.8, 1], [[[13.2, -2.4], [13.3, -3.6], [13.35, -4.8]], 1.2, 1], [[[-14.9, 1.2], [-14.8, .2], [-14.6, -.6]], 1.3, 0],
  [[[-16.6, 1.8], [-17.0, 3.0], [-17.2, 4.2]], .9, 0], [[[-14.0, 2.6], [-14.0, 4.2], [-13.9, 5.6]], 1.0, 0], [[[-9.0, 2.6], [-9.2, 4.0], [-9.4, 5.4]], 1.2, 0], [[[-5.8, 2.2], [-5.9, 3.0], [-6.0, 3.6]], .9, 0],
  [[[5.0, -.9], [5.2, .2], [5.3, 1.0]], 1.0, 1], [[[10.2, -1.6], [10.3, -.6], [10.4, .4]], 1.4, 1], [[[16.8, -.8], [16.9, .6], [17.0, 1.6]], 1.3, 1], [[[3.2, 1.0], [2.9, 2.2], [2.7, 3.4]], .9, 0]
].map(([p, l, d]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, d, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const relief = (x, z) => .04 + .32 * (fbm(x * .16 + 8, z * .16 + 3, 2) - .42) + 1.75 * Math.exp(-(((x + 13.9) / 2.35) ** 6) - (((z - 8.2) / 2.2) ** 6));
export const PLATS = [[...LEGION.slice(0, 3), 2.0], [-17, -1.2, .12, 1.2], [-7.6, -5.2, .1, 3.6], [-1.8, -5.2, .1, 3.6], [...COLISEE.slice(0, 3), 4.0], [...SOLEIL.slice(0, 3), 1.7], [...PEINTRES.slice(0, 3), 1.4], [5.4, -6.6, .16, 2.8], [9.6, -6.6, .16, 2.8], [...INSULA.slice(0, 3), 2.2], [...LOUVE.slice(0, 3), 1.7], [-13.9, 8.2, 1.75, 1.75], [...VOIE.slice(0, 3), 2.0], [...ECOLE.slice(0, 3), 1.4], [-8.6, 6.1, .14, 1.0], [-6.3, 6.1, .14, .8], [-4.0, 6.2, .14, .8], [-10.6, 9.0, .12, 1.5], [...BANQUET.slice(0, 3), 1.9], [...SENAT.slice(0, 3), 2.3], [5.0, 7.7, .1, 3.0], [8.6, 7.7, .1, 3.1], [12.2, 7.7, .1, 3.0], [...POMPEI.slice(0, 3), 2.6]].map(([x, z, h, r]) => ({ x, z, h, r, marge: .9, reserve: false }));
const oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v), carre = (x, z, a, b, u, v) => Math.max(Math.abs(x - a) / u, Math.abs(z - b) / v);
/* distance à l'arête du cirque : < PISTE.r1 sur le sable */
export const auCirque = (x, z) => Math.hypot(Math.max(0, Math.abs(x - CIRQUE[0]) - PISTE.l), z - CIRQUE[1]);
export function sol(x, z, h) {
  let t = 0, d = 0; for (const { p, l, d: dal, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) { const q = 1 - lisse(l * .5 - .14, l * .5 + .18, distPolyligne(p, x, z)[0] + .25 * (fbm(x * 2, z * 2, 2) - .5)); dal ? d = Math.max(d, q) : t = Math.max(t, q); }
  const n = .2 * (fbm(x * 1.2, z * 1.2, 2) - .5), a = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.9, 1.08, oval(x, z, P[0] + dx, P[1] + dz, u, v) + n), c = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.97, 1.04, carre(x, z, P[0] + dx, P[1] + dz, u, v));
  d = Math.max(d, a(COLISEE, 6.1, 4.6), c(SOLEIL, 1.3, 1.3), c(THERMES, 3.9, 3.0, 0, .3), c(INSULA, 1.9, 2.0), c(PORT, 5.6, .8, 3.1, .1));
  const s = 1 - lisse(PISTE.r1 - .05, PISTE.r1 + .12, auCirque(x, z)); t = Math.max(t, .9 * a(VOIE, 2.2, 1.0), .7 * a(LEGION, 3.4, 1.2), .8 * a(ECOLE, 1.6, 1.0), .7 * a(LOUVE, 1.4, 1.0), .85 * a(TESSONS, 1.7, 1.2), c(POMPEI, 2.6, 2.2), .6 * a(PEINTRES, 1.6, 1.0));
  const froid = lisse(-9.8, -12.5, x + 2.4 * n * 5) * lisse(1.4, -1.2, z + 1.5 * n * 5), r = Math.max(t, d, s);
  return { terre: 1.1 * t * (1 - Math.max(d, s)), dalle: 1.35 * d * (1 - s), sable: 1.3 * s, neige: 1.2 * froid * (1 - r), foret: .4 * lisse(.55, .75, fbm(x * .35 + 4, z * .35 + 9, 2)) * (1 - r) * (1 - froid) };
}
