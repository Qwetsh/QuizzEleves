/* LE PLAN DE L'ÎLE. À gauche le désert (dune, arche, oasis, yourtes, brume, squelette de baleine), à droite la mer (océan en coupe, écluse, port, épave, marais salants),
   entre les deux les repères (globe et rose des vents, cadran solaire, boussole).
   Emplacements [x, z, altitude, rotation], côte, relief et sols : tout ce qui se place se lit ici. */
import { lisse, fbm, bruit, borne, lisserPoints } from '../../socle/index.js';
export const GRAINE = 41; // la même que dans creerIle
const { PI, sin, cos, atan2, abs, min, max, hypot, sqrt, sign } = Math;
export const zr = x => -2.3 * sin(PI * x / 22) * (1 - .55 * abs(x / 22) ** 4); // axe de la route (creerIle : ondes 1, amplitude -2,3)
export const OCEAN = [11.9, -7.25, .1, 0], CAP = [5.55, -7.45, .1, 0], GLOBE = [.75, -6.7, .12, 0];
export const ARCHE = [-13.4, -8.7, 1.0, .06], BRUME = [-18.3, -4.2, .75, .3];
export const OASIS = [-10.6, 7.4, .1, 0], FROID = [-17.2, 5.1, .14, .25], FOSSILE = [-10.2, 11.3, .12, .12], SEL = [-3.7, 9.0, -.32, 0];
export const CRAIE = [-3.6, -8.6, .1, .3];
export const CADRAN = [-1.5, 5.1, .12, 0], BOUSSOLE = [.35, 9.6, .12, 0];
export const ECLUSE = [0, 6.9, 0, 0], BIEF = { x: 3.0, z: 6.35, r: 2.0 }, MARAIS = [4.7, 10.4, -.42, 0];
export const PORT = [16.9, 1.7, .16, 0], EPAVE = [14.6, 7.3, -.3, -.3];
export const Y_MER = -.3, Y_BIEF = .85, Y_MARE = -.06, Y_SEL = -.62;
/* --- La côte : contour fermé de la mer de droite, d(x, z) > 0 dans l'eau (distance au rivage) --- */
export const COTE = lisserPoints([[8.55, 5.9], [9.3, 4.5], [10.8, 3.5], [13, 3.0], [15, 3.3], [16.6, 3.45], [18.3, 3.9], [19.2, 5.6], [21.5, 8], [18.5, 13], [13, 15.5], [9.6, 14.6], [9.0, 12.7], [8.8, 11.3], [8.95, 9.9], [8.5, 8.6], [8.45, 7], [8.55, 5.9]], 48);
export function mer(x, z) {
  if (x < 7 || z < 1.6) return -2; let d = 1e9, s = -1; for (let i = 0, j = COTE.length - 1; i < COTE.length; j = i++) { const [ax, az] = COTE[i], [bx, bz] = COTE[j], ux = bx - ax, uz = bz - az, t = borne(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)); d = min(d, (x - ax - ux * t) ** 2 + (z - az - uz * t) ** 2); if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) s = -s; }
  return s * sqrt(d);
}
/* Distance au bord de l'île (0 au bord), même calcul que le socle : la mer remonte en lagon peu profond avant de tomber */
const rebord = (x, z) => { if (hypot(x / 22, z / 14) < .7) return 1; const g = GRAINE * 13.7, a = atan2(z / 14, x / 22), c = cos(a), s = sin(a); return 1 - hypot(x / 22, z / 14) / (1 + .2 * (fbm(c * 1.7 + g, s * 1.7 + g, 3) - .5) + .07 * (bruit(c * 7 + g, s * 7) - .5) - .05 * abs(c) ** 6); };
const ovale = (x, z, cx, cz, rx, rz) => hypot((x - cx) / rx, (z - cz) / rz) + .1 * (fbm(x * .8 + 4, z * .8, 2) - .5) * 2;
export const MARE = { x: -10.4, z: 7.5, rx: 1.75, rz: 1.05 }, LACSEL = { x: -3.7, z: 9.1, rx: 1.95, rz: 1.4 };
export const mare = (x, z) => ovale(x, z, MARE.x, MARE.z, MARE.rx, MARE.rz), lacSel = (x, z) => ovale(x, z, LACSEL.x, LACSEL.z, LACSEL.rx, LACSEL.rz);
/* --- La grande dune : une barkhane. Le vent souffle de la gauche vers la droite : pente douce au vent, à gauche ; pente raide (32°, celle du sable qui coule) sous le vent, à droite ; la crête ondule entre les deux et descend vers nous --- */
export const DUNE = { x: -9.6, z: -6.6, h: 3.7, avant: 5.5, arriere: 4.2 }, VENT = [cos(-.1), sin(-.1)]; // direction où va le vent
export const crete = v => .05 * v * v - .45 * v + .75 * sin(v * 1.12 + .35) - .6, hCrete = v => { const q = v > 0 ? v / DUNE.avant : -v / DUNE.arriere; return q >= 1 ? 0 : DUNE.h * (1 - q ** 1.9) ** 1.45 * (1 + .09 * sin(v * 1.9 + 1.2)); }; // sommet arrondi, crête sinueuse et en biais : on voit la pente raide de face
export const local = (x, z) => { const a = x - DUNE.x, b = z - DUNE.z; return [a * VENT[0] + b * VENT[1], b * VENT[0] - a * VENT[1]]; }, dehors = (u, v) => [DUNE.x + u * VENT[0] - v * VENT[1], DUNE.z + u * VENT[1] + v * VENT[0]]; // u : dans le sens du vent ; v : le long de la crête
export function dune(x, z) { const [u, v] = local(x, z), hc = hCrete(v); if (hc <= 0) return 0; const d = u - crete(v), t = borne(1 + (d - .15) * .33 / hc), a = hc * (.42 * t + .58 * t * t * (3 - 2 * t)), b = hc + .1 - .57 * d, k = max(.3 - abs(a - b), 0), m = min(a, b) - k * k * .83, p = lisse(.4, 1.4, hc) * lisse(.4, 1, d); return max(0, m) * (1 - p) + p * (m >= .5 ? m : m <= -.5 ? 0 : (m + .5) ** 2 / 2); } // arête émoussée 
/* Petites dunes de même vent, en dents de scie adoucies */
function rides(x, z) { const p = x * VENT[0] + z * VENT[1], q = z * VENT[0] - x * VENT[1], u = (p + 1.0 * sin(q * .55 + 1) + .4 * sin(q * 1.3)) / 2.5, f = u - Math.floor(u); return f < .74 ? f / .74 : (1 - f) / .26; }
const plaine = (x, z) => lisse(-2.8, -5, x) * lisse(3.2, 4.6, z) + lisse(-14, -16, x) * lisse(-1, -3, z) * .5;
/* --- Où finit le désert : 1 à gauche, 0 à droite --- */
export const desert = (x, z) => x < -4 && z > -8 ? 1 : x > 5.5 ? 0 : lisse(1.75, .85, x + 2.6 * (fbm(x * .42 + 3, z * .42 + 7, 3) - .5) - .05 * z);
export const froid = (x, z) => x > -12 ? 0 : lisse(-13.3, -15.2, x + 1.6 * (fbm(x * .6, z * .6 + 3, 2) - .5)) * lisse(2.0, 3.2, z - zr(x)) * lisse(9.3, 7.9, z);
const fosse = (x, z) => lisse(.3, 1.3, x) * lisse(9.7, 8.8, x + .85 * lisse(8.3, 9.3, z)) * lisse(6.2, 7.1, z), sas = (x, z) => lisse(4.3, 4.6, x) * lisse(9.5, 9.1, x) * lisse(5.95, 6.25, z) * lisse(7.6, 7.45, z); // le sol baisse devant l'écluse : on voit la coupe, et les marais salants sont au niveau de la mer
const pres = (x, z, L, m) => abs(x - L.x) < L.rx * m && abs(z - L.z) < L.rz * m; // loin du lac : inutile de calculer sa forme
export function relief(x, z) {
  let h = 0, m = 9; if (x < -5 && pres(x, z, MARE, 2.2)) m = mare(x, z);
  if (x < -1) { h = dune(x, z); const p = plaine(x, z); if (p > .001) { const f = froid(x, z); if (f < .999) h += .62 * p * rides(x, z) * (fbm(x * .3, z * .3 + 8, 2) + .15) * lisse(1.15, 1.9, m) * (1 - f); } }
  if (m < 1.3) h -= .62 * (1 - lisse(.35, 1.15, m)); if (pres(x, z, LACSEL, 2.1)) { const q = lacSel(x, z); h -= .72 * (1 - lisse(1.05, 1.75, q)) + .5 * (1 - lisse(.4, 1.0, q)); }
  if (x > .3 && z > 5.9) h -= max(.66 * fosse(x, z), .95 * sas(x, z));
  if (x > 6.5 && z > 1) { const d = mer(x, z); if (d > -.4) h -= (.46 * lisse(-.25, .55, d) + .8 * lisse(.8, 2.1, d) + .8 * lisse(1.9, .5, hypot((x - 11.9) / 1.5, z - 6.1)) * lisse(.7, 1.6, d)) * lisse(-.01, .12, rebord(x, z)); /* platier peu profond, tombant, puis bleu profond devant l'écluse */ }
  return h;
}
/* --- Les sols. À gauche, un désert par teinte : sable = or (dune), terre = ocre rouge (arche), roche = sol craquelé (désert froid, avec du givre). À droite, neige = sable de corail blanc rosé, foret = herbier marin, herbe = herbe rase du littoral. --- */
export const herbage = (x, z) => { const m = mer(x, z); return (1 - desert(x, z)) * lisse(.47, .57, fbm(x * .3 + 11, z * .3 + 4, 3) + .1 * lisse(2.6, .8, abs(z - zr(x) - 2.4))) * lisse(-.7, -1.4, m) * lisse(6.4, 5.2, z); };
export function sol(x, z, h) {
  const D = desert(x, z), n = fbm(x * .33 + 5, z * .33 + 2, 3), w = { sable: 0, terre: 0, roche: 0, neige: 0, foret: 0 };
  if (D > 0) {
    const f = froid(x, z), du = x < -2 ? lisse(.1, .55, dune(x, z)) : 0, q = fbm(x * .55 + 21, z * .55 + 9, 3), R = lisse(8.4, 5.4, hypot(x + 14.4, (z + 8.2) * 1.05) + 3 * (n - .5)) * (1 - lisse(.8, 2.0, x < -2 ? dune(x, z) : 0)), reg = lisse(-12.5, -15.5, x + 3 * (q - .5)) * lisse(-6.5, -4, z) * (1 - du) * (1 - R) * (1 - f);
    const tache = (1 - du) * lisse(.55, .64, n) * lisse(3, 5, z);
    w.sable = D * (1 + 5 * du * (1 - R)) * (1 - .93 * R) * (1 - .8 * f) * (1 - .55 * reg) * (1 - .75 * tache); w.terre = D * (2.6 * R + 2.2 * tache * (1 - f) + 1.1 * reg * lisse(.5, .62, q)); w.roche = D * (.9 * f + .55 * reg * lisse(.52, .42, q));
    w.neige = f * 1.7 * lisse(.44, .6, fbm(x * .62 + 2, z * .62 + 4, 3));
    if (x < -5 && pres(x, z, MARE, 3.4)) { const o = mare(x, z), v = 1 - lisse(1.5, 2.6, o + .8 * (n - .5)); w.sable *= 1 - .92 * v; w.terre *= 1 - v; }
    if (pres(x, z, LACSEL, 2.1)) w.neige += 1.6 * (1 - lisse(1.0, 1.75, lacSel(x, z)));
  }
  if (D < 1) {
    const C = 1 - D, m = mer(x, z), g = herbage(x, z), mouille = lisse(-.5, -.26, m + .25 * (n - .5)) * lisse(.3, .02, m) * lisse(.035, .06, rebord(x, z)), pre = lisse(.5, 1.1, m) * lisse(.03, .07, rebord(x, z)) * lisse(.52, .62, fbm(x * .75 + 3, z * .75 + 8, 2));
    w.neige += C * (1 - g) * (1 - .62 * mouille) * (1 - .8 * pre); w.sable += C * .72 * mouille; w.foret = C * pre;
  }
  return w;
}
export const PLATS = [
  { x: GLOBE[0], z: GLOBE[1], r: 3.1, h: GLOBE[2], marge: 1.0 }, { x: 8.4, z: -7.3, r: 2.7, h: .06, marge: 1.2, reserve: false }, { x: 11.7, z: -7.2, r: 2.9, h: .06, marge: 1.2, reserve: false }, { x: 14.9, z: -7.2, r: 2.9, h: .06, marge: 1.2, reserve: false },
  { x: CRAIE[0], z: CRAIE[1], r: 1.7, h: CRAIE[2], marge: 1.0 }, { x: BRUME[0], z: BRUME[1], r: 1.75, h: BRUME[2], marge: 1.3 }, { x: -13.4, z: -8.7, r: .1, h: 1.0, marge: .1, reserve: false },
  { x: FROID[0] + .2, z: FROID[1], r: 2.0, h: FROID[2], marge: 1.2, reserve: false }, { x: CADRAN[0], z: CADRAN[1], r: 1.75, h: CADRAN[2], marge: .8 }, { x: BOUSSOLE[0], z: BOUSSOLE[1], r: 1.15, h: BOUSSOLE[2], marge: .8 },
  { x: -11.4, z: 11.35, r: 1.5, h: .12, marge: .8, reserve: false }, { x: -8.7, z: 11.35, r: 1.5, h: .12, marge: .8, reserve: false }, { x: -7.05, z: 7.6, r: 1.1, h: .1, marge: .7, reserve: false },
  { x: PORT[0], z: PORT[1], r: 1.7, h: PORT[2], marge: .7 }
];
export const CHEMINS = [ // [points, écart entre dalles]
  [[.75, -1.5], [.72, -2.6], [.75, -3.4]], [[-1.2, 1.6], [-1.4, 2.6], [-1.5, 3.4]], [[-1.2, 6.9], [-.7, 7.8], [-.1, 8.5]],
  [[-9.6, 3.6], [-9.3, 4.6], [-9.0, 5.7]], [[-15.6, 2.9], [-16, 3.6], [-16.5, 4.3]], [[17, -.1], [17, .5]], [[5.2, -3], [5.0, -4.2], [4.9, -5.1]], [[-17.2, -.3], [-17.6, -1.5], [-17.9, -2.6]]
];
