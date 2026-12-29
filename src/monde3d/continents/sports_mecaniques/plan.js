/* LE PLAN DE L'ÎLE, un grand week-end de course. Au fond : le circuit en huit (ligne droite devant les stands et la tribune, épingle, chicane, boucle à pont, virage relevé) et sa tour de contrôle.
   Au fond à droite : la montagne du rallye. Devant, de gauche à droite : le désert du rallye-raid et son oasis, les karts et leur tronçon arc-en-ciel au-dessus du vide,
   la piste d'accélération, la course des fous, la piste des motos et son podium. Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, borne, mix, distPolyligne, lisserPoints } from '../../socle/index.js';
import { Piste } from './piste.js';
const { hypot, sin, cos, PI, abs, max, min } = Math;
export const Y0 = .1, zRoute = x => -2.3 * sin(x / 11 * PI) * (1 - .55 * abs(x / 22) ** 4);
/* --- Les pistes : [x, z, altitude, dévers] --- */
const y = Y0 + .03;
export const CIRCUIT = new Piste([[-11, -7.75, y], [-7, -7.75, y], [-3, -7.75, y], [1, -7.75, y], [3.7, -7.6, y], [5.35, -6.45, y], [4.7, -5.0, y], [2.9, -4.75, y], [1.1, -5.45, y], [-.9, -5.2, y], [-3.2, -5.6, y], [-6.2, -5.55, y], [-8.3, -4.5, y], [-8.75, -2.75, y], [-7.6, -1.1, y + .15], [-5.5, -.5, y + .5], [-3.4, -1.15, y + .85], [-3.1, -2.5, y + 1.1], [-4.8, -3.35, y + 1.25], [-7, -3.1, y + 1.28], [-9.2, -3.0, y + 1.22], [-11.4, -3.35, y + .7], [-13.4, -3.65, y + .15, 8], [-15.4, -4.15, y, 26], [-16.6, -5.7, y, 30], [-15.4, -7.25, y, 26], [-13.2, -7.75, y, 8]], { largeur: 1.75, n: 900 });
export const KARTS = new Piste([[-7.2, 5.6, y], [-4.4, 5.5, y], [-1.6, 5.9, y], [.6, 5.4, y], [2.2, 6.3, y], [1.9, 7.9, y], [.1, 8.6, y], [-.3, 10.2, y], [.6, 12.0, y + .1], [.2, 14.2, y + .55], [-2.0, 15.6, y + 1.05], [-4.6, 15.6, y + .7], [-6.6, 14.2, y + .35], [-7.0, 12.2, y + .05], [-6.0, 10.6, y], [-6.7, 9.0, y], [-8.6, 7.8, y], [-8.8, 6.4, y]], { largeur: 1.15 });
export const MOTOS = new Piste([[10.2, 4.0, y], [12.6, 4.2, y], [15.2, 4.6, y], [17.4, 4.5, y], [18.6, 5.6, y], [17.6, 6.9, y], [15.4, 7.0, y], [14.6, 8.0, y], [15.2, 9.2, y], [13.9, 10.2, y], [11.6, 9.9, y], [9.8, 10.1, y], [8.6, 9.0, y], [9.6, 7.6, y], [9.3, 6.4, y], [8.5, 5.0, y]], { largeur: 1.15 });
export const FOUS = new Piste([[4.0, .7, y], [5.6, .4, y], [7.4, .9, y], [8.2, 2.2, y], [7.2, 3.4, y], [5.2, 3.5, y], [3.6, 3.0, y], [3.1, 1.8, y]], { largeur: 1.0, n: 360 });
export const RAID = new Piste([[-10.9, 5.0], [-12.9, 3.4], [-15.6, 2.4], [-18.2, 2.9], [-19.2, 4.4], [-18.2, 6.0], [-16.0, 5.8], [-13.9, 6.6], [-13.4, 8.6], [-11.8, 9.7], [-10.1, 8.7], [-9.9, 6.7]], { largeur: 1.3, n: 480 });
/* La route du rallye, du tunnel du haut (dans la neige) au tunnel du bas */
export const LACETS = [[14.2, -8.6, 6.3], [12.6, -8.0, 5.95], [11.0, -7.6, 5.4], [10.4, -6.7, 5.05], [11.4, -6.25, 4.75], [13.4, -6.5, 4.35], [15.6, -6.6, 3.85], [17.2, -6.2, 3.45], [17.5, -5.2, 3.15], [16.2, -4.85, 2.85], [13.8, -5.0, 2.35], [11.4, -4.8, 1.85], [10.2, -4.1, 1.5], [10.9, -3.45, 1.2], [13.0, -3.4, .85], [15.2, -3.3, .5], [17.0, -3.2, .32], [18.0, -3.3, .3]];

export const RALLYE = new Piste(LACETS, { largeur: .92, ferme: false, n: 420 });
export const TONTE = new Piste([[-14.6, -5.6, y], [-13.2, -6.1, y], [-11.2, -6.1, y], [-10.4, -5.6, y], [-11.4, -5.05, y], [-13.4, -5.05, y]], { largeur: .5, n: 160 });
/* --- Les lieux --- */
export const BATI = [-4.6, -11.35, Y0, 0], TOUR = [-12.5, -10.1, Y0, .18], ECRAN = [4.6, -10.7, Y0, -.16], PODIUM = [18.4, -.75, .12, -.12], TAXI = [13.4, -.95, .1, 0], SONO = [-15.6, 4.1, .1, .1], OASIS = [-16.2, 8.0], GEANT = [11.65, 7.0, .12, .12], ROBOT = [-3.2, 10.4, .12, -.85], CAMP = [1.0, 3.2, .1, .1], DEPANNE = [.2, -3.1, .1, -.12], RONDE = [7.1, -3.95, .1, .12], TUNNEL = [5.7, 2.0, .1, 0];
/* Piste d'accélération : deux couloirs, du feu de départ (z petit) au vide (z grand) */
export const DRAG = { x: 5.5, z0: 5.3, z1: 12.7, l: 1.15 };
const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, hypot(x - a, z - b)), oval = (x, z, a, b, u, v) => hypot((x - a) / u, (z - b) / v);
/* --- La montagne du rallye : hauteur tirée de la route et des sommets, puis plate-forme taillée sous la route --- */
const JAL = []; for (let i = 0; i <= 420; i += 7) { const p = RALLYE.P[i]; JAL.push([p.x, p.z, p.y, 1]); }
for (const q of [[14.8, -9.6, 8.7, 2.2], [15.9, -9.0, 7.4, 1.2], [13.2, -9.4, 7.5, 1.2], [11.0, -9.0, 5.8, 1], [17.4, -8.2, 5.2, 1], [9.6, -7.6, 3.4, 1], [18.5, -6.6, 2.7, 1], [8.8, -5.8, 1.0, 1], [19.4, -5.0, .8, 1]]) JAL.push(q); for (const q of [[8.0, -4.6], [8.2, -6.6], [8.6, -8.6], [9.6, -10.4], [11.6, -11.4], [14, -11.8], [16.6, -10.6], [18.6, -9.0], [19.9, -7.0], [20.4, -5.0], [20, -3], [9.0, -3.2], [10.6, -2.45], [12.6, -2.4], [15, -2.3], [17.4, -2.3], [19, -2.4]]) JAL.push([...q, .02, 1.3]);
export function montagne(x, z) {
  if (x < 8 || x > 20.4 || z > -2.3 || z < -11.9) return 0; let s = 0, t = 0; for (const [a, b, h, w] of JAL) { const d = (x - a) ** 2 + (z - b) ** 2 + .02, q = w / (d * Math.sqrt(d)); s += q * h; t += q; }
  let h = s / t; h += (1.1 * (fbm(x * .9 + 3, z * .9 + 8, 3) - .5) + .9 * (.3 - abs(2 * fbm(x * .7 + 11, z * .7 + 2, 3) - 1))) * lisse(.15, 1.6, h) * .85; const [d, k] = RALLYE.dist(x, z); if (d < 1.1) h = mix(RALLYE.at(k).y - .05, h, lisse(.52, .95, d)); return max(0, h);
}
export const CHEMINS = [ // allées de dalles : [points, largeur]
  [[[-2.2, .2], [-1.0, -1.2], [.4, -1.9]], .9], [[[5.6, -2.8], [6.6, -3.4], [7.4, -3.8]], 1.0], [[[-9.6, 1.6], [-9.0, 3.0], [-8.4, 4.4]], 1.0], [[[1.0, .9], [1.3, 1.6], [1.2, 2.4]], .9], [[[2.9, 4.6], [4.2, 4.5], [5.5, 4.7]], 1.0], [[[9.4, .5], [9.3, 1.6], [9.4, 2.8]], .9], [[[17.6, 1.4], [17.9, .7], [18.2, .2]], 1.2]
].map(([p, l]) => { const q = lisserPoints(p, 10), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [min(...X) - 1.2, max(...X) + 1.2, min(...Z) - 1.2, max(...Z) + 1.2] }; });
/* Le tremplin de sable d'où s'envole le camion */
export const S_SAUT = RAID.dist(-18.9, 3.6)[1], TREMPLIN = RAID.at(S_SAUT);
/* Le désert : dunes en croissant, plus hautes entre les traces */
export const desert = (x, z) => x > -8.4 || z < .6 ? 0 : lisse(1.12, .92, oval(x, z, -15.0, 5.6, 6.3, 5.0) + .16 * (fbm(x * .5 + 3, z * .5 + 7, 2) - .5)) * lisse(zRoute(x) + 1.0, zRoute(x) + 1.9, z);
export function dunes(x, z) { const d = desert(x, z); if (!d) return 0; const w = x * .5 + z * .34 + 1.1 * fbm(x * .3, z * .3, 2), f = w - Math.floor(w), c = f < .64 ? f / .64 : (1 - f) / .36; const [r] = RAID.dist(x, z), b = (.42 + .58 * lisse(.45, 1.3, r)) * .42 * c * c * (3 - 2 * c) * (.4 + 1.2 * fbm(x * .35 + 9, z * .35 + 1, 2)), q = TREMPLIN; const u = (x - q.x) * q.tx + (z - q.z) * q.tz, v = (z - q.z) * q.tx - (x - q.x) * q.tz; return d * (.1 + b) + d * .42 * (1 - lisse(.55, 1.0, abs(v))) * lisse(-1.5, -.1, u) * (1 - lisse(0, .42, u)); }
const RG = [[SONO, 1.35], [ROBOT, 1.4], [CAMP, 1.4], [PODIUM, 1.7], [TAXI, 2.2], [GEANT, 1.9], [DEPANNE, 1.9], [RONDE, 1.4], [TUNNEL, 1.2]];
export function relief(x, z) {
  let h = -.02 + .34 * (fbm(x * .17 + 4, z * .17 + 9, 2) - .42); let plat = 0; for (const [P, m] of [[CIRCUIT, 1.5], [KARTS, 1.2], [MOTOS, 1.2], [FOUS, 1.1]]) { const [d] = P.dist(x, z); plat = max(plat, 1 - lisse(m, m + 1.1, d)); } if (z < -6.4 && x < 6.4) plat = 1; if (abs(x - DRAG.x) < 2 && z > 4) plat = max(plat, 1 - lisse(1.3, 1.9, abs(x - DRAG.x))); if (x < -9.5 && z < -4.4) plat = 1; h = mix(h, 0, plat); h += dunes(x, z);
  const m = montagne(x, z); if (m > .04) h = max(h, m - .6 * lisse(.05, .8, m)); return h;
}
export const PLATS = RG.map(([[x, z, h], r]) => ({ x, z, h, r: r * .85, marge: .7, reserve: false }));
export function sol(x, z, h, pente) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = max(d, 1 - lisse(l * .5 - .1, l * .5 + .1, distPolyligne(p, x, z)[0] + .12 * (fbm(x * 2, z * 2, 2) - .5)));
  if (z < -8.5 && x > -14 && x < 6.6) d = max(d, lisse(-8.6, -8.9, z) * (1 - lisse(5.4, 5.8, x)) * lisse(-13.9, -13.4, x)); d = max(d, rond(x, z, PODIUM[0], PODIUM[1], 1.6), rond(x, z, CAMP[0], CAMP[1], 0));
  const des = desert(x, z), bac = max(rond(x, z, 6.5, -6.3, 1.0, .5), rond(x, z, -10.2, -1.9, .6, .4)) * (CIRCUIT.dist(x, z)[0] > .9 ? 1 : 0), ter = max(1 - lisse(.55, .85, FOUS.dist(x, z)[0]), rond(x, z, GEANT[0], GEANT[1], 1.5, .7), .8 * lisse(-2.0, -3.0, z) * lisse(8.4, 9.6, x)), foin = .4 * lisse(.52, .64, fbm(x * .3 + 21, z * .3 + 4, 3));
  return { dalle: 1.5 * d, sable: 1.6 * max(des, bac) * (1 - d), terre: 1.5 * ter * (1 - d), foret: foin * (1 - d) * (1 - des), roche: x > 8.4 && z < -2.6 ? 1.1 * lisse(.7, 1.3, pente) : 0 };
}
