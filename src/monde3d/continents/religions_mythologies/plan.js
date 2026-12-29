/* LE PLAN DE L'ÎLE. Au fond, de gauche à droite : le passage des Enfers, l'Olympe, la source de Pégase, la colline du portique rouge, l'arbre-monde, l'éléphant de pierre.
   Devant : le vallon des lieux de culte, la balance égyptienne, le labyrinthe, le serpent à plumes, la mer d'Ulysse, le jardin aux pommes d'or, la porte de Troie.
   Emplacements [x, z, altitude, rotation], eaux, chemins, relief et sols : tout ce qui se place se lit ici. */
import { lisse, fbm, bruit, mix, borne, distPolyligne, lisserPoints } from '../../socle/index.js';
const { hypot, abs, sin, atan2, max, min } = Math;
export const OLYMPE = [-5.5, -7.2, 6.2, 0], FORGE = [-5.5, -3.55, 1.6, 0], ARBRE = [12.9, -7.4, .5, 0], ENFERS = [-16.9, -7.5, .3, .1], CHIEN = [-14.75, -6.75, .16, -.25];
export const CULTES = [-14.1, 5.5, .16, 0], LABY = [-4.15, 8.3, .12, 0], MER = [6.3, 5.5], TROIE = [16.9, 6.45, .16, -.35], POMMES = [12.2, 9.3, .2, 0];
export const PEGASE = [2.3, -4.5, .14, 0], TORII = [6.0, -7.9, .95, -.06], ELEPHANT = [18.7, -3.0, .16, -.45], BALANCE = [-9.5, 11.0, .16, .1], PLUMES = [1.0, 11.7, .14, .12];
export const STYX = [[-12.7, -5.3, 0], [-14.4, -4.75, 0], [-16.8, -4.72, 0], [-19.3, -4.5, 0], [-22.6, -4.7, -.05]], EXUTOIRE = [[6.4, 8.6, 0], [6.9, 10.6, 0], [7.1, 12.4, 0], [7.2, 15, -.05]], SOURCE = [[2.0, -5.1, .1], [3.1, -3.9, .06], [4.3, -4.1, 0], [5.0, -4.8, 0]];
/* --- L'escalier en lyre de l'Olympe : bras droit [écart à l'axe, z, altitude], le gauche est son reflet --- */
export const LYRE = [[1.25, -2.3, 1.6], [2.55, -2.45, 2.15], [3.7, -3.2, 3.15], [4.25, -4.55, 4.35], [3.95, -5.8, 5.45], [2.9, -6.45, 6.2]];
const bras = lisserPoints(LYRE, 40), nb = LYRE.length - 1, long = [0]; for (let i = 0; i < 40; i++) long.push(long[i] + hypot(bras[i + 1][0] - bras[i][0], bras[i + 1][1] - bras[i][1]));
export const altBras = k => { const i = min(nb - 1, k * nb | 0), f = k * nb - i; return mix(LYRE[i][2], LYRE[i + 1][2], f); };
export const surBras = k => { const f = borne(k) * 40, i = min(39, f | 0), u = f - i, a = bras[i], b = bras[i + 1]; return [mix(a[0], b[0], u), mix(a[1], b[1], u), atan2(b[0] - a[0], b[1] - a[1])]; };
export const LONG_BRAS = long[40];
/* --- L'Olympe : un piton de marbre rosé, une terrasse au milieu, trois pointes derrière --- */
const pic = (X, Z, a, b, H, R, g, p = 1.12) => { const dx = X - a, dz = Z - b, d = hypot(dx, dz); if (d > R * 1.06) return 0; const an = atan2(dz, dx), ar = abs(sin(an * 2.5 + g)) * .42 + abs(sin(an * 4.5 + g * 2)) * .2; return H * max(0, 1 - d / (R * (.74 + .5 * ar))) ** p; };
const table = (X, Z, a, b, u, v, h, m) => { const q0 = hypot((X - a) / u, (Z - b) / v); if (q0 > 1.15 + m) return 0; if (q0 < .84) return h; const an = atan2(Z - b, X - a), q = q0 - .09 * sin(an * 7 + a) - .05 * sin(an * 13 + b); return h * (1 - lisse(1, 1 + m, q)); };
export function olympe(x, z) {
  const X = x - OLYMPE[0], Z = z - OLYMPE[1]; if (abs(X) > 8 || Z < -7.4 || Z > 6.6) return 0;
  let h = max(table(X, Z, 0, -.25, 3.15, 3.1, 6.2, .2), table(X, Z, -4.5, 1.0, 1.9, 2.3, 2.9, .5), table(X, Z, 4.4, .9, 1.75, 2.1, 2.5, .5), table(X, Z, -3.9, -1.8, 2.3, 2.6, 4.6, .4), table(X, Z, 3.9, -1.9, 2.1, 2.5, 4.1, .4), pic(X, Z, -.4, -4.7, 11.7, 5.4, .7, 1.05), pic(X, Z, -4.3, -3.2, 9.0, 4.0, 1.9), pic(X, Z, 3.9, -3.4, 8.3, 3.8, .2));
  if (h > .3) h += (1.5 * (fbm(x * .8 + 3, z * .8 + 8, 4) - .5) + 1.0 * (.24 - abs(2 * fbm(x * .7 + 11, z * .7 + 2, 3) - 1))) * lisse(.3, 2, h);
  const r = hypot(x / 22, z / 14); h *= 1 - lisse(.9, 1.0, r);
  const cour = 1 - lisse(1, 1.12, hypot(X / 3.2, (Z - 4.35) / 1.95)); h = mix(h, 1.58, cour * (Z > 3.0 ? 1 : lisse(2.85, 3.0, Z))); // la cour de la forge
  const d = hypot(X, Z); h = mix(6.1, h, lisse(3.0, 3.2, d)); // le sol du palais
  if (abs(X) < 1.15 && Z > .9 && Z < 3.6) h = 1.5; // la grotte de la forge, sous le palais
  if (Z > 4.6) h *= 1 - lisse(5.9, 6.4, Z) * (abs(X) < 9 ? 1 : 0);
  const A = abs(X); if (A < .3 || A > 5.2 || z < -7.6 || z > -1.3) return h; const [dl, k] = distPolyligne(bras, A, z); return dl < 1.1 ? mix(altBras(k) - .05, h, lisse(.42, .8, dl)) : h;
}
/* --- Chemins de dalles blanches : [points, largeur] --- */
export const CHEMINS = [
  [[[-5.5, 1.6], [-5.5, .2]], 2.3], [[[-15.6, -1.4], [-15.4, -2.6], [-15.2, -3.6]], 1.15], [[[1.9, -.8], [2.1, -2.2], [2.0, -3.4]], 1.05], [[[5.8, -2], [5.9, -3.4], [6.0, -5.2]], 1.15], [[[11.4, .2], [11.9, -1.8], [12.6, -4.0]], 1.25], [[[17.4, 1.2], [17.9, -.2], [18.3, -1.4]], 1.05],
  [[[-9.1, 1.6], [-8.75, 3.6], [-9.0, 6.0], [-9.9, 7.9], [-11.6, 8.9], [-13.2, 8.2]], 1.05], [[[-4.6, 2.6], [-4.3, 3.6], [-4.15, 4.6]], 1.35], [[[-9.7, 7.7], [-9.35, 9.0], [-9.45, 9.9]], .95], [[[.4, .2], [.2, 2.4], [.6, 5.2], [.9, 8], [1.0, 10]], 1.05],
  [[[12, .8], [12.4, 3], [12.6, 5.4], [12.3, 7.6]], 1.05], [[[16.2, 2.4], [15.8, 3.6], [15.3, 5]], 1.15], [[[13.0, 7.0], [14.2, 6.6], [15.2, 6.4]], .95]
].map(([p, l]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [min(...X) - 1, max(...X) + 1, min(...Z) - 1, max(...Z) + 1] }; });
const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, hypot(x - a, z - b)), oval = (x, z, a, b, u, v) => hypot((x - a) / u, (z - b) / v);
export const surTorii = (x, z) => TORII[2] * lisse(1.25, .8, oval(x, z, TORII[0], TORII[1] - .3, 2.7, 2.2));
export function relief(x, z) {
  let h = .04 + .42 * (fbm(x * .16 + 5, z * .16 + 3) - .42); if (x < 3 && x > -13.6 && z < -.5) { const m = olympe(x, z); if (m > .02) h = max(h, m - .55 * lisse(.1, .9, m)); } // la roche sculptée (olympe.js) recouvre ce socle
  h = max(h, surTorii(x, z)); h += .55 * lisse(8.5, 11, -z) * lisse(7, 9.5, x) * lisse(20, 16, x) + .5 * lisse(-6.6, -8.6, z) * lisse(-13.4, -15.2, x); return h;
}
/* PLATS : [x, z, altitude, , rayon] */
export const PLATS = [[...ARBRE, 2.6], [...ENFERS, 2.3], [...CHIEN, 1.5], [...CULTES, 4.8], [...LABY, 4.1], [...TROIE, 2.8], [...POMMES, 1.9], [...PEGASE, 1.2], [...ELEPHANT, 2.0], [...BALANCE, 1.7], [...PLUMES, 1.6]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.0, reserve: false }));
/* Sols : dalles de marbre, sables des grèves, terre pourpre des Enfers, sous-bois de l'arbre-monde */
export function sol(x, z, h, pente) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (l > .2 && x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .13 * (fbm(x * 2, z * 2) - .5)));
  if (z > 0) { d = max(d, rond(x, z, LABY[0], LABY[1], 3.95), rond(x, z, TROIE[0] - 1.6, TROIE[1] + .3, 1.7, .5) * .9, rond(x, z, BALANCE[0], BALANCE[1], 1.25), rond(x, z, POMMES[0], POMMES[1], 1.0)); const u = hypot(x - CULTES[0], z - CULTES[1]); d = max(d, lisse(1.3, 1.45, u) * (1 - lisse(2.35, 2.5, u))); }
  const enfer = lisse(-11.8, -13, x) * lisse(-3.2, -4.4, z), sable = z > 0 && x > -.5 && x < 13.2 ? (1 - lisse(1.12, 1.3, oval(x, z, MER[0], MER[1], 5.0, 4.0) + .1 * (bruit(x, z) - .5))) : 0, n = fbm(x * .5 + 7, z * .5 + 2) - .5;
  return { dalle: 1.5 * d, terre: 1.1 * enfer * (1 - d) + .5 * rond(x, z, TROIE[0], TROIE[1], 2.6, 1) * (1 - d), foret: borne(.9 * rond(x, z, ARBRE[0], ARBRE[1], 3.2, 1.6) + .5 * lisse(.05, .2, n) * (1 - enfer)) * (1 - d), sable: sable * (1 - d), roche: x < 1.6 && x > -12.6 && z < .2 ? 1.2 * lisse(.9, 1.5, pente) : 0 };
}
