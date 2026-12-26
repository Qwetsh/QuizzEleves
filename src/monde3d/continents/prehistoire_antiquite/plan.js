/* LE PLAN DE L'ÎLE. De gauche à droite, on avance dans le temps : Paléolithique, Néolithique, mégalithes, Égypte, Grèce, Rome.
   Emplacements [x, z, rotation], fleuve, chemins, relief et sols : tout ce qui se place se lit ici. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const ACRO = { x: 6.5, z: -7.7, Y: 4.4, ry: -.5, a: 3.75, b: 4.75 }; // rocher de l'acropole : demi-axes dans le repère du temple
export const GROTTE = [-16.4, -4.1], PYR = { x: -6.9, z: -8.75, ry: -.2, b: 7.5 }, SPHINX = [-1.85, -4.65, -1.25], OBEL = [-10.35, -3.9], LAC = { x: 2.5, z: 8.2, rx: 2.3, rz: 2.4 };
export const FOUILLES = [8.6, 9.3, 2.7, 1.5], THEATRE = [13.5, 5.1], DOMUS = [18.7, 3.3], ARC = [12.35, -4.25, -.06], SOURCE = [11.7, -9.75, 4.45], AQ = { a: [12.7, -9.05], b: [20.45, -4.35] };
export const MAISON1 = [-9.2, 4.0, -1.17], MAISON2 = [-12.6, 5.1, -1.85], CHAMP = [-8.6, 9.4, 1.95, 1.05], ENCLOS = [-12.6, 9.1, 1.35], DOLMEN = [-4.6, 2.9, .2], MENHIRS = [-3.7, 8], MAMMOUTHS = [-17.3, 5], CAMP = [-13.2, -1.75];
export const NIL = [[.75, -11.7, 1.55], [.7, -10.4, 1.4], [.55, -9.2, .5], [.35, -7.6, .1], [.1, -5.6, .02], [.05, -3.4, 0], [.25, -1.2, 0], [.5, 1, 0], [.95, 3.2, 0], [1.75, 5.1, 0], [2.1, 6.1, -.03]];
export const AVAL = [[1.8, 5.5, 0], [2.3, 6.8, 0], [2.6, 8.2, 0], [2.6, 9.8, -.02], [2.35, 11.6, -.06], [2.15, 13.4, -.12]]; // en aval le fleuve s'élargit : la barque y navigue, puis il tombe dans le vide
const nil = lisserPoints([...NIL, ...AVAL.slice(2)], 70);
export const CHEMINS = [ // [points, largeur, sol]
  [[[-13.6, 1.2], [-13.7, -.4], [-14.6, -1.9], [-15.9, -3]], .9, 0], [[[-9.9, -.6], [-10, 1.4], [-10.6, 2.9], [-11.2, 4.4], [-11, 6.4], [-10.9, 8.2]], .85, 0], [[[-4.4, -2], [-4.3, -.2], [-4.4, 1.3]], .85, 0], [[[-4.4, 4.3], [-4, 5.6], [-3.7, 6.6]], .8, 0], [[[-14.6, 1.6], [-15.2, 3.2]], .8, 0],
  [[[-7.9, -2], [-7.95, -3], [-7.9, -4]], 1.4, 1], [[[-3.9, -2.3], [-3.4, -3.4], [-3.3, -4.6]], .9, 1], [[[-10.3, -.6], [-10.4, -2], [-10.35, -3.2]], .9, 1],
  [[[7, 1.6], [7.15, .2], [6.9, -1]], 1.3, 1], [[[12.4, -.8], [12.4, -2.6], [12.35, -4.2], [12.7, -6.4]], 1.3, 1], [[[12.7, -6.2], [15.2, -5.6], [17.4, -4.4], [18.4, -3]], .85, 1], [[[9.6, 1], [9.15, 2.6], [9.1, 4.6], [9.6, 6.6], [11, 7.6]], 1, 1], [[[18.2, -1.4], [18.4, .4], [18.5, 1.7]], 1, 1], [[[11, 7.6], [13.5, 7.9], [16, 7]], .9, 1], [[[6.3, 2.4], [6.5, 4.6], [7, 6.4], [7.6, 7.4]], .8, 0]
].map(([p, l, d]) => { const q = lisserPoints(p, 14), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, d, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
const boite = (x, z, a, b, c, d, m) => Math.min(lisse(a - m, a, x), 1 - lisse(b, b + m, x), lisse(c - m, c, z), 1 - lisse(d, d + m, z)), rond = (x, z, a, b, r, m = 1.3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b));
/* du repère de l'île à celui du temple */
export const versTemple = (x, z) => { const c = Math.cos(ACRO.ry), s = Math.sin(ACRO.ry), X = x - ACRO.x, Z = z - ACRO.z; return [X * c - Z * s, X * s + Z * c]; }, duTemple = (u, v) => { const c = Math.cos(ACRO.ry), s = Math.sin(ACRO.ry); return [ACRO.x + u * c + v * s, ACRO.z - u * s + v * c]; };
export const rocher = (x, z) => { const [u, v] = versTemple(x, z); return ((Math.abs(u) / ACRO.a) ** 4 + (Math.abs(v) / ACRO.b) ** 4) ** .25 + .1 * (fbm(x * .9 + 3, z * .9) - .5) + .05 * (fbm(x * 2.6, z * 2.6 + 7) - .5); };
const surRoc = (x, z) => x > .2 && x < 13 && z < -.8;
const PLATS = [[-16.4, -4.4, 4.4], [-13, -1.6, 2], [MAISON1[0], MAISON1[1], 2.1], [MAISON2[0], MAISON2[1], 1.9], [CHAMP[0], CHAMP[1], 2.2], [DOLMEN[0], DOLMEN[1], 1.8], [MENHIRS[0], MENHIRS[1], 3], [THEATRE[0], THEATRE[1], 4], [DOMUS[0], DOMUS[1], 2], [ARC[0], ARC[1], 2.2], [15.5, -6.3, 2.6], [18.5, -4.8, 2.4], [FOUILLES[0], FOUILLES[1], 3.2], [6.8, -.6, 1.6], [SPHINX[0], SPHINX[1], 1.6], [OBEL[0], OBEL[1], 1.6], [12.9, -8.2, 1.6]];
export function relief(x, z) {
  let m = 0; for (const [a, b, r] of PLATS) if (Math.abs(x - a) < r + 1.3 && Math.abs(z - b) < r + 1.3) m = Math.max(m, rond(x, z, a, b, r));
  let h = .06 + .8 * (fbm(x * .15 + 4, z * .15 + 9) - .42) * (1 - m) + .5 * lisse(-8.5, -12, z) * (1 - m); // lande douce
  if (z < 0 && x < 4) h = Math.max(h, .62 * (1 - lisse(1, 1.28, ((Math.abs(x - PYR.x) / 4.9) ** 4 + (Math.abs(z - PYR.z) / 4.6) ** 4) ** .25)), .85 * rond(x, z, .7, -11.6, 1.3, 1.6) * 2); // plateau de la pyramide ; cataracte
  if (surRoc(x, z)) { const e = rocher(x, z), Y = ACRO.Y, front = lisse(-6, 4, versTemple(x, z)[1]); h = Math.max(h, .5 * Y * (1 - lisse(1.03, 1.11, e)) + .5 * Y * (1 - lisse(1.15 + .06 * front, 1.27 + .08 * front, e + .06 * (fbm(x * 1.4 + 9, z * 1.4) - .5))) - .02); } // l'acropole, avec un palier à mi-hauteur
  if (x > 8.5 && x < 15 && z < -6.5) h = Math.max(h, SOURCE[2] * (1 - lisse(1.15, 1.75, Math.hypot(x - SOURCE[0], z - SOURCE[1]) + .5 * (fbm(x * 1.3, z * 1.3 + 4) - .5)))); // la source de l'aqueduc
  return h - .7 * boite(x, z, FOUILLES[0] - FOUILLES[2] - .22, FOUILLES[0] + FOUILLES[2] + .22, FOUILLES[1] - FOUILLES[3] - .22, FOUILLES[1] + FOUILLES[3] + .22, .1);
}
/* Sols : steppe et terre à gauche, sable d'Égypte et bande verte du fleuve au centre, garrigue et dalles à droite */
export function sol(x, z) {
  let d = 0, t = 0; for (const { p, l, d: dal, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) { const q = 1 - lisse(l * .5 - .12, l * .5 + .14, distPolyligne(p, x, z)[0] + .16 * (fbm(x * 2, z * 2) - .5)); dal ? d = Math.max(d, q) : t = Math.max(t, q); }
  const n = x > -5 && x < 7.5 ? distPolyligne(nil, x, z)[0] : 9, lac = Math.hypot((x - LAC.x) / LAC.rx, (z - LAC.z) / LAC.rz), f = fbm(x * .8, z * .8) - .5; let sable = 1.5 * boite(x, z, -12.1 + 1.6 * f, 1.4, -14, -2.6 + f, 1.3);
  sable = Math.max(sable, 1.3 * (1 - lisse(2.2, 3.1, n + 1.4 * f)) * lisse(-2, 0, z), 1.3 * (1 - lisse(1.5, 1.95, lac + .5 * f))); // rives
  const limon = Math.max((1 - lisse(1.35, 1.75, n + .8 * f)) * lisse(-9.5, -8, z), 1 - lisse(1.22, 1.42, lac + .3 * f)); sable *= 1 - .92 * limon; // la terre noire et verte du fleuve
  const acro = surRoc(x, z) ? 1 - lisse(.98, 1.03, rocher(x, z)) : 0; d = Math.max(d, acro); // dallage du sanctuaire
  d = Math.max(d, rond(x, z, THEATRE[0], THEATRE[1] + .9, 3.3, .3) * .9, rond(x, z, DOMUS[0], DOMUS[1], 2.1, .3), rond(x, z, 15.6, -4.4, 1.05, .2), rond(x, z, ARC[0], ARC[1], 1.7, .3));
  t = Math.max(t, rond(x, z, CAMP[0], CAMP[1], 1.7, .6), .8 * rond(x, z, GROTTE[0], GROTTE[1] - .6, 3.1, .4), Math.abs(x - CHAMP[0]) < CHAMP[2] + .1 && Math.abs(z - CHAMP[1]) < CHAMP[3] + .1 ? 1.4 : 0, .8 * rond(x, z, ENCLOS[0], ENCLOS[1], ENCLOS[2] - .3, .4), .75 * rond(x, z, MAISON1[0], MAISON1[1] + 1.2, 1.7, .5), 1.2 * boite(x, z, FOUILLES[0] - FOUILLES[2] - .3, FOUILLES[0] + FOUILLES[2] + .3, FOUILLES[1] - FOUILLES[3] - .3, FOUILLES[1] + FOUILLES[3] + .3, .3));
  const sec = x > 1 || x < -4 ? lisse(.5, .62, fbm(x * .55 + 11, z * .55)) : 0, garrigue = lisse(1, 4, x);
  return { sable: (sable + .32 * sec * garrigue) * (1 - Math.max(d, t)), dalle: 1.5 * d, terre: Math.max(t * (1 - d), .5 * sec * lisse(-4, -9, x) * (1 - sable)) };
}
