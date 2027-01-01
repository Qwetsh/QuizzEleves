/* LE PLAN DE L'ÎLE : D'UN FLEUVE À L'AUTRE. Trois fleuves descendent du fond et coupent la route, trois ponts les passent : l'Euphrate lapis, l'Indus turquoise, le fleuve Jaune couleur de limon. Entre eux, d'ouest en est, les empires qu'ils ont fait naître.
   Au fond : jardins suspendus, porte d'Ishtar et ziggourat de Babylone ; Persépolis ; stupa et lions d'Ashoka ; atelier de la soie et Grande Muraille. Devant : taureaux ailés, code d'Hammurabi, sceau-cylindre, marchand de cuivre, jeu d'Ur ; relais de la voie royale, Mohenjo-Daro ; éléphant et épices ; armée de terre cuite, cloches de bronze, machine à séismes.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const AMPLITUDE = -2, ONDES = 1, zRoute = x => AMPLITUDE * Math.sin(x / 22 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
export const JARDINS = [-17.7, -5.0, .16, 0], PORTE = [-13.0, -2.35, .14, 0], ZIGGOURAT = [-9.9, -7.7, .2, 0], TAUREAUX = [-16.6, 6.2, .14, 0], STELE = [-12.3, 5.2, .14, 0], SCEAU = [-12.9, 9.1, .1, 0], CUIVRE = [-9.0, 5.4, .14, 0], UR = [-8.8, 9.5, .1, 0],
  PERSE = [.3, -6.7, .16, 0], RELAIS = [.2, 3.3, .1, 0], INDUS = [.2, 8.3, .14, 0], STUPA = [10.3, -7.0, .18, 0], PILIER = [8.75, -3.75, .16, 0], ELEPHANT = [9.9, 2.7, .12, 0], EPICES = [9.3, 7.2, .12, 0],
  SOIE = [16.5, -3.3, .14, 0], FOSSE = [16.2, 4.2, 0, 0], POTIERS = [16.1, 7.1, .1, 0], CLOCHES = [14.6, 9.5, .1, .04], SEISME = [20.0, .95, .1, -.15], CHAMP = [-.5, 11.65, .1, 0];
/* Les fleuves, et où la route les passe */
export const EUPHRATE = [[-4.3, -12.4, .05], [-4.7, -9.5, 0], [-5.0, -6.5, 0], [-5.9, -3, 0], [-6.3, 0, 0], [-6.25, 2.5, 0], [-6.1, 5.5, 0], [-6.5, 9, 0], [-6.9, 13.6, -.05]];
export const INDE = [[5.3, -12.6, .05], [5.7, -9, 0], [6.3, -5.5, 0], [7.2, -2.5, 0], [7.3, .3, 0], [6.6, 4, 0], [5.9, 8, 0], [5.6, 13.6, -.05]];
export const JAUNE = [[13.3, -11.6, .05], [13.4, -8, 0], [14.0, -4.5, 0], [14.2, -1.6, 0], [13.3, 2, 0], [12.5, 5.5, 0], [11.7, 9, 0], [11.4, 13.2, -.05]];
export const FLEUVES = [EUPHRATE, INDE, JAUNE], LF = 1.75, PONTS = [[-6.3, 1.35], [7.3, 1.35], [14.2, 1.35]];
const TR = FLEUVES.map(f => lisserPoints(f, 60)); export const auFleuve = (x, z) => Math.min(...TR.map(t => Math.abs(x - t[0][0]) > 9 ? 9 : distPolyligne(t, x, z)[0]));
/* point du fleuve n au niveau z : [x, pente] */
export const surFleuve = (n, z) => { const t = TR[n]; for (let i = 1; i < t.length; i++) if (t[i][1] >= z) { const a = t[i - 1], b = t[i], f = (z - a[1]) / (b[1] - a[1] || 1); return [a[0] + (b[0] - a[0]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; } return [t.at(-1)[0], 0]; };
/* La crête de la Grande Muraille : x, z, hauteur */
export const CRETE = lisserPoints([[14.9, -9.5], [15.3, -8.1], [16.5, -7.2], [17.6, -7.8], [18.7, -6.8], [18.9, -5.4], [20.0, -4.7], [20.6, -3.1]], 84), HC = [.6, 2.0, 1.1, 2.9, 1.6, 2.5, 1.2, .55];
export const hCrete = k => { const q = Math.min(HC.length - 1.001, Math.max(0, k * (HC.length - 1))), i = q | 0, f = q - i, s = f * f * (3 - 2 * f); return HC[i] + (HC[i + 1] - HC[i]) * s; };
export const surCrete = u => { const q = Math.min(CRETE.length - 1.001, Math.max(0, u * (CRETE.length - 1))), i = q | 0, f = q - i, a = CRETE[i], b = CRETE[i + 1]; return [a[0] + (b[0] - a[0]) * f, hCrete(u), a[1] + (b[1] - a[1]) * f, Math.atan2(-(b[1] - a[1]), b[0] - a[0])]; };
export const FO = { l: 2.75, p: 1.65, h: .58 }; // demi-longueur, demi-profondeur, creux de la fosse
const dansFosse = (x, z) => Math.max(Math.abs(x - FOSSE[0]) - FO.l, Math.abs(z - FOSSE[1]) - FO.p);
export function relief(x, z) {
  let h = .03 + .22 * (fbm(x * .18 + 4, z * .18 + 9, 2) - .42); if (x > 11.5 && z < -2) { const [d, k] = distPolyligne(CRETE, x, z), n = fbm(x * .9, z * .9 + 3, 3) - .5; h += Math.max(0, hCrete(k) * (1 - lisse(.3, 1.75 + n, d)) * (1 + .25 * n)); }
  if (x > 12.5 && z > 1) h -= (FO.h + h - .08) * (1 - lisse(-.12, .06, dansFosse(x, z))); return h;
}
export const CHEMINS = [ // [points, largeur, dallé ?]
  [[[-13.0, 1.0], [-13.0, 0], [-13.0, -1.2]], 2.2, 1], [[[-9.6, .8], [-9.5, -1.4], [-9.6, -3.2]], 1.3, 0], [[[.3, -.9], [.3, -1.8], [.3, -2.6]], 2.0, 1], [[[-12.4, 2.8], [-12.4, 3.6], [-12.3, 4.4]], 1.1, 0], [[[-15.6, 2.3], [-16.2, 3.6], [-16.6, 5.0]], 1.1, 0], [[[-9.2, 2.8], [-9.1, 3.8], [-9.0, 4.4]], 1.0, 0], [[[9.6, -2.8], [10.0, -3.8], [10.2, -4.6]], 1.1, 0], [[[10.0, -.8], [10.0, .4], [9.9, 1.4]], 1.0, 0], [[[16.0, -2.3], [16.1, -2.6], [16.2, -2.9]], 1.4, 0], [[[9.7, 3.4], [9.5, 4.6], [9.4, 6.0]], .9, 0]
].map(([p, l, d]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, d, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const PLATS = [[...JARDINS.slice(0, 3), 2.6], [-14.3, -2.4, .14, 1.4], [-11.7, -2.4, .14, 1.4], [-11.4, -7.7, .2, 2.5], [-8.6, -7.6, .2, 2.5], [-9.9, -4.4, .2, 1.0], [-17.7, 6.2, .14, 1.3], [-15.4, 6.2, .14, 1.4], [...STELE.slice(0, 3), 1.4], [-13.9, 9.1, .1, 1.1], [-11.9, 9.1, .1, 1.1], [...CUIVRE.slice(0, 3), 1.5], [...UR.slice(0, 3), 1.3], [-1.6, -6.7, .16, 2.6], [2.2, -6.7, .16, 2.6], [-1.8, 3.3, .1, 1.2], [.2, 3.3, .1, 1.3], [2.4, 3.3, .1, 1.2], [-1.9, 8.3, .14, 2.2], [.2, 8.3, .14, 2.2], [2.3, 8.3, .14, 2.2], [...STUPA.slice(0, 3), 2.6], [...PILIER.slice(0, 3), .8], [...ELEPHANT.slice(0, 3), 1.4], [...EPICES.slice(0, 3), 1.3], [16.3, -3.3, .14, 1.1], [17.6, -3.0, .14, .8], [...POTIERS.slice(0, 3), .9], [...CLOCHES.slice(0, 3), 1.3], [...SEISME.slice(0, 3), .9], [-2.2, 11.6, .1, 1.0], [-.5, 11.6, .1, 1.0], [1.3, 11.6, .1, 1.0], [8.05, 11.0, .1, 1.3], [-11.1, 10.3, .1, 1.1]].map(([x, z, h, r]) => ({ x, z, h, r, marge: .7, reserve: false }));
const oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v), carre = (x, z, a, b, u, v) => Math.max(Math.abs(x - a) / u, Math.abs(z - b) / v);
/* distance à la piste du courrier (un ovale autour du relais) */
export const PISTE = { rx: 3.1, rz: 1.0 };
export function sol(x, z, h) {
  let t = 0, d = 0; for (const { p, l, d: dal, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) { const q = 1 - lisse(l * .5 - .14, l * .5 + .18, distPolyligne(p, x, z)[0] + .25 * (fbm(x * 2, z * 2, 2) - .5)); dal ? d = Math.max(d, q) : t = Math.max(t, q); }
  const n = .2 * (fbm(x * 1.2, z * 1.2, 2) - .5), a = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.9, 1.08, oval(x, z, P[0] + dx, P[1] + dz, u, v) + n), c = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.97, 1.04, carre(x, z, P[0] + dx, P[1] + dz, u, v));
  d = Math.max(d, c(ZIGGOURAT, 3.7, 3.1, 0, .5), c(PORTE, 3.4, .9, 0, .2), c(PERSE, 3.9, 2.9, 0, .5), a(STUPA, 2.9, 2.6)); const pi = Math.abs(oval(x, z, RELAIS[0], RELAIS[1], PISTE.rx, PISTE.rz) - 1); t = Math.max(t, .8 * a(TAUREAUX, 2.6, 1.3), .7 * a(STELE, 1.5, 1.2), .8 * a(SCEAU, 2.3, 1.1), .7 * a(CUIVRE, 1.7, 1.2), .6 * a(UR, 1.5, 1.0), 1 - lisse(.12, .3, pi), .8 * a(EPICES, 1.4, .9), .7 * a(ELEPHANT, 1.4, .9), .8 * a(SOIE, 2.2, .9), .7 * a(POTIERS, 1.8, .6), .6 * a(CLOCHES, 1.4, .7), .6 * a(SEISME, .9, .8), c(CHAMP, 3.1, .78));
  const f = x > 12.5 && z > 1 ? 1 - lisse(.1, .5, dansFosse(x, z)) : 0; t = Math.max(t, f);
  /* à l'ouest le désert, avec une bande verte au bord des fleuves ; à l'est la prairie et le lœss jaune */
  const ou = 1 - lisse(3.5, 8.5, x + 4 * n), vert = 1 - lisse(1.5, 3.1, auFleuve(x, z) + 3.4 * n), r = Math.max(t, d), sec = ou * (1 - .95 * vert) * lisse(.3, .52, fbm(x * .22 + 2, z * .22 + 5, 3) + .16 * ou), loess = x > 12 ? .5 * lisse(.42, .6, fbm(x * .5, z * .5 + 7, 2)) + .5 * lisse(.9, 2.2, h) : 0;
  return { terre: 1.1 * t * (1 - d), dalle: 1.35 * d, sable: (1.15 * sec + loess) * (1 - r), foret: .35 * (1 - ou) * lisse(.55, .75, fbm(x * .35 + 4, z * .35 + 9, 2)) * (1 - r) };
}
