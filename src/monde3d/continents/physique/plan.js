/* LE PLAN DE L'ÎLE : emplacements [x, z, rotation], chemins de brique, rivière, relief, nature des sols.
   Au fond : la colline et son moulin, la grue, la grande bobine, la montagne russe. Devant : bassin, aimant, pendule, prisme. */
import { lisse, mix, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
const { max, min, hypot, abs } = Math;
export const L = { bobine: [.4, -8.4, 0], grue: [-6.8, -6.9, 0], moulin: [-12.6, -7.35, 0], roue: [-12.4, -5.35, 0], dynamo: [-9.9, -4.9, 0], circuit: [-17, -2, .06], archimede: [-16.4, 6.2, .1], aimant: [-5.9, 4.5, 0], newton: [2.5, 6.4, 0], prisme: [10.2, 6, 0], ecran: [15.4, 6.2, 0], levier: [16.1, 2, -.04], vide: [4.7, -2.3, 0], ondes: [8.7, -1.6, 0], paraboles: [-5, 10.3, 0], lentille: [2.9, 10.65, 0] };
export const MARE = { x: -16.1, z: -7.5, rx: 1.5, rz: 1, y: 3.35, creux: .7 };
export const RIVIERE = [[-13.9, -5.2, .3], [-12.6, -5.05, .28], [-11.7, -4.3, .2], [-11.6, -2.9, .1], [-11.4, -1.4, .02], [-11, 0, 0], [-10.8, 1.6, 0], [-11.1, 3.4, 0], [-11.8, 5.2, -.02], [-12.1, 7, -.04], [-11.8, 8.8, -.07], [-11.2, 10.4, -.1], [-10.8, 12.4, -.15]];
export const PONT = [-11.05, .05], hauteurPont = x => .1 + .2 * (1 - lisse(.7, 2, abs(x - PONT[0]))), PASSERELLE = [-12.05, 6.9];
export const CHEMINS = [ // [points, largeur]
  [[[.4, -.9], [.4, -2.6], [.4, -4.6]], 1.9], [[[-6.1, -2.9], [-6.4, -4], [-6.7, -5.6]], 1.3], [[[-8.6, -2.4], [-9, -3.4], [-9.6, -4.4]], 1], [[[-17, 1], [-17, 0], [-17, -.8]], 1.2], [[[-16.3, 2.6], [-16.3, 3.6], [-16.4, 4.6]], 1.2], [[[-5.9, -1.4], [-5.9, 0], [-5.9, 1.6]], 1.4], [[[2.5, 2.2], [2.5, 3.6], [2.5, 5]], 1.3],
  [[[9.4, 1.4], [9.5, 2.6], [9.8, 3.8]], 1.3], [[[16.1, -1], [16.1, 0], [16.1, 1.2]], 1.1], [[[4.7, 1.2], [4.7, .2], [4.7, -1.2]], 1.1], [[[8.7, .7], [8.7, 0], [8.7, -.6]], 1], [[[13.9, -2.4], [14.3, -4.2], [14, -6], [12.6, -6.9], [10.4, -7]], 1.1],
  [[[-14.4, 6.8], [-12.1, 6.9], [-9.8, 7.4], [-8.6, 8.4], [-5, 8.7], [-1.6, 8.7], [2.5, 8.8], [6.2, 9.2], [9.4, 9.6], [12.8, 9.2], [15.2, 8.2]], 1], [[[2.5, 7.4], [2.5, 8.8]], 1.1], [[[-5.9, 7.2], [-5.9, 8.6]], 1.1], [[[18.4, 5.2], [18.2, 3.8], [17.6, 2.8]], .9]
].map(([p, l]) => ({ p: lisserPoints(p, 14), l }));
/* Places bâties [x, z, rx, rz, carré du contour, rotation] : leur dessin est dans abords.js */
export const AIRES = { bobine: [.4, -8.1, 4.5, 4.1, 2.2, 0], grue: [-6.8, -6.7, 2.9, 1.75, 3, 0], circuit: [-17, -1.95, 2.35, 1.5, 4, .06], aimant: [-5.9, 4.5, 3.15, 2.95, 2, 0], newton: [2.5, 6.4, 2.3, 1.6, 2.6, 0], prisme: [11.3, 6.15, 5.7, 2.75, 2.3, .05], levier: [16.1, 2, 2.5, 1.1, 3, -.04], vide: [4.9, -2.3, 1.75, 1.25, 2.4, 0], ondes: [8.7, -1.6, 1.8, 1.3, 4, 0], lentille: [2.9, 10.65, 3.1, 1.05, 3.4, 0] };
export const dansAire = ([a, b, rx, rz, n = 2, r = 0], x, z) => { const X = x - a, Z = z - b, c = Math.cos(r), s = Math.sin(r); return (abs((X * c - Z * s) / rx) ** n + abs((X * s + Z * c) / rz) ** n) ** (1 / n); };
/* Terrain des montagnes russes : gravier clair */
const manege = (x, z) => hypot((x - 11) / 6.6, (z + 6.9) / 2.7);
export function relief(x, z) {
  const calme = min(1, ...Object.values(AIRES).map(e => lisse(1, 1.5, dansAire(e, x, z)))) * lisse(1, 1.35, manege(x, z)), g = fbm(x * .16 + 7, z * .16 + 2, 3) - .45; let h = 1.1 * g * calme;
  const q = hypot((x + 16.2) / 3.15, (z + 7.5) / 2.5) + .16 * (fbm(x * .8, z * .8) - .5); h = mix(h, 3.35 + .5 * (fbm(x * .6 + 2, z * .6) - .5), 1 - lisse(.72, 1.02, q));
  h += .9 * lisse(-10.6, -12.6, z) * (1 - lisse(3.4, 5, abs(x - .4)) * .3); return h;
}
export const PLATS = [[...AIRES.bobine.slice(0, 2), 4.4, .22], [-6.8, -6.8, 2.4, .16], [-12.5, -7.5, 1.7, .32], [L.dynamo[0], L.dynamo[1], .9, .22], [-17, -1.95, 1.9, .14], [-16.4, 6.2, 2.2, .1], [-5.9, 4.5, 3, .1], [2.5, 6.4, 1.9, .1], [9, 6.1, 2.4, .1], [13.6, 6.2, 2.4, .1], [16.1, 2, 1.8, .1], [4.8, -2.3, 1.4, .12], [8.7, -1.6, 1.4, .12], [8.4, -7, 2.4, .16], [13, -6.8, 2.6, .16], [2.9, 10.65, 2.2, .1]].map(([x, z, r, h]) => ({ x, z, r, h, marge: 1.1 }));
const E = CHEMINS.map(({ p }) => 1.6 + max(...p.map(q => hypot(q[0] - p[7][0], q[1] - p[7][1]))));
export function sol(x, z) {
  let d = 0; for (let i = 0; i < CHEMINS.length; i++) { const { p, l } = CHEMINS[i]; if (abs(p[7][0] - x) < E[i] && abs(p[7][1] - z) < E[i]) d = max(d, 1 - lisse(l * .5 - .08, l * .5 + .1, distPolyligne(p, x, z)[0])); }
  for (const e of Object.values(AIRES)) d = max(d, 1 - lisse(.95, 1.02, dansAire(e, x, z)));
  const m = (1 - lisse(.92, 1.03, manege(x, z) + .1 * (fbm(x * .9, z * .9) - .5))) * (1 - d); return { dalle: d * 1.7, sable: m * 1.5, foret: .55 * lisse(-10.4, -12, z) * (1 - d) };
}
