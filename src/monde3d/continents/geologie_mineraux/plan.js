/* PLAN de l'île « Géologie et minéraux » : où est chaque lieu, et l'altitude du sol sous chacun. Tout le reste s'y réfère.
   Le massif du fond est ouvert en coupe, de gauche à droite : couches plissées et faillées, grotte, géode, volcan, orgues. */
import { lisse, mix, borne, fbm, distPolyligne } from '../../socle/index.js';
const { abs, exp, hypot, sin, cos, PI, min, max } = Math;
export const route = x => 2.3 * sin(x / 22 * PI * 2) * (1 - .55 * abs(x / 22) ** 4);
export const L = { mine: [-17.6, -4.9], geode: [3.8, -7.1], volcan: [13.2, -6.5], orgues: [18.9, -4.9], camp: [9.5, -3.9], sismo: [7.4, -2.6], carriere: [-10, 6.5], fouille: [4.7, 8], jardin: [12.6, 4.1], geyser: [18.3, 2.6], forage: [-17.3, 5.5] };
/* --- COUPE des couches : s = position dans la série (0 = base du conglomérat), d'après l'altitude y et l'endroit x --- */
export const FAL = { x0: -14.9, x1: -.9, z: -6.2 }, faille = y => -12.1 + (4.4 - y) * .68; // plan de faille penché vers la droite : le bloc de droite est au-dessus, il est monté (faille inverse)
const ondule = t => .5 - .5 * cos(PI * borne(t));
const plancher = x => x < -8.6 ? 1.35 - 1.5 * ondule((-8.6 - x) / 4.4) : 1.35 - 3.98 * ondule((x + 8.6) / 5.5); // bloc soulevé : anticlinal puis synclinal
export const serie = (x, y) => { const d = x - faille(y); return d < 0 ? y + 1.95 - .05 * (x + 13) - .32 * exp(d / .7) : y - plancher(x) + .25 * exp(-d / .6); };
export const crete = x => { const g = 4.45 + .12 * sin(x * 1.7), d = 5.75 + .75 * exp(-(((x + 8.2) / 2.2) ** 2)) - 1.5 * lisse(-7.2, -3.4, x) + .1 * sin(x * 2.3 + 1); return mix(g, d, lisse(-12.7, -11.5, x)); }; // haut de la falaise vu de face
export const face = x => FAL.z + .3 * sin(x * .62 + .6) - .5 * lisse(-13.2, -15, x);
/* --- volcan : profil du cône, X compté depuis la cheminée --- */
export const SOCLE = 2.35, cone = R => { const r = hypot(R, .4); return 5.35 * exp(-r * .52 - r * r * .045) * (1 - lisse(4, 5, R)); }, CRATERE = r => 1.45 * (1 - lisse(.26, .64, r)), PARASITE = { x: -2.35, h: .55 };
export const profilVolcan = X => { const r = abs(X), b = SOCLE * (1 - .16 * lisse(3.2, 4.4, r)); return b + cone(r) + PARASITE.h * exp(-(((X - PARASITE.x) / .42) ** 2)) - .55 * exp(-(((X - PARASITE.x) / .15) ** 2)) - CRATERE(r); };
/* --- carrière : contour irrégulier, gradins sur trois côtés ; elle se resserre vers le vide. dansCar = distance au bord supérieur, positive dedans --- */
export const CAR = { x: -10.4, z: 5.7, ry: .2, pas: .9, n: 9, m: 11, marche: .7 };
export const versCar = (x, z) => { const u = x - CAR.x, v = z - CAR.z, c = cos(CAR.ry), s = sin(CAR.ry); return [u * c - v * s, u * s + v * c]; }, depuisCar = (u, v) => { const c = cos(CAR.ry), s = sin(CAR.ry); return [CAR.x + u * c + v * s, CAR.z - u * s + v * c]; };
const flancs = (u, v) => min(u + 3.35 + .42 * sin(v * 1.3 + 1) - 1.2 * lisse(.6, 4.6, v), 3.15 + .4 * sin(v * 1.1 + 2.4) - 1.2 * lisse(.2, 4.2, v) - u), front = (u, v) => v + 3.0 + .42 * sin(u * 1.4 + .5) + .11 * u, casse = (u, v) => .5 * (fbm(u * .7 + 7, v * .7, 2) - .5);
export const dansCar = (u, v) => min(flancs(u, v), front(u, v)) + casse(u, v), gradin = (u, v) => min(1.75 * flancs(u, v), front(u, v)) + casse(u, v); // gradin : les marches des côtés sont plus raides que celles du fond
const [lx, lz] = depuisCar(.35, 2.35); export const LAC = { x: lx, z: lz, rx: 1.25, rz: .85, y: -2.27, creux: .55 }, TROP = [[lx + .2, lz + .5, -2.28], [lx + .35, lz + 1.5, -2.32], [lx - .1, lz + 2.7, -2.38], [lx + .1, lz + 5.6, -2.5]]; // le bassin déborde et tombe du bord
/* --- eaux : la rivière sort de la grotte, passe sous la route et tombe du bord --- */
export const AMONT = [[-3.05, -7.3, .42], [-3.05, -6.2, .36], [-3.35, -5.1, .2], [-3.1, -4.2, .1], [-2.75, -3.55, .04]], AVAL = [[-1.95, .95, 0], [-1.5, 2.6, -.02], [-2.2, 4.5, -.05], [-1.7, 6.7, -.08], [-2.4, 8.8, -.1], [-1.8, 10.9, -.14], [-2.1, 13.8, -.2]];
/* --- sources chaudes : terrasses de silice, du bassin du geyser vers le bord droit --- */
export const TER = { x: 18.5, z: 3.6, rx: 2.9, rz: 3.7, marche: .27 };
const dansTer = (x, z) => 1 - hypot((x - TER.x) / TER.rx, (z - TER.z) / TER.rz) + .28 * (fbm(x * .8, z * .8, 2) - .5);
export const terrasse = (x, z) => { const q = dansTer(x, z), [gx, gz] = L.geyser, d = hypot(x - gx, (z - gz) * .8); return [q, 1.62 * exp(-d * d / 7.5) + .16 + .9 * (fbm(x * .75 + 4, z * .75, 2) - .5) * lisse(.3, 1.2, d)]; };
/* --- chemins de dalles --- */
export const CHEMINS = [[[3.8, 1.5], [3.8, -2.2], [3.8, -4.2]], [[-13, .4], [-13.6, -1.6], [-13.4, -3.6]], [[-8, -2.2], [-8.3, -4.6]], [[8.6, 1], [8.6, -1.4], [9.3, -2.8]], [[9.3, -2.8], [11.6, -3.6], [13.4, -4.6]], [[4.6, 2.6], [4.6, 4.4]], [[12, -.4], [12.4, 1.2]], [[15, 4.6], [16, 4.2]], [[12.4, 7], [12.2, 8.6]], [[-16.6, 2.4], [-17, 3.8]], [[-6.4, -1.6], [-5.6, .6], [-5.3, 2.6], [-6.2, 4.4], [-7.0, 5.2]], [[17.2, -2.2], [18, -3]], [[4.6, 11.2], [7, 11.4], [9, 10.7]]];
for (const l of CHEMINS) l.boite = [0, 1].flatMap(i => [min(...l.map(p => p[i])) - .9, max(...l.map(p => p[i])) + .9]);
export const surChemin = (x, z) => { let c = 9; for (const l of CHEMINS) { const b = l.boite; if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) c = min(c, distPolyligne(l, x, z)[0]); } return c; };
/* --- sentier de l'échelle de dureté : dix bornes le long du bord --- */
export const MOHS = Array.from({ length: 10 }, (_, i) => { const t = i / 9; return [mix(8.7, 16.4, t), 11 - 1.35 * t - 2.1 * t * t]; });
/* --- relief du terrain (les mailles fines du massif, des fouilles et des terrasses se posent dessus) --- */
export const FOU = { rx: 3.7, rz: 2.45 }, fouille = (x, z) => { const u = abs((x - L.fouille[0]) / FOU.rx), v = abs((z - L.fouille[1]) / FOU.rz); return (u ** 5 + v ** 5) ** .2 + .1 * (fbm(x * .9 + 2, z * .9, 2) - .5); };
export function relief(x, z) {
  let h = x > -11 ? 0 : .35 * exp(-(((x + 19) / 3) ** 2 + ((z - 3) / 4) ** 2));
  if (x < -4 && z > .5) h = mix(h, -2.2, lisse(.1, 1.35, dansCar(...versCar(x, z))));
  if (abs(x - L.fouille[0]) < 5.2 && abs(z - L.fouille[1]) < 3.6) h = mix(h, -1.25, 1 - lisse(1.0, 1.2, fouille(x, z)));
  if (x > 14) { const [q] = terrasse(x, z); h = mix(h, -.35, lisse(.06, .3, q)); }
  return h;
}
