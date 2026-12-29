/* LE PLAN DE L'ÎLE, une province nordique de légende dessinée pour le jeu. Au fond, de gauche à droite : le port du fjord et sa roche percée,
   la Halle-Carène sur ses orgues de basalte, le perchoir du dragon, la Dent du Vent et son escalier.
   Devant : le hameau aux toits d'herbe, les ossements dans la bruyère, le mur aux signes, l'horloge des saisons, les deux camps, la caravane, la source chaude, la lande aux mammouths.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, borne, distPolyligne, lisserPoints } from '../../socle/index.js';
export const HALLE = [-6.6, -8.1, 2.3, 0], PARVIS = [-6.6, -3.0, 1.1, 0], PERCHOIR = [5.1, -7.5, .3, -.12], MONT = [13.4, -6.7, 7.3, 0], LAC = [-15.6, -6.4], ARCHE = [-15.75, -8.75, 0, Math.PI / 2];
export const AUBERGE = [-14.75, 4.8, .3, .1], FORGE = [-10.6, 6.0, .28, -.14], GRENIER = [-19.5, 3.1, .3, .6], CHAUMINE = [-18.0, 5.5, .3, .5], OSSEMENTS = [-9.0, 10.6, .2, .06];
export const MUR = [-3.4, 7.5, .22, 0], HORLOGE = [4.6, 5.15, .15, 0], CAMPS = [2.6, 10.9, .2, 0], SOURCE = [9.4, 8.7], LANDE = [15.6, 7.4, .4, 0], TRAINEAU = [10.6, 2.9, .2, -.3];
export const RUS = [[-15.6, -6.9, 0], [-15.7, -8.3, 0], [-15.9, -9.8, 0], [-16.4, -13.4, -.05]], RUISSEAU = [[9.6, 9.2, .1], [10.1, 10.6, .06], [9.6, 12, 0], [9.7, 15, -.05]];
/* L'escalier de la Dent du Vent : [x, z, altitude], du bord de la route au sommet, en lacets */
export const MARCHES = [[9.9, -1.9, .12], [11.2, -2.5, .7], [13.3, -2.6, 1.55], [15.7, -3.0, 2.4], [16.7, -4.3, 3.15], [15.2, -4.5, 3.85], [13.0, -4.35, 4.6], [11.6, -5.2, 5.35], [11.9, -6.5, 6.1], [12.9, -7.1, 6.75], [13.5, -6.75, 7.25]];
const trace = lisserPoints(MARCHES, 90), T0 = trace[0], altM = k => { const n = MARCHES.length - 1, i = Math.min(n - 1, k * n | 0), f = k * n - i; return MARCHES[i][2] + (MARCHES[i + 1][2] - MARCHES[i][2]) * f; };
/* altitude du chemin selon la distance parcourue : on relit l'altitude du jalon le plus proche */
const JALONS = MARCHES.map(m => { let b = 1e9, k = 0; trace.forEach((p, i) => { const d = Math.hypot(p[0] - m[0], p[1] - m[1]); if (d < b) { b = d; k = i / 90; } }); return [k, m[2]]; });
export const TRACE = trace;
export const altEscalier = k => { let i = 0; while (i < JALONS.length - 2 && JALONS[i + 1][0] < k) i++; const [a, h] = JALONS[i], [b, g] = JALONS[i + 1]; return h + (g - h) * borne((k - a) / (b - a || 1)); };
export const surEscalier = k => { const f = borne(k) * 90, i = Math.min(89, f | 0), u = f - i, a = trace[i], b = trace[i + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[0] - a[0], b[1] - a[1])]; };
export const CHEMINS = [ // [points, largeur]
  [[[-6.6, 1.2], [-6.6, -.6], [-6.6, -2]], 2.1], [[[-12.4, -1], [-13.2, -2.2], [-14.6, -3.4]], 1.15], [[[-12.8, -.4], [-12.5, 1.6], [-12.5, 4.4], [-12.7, 7.4]], 1.0], [[[-12.6, 7.2], [-14.2, 7.3], [-16.0, 7.1], [-17.2, 6.8]], 1.0],
  [[[-12.4, 7.8], [-10, 8.4], [-7.6, 8.2]], .9], [[[-3.6, 2.4], [-3.4, 4], [-3.6, 5.6]], 1.1], [[[6.7, -1.6], [7.5, .3], [7.7, 2.4], [7.1, 4.0]], 1.1], [[[-.2, 7.6], [1, 8.8], [2, 9.8]], .9], [[[4.6, 7.4], [4, 8.8], [3.2, 9.8]], .95], [[[7.2, 5.4], [8.4, 6], [9, 7]], .9],
  [[[8.8, -.2], [9.6, 1.2], [10.2, 2.2]], .95], [[[8.8, -1.3], [9.4, -1.6], [10.2, -2]], 1.05], [[[15.4, 2.6], [15.6, 4], [15.2, 5.2]], .9], [[[4.7, -2.7], [5.0, -3.8], [5.1, -5.0]], .95]
].map(([p, l]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b)), oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v);
/* La Dent du Vent : une pointe principale et deux épaules, des arêtes vives, et le sentier taillé dedans */
const pic = (x, z, a, b, H, R, g) => { const dx = x - a, dz = z - b, d = Math.hypot(dx, dz), an = Math.atan2(dz, dx), ar = Math.abs(Math.sin(an * 2.5 + g)) * .5 + Math.abs(Math.sin(an * 4 + g * 2)) * .22; return H * Math.max(0, 1 - d / (R * (.78 + .42 * ar))) ** 1.18; };
export function montagne(x, z) {
  const r = Math.hypot(x / 22, z / 14); if (x < 6.5 || z > -.8 || r > .99) return 0; 
  let h = Math.max(pic(x, z, MONT[0], MONT[1], 8.7, 5.9, .6), pic(x, z, 9.9, -8.3, 5.0, 3.6, 1.9), pic(x, z, 17.3, -6.4, 4.7, 3.4, .2)); if (h > .3) h += (1.7 * (fbm(x * .7 + 3, z * .7 + 8, 3) - .5) + 2.1 * (.22 - Math.abs(2 * fbm(x * .55 + 11, z * .55 + 2, 3) - 1))) * lisse(.3, 2, h); h *= 1 - lisse(.9, .985, r); h *= lisse(-.8, -1.9, z);
  h = Math.min(h, mixe(MONT[2] + .02, h, lisse(.95, 1.5, Math.hypot(x - MONT[0], z - MONT[1])))); if (h < .02) return 0;
  const [d, k] = distPolyligne(trace, x, z), e = altEscalier(k); return h + (e - .04 - h) * (1 - lisse(.44, z > -4 ? .95 : .8, d));
}
const mixe = (a, b, k) => a + (b - a) * k;
export function relief(x, z) {
  let h = .04 + .5 * (fbm(x * .15 + 2, z * .15 + 6, 2) - .42); const c = lisse(1.2, .92, oval(x, z, HALLE[0], HALLE[1], 6.0, 3.5)); h = Math.max(h, HALLE[2] * c); h = Math.max(h, PARVIS[2] * lisse(1.18, .95, oval(x, z, PARVIS[0], PARVIS[1] - .8, 3.3, 2.5)));
  if (x > 6.5) { const m = montagne(x, z); if (m > .02) h = Math.max(h, m - .55 * lisse(.1, .9, m)); } // la roche sculptée (montagne.js) recouvre ce socle
  h += .75 * rond(x, z, LANDE[0] + 1.4, LANDE[1] - .4, 1.2, 3.4) + .9 * lisse(9, 11.5, -z) * rond(x, z, 2, -11.5, 3, 4); return h;
}
export const PLATS = [[...AUBERGE, 2.2], [...FORGE, 1.7], [...GRENIER, 1.1], [...CHAUMINE, 1.5], [...HORLOGE, 3.1], [...CAMPS, 1.9], [...MUR, 2.9], [...TRAINEAU, 1.2], [-6.6, -.4, .12, 0, 1.2], [...PERCHOIR, 1.9]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.1, reserve: false }));
export function sol(x, z, h, pente) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .14 * (fbm(x * 2, z * 2, 2) - .5)));
    d = Math.max(d, rond(x, z, HORLOGE[0], HORLOGE[1], 2.85), rond(x, z, -12.7, 8.0, 1.3, .5) * .9, z < -1.4 ? 1 - lisse(.93, 1, oval(x, z, PARVIS[0], PARVIS[1] - .8, 3.2, 2.4)) : 0, 1 - lisse(.95, 1.02, oval(x, z, HALLE[0], HALLE[1], 5.7, 3.3)));
  const n = fbm(x * .5 + 7, z * .5 + 2, 3) - .5, haut = lisse(1.9, 3.1, h + 1.6 * n) * lisse(1.9, .9, pente), fond = lisse(-6.4, -9.8, z + 2.4 * n) * .95, neige = borne(Math.max(haut, fond)) * (1 - .82 * d);
  const lande = (z > -3 ? .85 * lisse(.46, .6, fbm(x * .33 + 21, z * .33 + 4, 3)) * lisse(-3, 1, z) : 0) + .9 * rond(x, z, LANDE[0], LANDE[1], 2.6, 2.4);
  return { dalle: 1.5 * d, neige: 1.5 * neige, foret: borne(lande) * (1 - d) * (1 - neige), roche: x > 7 && z < -2 ? 1.2 * lisse(.9, 1.5, pente) : 0, terre: .5 * rond(x, z, -13, 4.4, 3.4, 1.4) * (1 - d) };
}
