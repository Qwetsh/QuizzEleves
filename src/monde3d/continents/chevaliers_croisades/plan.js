/* LE PLAN DE L'ÎLE : LE FIL ROUGE. À l'ouest l'herbe grasse et la craie, au milieu la mer, à l'est le sable et la pierre blonde : on va d'une rive à l'autre.
   Au fond, de gauche à droite : le chantier de la cathédrale, le port d'Aigues-Mortes et ses nefs, l'adoubement, le Krak sur son éperon. Devant : la broderie de Bayeux, le chêne de Saint Louis, Jeanne devant Orléans, le barbier, le grand trébuchet, les deux tentes de Richard et de Saladin, la banque des Templiers.
   Une même laine rouge court partout : elle brode Hastings, coud la croix de la nef, monte au drapeau du Krak et finit entre les pattes d'un chat, entre les deux camps.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const CATHEDRALE = [-13.6, -5.0, .16, -.34], PORT = [-2.9, -3.45, .1, 0], CONSTANCE = [-8.35, -4.75, .12, 0], ADOUBEMENT = [3.3, -2.7, .14, 0], KRAK = [11.7, -7.0, 2.05, 0], RAMPE = [[17.9, -.7, .1], [14.35, -2.75, 1.95]], COUVERTURE = [7.1, -.75, .1, 0],
  BAYEUX = [-12.6, 2.9, .12, 0], CHENE = [-16.1, 6.3, .2, 0], ORLEANS = [-10.2, 9.5, .12, 0], BARBIER = [-4.2, 3.9, .12, .05], TREBUCHET = [-.6, 7.9, .12, 0], RICHARD = [6.9, 7.5, .12, .3], SALADIN = [13.9, 7.4, .12, -.3], TEMPLE = [18.2, 3.9, .12, -.3], DEFI = [1.9, 3.5, .1, 0], QUINTAINE = [1.7, 11.3, .12, 0], SHERWOOD = [-4.9, 11.5, .12, 0];
export const AMPLITUDE = 2.2, ONDES = 1, zRoute = x => AMPLITUDE * Math.sin(x / 22 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
export const LAC = { x: -2.7, z: -7.35, rx: 5.3, rz: 3.35, y: 0, creux: 1.25 };
const oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v), carre = (x, z, a, b, u, v) => Math.max(Math.abs(x - a) / u, Math.abs(z - b) / v);
export const CHEMINS = [ // [points, largeur, dallé ?]
  [[[-12.3, -2.0], [-12.6, -3.2], [-12.8, -4.4]], 2.6, 1], [[[-3.2, -1.0], [-3.1, -2.0], [-2.9, -3.0]], 2.0, 1], [[[3.2, .4], [3.3, -.8], [3.3, -1.8]], 1.6, 0], [[[18.6, 1.0], [18.4, .2], [17.7, -.6]], 1.3, 0], [[[-12.6, -1.6], [-12.7, -.2], [-12.6, 1.2]], 1.4, 0], [[[-16.2, 2.8], [-16.6, 3.9], [-16.2, 4.8]], .9, 0],
  [[[-7.4, -1.2], [-7.2, 2.4], [-7.6, 5.6], [-8.2, 8.4]], 1.0, 0], [[[-4.4, -.8], [-4.3, 1.0], [-4.2, 2.8]], 1.0, 0], [[[-1.2, .4], [-1.1, 3.0], [-.8, 5.8]], 1.0, 0], [[[10.4, 2.6], [10.4, 4.6], [10.4, 6.6]], 1.5, 0], [[[17.6, 1.4], [17.9, 2.2], [18.1, 2.8]], 1.0, 0]
].map(([p, l, d]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, d, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
/* L'éperon du Krak : plateau ovale, flancs de roche */
export const eperon = (x, z) => 2.05 * (1 - lisse(.98, 1.2, oval(x, z, KRAK[0], KRAK[1], 5.75, 3.7) + .09 * (fbm(x * .8 + 3, z * .8 + 5, 2) - .5)));
export const relief = (x, z) => .04 + .3 * (fbm(x * .16 + 8, z * .16 + 3, 2) - .42) + eperon(x, z);
export const PLATS = [[-13.4, -5.6, .16, 3.0], [-12.2, -8.4, .16, 2.4], [-5.4, -2.95, .1, .9], [-3.0, -2.95, .1, .9], [-.6, -2.95, .1, .9], [...CONSTANCE.slice(0, 3), 1.3], [...ADOUBEMENT.slice(0, 3), 1.7], [...COUVERTURE.slice(0, 3), 1.3], [-16.6, 2.9, .12, 1.4], [-14.0, 2.9, .12, 1.6], [-11.2, 2.9, .12, 1.6], [-8.6, 2.9, .12, 1.4], [...CHENE.slice(0, 3), 1.9], [-12.1, 9.6, .12, 1.7], [-9.2, 10.0, .12, 1.9], [...QUINTAINE.slice(0, 3), 1.6], [-.3, 11.3, .12, 1.2], [3.6, 11.1, .12, 1.2], [-6.3, 11.5, .12, 1.1], [-3.6, 11.5, .12, 1.4], [14.3, -3.3, 1.95, .7], [...BARBIER.slice(0, 3), 1.5], [...TREBUCHET.slice(0, 3), 2.4], [...RICHARD.slice(0, 3), 2.0], [10.4, 7.8, .12, 1.8], [...SALADIN.slice(0, 3), 2.0], [...TEMPLE.slice(0, 3), 1.8], [17.6, -.4, .1, .9]].map(([x, z, h, r]) => ({ x, z, h, r, marge: .9, reserve: false }));
/* À l'est, le sable ; la limite ondule du fond vers le devant */
export const desert = (x, z) => lisse(-.6, 2.4, x - 3.6 - .1 * z + 3 * (fbm(x * .22 + 2, z * .22 + 6, 2) - .5));
export function sol(x, z) {
  let t = 0, d = 0; for (const { p, l, d: dal, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) { const q = 1 - lisse(l * .5 - .14, l * .5 + .18, distPolyligne(p, x, z)[0] + .25 * (fbm(x * 2, z * 2, 2) - .5)); dal ? d = Math.max(d, q) : t = Math.max(t, q); }
  const n = .2 * (fbm(x * 1.2, z * 1.2, 2) - .5), a = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.9, 1.1, oval(x, z, P[0] + dx, P[1] + dz, u, v) + n), c = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.97, 1.05, carre(x, z, P[0] + dx, P[1] + dz, u, v));
  d = Math.max(d, a(CATHEDRALE, 3.6, 2.6, .5, -.4), c(PORT, 4.4, .62, 0, .45), .9 * a(KRAK, 5.3, 3.3)); const s = desert(x, z);
  t = Math.max(t, .7 * a(BAYEUX, 5.6, 1.1, 0, .5), .6 * a(CHENE, 1.7, 1.3), .9 * a(TREBUCHET, 2.5, 1.9), .8 * a(BARBIER, 1.5, 1.1), .8 * a(ORLEANS, 3.2, 1.2), .9 * (a(QUINTAINE, 3.5, 1.5) - a(QUINTAINE, 2.0, .45)), .5 * a(SHERWOOD, 2.6, .9), .7 * a(ADOUBEMENT, 1.9, 1.2));
  const r = Math.max(t * (1 - s), d); return { terre: 1.05 * t * (1 - d) * (1 - .8 * s), dalle: 1.3 * d, sable: 1.25 * s * (1 - d), foret: .4 * lisse(.55, .75, fbm(x * .35 + 4, z * .35 + 9, 2)) * (1 - r) * (1 - s) };
}
