/* LA GLOIRE, deux façons. LA STATUETTE GÉANTE : un chevalier doré, bras croisés sur son épée, debout sur sa bobine ; le haut brille déjà, le bas est encore en plâtre blanc et un peintre perché le dore au pinceau.
   À côté, la framboise dorée, le prix des pires, boude sur son petit socle ; deux grands projecteurs balaient le ciel. LA PRESSE : une voiture dorée écrasée en cube par une presse qui descend et remonte, et la statuette qui en sort, toute en tôle froissée. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, equipier, acteur, disque, NOIRM, GRISM, ACIERC, ROUGEV, ORV } from './communs.js';
const OR = '#f2b632', PLATRE = '#f4efe4';
export const CIEL = [[[-.9, 1.05, 1.4], [-3.6, 9, -1.5]], [[.95, 1.05, 1.3], [3.2, 9, -2.2]]];
const projo = (k, x, z, ry, rx) => k.dans(x, 0, z, ry, 1, () => { k.cyl('metal', GRISM, .3, .36, .25, 14); for (const v of [-1, 1]) bx(k, 'metal', GRISM, .06, .55, .1, v * .32, .2, 0); k.pousse(0, .7, 0, 0, 1, rx); k.cyl('metal', '#3a3a48', .3, .26, .5, 16, 0, -.25, 0); lum(k, 2.4, q => q.cyl('lumineux', '#fff6d8', .27, .27, .02, 16, 0, .25, 0)); k.tire(); });
export function oscar(k, T) {
  const n = T.ici(k);
  /* le socle noir, la bobine dorée à cinq rayons */
  k.cyl('platre', '#1c1b22', .6, .66, .55, 20); k.dans(0, .55, 0, 0, 1, () => { k.cyl('dore', OR, .5, .5, .16, 24); k.pousse(0, .16, 0, 0, 1, -PI / 2); k.plaque('dore', OR, disque(.5, 24), .03, 0, 0, 0, { trous: [0, 1, 2, 3, 4].map(i => disque(.1, 10, cos(i * TAU / 5) * .3, sin(i * TAU / 5) * .3)) }); k.tire(); });
  /* le chevalier : en bas encore en plâtre, en haut déjà doré */
  k.dans(0, .74, 0, 0, 1.2, () => { k.tour('platre', PLATRE, [[0, 0], [.16, 0], [.16, .06], [.12, .12], [.11, .5], [.12, .75]], 18); k.tour('dore', OR, [[0, .72], [.125, .72], [.13, .9], [.15, 1.05], [.19, 1.35], [.24, 1.6], [.26, 1.75], [.22, 1.88], [.1, 1.95], [.085, 2.02], [0, 2.03]], 18); k.boule('dore', OR, .14, 0, 2.14, 0, { n: 16, sy: 1.15 }); for (let i = 0; i < 7; i++) k.cone('dore', OR, .035, .08, 5, cos(i * .5 + 2) * .11, .8 - .04 * (i % 2), sin(i * .5 + 2) * .11 + .02, { rx: PI });
    bx(k, 'platre', PLATRE, .05, .75, .03, 0, .06, .2); bx(k, 'dore', OR, .05, .65, .03, 0, .8, .2); bx(k, 'dore', OR, .3, .05, .06, 0, 1.45, .2); bx(k, 'dore', OR, .05, .22, .05, 0, 1.5, .2); for (const v of [-1, 1]) { barre(k, 'dore', OR, [v * .24, 1.7, 0], [v * .2, 1.45, .14], .1, 8); barre(k, 'dore', OR, [v * .2, 1.45, .14], [-v * .06, 1.58, .22], .085, 8); } perle(k, 'dore', OR, .06, 0, 1.62, .23); });
  /* le peintre sur son escabeau, son pot d'or */
  for (const z of [.62, .02]) barre(k, 'bois', '#e8a03a', [.95, 0, z], [.95, 1.25, .32], .05); for (let i = 1; i < 4; i++) bx(k, 'bois', '#e8a03a', .3, .04, .06, .95, i * .31, .62 - i * .075); bx(k, 'bois', '#e8a03a', .34, .05, .3, .95, 1.25, .32);
  const pe = acteur(T, n, { x: .98, y: 1.3, z: .32, ry: -PI / 2 + .1 }, { haut: '#f2efe6', bas: '#f2efe6', p: 4, ch: 1, coiffe: 'casquette', cc: OR, main: (q, v) => { if (v > 0) { barre(q, 'bois', '#c9965c', [.05, -.37, .06], [.05, -.38, .3], .018, 4); q.cone('tissu', OR, .03, .07, 6, .05, -.38, .3, { rx: -PI / 2 }); } else { q.cyl('metal', ACIERC, .07, .06, .12, 10, -.05, -.48, .06); q.cyl('lisse', OR, .065, .065, .01, 10, -.05, -.37, .06); } } }, 'gd'); T.anime(t => { pe.d.rotation.set(-1.45 + .3 * sin(t * 3.2), .2 * sin(t * 1.6), 0); pe.g.rotation.set(-.5, 0, -.1); });
  /* la framboise dorée sur son petit socle */
  k.dans(-1.35, 0, .45, .5, 1, () => { k.cyl('platre', '#3a3a48', .2, .24, .4, 12); k.dans(0, .62, 0, 0, 1, () => { k.cyl('dore', '#e8a838', .14, .14, .05, 16, 0, -.22, 0); k.boule('dore', '#d89830', .16, 0, 0, 0, { n: 12 }); for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + .5) / 46, r = Math.sqrt(1 - y * y), a = i * 2.39996; k.boule('dore', '#e8a838', .045, cos(a) * r * .16, y * .16 - .01 * y * y, sin(a) * r * .16, { n: 6 }); } for (let i = 0; i < 5; i++) k.plaque('lisse', '#4fae3a', [[0, 0], [.05, .02], [.08, 0], [.05, -.015]], .012, 0, .16, 0, { ry: i * TAU / 5, rz: -.3 }); k.cyl('lisse', '#4fae3a', .012, .015, .06, 5, 0, .16, 0); }); });
  projo(k, -.9, 1.35, .5, -.3); projo(k, .95, 1.25, -.6, -.35);
}
export function cesar(k, T) {
  const n = T.ici(k);
  /* la presse : socle, colonnes, traverse, vérin */
  bx(k, 'metal', GRISM, 1.5, .14, 1.0, 0, 0, 0); for (const v of [-1, 1]) k.cyl('metal', ACIERC, .07, .07, 1.5, 10, v * .58, .14, 0); bx(k, 'metal', '#e8582a', 1.5, .26, .5, 0, 1.5, 0); k.cyl('metal', '#3a3a48', .13, .13, .35, 12, 0, 1.15, 0); for (const v of [-1, 1]) bx(k, 'metal', '#ffcf3a', .08, .22, .52, v * .62, 1.52, 0);
  const pl = T.piece(n, q => { q.cyl('metal', ACIERC, .06, .06, .5, 10, 0, 0, 0); bx(q, 'metal', '#5a5a68', 1.0, .1, .75, 0, -.1, 0); }, { y: .95 }); T.anime(t => { const u = .5 + .5 * sin(t * .7); pl.position.y = .55 + .4 * u; });
  /* le cube de voiture dorée écrasée, une roue qui dépasse */
  k.dans(0, .14, 0, 0, 1, () => { const B = [[0, .08, 0, .62, .26, .5, 0], [.06, .2, .04, .5, .18, .44, .2], [-.08, .12, -.05, .4, .2, .4, -.3], [.1, .05, .1, .3, .14, .3, .6]]; for (const [x, y, z, l, h, p, r] of B) k.boite('dore', '#e8b040', l, h, p, x, y - h / 2, z, r, .08 * r, -.05 * r); k.cyl('lisse', NOIRM, .11, .11, .08, 12, .32, .1 - .04, .18, { rx: PI / 2, rz: .3 }); bx(k, 'metal', ACIERC, .5, .04, .04, -.05, .3, .27, .2, 0, .15); lum(k, 1.2, q => bx(q, 'lumineux', '#ffe08a', .08, .05, .02, -.28, .12, .26)); });
  /* la voiture dorée qui attend son tour */
  k.dans(-1.15, 0, .45, .5, .8, () => { k.boite('dore', '#e8b040', .9, .28, .45, 0, .12, 0); k.boite('dore', '#e8b040', .5, .22, .4, -.05, .4, 0); lum(k, 1, q => { for (const v of [-1, 1]) bx(q, 'lumineux', '#bfe6ff', .4, .14, .01, -.05, .45, v * .205); }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl('lisse', NOIRM, .12, .12, .08, 12, a * .3, .12 - .04, b * .23, { rx: PI / 2 }); for (const v of [-1, 1]) lum(k, 1.6, q => perle(q, 'lumineux', '#fff6c0', .04, .45, .25, v * .14)); });
  /* la statuette qui en sort, sur son socle */
  k.dans(1.05, 0, .55, -.3, 1, () => { k.boite('platre', '#1c1b22', .32, .55, .32); k.boite('dore', '#e8b040', .22, .42, .16, 0, .55, 0, .1); k.boite('dore', '#d8a030', .16, .2, .2, .03, .78, .02, -.3, .2); k.boite('dore', '#e8b040', .12, .14, .12, -.02, .93, 0, .5); });
  /* l'opérateur à son pupitre */
  k.dans(.2, 0, -.85, 0, 1, () => { k.boite('lisse', '#3a3a48', .5, .8, .3); lum(k, 2, q => { perle(q, 'lumineux', '#ff3a3a', .05, -.1, .82, .05); perle(q, 'lumineux', '#4aff6a', .05, .1, .82, .05); }); }); equipier(k, .2, 0, -1.3, 0, { haut: '#3a6ae0', bas: '#3a3a48', p: 0, ch: 3, coiffe: 'casque', cc: '#ffcf3a', g: 'devant', d: [[.17, .62, .12], [.1, .82, .3]] });
}
