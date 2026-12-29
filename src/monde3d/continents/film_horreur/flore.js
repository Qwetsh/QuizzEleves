/* LA VÉGÉTATION : arbres morts tortueux, saules et érables teintés de nuit, sapins blancs autour de l'hôtel, buissons mauves, champignons. */
import { Kit, C, tronc, feuillage, lanterne, hasard, lisse, allege, fbm, sin, cos } from './communs.js';
import { semer, modele, points } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
import { sapinBlanc } from './hotel.js';
import { neige } from './plan.js';
import { respire } from '../../socle/respire.js';
const G = memoire({}), une = (c, f) => G[c + (allege() ? 'a' : '')] ||= f();
/* Arbre mort : tronc qui vrille, branches en griffes recourbées. 3 à 4 de haut. */
export function tordu(k, g = 1, { c = '#6f6386', h = 1.5, niv = 3 } = {}) {
  const r = hasard(g * 11), br = (p, a, inc, l, e, n) => { const L = [p]; let q = p, aa = a, i2 = inc; const m = 4; for (let i = 0; i < m; i++) { aa += r(-.45, .45); i2 += r(-.12, .34) - (n < 2 ? .12 : 0); q = [q[0] + cos(aa) * sin(i2) * l / m, q[1] + cos(i2) * l / m, q[2] + sin(aa) * sin(i2) * l / m]; L.push(q); } tronc(k, c, L, e, e * .45, { n: allege() ? 3 : 6, cotes: n > 1 ? 7 : 5 }); if (n > 0) for (let i = 0; i < 3; i++) { const s = L[2 + (i % 3)]; br(s, a + i * 2.2 + r(-.5, .5), .55 + r(0, .7), l * r(.5, .72), e * .5, n - 1); } };
  const T = [[0, -.3, 0], [.12, .3, .05], [-.1, .75, .1], [.16, h * .8, -.04], [.02, h, .06]]; tronc(k, c, T, .3, .17, { pied: 1.1, n: 12, cotes: 10 }); for (let i = 0; i < 4; i++) br(T[4], i * 1.65 + r(0, .6), .35 + r(0, .55), 1.45 * r(.8, 1.15), .13, niv - 1);
}
const mortG = v => une('mort' + v, () => { const k = new Kit(50 + v); tordu(k, v + 2); return k.groupe(); }), sapinG = v => une('sapin' + v, () => { const k = new Kit(80 + v).fondre({ ecorce: 'feuille', neige: 'feuille' }); sapinBlanc(k, v); return k.groupe(); });
/* Arbre de nuit : tronc sombre, houppiers clairs que la teinte de chaque exemplaire colore */
const mauveG = () => une('mauve', () => { const k = new Kit(91).fondre({ ecorce: 'feuille' }); tronc(k, '#4a4062', [[0, -.25, 0], [.08, .5, .02], [-.08, 1.2, .04], [.04, 1.9, 0]], .19, .07, { pied: .9 }); for (const [x, y, z] of [[.6, 1.7, .1], [-.6, 1.85, -.1], [.05, 1.7, .5]]) tronc(k, '#4a4062', [[0, .9, 0], [x * .5, 1.3, z * .5], [x, y, z]], .08, .03, { n: 4, cotes: 5 }); const c = '#d8d0ee'; for (const [x, y, z, r, q] of [[0, 2.4, 0, .74, 0], [.68, 1.95, .12, .5, 1], [-.68, 2.05, -.1, .54, 2], [.08, 1.95, .56, .46, 3], [.12, 2.95, .02, .44, 4]]) feuillage(k, c, r, x, y, z, q, { leger: true, sy: .62 }); return k.groupe(); });
/* emplacements choisis : [x, z, taille, (variante)] */
export const MORTS = [[-10.9, -10.4, 1.15, 0], [-19.8, -5.4, .95, 1], [-18.6, -7.2, 1.0, 0], [4.9, -11.2, 1.05, 1], [.1, -11.4, .9, 0], [-20.2, 3.4, .72, 1], [20.3, -2.9, .62, 0], [20.1, 2.6, .7, 1], [16.4, -7.6, .85, 1], [-8.7, 12.0, .62, 1], [4.9, 12.1, .6, 0]];
export const BLANCS = [[5.9, -9.3, 1.0], [6.1, -11.2, 1.25], [8.0, -12.2, 1.1], [10.4, -12.4, 1.2], [13.0, -11.8, 1.15], [15.4, -9.6, 1.2], [15.6, -7.4, .9], [16.4, -8.8, .8], [15.3, -5.3, .66], [14.3, -3.7, .5], [5.6, -7.2, .66]];
const SAULES = [[-6.5, 11.3, .62, '#4fa0b0'], [-18.9, 1.0, .72, '#4fa0b0'], [-14.4, 10.6, .6, '#5fb0a8']], ERABLES = [[-12.3, -8.6, .9, '#8f5fe0'], [-17.2, -8.6, .95, '#7a50d0'], [-20.5, -1.6, .8, '#9a68e8'], [4.9, -8.0, .74, '#8f5fe0'], [18.9, 7.0, .72, '#9a68e8'], [-8.6, -12.4, .95, '#7a50d0'], [13.1, 10.2, .62, '#e07a4a'], [-19.6, 6.6, .66, '#e07a4a'], [20.4, -4.4, .6, '#7a50d0']], SAPINS = [[-18.7, 3.3, .75], [-19.4, 5.2, .82], [-18.6, 7.3, .7], [-17.2, 8.2, .62], [-13.2, 11.4, .5], [-12.0, -11.3, 1.0], [-13.5, -10.9, .9], [-16.4, -9.9, .9], [-19.0, -8.2, .85], [2.0, -12.4, 1.0], [3.5, -12.2, .85]];
export async function arbres(ile) {
  const ok = L => L.filter(([x, z]) => ile.dedans(x, z) > .015 && ile.route.dist(x, z) > 1.9), pose = (L, f = (p, i) => ({})) => ok(L).map((p, i) => { ile.reserver(p[0], p[1], .4 * p[2]); return { x: p[0], z: p[1], s: p[2], ry: p[0] * 3.1, ...f(p, i) }; });
  await respire(); for (let v = 0; v < 2; v++) semer(ile, mortG(v), pose(MORTS.filter(p => p[3] === v)), { enfonce: .06 }); await respire(); for (let v = 0; v < 2; v++) semer(ile, sapinG(v), pose(BLANCS.filter((_, i) => i % 2 === v)), { enfonce: .05 });
  await respire(); semer(ile, mauveG(), pose([...ERABLES, ...SAULES], p => ({ c: p[3] }))); await respire(); semer(ile, modele('sapin', 1), pose(SAPINS, () => ({ c: '#9fd0ea' })));
}
export async function buissons(ile) {
  await respire(); const pres = (x, z) => neige(x, z) > .05 ? 0 : .3 + .7 * lisse(.5, .62, fbm(x * .4 + 3, z * .4 + 7)), b = une('buis', () => { const k = new Kit(6); feuillage(k, '#e8e4f4', .34, 0, .2, 0, 1, { leger: true, sy: .72, sx: 1.2 }); return k.groupe(); });
  const T = ['#4a9088', '#5f9f98', '#7a68b8', '#8f74cc', '#3f7f88', '#5a58a8']; await respire(); semer(ile, b, points(ile, { n: 90, ecart: .9, zone: pres, s: [.6, 1.2], graine: 9, reserve: true }).map((p, i) => ({ ...p, c: T[i * 7 % 6] })), { enfonce: .04 });
  await respire(); semer(ile, modele('champignon', 0), points(ile, { n: 12, ecart: .5, zone: pres, s: [.9, 1.8], graine: 14 }).map((p, i) => ({ ...p, c: i % 2 ? '#d0b0ff' : '#ffffff' })), { ombre: false });
}
/* Le vieil arbre qui a un visage : creux allumés pour les yeux et la bouche, bras levés, des lanternes au bout des branches */
export function arbreVisage(k) {
  tordu(k, 9, { c: '#7a6a92', h: 1.9, niv: 3 }); const q = k.eclat; k.eclat = 1.35; for (const v of [-1, 1]) { k.boule('ecorce', '#4a3d5e', .115, v * .13 + .02, 1.18, .19, { n: 9, sz: .55 }); k.boule('lumineux', '#ffb52e', .08, v * .13 + .02, 1.17, .225, { n: 9, sz: .5, sy: .8, rz: v * .5 }); } k.boule('ecorce', '#4a3d5e', .17, .03, .78, .21, { n: 10, sz: .5, sy: .85 }); k.boule('lumineux', '#ff8a2a', .125, .03, .77, .25, { n: 10, sz: .4, sy: .72 }); k.eclat = q; k.boule('ecorce', '#7a6a92', .07, .02, 1.0, .27, { n: 8, sy: 1.5 }); for (const v of [-1, 1]) k.tube('ecorce', '#7a6a92', [[v * .04, 1.3, .24], [v * .15, 1.33, .25], [v * .27, 1.26, .18]], .035, 5, 5);
  for (const [x, y, z] of [[-.75, 1.75, .5], [.8, 1.95, .45]]) { k.cyl('metal', C.fer, .008, .008, .4, 4, x, y, z); lanterne(k, x, y - .42, z, .8, '#a9f23a', 1.5); }
}
/* Des yeux dans les buissons : par paires, jaunes ou verts, immobiles */
export async function regards(k, ile, L) { const e = k.eclat; k.eclat = 1.4; await respire(); for (const [x, z, s, c] of L) { await respire(); const y = ile.hauteur(x, z); feuillage(k, '#33406e', .42 * s, x, y + .2 * s, z, x * 3 | 0, { leger: true, sy: .8 }); feuillage(k, '#3d4a80', .3 * s, x + .34 * s, y + .14 * s, z + .05, x * 5 | 0, { leger: true, sy: .8 }); for (const v of [-1, 1]) { await respire(); k.boule('lumineux', c, .055 * s, x + v * .095 * s, y + .34 * s, z + .4 * s, { n: 8, sy: 1.15, sz: .5 }); k.boule('lisse', '#1c1630', .024 * s, x + v * .095 * s, y + .34 * s, z + .425 * s, { n: 6, sy: 1.7, sz: .5 }); } } k.eclat = e; }
