/* LE PLAN DE L'ÎLE : une carte mère. Au fond, de gauche à droite : l'escalier de l'histoire, le processeur-citadelle, la mémoire vive et le disque dur, les pixels, l'ordinateur géant.
   Devant : la touche où naît le message, le registre à huit lampes, le robot et ses blocs, le tri, la ferme de serveurs, la mer et son câble, le pare-feu ; au bord, le ruban et les coffres.
   Emplacements [x, z, altitude, rotation] : tout ce qui se place se lit ici. S = dessus de la carte. */
import { lisse } from '../../socle/index.js';
const { min, max } = Math;
export const S = .2;
export const CPU = [-4.7, -8.0, S, 0], RAM = [3.1, -8.3, S, 0], DISQUE = [4.75, -2.7, S, -.1], PIXELS = [8.35, -3.35, S, -.16], PC = [13.0, -7.0, S, -.12], SOURIS = [18.55, -3.75, S, 1.1], BOITE = [17.35, -5.4, S, -.3], HISTOIRE = [-14.6, -5.0, S, .1];
export const TOUCHE = [-15.1, 6.3, S, .16], REGISTRE = [-5.7, 2.7, S, 0], BLOCS = [-9.6, 7.5, S, .06], TRI = [-3.2, 7.3, S, 0], RUBAN = [-3.4, 11.05, S, 0], FERME = [2.85, 7.6, S, 0], MER = [11.4, 6.9, 0, 0], COFFRES = [5.7, 11.1, S, -.06], PAREFEU = [17.0, 2.9, S, 0], AIGUILLE = [6.55, 7.1, S, 0], PARABOLE = [18.0, 7.15, S, -.5], MAT = [15.9, 8.2, S, 0], SATELLITE = [20.2, 9.6, 3.2], ETABLI = [-15.5, -.95, S, .06], PORTES = [11.9, 2.35, S, 0];
export const BASSIN = { x: MER[0], z: MER[1], rx: 3.85, rz: 2.35, p: 4 }; // la mer : ellipse carrée
export const RIVIERE = [[10.58, 10.0, -.07], [10.5, 10.6, -.08], [10.7, 11.6, -.1], [10.5, 14, -.14]];
/* > 0 dans la mer (en unités, à peu près) */
export const dansMer = (x, z, d = 0) => { const a = BASSIN.rx + d, b = BASSIN.rz + d; return (1 - (Math.abs((x - BASSIN.x) / a) ** BASSIN.p + Math.abs((z - BASSIN.z) / b) ** BASSIN.p) ** (1 / BASSIN.p)) * min(a, b); };
export const relief = (x, z) => -1.75 * lisse(-.1, .25, dansMer(x, z));
export const sol = () => ({});
export const PLATS = [];
/* Jardins découpés dans la carte : [x, z, demi-largeur, demi-profondeur] */
export const JARDINS = [[-9.75, -10.4, .75, .75], [.35, -10.9, .8, .8], [-10.2, -3.1, .8, .62], [.35, -4.4, .7, .7], [8.3, -8.4, .72, .95], [-11.6, 3.3, .62, .8], [-1.0, 4.9, .7, .5], [-6.4, 9.3, .55, .5], [7.0, 4.75, .55, .5], [15.6, 9.3, .7, .5], [-12.2, 9.9, .8, .5]];
export const dansJardin = (x, z, m = 0) => max(...JARDINS.map(([a, b, l, p]) => min(l + m - Math.abs(x - a), p + m - Math.abs(z - b))));
export const depuis = ([X, Z, , ry = 0], u, v) => { const c = Math.cos(ry), s = Math.sin(ry); return [X + u * c + v * s, Z - u * s + v * c]; };
