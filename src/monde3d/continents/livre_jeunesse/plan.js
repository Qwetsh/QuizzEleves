/* LE PLAN DE L'ÎLE : un lit défait. La tête de lit, l'oreiller et l'ogre endormi occupent le fond, de la gauche vers le milieu ; à droite montent le haricot et son château ;
   la route longe le dormeur ; devant elle la courtepointe s'étale jusqu'au bord, avec une mer de satin au milieu. Emplacements [x, z, altitude, rotation]. rive(x, z) = distance à la mer, négative dedans. */
import { lisse, fbm, hypot, min } from './base.js';
export const Y = .2;
export const LIT = [-15.5, -7.7, Y, .8], TETE = [-12.0, -6.5, 0, 0], HARICOT = [16.3, -6.9, Y, 0], POUCET = [8.6, -5.3, Y, -.16], POIS = [6.3, -11.1, Y, -.1], GENIE = [2.5, -6.75, 0, 0], ANANSI = [13.1, -8.0, Y, 0], ISBA = [19.0, -2.3, Y, 0],
  EPICES = [-14.0, 5.5, Y, .14], LOUP = [-18.5, 2.3, Y, .5], MAX = [-8.6, 9.2, Y, 0], OMBRE = [-8.2, 4.7, Y, 0], FLUTE = [-3.6, 5.0, Y, 0], REQUIN = [-1.3, 9.9, -.1, 0], SIRENE = [3.5, 8.0, -.1, 0], CROCO = [5.7, 11.0, -.1, 0], PECHE = [9.3, 7.7, Y, -.2], MATILDA = [-4.6, -1.0, Y, 0], BREME = [2.3, 3.5, Y, 0],
  FIFI = [5.2, 3.3, Y, 0], BABAR = [9.2, 2.7, Y, -.35], THE = [13.4, 5.2, Y, 0], POTAGER = [12.3, 9.4, Y, .1], ROSIER = [16.6, 7.2, Y, 0], CHENILLE = [18.2, 5.0, Y, 0];
export const NIVEAU = -.1, AMPLITUDE = -2;
export const zRoute = x => AMPLITUDE * Math.sin(x / 22 * 2 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
const ov = (x, z, a, b, u, v) => (hypot((x - a) / u, (z - b) / v) - 1) * min(u, v);
export const rive = (x, z) => min(ov(x, z, 1.4, 11.2, 7.0, 4.9), ov(x, z, 3.2, 9.0, 4.4, 2.4)) + .35 * (fbm(x * .5 + 4, z * .5 + 9, 2) - .5);
export function relief(x, z) { const d = rive(x, z); return d < 0 ? .05 - .9 * lisse(-.1, 1.3, -d) * (1 - .5 * lisse(.84, .97, hypot(x / 22, z / 14))) : .05 + .5 * (fbm(x * .16 + 3, z * .16 + 1, 2) - .42) * lisse(.3, 2.5, d); }
export const PLATS = [[-12.5, -7.2, 0, 0, 4.0], [-4, -7.4, 0, 0, 4.2], [3.5, -7.4, 0, 0, 3.2], [10.4, -4.7, 0, 0, 2.8], [...HARICOT, 2.2], [...POIS, 1.5], [...ANANSI, 1.4], [...ISBA, 1.8], [...EPICES, 2.7], [...LOUP, 1.6], [...MAX, 2.5], [...OMBRE, 1.7], [...FLUTE, 1.2], [...PECHE, 1.7], [...MATILDA, 1.3], [...BREME, 1.2], [...ROSIER, 1.4], [...FIFI, 1.5], [...BABAR, 1.6], [...THE, 2.9], [...POTAGER, 1.8], [...CHENILLE, 1.3]]
  .map(([x, z, , , r]) => ({ x, z, h: Y - .04, r, marge: 1.0, reserve: false }));
export const sol = (x, z) => ({ sable: rive(x, z) < .4 ? 1.5 : 0 });
/* La grande bosse que fait l'ogre sous sa couverture : altitude de l'édredon au-dessus du matelas. AXE = milieu du corps ; le ventre monte à 4, les jambes se séparent aux genoux. */
export const AXE = -7.3, G0 = -9.9, G1 = 7.1; const C = [[-10.4, 2.5, 2.3], [-9.2, 2.75, 2.7], [-7, 3.1, 3.4], [-4, 3.5, 4.1], [-1.4, 3.1, 3.0], [1.2, 2.7, 2.1], [4, 2.45, 1.75], [7.4, 2.2, 1.45]];
const lire = (x, k) => { let i = 0; while (i < C.length - 2 && x > C[i + 1][0]) i++; const a = C[i], b = C[i + 1], u = lisse(0, 1, (x - a[0]) / (b[0] - a[0])); return a[k] + (b[k] - a[k]) * u; };
export function bosse(x, z) {
  const r = lire(x, 1), h = lire(x, 2), d = z - AXE, k = lisse(.2, 3.6, x), o = (e, R, H) => { const q = 1 - (e / R) ** 2; return q > 0 ? H * q ** .56 : 0; };
  const un = o(d, r, h), a = o(d - 1.05, 1.22, h), b = o(d + 1.05, 1.22, h * 1.02); return un * (1 - k) + (Math.max(a, b) * .82 + Math.min(1, a + b) * .18 * h) * k;
}
export const demi = x => lire(x, 1);
/* le souffle du dormeur : ce dont monte la couverture là où elle vaut 1 (ventre et poitrine) */
export const souffle = t => .16 * Math.sin(t * .9), poids = (x, z) => lisse(-9.8, -6.5, x) * (1 - lisse(-1.5, 3, x)) * lisse(.3, 2.6, bosse(x, z));
