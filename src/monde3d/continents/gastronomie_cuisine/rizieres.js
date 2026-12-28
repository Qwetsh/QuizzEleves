/* LES RIZIÈRES EN TERRASSES : cinq gradins dont l'eau est rigoureusement horizontale ; elle passe de l'un à l'autre par des échancrures
   dans les diguettes. Chaque gradin est à un autre âge : repiquage en haut, tallage, montaison, épiaison, puis riz presque mûr en bas. */
import { hasard as graine } from '../../socle/index.js';
import { C, Kit, surface, geo, habitant, panier, tige, allege, max, min, abs, sin, cos, mix, round, TAU, une, THREE } from './communs.js';
import { RIZ, digue } from './plan.js';
import { respire } from '../../socle/respire.js';
const N = 26, BOUE = '#7a5a3a', HERBE = '#6f9a3c';
/* Échancrure de chaque diguette : là où l'eau descend */
export const DEVERSE = [-6.9, -9.6, -7.2, -10.4, -9.1];
export function rizieres(k, eau) {
  const n = allege() ? 14 : N;
  for (let i = 0; i < 5; i++) {
    const a = RIZ.x[i] - RIZ.w[i], b = RIZ.x[i] + RIZ.w[i], y = RIZ.h[i], X = u => mix(a, b, u);
    eau.pose(k, (u, v) => [X(u), y, mix(digue(i - 1, X(u)) - .1, digue(i, X(u)) + .02, v)], n, 3, ['#6a7f6a', '#5d7a62', '#5a7a58', '#5b7450', '#6b7448'][i], { vite: .05, ecume: -.85, long: 1.6, large: RIZ.w[i] * 2 });
    const bas = i < 4 ? RIZ.h[i + 1] - .35 : -.25, dv = DEVERSE[i], creux = x => max(0, 1 - abs(x - dv) / .3);
    const crete = x => y + .1 + .02 * sin(x * 4) - .11 * min(1, creux(x) * 1.8), prof = [[-.17, -.12, 0], [-.1, .8, 1], [.02, 1, 1], [.13, .7, 1], [.2, -.6, 0], [.27, -2, 0]];
    surface(k, 'mousse', (u, v) => { const x = X(u), q = v * 5, j = min(4, q | 0), f = q - j, p = prof[j], r = prof[j + 1], dz = mix(p[0], r[0], f), e = crete(x); return [x, j < 4 ? mix(p[2] ? e - .1 + .1 * p[1] : e - .2, r[2] ? e - .1 + .1 * r[1] : e - .2, f) : mix(e - .2, bas, f), digue(i, x) + dz]; }, n * 2, 5, (u, v) => v > .75 ? BOUE : HERBE, { inverse: true });
    for (const s of [0, 1]) { const x = s ? b : a, z0 = digue(i - 1, x) - .15, z1 = digue(i, x) + .18; surface(k, 'mousse', (u, v) => { const z = mix(z0, z1, u), t = (v - .5) * 2; return [x + t * .2, y + .1 - .38 * t * t * abs(t) - (s ? max(0, t) : max(0, -t)) * .35, z]; }, 8, 6, HERBE); }
    if (i === 0) surface(k, 'mousse', (u, v) => { const x = X(u), t = (v - .5) * 2; return [x, y + .12 - .35 * t * t, digue(-1, x) - .06 + t * .2]; }, n, 6, HERBE, { inverse: true });
    { const z = digue(i, dv), h = i < 4 ? y - RIZ.h[i + 1] : y + .05; eau.pose(k, (u, v) => { const w = (u - .5) * (.42 + .1 * v), q = max(0, v - .3) / .7; return [dv + w, y + .012 - h * q ** 1.7 + .01, z - .2 + .42 * min(1, v / .3) * .8 + .16 * q]; }, 4, 8, '#8fc0c8', { vite: 1.5, ecume: (u, v) => .25 + .7 * v, long: 1.2, large: .5 }); if (i < 4) eau.pose(k, (u, v) => { const an = u * TAU; return [dv + cos(an) * .42 * v, RIZ.h[i + 1] + .008, z + .42 + sin(an) * .28 * v]; }, 12, 2, '#a8ccd0', { vite: .5, ecume: (u, v) => .8 * (1 - v), long: .5, large: 1 }); }
  }
}
/* Une touffe de riz d'un âge donné (0 plantule … 4 épi mûr qui retombe) */
const grain = () => une('grain', () => new THREE.OctahedronGeometry(1, 0));
export function touffe(age) {
  const k = new Kit(40 + age), n = [4, 6, 8, 9, 9][age], H = [.2, .3, .42, .5, .5][age], c = ['#a6d64e', '#7fc246', '#5faf3e', '#7db13f', '#c9b04a'][age], P = [];
  for (let i = 0; i < n; i++) { const a = i * 2.4, ou = [.35, .5, .55, .6, .75][age], h = H * (.8 + .25 * ((i * 7) % 5) / 5), w = .013 + .003 * age, dx = cos(a), dz = sin(a), at = q => [dx * h * ou * q * q, h * (q - .22 * q * q * q), dz * h * ou * q * q], L = [at(0), at(.55), at(1)], px = -dz * w, pz = dx * w; P.push(L[0][0] - px, 0, L[0][2] - pz, L[0][0] + px, 0, L[0][2] + pz, L[1][0] + px, L[1][1], L[1][2] + pz, L[0][0] - px, 0, L[0][2] - pz, L[1][0] + px, L[1][1], L[1][2] + pz, L[1][0] - px, L[1][1], L[1][2] - pz, L[1][0] - px, L[1][1], L[1][2] - pz, L[1][0] + px, L[1][1], L[1][2] + pz, ...L[2]); }
  k.add('feuille', geo(P), c); if (age > 2) for (let i = 0; i < 4; i++) { const a = i * 1.7 + .5, o = age === 4 ? '#e3b54a' : '#cfd06a', dx = cos(a), dz = sin(a), h = H * .95; for (let j = 0; j < 4; j++) { const q = j / 3; k.add('feuille', grain(), o, { x: dx * (.08 + .13 * q), y: h + .05 - (age === 4 ? .17 : .06) * q * q, z: dz * (.08 + .13 * q), sx: .026 - .003 * j, sy: .034 - .004 * j, sz: .026 - .003 * j }); } }
  return k.groupe();
}
/* Où planter : rangs réguliers qui suivent la diguette, en gardant l'échancrure libre */
export function plants(i) {
  const r = graine(60 + i), P = [], pas = allege() ? .46 : [.33, .3, .285, .275, .27][i], a = RIZ.x[i] - RIZ.w[i] + .34, b = RIZ.x[i] + RIZ.w[i] - .34; for (let x = a; x < b; x += pas) { const z1 = digue(i, x) - .34, z0 = digue(i - 1, x) + .42; for (let z = z1; z > z0; z -= pas) { if (Math.hypot(x - DEVERSE[i], z - z1 + .1) < .34 || (i && Math.hypot(x - DEVERSE[i - 1], z - digue(i - 1, DEVERSE[i - 1]) - .42) < .5)) continue; if (i === 0 && x > RIZ.x[0] + .35 && z < z1 - .5) continue; P.push({ x: x + r(-.04, .04), z: z + r(-.04, .04), y: RIZ.h[i] - .02, s: r(.85, 1.15), ry: r(0, 6.28) }); } } return P;
}
/* La source : rochers et rigole de bambou qui alimente le gradin du haut */
export async function source(k, H, eau) {
  const z = RIZ.z[0], y = RIZ.h[0]; await respire(); for (const [x, dz, s, g] of [[-9.1, -.35, .36, 1], [-8.55, -.5, .42, 4], [-7.95, -.3, .32, 2], [-9.6, .05, .28, 5]]) k.roc('roche', ['#b08a70', '#9a7562'][g % 2], s, x, y - .02, z + dz, g, { sy: .9 });
  const b = [[-8.5, y + .5, z - .3], [-8.2, y + .36, z + .42]]; await respire(); tige(k, 'bois', '#c9b25a', b, .075, .075, 2, 8); await respire(); for (const x of [-8.42, -8.3]) k.boite('bois', '#a88c45', .04, .46, .04, x, y - .1, z + .12); await respire(); eau.pose(k, (u, v) => { const q = v; return [-8.2 + (u - .5) * .1 + .06 * q, y + .36 - .36 * q * q, z + .42 + .14 * q]; }, 2, 6, '#a8d4dc', { vite: 1.6, ecume: .5, long: .6, large: .15 });
}
/* Repiquage : deux planteurs dans l'eau, un troisième apporte les plants sur la diguette */
export async function planteurs(k, H) {
  const y = RIZ.h[0]; await respire(); habitant(k, -6.9, y - .2, 3.0, -2.2, { haut: '#3c7fa6', bas: '#4a4452', chapeau: 'conique', p: 1, penche: .75, mains: [[-.08, .22, .24], [.1, .2, .22]], bottes: '#4a4452' }); await respire(); habitant(k, -6.0, y - .2, 3.35, 2.6, { haut: C.tomate, bas: '#5a4a3a', chapeau: 'conique', p: 4, ch: 3, coif: 'long', penche: .7, mains: [[-.1, .2, .22], [.08, .24, .24]], bottes: '#5a4a3a' });
  await respire(); { const x = -5.0, z = digue(1, x) + .02; await respire(); habitant(k, x, RIZ.h[1] + .1, z, -1.2, { haut: C.safran, bas: '#54607a', chapeau: 'conique', p: 0, mains: [[-.12, .42, .2], [.12, .42, .2]] }); await respire(); k.dans(x - .24, RIZ.h[1] + .6, z + .1, 0, 1, () => { panier(k, 0, -.06, 0, .16, .1); for (let i = 0; i < 7; i++) k.cone('feuille', '#a6d64e', .03, .2, 4, .09 * cos(i * 2.4), .02, .09 * sin(i * 2.4), { rx: .3 * sin(i), rz: .3 * cos(i), ouvert: true }); }); }
}
