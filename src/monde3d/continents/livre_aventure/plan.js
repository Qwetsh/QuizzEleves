/* LE PLAN DE L'ÎLE : une carte au trésor grandeur nature. La mer occupe le fond (le livre-voilier, le château d'If) et tout le devant (la baleine blanche, le Nautilus, l'île au trésor) ;
   la route passe entre les deux sur un cordon de sable. Emplacements [x, z, altitude, rotation]. rive(x, z) = distance au rivage, négative dans l'eau. */
import { lisse, fbm, hypot, min, max, distPolyligne } from './base.js';
export const VOILIER = [-4.6, -6.6, -.12, -.36], VOLCAN = [-16.0, -6.9, .16, .16], CANON = [5.7, -8.2, .3, -.3], IF = [12.4, -8.3, 0, 0], NORD = [17.7, -4.6, .5, 0], ELEPHANT = [9.5, -3.9, .2, -.35], MONTRE = [5.4, -4.7, .2, .1],
  MOUSQ = [4.3, .75, .16, 0], TRESOR = [-7.3, 8.3, .3, 0], BALEINE = [2.9, 7.6, -.12, 0], NAUTILUS = [11.2, 7.9, -.12, 0], ROBINSON = [18.0, 6.1, .22, 0], GULLIVER = [-15.4, 7.6, .16, .08], JUNGLE = [-17.0, 2.9, .24, 0], ROSE = [-1.0, 3.5, .14, 0];
export const NIVEAU = -.12, AMPLITUDE = -2.2;
export const zRoute = x => AMPLITUDE * Math.sin(x / 22 * 2 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
const ov = (x, z, [a, b, u, v]) => (hypot((x - a) / u, (z - b) / v) - 1) * min(u, v);
/* [x, z, demi-longueur, demi-profondeur] */
export const MERS = [[-4.4, -8.4, 9.4, 7.5], [12.6, -10.2, 5.6, 5.8], [4.2, 9.4, 13, 6.3], [-8.4, 9.4, 5.2, 4.9]], TERRES = [[-7.3, 8.3, 3.3, 2.25], [12.4, -8.3, 2.7, 1.9]];
export function rive(x, z) { let d = 9; for (const m of MERS) d = min(d, ov(x, z, m)); for (const t of TERRES) d = max(d, -ov(x, z, t)); return d + .5 * (fbm(x * .55 + 4, z * .55 + 9, 2) - .5); }
const bosse = (x, z, a, b, r, h) => h * (1 - lisse(r * .35, r, hypot(x - a, z - b)));
export function relief(x, z) {
  const d = rive(x, z), r = hypot(x / 22, z / 14); if (d < 0) return -1.1 * lisse(0, 1.7, -d) * (1 - .62 * lisse(.8, .96, r));
  return .16 * lisse(0, 2.6, d) + .25 * lisse(1.5, 5, d) * (fbm(x * .22 + 3, z * .22, 2) - .4) + bosse(x, z, NORD[0] + .6, NORD[1] - 1.0, 4.2, .75) + bosse(x, z, -20, 5.6, 2.6, .5) + bosse(x, z, JUNGLE[0] - 1.6, JUNGLE[1] - 1, 2.6, .3);
}
export const PLATS = [[...VOLCAN, 3.4], [...CANON, 2.0], [...ELEPHANT, 1.9], [...MONTRE, .9], [...MOUSQ, 1.7], [TRESOR[0], TRESOR[1], .22, 0, 1.4], [...ROBINSON, 2.4], [...GULLIVER, 1.5], [NORD[0], NORD[1] + .3, .62, 0, 1.9], [...JUNGLE, 1.9], [...ROSE, 1.3]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.1, reserve: false }));
/* Les tirets rouges de la carte : du quai jusqu'à la croix */
export const PISTES = [[[-14.4, -3.6], [-13.4, -2.6], [-12.7, -1.9]], [[-9.0, 3.6], [-9.6, 4.6], [-9.9, 5.6], [-9.3, 6.6], [-8.4, 7.3], [-7.5, 7.7]], [[-14.6, 6.7], [-14.2, 4.9], [-13.9, 2.8], [-13.9, .4]], [[15.8, 6.4], [15.0, 5.0], [14.6, 3.4]], [[16.6, -2.7], [15.6, -1.6], [15.0, -.3]], [[8.8, -2.4], [8.2, -2.8], [7.0, -3.9], [6.3, -5.6]]];
const SENTIERS = PISTES;
export function sol(x, z) {
  const d = rive(x, z), sab = 1 - lisse(.9, 2.3, d + .5 * (fbm(x * .9, z * .9, 2) - .5)), ne = 1 - lisse(2.6, 3.9, hypot(x - NORD[0] - .5, (z - NORD[1] + .6) * 1.05) + .6 * (fbm(x, z, 2) - .5)), fo = 1 - lisse(2.6, 4.6, hypot((x - JUNGLE[0]) / 1.1, z - JUNGLE[1])), vo = 1 - lisse(3.6, 5.2, hypot(x - VOLCAN[0], z - VOLCAN[1])), se = 1 - lisse(.4, .75, min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])));
  const pl = 1 - lisse(3.0, 4.2, hypot(x - ROBINSON[0], z - ROBINSON[1])), gu = 1 - lisse(2.2, 3.4, hypot((x - GULLIVER[0]) / 1.35, z - GULLIVER[1])), s = max(sab, pl, gu) * (1 - ne);
  return { sable: 1.5 * s, neige: 2.4 * ne, foret: .75 * fo * (1 - s), terre: .8 * vo * (1 - s) + .9 * se * (1 - s) * (1 - ne), dalle: 1.5 * (1 - lisse(1.75, 2.0, hypot(x - MOUSQ[0], (z - MOUSQ[1]) * 1.25))) };
}
