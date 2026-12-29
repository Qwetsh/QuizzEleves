/* LE BORD DE MER (moitié droite) : raisiniers, oyats, herbier, coquillages, galets, laisse de mer, patates de corail. Tout suit la côte tracée dans plan.js. */
import { THREE, hasard, mix, lisse, garde, poser, sculpter, ell, fbm, allege, PI, sin, cos } from './communs.js';
import { corail, etoile } from '../animaux/betes.js';
import { mer, Y_MER } from './plan.js';
import { drinn, ruban } from './betes_sable.js';
import { respire } from '../../socle/respire.js';
/* Point de la côte vu du milieu de la mer sous l'angle a, à la distance d du rivage (d > 0 dans l'eau, < 0 sur la plage) */
const greve = (a, d) => { for (let r = 1.5; r < 11; r += .06) { const x = 13.2 + cos(a) * r, z = 7 + sin(a) * r; if (mer(x, z) < d) return [x, z]; } return null; };
/* Raisinier de bord de mer : tronc tordu couché par le vent, grandes feuilles rondes, quelques-unes rouges, grappes */
function raisinier(k, g = 1) {
  const r = hasard(g * 13), F = [], b = ['#5f9a58', '#76ad5c', '#4f8a58']; for (let i = 0; i < 5; i++) { const a = i * 1.35 + r(-.3, .3), l = r(.35, .62), P = [[.03 * i, -.08, 0], [.1 + cos(a) * l * .3, .26, sin(a) * l * .3], [.18 + cos(a) * l * .75, r(.4, .5), sin(a) * l * .75], [.24 + cos(a) * l, r(.55, .78), sin(a) * l]]; k.tube('lisse', '#9a8570', P, .032, 7, 5); F.push(P[3], P[2]); }
  const d = garde('feuille-raisinier', () => { const q = new THREE.CircleGeometry(1, 7); q.rotateX(-PI / 2); return q; }); for (const [x, y, z] of F) for (let i = 0; i < (allege() ? 6 : 11); i++) { const a = i * 2.4, e = .23 * Math.sqrt((i + .5) / 11), s = r(.075, .115) * (allege() ? 1.3 : 1); k.add('feuille', d, i % 9 === 4 ? '#cf6a48' : b[i % 3], { x: x + cos(a) * e, y: y + .12 - e * .45 + r(-.03, .03), z: z + sin(a) * e, rx: r(-.2, .75), ry: a, rz: r(-.4, .4), sx: s, sy: s, sz: s }); }
  for (let i = 0; i < 4; i++) { const [x, y, z] = F[i * 2]; for (let j = 0; j < 5; j++) k.boule('lisse', j % 2 ? '#8a4a86' : '#a9c062', .028, x + .12 * cos(i * 2) + .014 * (j % 2), y - .04 - j * .036, z + .15, { n: 5 }); }
}
const oyat = (k, g) => drinn(k, g, ['#8fb08a', '#a9c08a', '#cfc996']);
const RAISINIERS = [[13.35, 2.15, .6, 1.05], [18.55, -3.35, 2.2, .95], [4.05, 12.75, 1.2, .95], [10.15, -3.75, 4, .8]];
const OYATS = [[8.35, 12.2], [7.4, 12.75], [6.0, 13.0], [5.1, 13.05], [10.35, 3.25], [12.3, 2.45], [14.5, 2.5], [8.15, 4.75], [7.95, 3.7], [17.3, -3.0], [15.6, -3.55], [13.7, -3.5], [18.2, -4.7], [2.4, 13.45], [19.0, 1.6]];
export const PLANTES_MER = [...RAISINIERS, ...OYATS];
export async function vegetationMarine(k, H) {
  await respire(); RAISINIERS.forEach(([x, z, a, s], i) => k.dans(x, H(x, z), z, a, s, () => raisinier(k, i + 1))); await respire(); OYATS.forEach(([x, z], i) => k.dans(x, H(x, z) - .02, z, i, .95 + .25 * (i % 3), () => oyat(k, i + 20)));
  const r = hasard(12); await respire(); for (let i = 0; i < 9; i++) { await respire(); const p = greve(mix(2.6, 4.4, i / 8) + r(-.05, .05), .42 + .3 * (i % 2)); if (p) k.dans(p[0], H(...p) - .03, p[1], i, .8, () => drinn(k, i + 50, ['#2f8f6a', '#3fa878', '#55b882'])); } // herbier à fleur d'eau
}
/* Patates de corail : elles affleurent sur le platier, là où l'eau est claire */
const PATATES = [[9.75, 11.3, .5, '#c98a5e'], [10.75, 10.75, .42, '#b98098'], [12.0, 10.2, .46, '#d8a85c'], [9.55, 9.75, .34, '#cf8068'], [16.9, 6.9, .4, '#b98098'], [13.1, 9.75, .36, '#c98a5e'], [13.95, 9.35, .32, '#d8a85c']];
const patate = () => sculpter({ min: [-1.25, -.25, -1.15], max: [1.25, .95, 1.15], pas: allege() ? .22 : .17, F: [ell(0, .1, 0, .72, .7, .66, { c: '#ffffff', k: .1 }), ell(.62, 0, .2, .46, .52, .42, { c: '#f1d9c4', k: .1 }), ell(-.55, 0, .32, .5, .44, .44, { c: '#e8c8b4', k: .1 }), ell(-.15, 0, -.55, .52, .56, .4, { c: '#ffffff', k: .1 }), ell(.3, 0, .62, .36, .36, .34, { c: '#f1d9c4', k: .1 })], relief: (x, y, z, d) => d - .05 * sin(11 * x + 3 * sin(7 * z)) * cos(10 * z + 2 * sin(8 * x + 5 * y)) + .1 * (fbm(x * 2, z * 2 + y, 2) - .5), teinte: (x, y, z, n, c) => c.multiplyScalar(.62 + .45 * lisse(-.1, .7, y) + .1 * sin(11 * x + 3 * sin(7 * z)) * cos(10 * z)) });
export async function patates(k, H) {
  await respire(); PATATES.forEach(([x, z, r, c], i) => { const y = H(x, z), h = Math.max(.14, Y_MER - y + .08 + .03 * (i % 3)); k.dans(x, y, z, i * 1.3, 1, () => poser(k, 'mouille', garde('patate', patate), { sx: r * 1.05, sy: h / .8, sz: r * 1.05 }, c)); });
  await respire(); [[9.95, 10.55, 'corne', '#ff7a5a', .42], [11.45, 10.6, 'table', '#c98a5a', .55], [12.6, 9.95, 'corne', '#c77ae0', .4], [10.15, 11.6, 'table', '#5fb8a0', .45]].forEach(([x, z, t, c, s], i) => k.dans(x, Math.max(H(x, z), Y_MER - s * .72), z, i, 1, () => corail(k, t, c, s, i + 2)));
}
/* Coquillages, étoiles et galets, posés sur le sable sec ; la laisse de mer dessine la ligne de la dernière marée */
const conque = (k, c) => { for (let i = 0; i < 7; i++) { const u = i / 6; k.boule('lisse', i % 2 ? c : '#fff0dc', .1 * (1 - u) + .012, .13 * u * 1.5, .075 * (1 - u) + .03, 0, { n: 9, sx: .7 }); } k.cone('lisse', c, .055, .17, 8, -.1, .06, 0, { rz: PI / 2 + .2 }); };
const coque = (k, c) => { for (let i = 0; i < 7; i++) { const a = (i - 3) * .3; k.boule('lisse', i % 2 ? c : '#fff4e6', .045, sin(a) * .09, .025, cos(a) * .09, { n: 7, sx: .55, sy: .55, sz: 1.9, ry: a }); } };
export async function laisseDeMer(k, ile) {
  await respire(); const H = ile.hauteur, r = hasard(9), ok = p => p && ile.dedans(...p) > .02 && !(p[0] < 9.6 && p[1] > 5.6 && p[1] < 8.2) && p[0] > 8; // pas dans l'écluse
  await respire(); for (let i = 0; i < 74; i++) { await respire(); const a = mix(1.95, 5.75, i / 73), p = greve(a, -.42 + .09 * sin(i * .7) + r(-.05, .05)); if (!ok(p)) continue; const [x, z] = p, t = a + PI / 2 + r(-.7, .7), l = r(.12, .24); ruban(k, ['#5a4334', '#74583c', '#4f5a3c'][i % 3], [-1, -.3, .4, 1].map((u, j) => { const X = x + cos(t + u * .5) * l * u, Z = z + sin(t + u * .5) * l * u; return [X, H(X, Z) + .012 + .018 * (j % 2), Z]; }), u => .035 * sin(.4 + u * 2.4), [-sin(t), 0, cos(t)]); }
  await respire(); const S = [[2.7, -.62], [2.95, -.8], [4.25, -.66], [4.5, -.85], [4.8, -.6], [2.5, -.75], [5.0, -.7]].map(([a, d]) => greve(a, d)).filter(ok).concat([[7.95, 12.55], [6.7, 12.85], [5.5, 13.0], [4.6, 12.95], [3.0, 12.7], [8.55, 11.75]]); await respire(); S.forEach(([x, z], i) => k.dans(x, H(x, z), z, i * 2.1, 1.05 + .2 * (i % 2), () => (i % 3 === 0 ? conque(k, ['#f0a07a', '#e88aa0'][i % 2]) : i % 3 === 1 ? coque(k, ['#f2b08a', '#d98fb0', '#e8c08a'][i % 3]) : etoile(k, i % 2 ? '#f2703a' : '#d8486a', .15))));
  await respire(); for (const [x0, z0, n] of [[8.2, 11.95, 9], [9.05, 4.55, 10], [12.9, 2.55, 8], [18.95, 3.0, 8], [6.4, 12.75, 6], [16.3, -3.6, 7]]) for (let i = 0; i < n; i++) { const a = i * 2.4, d = .13 * Math.sqrt(i) * 1.15, x = x0 + cos(a) * d * 1.5, z = z0 + sin(a) * d, s = r(.05, .11); k.boule('lisse', ['#e9e2da', '#b9b4b4', '#8f969e', '#d8c0b0'][i % 4], s, x, H(x, z) + s * .3, z, { n: 8, sx: r(1, 1.4), sy: .55, ry: a }); }
  await respire(); k.tube('lisse', '#b8a48e', [[7.0, H(7, 12.55) + .05, 12.55], [7.35, H(7.35, 12.45) + .08, 12.45], [7.75, H(7.75, 12.2) + .05, 12.2]], .05, 8, 6); // bois flotté
}
