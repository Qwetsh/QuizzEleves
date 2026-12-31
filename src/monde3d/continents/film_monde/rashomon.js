/* RASHŌMON, la grande porte de Kyoto en ruine sous une pluie battante : deux étages de piliers sombres, toits de tuiles crevés, poutres tombées, flaques. Dessous, à l'abri,
   le bûcheron et le moine assis, accablés, et le passant qui arrache une planche pour faire du feu ; devant, sous l'averse, le bandit au sabre fait de grands moulinets. Repère : le milieu de la porte. */
import { PI, sin, cos, bx, barre, perle, equipier, acteur, averse, coque } from './communs.js';
const BOIS = '#5a4636', BOIS2 = '#3f3128', TUILE = '#4a4a52';
export function rashomon(k, T) {
  k.pousse(0, 0, 0, 0, .85);
  bx(k, 'pierre', '#8f8a80', 3.4, .16, 1.7, 0, 0, 0); for (let i = 0; i < 3; i++) bx(k, 'pierre', '#8f8a80', 1.0, .16 - i * .05, .14, 0, 0, .92 + i * .14);
  /* l'étage du bas : douze piliers, linteaux, consoles */
  for (const z of [-.6, .6]) for (let i = 0; i < 6; i++) { const x = -1.4 + i * .56; k.cyl('bois', BOIS, .07, .08, 1.15, 8, x, .16, z); bx(k, 'bois', BOIS2, .2, .1, .2, x, 1.28, z); } for (const z of [-.6, .6]) bx(k, 'bois', BOIS2, 3.1, .12, .14, 0, 1.2, z); for (let i = 0; i < 6; i++) bx(k, 'bois', BOIS2, .12, .12, 1.4, -1.4 + i * .56, 1.36, 0);
  /* le toit bas, crevé ; l'étage, sa balustrade ; le grand toit à pointes relevées */
  k.dans(0, 1.45, 0, 0, 1, () => { k.prisme('tuile', TUILE, 3.7, .34, 1.9, 0, 0, 0); for (let i = 0; i < 4; i++) barre(k, 'bois', BOIS2, [.62 + i * .13, .12, .62], [.6 + i * .13, .26, .25], .035); k.boite('bois', BOIS, 2.7, .65, 1.1, 0, .32, 0); for (let i = 0; i < 9; i++) bx(k, 'bois', BOIS2, .04, .25, .04, -1.3 + i * .325, .3, .62); bx(k, 'bois', BOIS2, 2.8, .04, .06, 0, .55, .62); for (let i = 0; i < 4; i++) bx(k, 'lisse', '#1b1a18', .3, .35, .02, -.9 + i * .6, .45, .555); });
  k.dans(0, 2.4, 0, 0, 1, () => { k.prisme('tuile', TUILE, 3.9, .6, 2.0, 0, 0, 0); for (let i = 0; i < 4; i++) barre(k, 'bois', BOIS2, [-1.3 + i * .14, .14, .72], [-1.32 + i * .14, .4, .26], .035); bx(k, 'tuile', '#3a3a42', 3.9, .1, .14, 0, .56, 0); for (const v of [-1, 1]) { k.cone('tuile', '#3a3a42', .08, .36, 5, v * 1.95, .58, 0, { rz: -v * 1.0 }); for (const z of [-.9, .9]) k.cone('tuile', TUILE, .06, .25, 5, v * 2.0, .02, z, { rz: -v * 1.2 }); } });
  barre(k, 'bois', BOIS2, [1.9, .02, .5], [1.2, .5, 1.2], .1); barre(k, 'bois', BOIS2, [-2.0, .02, -.4], [-1.6, .02, .7], .09); for (const [x, z, r] of [[.9, 1.5, .3], [-1.2, 1.4, .22], [1.6, -.2, .2]]) k.cyl('lisse', '#6a8ab0', r, r, .015, 14, x, .02, z, { sz: .6 });
  /* le bûcheron, le moine, le passant ; le bandit sous la pluie */
  equipier(k, -.5, .16, .1, .3, { assis: true, haut: '#8a6a44', bas: '#6a5236', p: 2, ch: 3, s: .78, g: 'devant', d: 'devant' }); equipier(k, .25, .16, -.1, -.2, { assis: true, haut: '#d8d4c8', bas: '#a8a49a', p: 0, coupe: 'aucun', s: .78, g: 'devant', d: 'devant' });
  const R = T.ici(k), passant = acteur(T, R, { x: 1.05, y: .16, z: .2, ry: -1.3, s: .8 }, { haut: '#7a7a6a', bas: '#5a5a4a', p: 3, ch: 3, coupe: 'chignon' }, 'gd'), planche = T.piece(passant.d, q => bx(q, 'bois', BOIS, .06, .5, .14, 0, -.6, .1));
  const bandit = acteur(T, R, { x: -.4, z: 1.75, ry: .3, s: .9 }, { haut: '#c99a6a', peau: '#c99a6a', bas: '#3a3a44', p: 3, ch: 3, coupe: 'boucles', plus: q => bx(q, 'tissu', '#3a3a44', .3, .1, .22, 0, .36, 0) }, 'd'), sabre = T.piece(bandit.d, q => { barre(q, 'metal', '#e6ecf4', [0, -.38, .06], [0, -.36, .8], .022); bx(q, 'lisse', '#1b1a22', .05, .05, .16, 0, -.4, .02); });
  R.add(averse(320, [-2.4, 2.4, 0, 3.6, -1.4, 2.6], { c: '#c8dcff', f: .6, l: .45, v: 8 }));
  T.anime(t => { passant.d.rotation.set(-1.5 + .4 * sin(t * 2.5), 0, 0); passant.g.rotation.x = -1.3 + .3 * sin(t * 2.5 + 1); planche.rotation.x = .2 * sin(t * 2.5); const s = sin(t * 1.7); bandit.d.rotation.set(-1.6 - 1.2 * Math.max(0, s), 0, .5 * cos(t * 1.7)); bandit.corps.rotation.y = .3 + .6 * sin(t * .85); bandit.corps.position.y = .03 * Math.abs(sin(t * 3.4)); });
  k.tire();
}
