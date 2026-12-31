/* CHERBOURG SOUS LA PLUIE : un nuage gris crève au-dessus de la place pavée, et les parapluies de toutes les couleurs la traversent en files, comme vus du ciel. Au fond, la boutique de parapluies, rose bonbon,
   sa vitrine pleine d'ombrelles ouvertes ; autour, les maisons blanches à toits d'ardoise et des hortensias. Sur la pointe, le phare rayé balaie la mer.
   Repères : cherbourg() le centre de la place, la boutique au fond ; phare() le pied du phare. */
import { TAU, sin, cos, bx, barre, perle, lum, equipier, parapluie, averse, faisceaux, maison, phase, ARDOISE, BLANC } from './communs.js';
const TEINTES = ['#ff6fa8', '#4fb8ff', '#ffd23a', '#9a6aff', '#5fd08a', '#ff8a3a', '#e8303a', '#7ae0e0', '#ffffff'];
const hortensia = (k, x, z, c) => { for (let i = 0; i < 6; i++) k.boule('feuille', i % 2 ? c : '#8ab0ff', .13, x + .14 * cos(i * 1.1), .16 + .05 * (i % 3), z + .12 * sin(i * 1.1), { n: 7 }); k.boule('feuille', '#3f7a3a', .2, x, .05, z, { n: 7, sy: .6 }); };
export function cherbourg(k, T) {
  const n = T.ici(k);
  /* la boutique de parapluies et ses voisines */
  k.dans(0, 0, -2.0, 0, 1, () => { maison(k, { l: 1.7, h: 1.3, p: 1.0, mur: '#f6eef0', toiture: ARDOISE, m: 'ardoise', R: .6, etages: 2, fen: 3, porte: null, volet: '#d86aa0' }); bx(k, 'lisse', '#f08ab8', 1.72, .62, .06, 0, 0, .5); lum(k, 1.25, q => { for (const x of [-.48, .48]) bx(q, 'lumineux', '#fff0f4', .52, .4, .02, x, .1, .535); }); bx(k, 'lisse', '#b04a80', .24, .5, .02, 0, 0, .535); for (let i = 0; i < 6; i++) parapluie(k, -.7 + (i % 3) * .2 + (i > 2 ? .96 : 0), .14, .45, TEINTES[i], .3); k.boite('lisse', '#ff9ac8', 1.8, .04, .45, 0, .66, .68, 0, .4); });
  k.dans(-2.05, 0, -1.35, .5, 1, () => maison(k, { l: 1.2, h: 1.15, p: .9, mur: BLANC, toiture: ARDOISE, m: 'ardoise', R: .62, fen: 2, volet: '#3a6ab0' })); k.dans(2.05, 0, -1.4, -.5, 1, () => maison(k, { l: 1.3, h: 1.0, p: .9, mur: '#f0ece2', toiture: ARDOISE, m: 'ardoise', R: .7, fen: 2, volet: '#4a9a8a' }));
  for (const [x, z, c] of [[-1.25, -1.15, '#5a8aff'], [1.2, -1.2, '#ff8ac0'], [-2.3, .2, '#7a9aff'], [2.3, .1, '#e88ad8']]) hortensia(k, x, z, c);
  /* les parapluies en files : trois cortèges qui se croisent */
  const P = [], C = [[-2.2, -.55, 1, 0, 0], [2.2, .25, -1, 0, .33], [.5, -1.3, .25, 1, .66]];
  C.forEach(([x0, z0, dx, dz, d], g) => { for (let i = 0; i < 2; i++) { const c = TEINTES[(g * 3 + i) % 9], o = T.piece(n, q => { equipier(q, 0, 0, 0, 0, { haut: ['#3a3a4a', '#6a4a5a', '#2f4a6a'][i % 3], bas: '#2a2a34', robe: i % 2 === 0, p: i + g, ch: i, d: [[.18, .62, .06], [.06, .8, .1]] }); parapluie(q, .05, .8, .08, c, .78); }); P.push([o, x0, z0, dx, dz, d + i * .11]); } });
  T.anime(t => P.forEach(([o, x0, z0, dx, dz, d], i) => { const u = phase(t, 11, d), L = dz ? 3.2 : 4.4; o.position.set(x0 + dx * L * u + .04 * sin(t * 2 + i), .03 * Math.abs(sin(t * 7 + i)), z0 + dz * L * u); o.rotation.y = Math.atan2(dx, dz) + .06 * sin(t * 3 + i); o.scale.setScalar(Math.max(.001, Math.min(1, u * 9, (1 - u) * 9))); }));
  /* le nuage qui crève */
  const nu = T.piece(n, q => { for (const [x, y, z, r] of [[0, 0, 0, .7], [.7, -.1, .1, .55], [-.7, -.05, -.1, .58], [.3, .3, -.2, .55], [-.35, .28, .15, .5], [1.2, -.15, -.1, .4], [-1.2, -.12, .05, .42]]) q.boule('lisse', '#8f96a8', r, x, y, z, { n: 12, sy: .72 }); q.boule('lisse', '#6f7688', .9, 0, -.25, 0, { n: 12, sy: .3, sx: 1.6 }); }, { y: 3.4, z: -.2 }); T.anime(t => { nu.position.x = .3 * sin(t * .21); nu.position.y = 3.4 + .08 * sin(t * .5); });
  const pl = averse(140, [-1.9, 1.9, 0, 3.1, -1.2, 1.3], { c: '#b9d4ff', f: .55, l: .35, v: 6 }); n.add(pl);
}
export function phare(k, T) {
  for (let i = 0; i < 6; i++) k.boule('pierre', i % 2 ? '#a8a090' : '#8a8478', .3 + .12 * (i % 3), .9 * cos(i * 1.05), .05, .9 * sin(i * 1.05) * .8, { n: 7, sy: .6 });
  for (let i = 0; i < 6; i++) k.cyl('platre', i % 2 ? '#e0303a' : '#f6f3ea', .34 - i * .02 - .02, .34 - i * .02, .4, 18, 0, i * .4, 0); k.cyl('metal', '#2a2a30', .34, .34, .05, 18, 0, 2.4, 0); for (let i = 0; i < 16; i++) barre(k, 'metal', '#2a2a30', [.33 * cos(i * TAU / 16), 2.45, .33 * sin(i * TAU / 16)], [.33 * cos(i * TAU / 16), 2.62, .33 * sin(i * TAU / 16)], .015);
  k.cyl('lisse', '#dff4ff', .19, .19, .4, 14, 0, 2.45, 0); lum(k, 2.4, q => q.boule('lumineux', '#fff2b0', .12, 0, 2.65, 0, { n: 10 })); k.cone('metal', '#c8302a', .24, .32, 14, 0, 2.85, 0); perle(k, 'lisse', '#2a2a30', .05, 0, 3.18, 0);
  k.dans(.75, 0, .35, -.6, 1, () => maison(k, { l: .8, h: .62, p: .6, mur: BLANC, toiture: ARDOISE, m: 'ardoise', R: .4, fen: 1, porte: null, volet: '#c8302a' }));
  const o = T.ici(k), b = T.noeud(o); b.position.y = 2.66; b.add(faisceaux([[[0, 0, 0], [6.5, 0, 0], .9, '#fff2c0', .7, .1], [[0, 0, 0], [-6.5, 0, 0], .9, '#fff2c0', .7, .1]])); T.anime(t => { b.rotation.y = t * .9; });
}
