/* LE PLAN DE L'ÎLE : emplacements, rivière, chemins, relief, nature des sols. Tout ce qui se place se lit ici.
   Le nord est au fond, le sud devant : le soleil d'après-midi vient du sud-ouest, le vent aussi. */
import { lisse, mix, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
import { SUD } from './communs.js';
const { max, min, hypot, sqrt, abs, sin, cos, round } = Math;
export const suite = (L, x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x < L[i][0]) return mix(L[i - 1][1], L[i][1], lisse(L[i - 1][0], L[i][0], x)); return L.at(-1)[1]; };
/* Barrage-voûte : arc bombé vers l'amont (−z), centre de l'arc en aval */
export const BAR = { x: -11, z: -8.7, R: 4.8, A: .88, crete: 3.95, eau: 3.6 }, zBar = x => BAR.z + BAR.R - sqrt(max(BAR.R ** 2 - (x - BAR.x) ** 2, .2));
export const RETENUE = { x: -11.1, z: -9.5, rx: 3.75, rz: 1.95, y: BAR.eau + .12 }, FOSSE = { x: -10.9, z: -6.35, rx: 2.5, rz: 1.55, y: .3, creux: .62 }, MARAIS = { x: -9.7, z: 6.5, rx: 4.1, rz: 2.45, y: 0, creux: .78 };
/* Centrale solaire : un pré en pente tourné vers SUD, quatre rangées qui suivent les courbes de niveau. Repère local (u le long des rangs, v vers le sud) */
export const SOL = { x: 5.7, z: -7.1, l: 9.4, n: 4, pas: 1.42, h: .74, haut: 3.12 };
const cS = cos(SUD), sS = sin(SUD), V0 = -SOL.n * SOL.pas / 2, ARC = .045; export const local = (x, z) => [(x - SOL.x) * cS - (z - SOL.z) * sS, (x - SOL.x) * sS + (z - SOL.z) * cS], monde = (u, v) => [SOL.x + u * cS + v * sS, SOL.z - u * sS + v * cS];
export const rang = (u, i) => monde(u, V0 + (i + .5) * SOL.pas - ARC * u * u); // point de la rangée i (0 en haut) : la colline est bombée, les rangs s'incurvent
const pente = (u, w) => { const s = max(0, min(SOL.n, (w + ARC * u * u - V0) / SOL.pas)); return SOL.haut - SOL.h * (s + .45 * sin(2 * Math.PI * s) / (2 * Math.PI)); }; // replats sous les panneaux, talus d'herbe entre eux
export const EOL = [[4.4, -11.5, 1], [-2.7, -10.9, .8], [11.3, -9.9, .84]];
export const L = { usine: [-15.5, -4.7, .06], station: [1, -2.55, 0], velos: [6.6, -1.75, -.04], tri: [8.6, 6.1, 0], potager: [-.7, 5.2, 0], poules: [3.6, 5.6, 0], ruches: [6, 9.1, 0], pepiniere: [15.45, 4.95, 0], bus: [14.7, .75, 0], hotel: [1.4, 9, 0], cachette: [-14, 6.9, .5], clairiere: [-16.6, 5.4] };
export const MAISONS = { cube: [13.2, -7.5, -.05, 1.75], longere: [17.1, -6.3, SUD, 1.9], pignon: [19.3, -3.7, SUD, 1.35], terrier: [13.9, -4.2, -.1, 1.5] };
/* Rivière : les altitudes sont lues à intervalles égaux, on rééchantillonne donc le tracé */
export function cours(pts, pas = .35) { const S = [], T = [0]; for (let i = 1; i < pts.length; i++) T.push(T[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const n = round(T.at(-1) / pas); for (let q = 0; q <= n; q++) { const d = q / n * T.at(-1); let i = 1; while (i < pts.length - 1 && T[i] < d) i++; const u = (d - T[i - 1]) / (T[i] - T[i - 1]), a = pts[i - 1], b = pts[i]; S.push([mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)]); } return S; }
export const RIV = [[-10.9, -6.2, .3], [-10.7, -5, .28], [-10.2, -3.4, .16], [-9.6, -1.9, .05], [-9.3, -.6, 0], [-9.3, .8, 0], [-9.6, 2.4, 0], [-9.8, 4.6, .02], [-9.8, 6, .03]], AVAL = [[-9.2, 6.6, .03], [-8.3, 7.7, .02], [-7.4, 9.4, -.03], [-6.8, 11, -.1], [-6.4, 13, -.25]], FUITE = [[-13.6, -4.6, .34], [-12.6, -4.5, .32], [-11.2, -4.5, .28]];
export const PONT = [-9.3, -1], hauteurPont = x => .1 + .24 * (1 - lisse(.8, 2.2, abs(x - PONT[0])));
/* Piste cyclable (deux voies) et chemins : [points, largeur, sol] */
export const PISTE = lisserPoints([[18.2, 1.4], [18.2, 2.9], [17.2, 7.1], [14.2, 8.3], [11, 9.5], [7, 10.9], [2, 11.2], [-2.4, 10.6], [-5.4, 10.4], [-8, 10.9], [-11.4, 10.2], [-14.8, 8.8], [-17.6, 6.6], [-19.2, 4.2], [-19, 2.7]], 110), LP = .95;
/* Bande sauvage entre la piste et le bord de l'île : 0 sur la piste, 1 franchement au sud */
export const zPiste = x => { let i = 1; while (i < PISTE.length - 1 && PISTE[i][0] > x) i++; const [a, b] = PISTE[i - 1], [c, d] = PISTE[i]; return mix(b, d, max(0, min(1, (x - a) / (c - a || 1)))); }, auSud = (x, z) => (x > 17.2 || x < -17.4 ? 0 : lisse(.75, 1.15, z - zPiste(x)));
export const CHEMINS = [
  [[[-.4, -1], [-.9, -3.2], [-1.6, -5], [-1.7, -5.6]], .9, 'dalle'], [[[-1.6, -8.9], [-1.9, -10], [-.4, -11], [2, -11.4], [4, -11.3]], .7, 'terre'], [[[-15.2, .5], [-15.5, -1.4], [-15.5, -3.4]], 1, 'dalle'], [[[-5.6, -3.4], [-6, -4], [-6.6, -4.3]], .9, 'dalle'],
  [[[6.6, .9], [6.6, -.6]], 1.4, 'dalle'], [[[12.6, -1.8], [12, -3.6], [11.8, -5.4], [13, -6.1], [15.2, -5.2], [16.8, -4.6], [18, -3], [18.2, -2.4]], .9, 'dalle'], [[[-.7, 1.2], [-.7, 3.2]], .9, 'dalle'], [[[-.7, 7.2], [-.7, 8.4], [-.4, 10.6]], .8, 'terre'], [[[8.6, 2.6], [8.6, 4.4]], 1.3, 'dalle'], [[[10.9, 6.8], [12, 8], [12.4, 8.8]], .9, 'dalle'], [[[-13.6, 2.6], [-13.7, 4], [-14.1, 5.6]], .8, 'terre'], [[[17, -.6], [17, 1.6], [16.8, 3.2]], .9, 'dalle'], [[[5.2, 7.4], [5.6, 8.4]], .7, 'terre']
].map(([p, l, s]) => ({ p: lisserPoints(p, 14), l, s }));
/* Places plates et nues : [x, z, demi-largeur, demi-profondeur, sol] */
export const DALLES = [[L.station[0], L.station[1], 1.75, 1.2, 'sable'], [L.velos[0], -1.35, 2.3, 1.75, 'dalle'], [L.tri[0], L.tri[1], 2.7, 1.75, 'dalle'], [14.2, 1, 3.3, 1, 'dalle'], [L.potager[0], L.potager[1], 2.75, 1.95, 'terre'], [L.usine[0], L.usine[1] + .2, 2, 1.6, 'dalle'], [L.poules[0], L.poules[1], 1.25, 1.35, 'terre']];
const rect = (x, z, [a, b, l, p], m) => (1 - lisse(l, l + m, abs(x - a))) * (1 - lisse(p, p + m, abs(z - b)));
/* Ligne de crête : altitude du haut, bord du plateau, pied du versant */
const HAUT = [[-22, 1.4], [-18.6, 3.4], [-15.6, 4.4], [-6.6, 4.4], [-4, 3.8], [-1, 3.6], [9.4, 3.55], [11.8, 3.1], [13.8, 1.3], [16.5, .55], [22, .3]], ZA = [[-22, -8.6], [-17.6, -8], [-14.6, -7.5], [-7.4, -7.4], [-5, -7.7], [-2.6, -9.2], [1, -10.3], [10.4, -8.6], [12, -10.4], [14.4, -11.8], [22, -11]], ZB = [[-22, -6.6], [-17.6, -6.8], [-14.6, -6.3], [-7.4, -5.7], [-4.6, -5], [-2, -5.2], [.8, -5], [9.6, -3.4], [10.9, -5.6], [12, -8.2], [14, -9.8], [22, -9]];
const autour = (b, x, z) => hypot((x - b.x) / b.rx, (z - b.z) / b.rz) + .1 * (fbm(x * .7, z * .7) - .5);
export function relief(x, z) {
  let m = 0; for (const d of DALLES) m = max(m, rect(x, z, d, 1.2)); for (const [a, b, , r] of Object.values(MAISONS)) m = max(m, 1 - lisse(r, r + 1.2, hypot(x - a, z - b))); if (z > 0) m = max(m, 1 - lisse(.7, 1.9, distPolyligne(PISTE, x, z)[0])); m = max(m, 1 - lisse(1.1, 1.6, hypot((x - MARAIS.x) / MARAIS.rx, (z - MARAIS.z) / MARAIS.rz)));
  const zd = x > -14.7 && x < -7.3 ? zBar(x) : 9, g = fbm(x * .5 + 3, z * .5 + 8, 3) - .5, v = lisse(suite(ZA, x), suite(ZB, x), z + .9 * g), c = 1 - v; let h = suite(HAUT, x) * c + .6 * g * lisse(.4, 1, c);
  const [u, w] = local(x, z); if (abs(u) < SOL.l / 2 + 1.6 && w > -4.1 && w < 3.6) h = mix(h, pente(u, w), (1 - lisse(SOL.l / 2 - .1, SOL.l / 2 + 1.5, abs(u))) * lisse(-4, -2.9, w) * (1 - lisse(3, 3.6, w)));
  const gorge = zd < 9 ? lisse(zd - .5, zd - .1, z) * (1 - lisse(3.35, 3.75, abs(x - BAR.x))) : 0, bassin = max(1 - lisse(.82, 1.06, hypot((x - RETENUE.x) / RETENUE.rx, (z - RETENUE.z) / RETENUE.rz)), zd < 9 && z > -10 && z < zd ? 1 - lisse(3.2, 3.6, abs(x - BAR.x)) : 0);
  h = mix(h, 1.7, bassin); h = mix(h, .25, gorge) + .9 * (fbm(x * .13 + 4, z * .13 + 9) - .42) * (1 - m) * v;
  for (const b of [FOSSE, MARAIS]) { const q = autour(b, x, z); if (q < 1.5) h = mix(h, min(h, b.y + .02), 1 - lisse(1, 1.45, q)) - b.creux * (1 - lisse(.55, 1.04, q)); } h = mix(h, min(h, -.3), (1 - lisse(.72, .86, abs(x + 8.9))) * (1 - lisse(.2, .32, abs(z + 4.95)))); h = mix(h, min(h, .05), (1 - lisse(1.95, 2.3, abs(x + 6.15))) * (1 - lisse(.4, .75, abs(z + 4.95)))); return h; // cuvettes sans bourrelet : la rivière y entre et en sort de plain-pied
}
export function sol(x, z, h, pente) {
  const s = { dalle: 0, terre: 0, sable: 0, foret: 0, roche: 0 }; for (const { p, l, s: n } of CHEMINS) if (abs(p[7][0] - x) < 6 && abs(p[7][1] - z) < 6) s[n] = max(s[n], 1.5 * (1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .12 * (fbm(x * 3, z * 3) - .5))));
  for (const d of DALLES) s[d[4]] = max(s[d[4]], (d[4] === 'sable' ? 1.1 : 1.5) * rect(x, z, d, .16));
  s.foret = max(1.1 * lisse(1.15, .5, hypot((x + 18.6) / 3.8, (z + 3) / 4.6)), .95 * lisse(1.2, .6, hypot((x + 17.2) / 4, (z - 5.4) / 3.2)), h > 2.2 ? .35 : 0); s.sable = max(s.sable, 1.2 * lisse(1.16, 1.02, autour(MARAIS, x, z)), 1.2 * lisse(1.2, 1.04, autour(FOSSE, x, z)));
  const [u, w] = local(x, z), pre = (1 - lisse(SOL.l / 2 - .2, SOL.l / 2 + .9, abs(u))) * lisse(-3.3, -2.8, w); s.roche = max(h > 1 && pente > .75 ? 1 - pre : 0, 1.3 * lisse(1.35, 1.05, hypot((x - RETENUE.x) / RETENUE.rx, (z - RETENUE.z) / RETENUE.rz)), .8 * lisse(1.5, 1.1, hypot((x - FOSSE.x) / FOSSE.rx, (z - FOSSE.z) / FOSSE.rz))); return s;
}
