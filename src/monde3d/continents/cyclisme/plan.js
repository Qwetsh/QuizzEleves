/* LE PLAN DE L'ÎLE, un jour de juillet. Au fond à gauche : le col et ses lacets, neige et vélo géant au sommet. Au fond au centre : le village et son clocher, où passe la grande boucle.
   Au fond à droite : l'avenue de l'arrivée, sa tribune et la grande porte de pierre. Devant, de gauche à droite : les pavés autour du moulin, le contre-la-montre autour du champ au vélo géant,
   le lac et sa plage, puis l'atelier du cadre et son musée roulant. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, borne, mix, distPolyligne, lisserPoints } from '../../socle/index.js';
import { Piste } from '../sports_mecaniques/piste.js';
const { hypot, sin, cos, PI, abs, max, min, sqrt } = Math;
export const Y0 = .1, zRoute = x => 2.3 * sin(x / 11 * PI) * (1 - .55 * abs(x / 22) ** 4), y = Y0 + .03;
/* --- Les routes : [x, z, altitude] --- */
export const COL = new Piste([[-1.7, -10.3, y], [-2.5, -8.6, y], [-3.2, -6.6, y], [-4.7, -5.2, .15], [-8, -4.45, .4], [-11.5, -3.3, .8], [-15, -2.3, 1.25], [-17.4, -2.15, 1.65], [-18.6, -2.8, 1.95], [-18.5, -3.85, 2.25], [-17.2, -4.4, 2.6], [-13.5, -4.7, 3.55], [-10.0, -5.35, 4.42], [-8.4, -5.75, 4.78], [-7.9, -6.5, 5.02], [-8.7, -7.15, 5.3], [-11.5, -6.95, 5.95], [-14.4, -6.7, 6.6], [-15.9, -6.95, 6.95], [-16.3, -7.65, 7.2], [-15.3, -8.2, 7.45], [-13.2, -8.3, 7.95], [-11.6, -8.6, 8.35], [-10.7, -9.3, 8.6], [-10.5, -10.3, 8.65], [-11.0, -11.3, 8.4]], { largeur: 1.0, ferme: false, n: 760 });
export const SPRINT = new Piste([[13.6, -10.6, y], [14.9, -9.7, y], [15.2, -8.3, y], [14.6, -6.7, y], [12.8, -5.45, y], [9.8, -4.5, y], [6.4, -3.45, y], [3.7, -2.7, y], [1.9, -2.75, y], [.8, -3.9, y], [.7, -5.8, y], [1.2, -8.0, y], [1.6, -10.0, y]], { largeur: 1.9, ferme: false, n: 420 });
export const CHRONO = new Piste([[-9.9, 4.9, y], [-9.3, 2.5, y], [-7.3, .85, y], [-4.9, 1.35, y], [-2.6, 1.15, y], [-.5, 2.2, y], [1.0, 4.0, y], [.55, 6.2, y], [1.0, 8.3, y], [-.6, 10.4, y], [-3.2, 10.35, y], [-5.6, 11.2, y], [-8.3, 10.0, y], [-8.95, 7.6, y]], { largeur: 1.25, n: 480 });
export const PAVES = new Piste([[-11.7, 6.6, y], [-12.7, 4.7, y], [-15, 4.15, y], [-17.5, 4.15, y], [-18.8, 5.0, y], [-18.0, 6.4, y], [-16.2, 7.9, y], [-14.0, 9.3, y], [-12.0, 9.6, y], [-11.2, 8.3, y]], { largeur: 1.35, n: 420 });
export const MUSEE = new Piste([[10.2, 5.7, y], [10.9, 3.9, y], [12.8, 3.1, y], [14.6, 3.9, y], [15.0, 5.7, y], [14.3, 7.5, y], [12.5, 8.3, y], [10.8, 7.5, y]], { largeur: 1.05, n: 300 });
/* --- Les lieux --- */
export const PORTE = [15.2, -8.35, Y0, .02], TRIBUNE = [8.6, -7.0, Y0, .3], EGLISE = [-.55, -8.0, Y0, .12], MAIRIE = [3.4, -6.2, Y0, .16], PODIUM = [17.8, -4.6, Y0, -.3], MOULIN = [-15.05, 6.95, Y0, .25], ATELIER = [17.5, 5.6, Y0, -.42], LAC = [5.6, 10.2], CHAMP = [-4.45, 6.0, Y0, 0], BMX = [7.3, 5.3, Y0, 0], PATES = [3.3, 5.2, Y0, .1], PLAGE = [5.4, 8.5, Y0], PERDU = [-1.5, -3.0, Y0, .1], VACHES = [-15.2, .05, Y0, .0], LUNE = [5.6, 10.6, -12.5];
/* La ligne d'arrivée et le point où l'on double */
export const S_LIGNE = SPRINT.dist(6.4, -3.45)[1];
const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, hypot(x - a, z - b));
/* --- Le col : altitude tirée de la route et des sommets, puis plate-forme taillée sous la chaussée --- */
const JAL = []; for (let i = 0; i <= COL.n; i += 9) { const p = COL.P[i]; if (p.y > .3) JAL.push([p.x, p.z, p.y, 1]); }
for (const q of [[-14.4, -10.05, 10.9, 1.6], [-13.35, -10.0, 11.0, 2.2], [-12.25, -10.05, 10.8, 1.4], [-8.9, -9.3, 9.3, 1.5], [-7.7, -8.9, 7.0, 1], [-7.2, -7.7, 5.5, .8], [-17.6, -7.6, 5.4, 1], [-18.3, -6.0, 4.0, 1], [-6.6, -6.4, 3.4, .8], [-19.6, -4.4, 2.0, .8], [-19.7, -2.6, 1.6, .8], [-16.6, -8.9, 6.6, .8]]) JAL.push(q);
for (const q of [[-5.0, -5.9], [-5.6, -7.2], [-5.9, -8.8], [-6.6, -10.4], [-7.6, -11.6], [-20.4, -5.4], [-20.8, -2.2], [-19.4, -1.0], [-17, -1.05], [-14.6, -1.2], [-12.2, -1.9], [-10, -2.75], [-8, -3.55], [-6.4, -4.2], [-19.6, -7.2], [-18.4, -8.9]]) JAL.push([...q, .02, 1.25]);
/* Le pied du versant, côté route : la pente y meurt en douceur */
const PIED = lisserPoints([[-21.5, -.9], [-19, -.95], [-16.5, -1.0], [-14.4, -1.25], [-12.2, -1.75], [-10, -2.45], [-8, -3.3], [-6.2, -4.15], [-4.4, -4.6]], 6), pied = x => { for (let i = 1; i < PIED.length; i++) if (PIED[i][0] >= x) { const [a, b] = PIED[i - 1], [c, d] = PIED[i]; return mix(b, d, borne((x - a) / (c - a || 1))); } return -4.6; };
export function montagne(x, z) {
  if (x > -4.6 || x < -21 || z > -.9 || z < -12.4) return 0; let s = 0, t = 0; for (const [a, b, h, w] of JAL) { const d = (x - a) ** 2 + (z - b) ** 2 + .015, q = w / (d * sqrt(d)); s += q * h; t += q; }
  let h = s / t; h += (1.0 * (fbm(x * .8 + 13, z * .8 + 4, 3) - .5) + 1.1 * (.3 - abs(2 * fbm(x * .6 + 5, z * .6 + 21, 3) - 1))) * lisse(.3, 2.2, h) * .9; h *= lisse(-4.6, -6.3, x) * lisse(-21, -19.6, x) * lisse(0, 1.5, pied(x) - z); const [d, k] = COL.dist(x, z); if (d < 1.2) h = mix(COL.at(k).y - .05, h, lisse(.56, 1.0, d)); return max(0, h);
}
export const CHEMINS = [ // allées de dalles : [points, largeur]
  [[[-1.0, -.9], [-1.4, -2.0], [-1.2, -3.2], [-.6, -4.6]], 1.1], [[[2.4, 2.3], [3.0, 3.4], [3.5, 4.4]], 1.0], [[[-4.6, -1.4], [-4.7, -.4], [-4.8, .6]], 1.0], [[[11.2, .55], [11.3, 1.6], [11.6, 2.8]], 1.0], [[[16.8, -2.6], [17.2, -3.2], [17.6, -3.9]], 1.1], [[[-14.6, 2.5], [-14.8, 3.0], [-15.0, 3.5]], .9], [[[4.6, 3.2], [5.6, 5.0], [5.6, 7.0]], .8]
].map(([p, l]) => { const q = lisserPoints(p, 10), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [min(...X) - 1.2, max(...X) + 1.2, min(...Z) - 1.2, max(...Z) + 1.2] }; });
const PL = [[TRIBUNE, 3.4], [EGLISE, 2.0], [MAIRIE, 2.0], [PORTE, 2.4], [PODIUM, 1.8], [MOULIN, 1.4], [ATELIER, 2.2], [PATES, 1.4], [BMX, 1.6], [[14.35, 1.35, Y0], 2.3]];
export const PLATS = PL.map(([[x, z, h], r]) => ({ x, z, h, r: r * .85, marge: .8, reserve: false }));
export const ROUTES = [[SPRINT, 1.3], [CHRONO, 1.0], [PAVES, 1.05], [MUSEE, .95]];
export const dansChamp = (x, z) => hypot((x - CHAMP[0]) / 3.95, (z - CHAMP[1]) / 3.55);
export const plage = (x, z) => lisse(1.12, .95, hypot((x - 5.5) / 2.9, (z - 9.6) / 2.2) + .14 * (fbm(x * .6 + 3, z * .6 + 7, 2) - .5));
export function relief(x, z) {
  let h = -.02 + .36 * (fbm(x * .17 + 14, z * .17 + 5, 2) - .42), plat = 0; for (const [P, m] of ROUTES) { const [d] = P.dist(x, z); plat = max(plat, 1 - lisse(m, m + 1.0, d)); } if (z < -2 && x > -5.4) plat = max(plat, lisse(-2, -2.8, z)); if (dansChamp(x, z) < 1.1) plat = 1; h = mix(h, 0, plat);
  const m = montagne(x, z); if (m > .04) h = max(h * (1 - lisse(.04, .5, m)), .3 * m - .12); return h;
}
export function sol(x, z, h, pente) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = max(d, 1 - lisse(l * .5 - .1, l * .5 + .1, distPolyligne(p, x, z)[0] + .12 * (fbm(x * 2, z * 2, 2) - .5)));
  if (z < -4.4 && x > -4.2) d = max(d, lisse(-4.6, -5.0, z) * lisse(-4.1, -3.6, x) * (1 - lisse(17.4, 18, x))); d = max(d, rond(x, z, PERDU[0], PERDU[1], 1.5), rond(x, z, PODIUM[0], PODIUM[1], 1.5), rond(x, z, ATELIER[0] - .7, ATELIER[1] + .5, 2.0), rond(x, z, PATES[0], PATES[1], 1.35));
  const c = dansChamp(x, z), s = plage(x, z), ble = max(rond(x, z, MOULIN[0], MOULIN[1], 2.4, .4) * (PAVES.dist(x, z)[0] > .8 ? 1 : 0), 0), foin = .35 * lisse(.52, .66, fbm(x * .3 + 21, z * .3 + 4, 3)), bmx = rond(x, z, BMX[0], BMX[1], 1.5, .5);
  return { dalle: 1.5 * d, sable: 1.6 * s * (1 - d) + .9 * (c < 1 ? 1 : 0), terre: (1.2 * (1 - lisse(.8, 1.1, PAVES.dist(x, z)[0])) + 1.3 * bmx + .5 * ble) * (1 - d), foret: foin * (1 - d) * (1 - s), roche: x < -5 && z < -1 ? 1.1 * lisse(.8, 1.4, pente) : 0 };
}

/* Le terrain de BMX : une boucle dont le grand côté passe par-dessus la haie. Hauteur du vol selon l'abscisse x (repère du lieu) */
export const TREMPLIN = new Piste([[-2.0, .1, 0], [-1.5, .72, 0], [-.7, .8, 0], [0, .8, 0], [.7, .8, 0], [1.5, .72, 0], [2.0, .1, 0], [1.5, -.55, 0], [0, -.68, 0], [-1.5, -.55, 0]], { largeur: .5, n: 300 });
