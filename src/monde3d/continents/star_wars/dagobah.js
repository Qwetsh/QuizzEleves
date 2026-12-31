/* DAGOBAH, LE MARAIS : le jeune héros fait le poirier, des pierres et le petit droïde flottent autour de lui, et sur ses pieds le petit maître vert aux grandes oreilles
   tend la main vers l'étang : le chasseur à ailes en X sort lentement de l'eau, puis y retombe. Au fond, la hutte ronde du maître, fenêtres allumées, sous des arbres tordus. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, luke, xwing, r2, yoda, phase } from './communs.js';
const ECORCE = '#4a3e2c', MOUSSE = '#5f7a3a', BOUE = '#6a5a3e';
/* Arbre tordu du marais : tronc qui vrille, racines en arceaux, couronne sombre, mousse qui pend */
export function arbreTordu(k, x, z, h = 2.6, g = 0) {
  const P = []; for (let i = 0; i <= 6; i++) { const u = i / 6; P.push([x + .35 * sin(u * 4 + g), u * h, z + .3 * cos(u * 3.4 + g * 2)]); } k.tube('ecorce', ECORCE, P, .17, 18, 7);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + g, r = .55 + .15 * (i % 2); k.tube('ecorce', ECORCE, [[x, .5, z], [x + cos(a) * r * .6, .35, z + sin(a) * r * .6], [x + cos(a) * r, -.05, z + sin(a) * r]], .07, 6, 5); }
  const [cx, cy, cz] = P[6]; for (const [a, b, c, r] of [[0, 0, 0, .8], [.6, -.2, .2, .6], [-.6, -.15, -.2, .65], [.1, .2, -.4, .55]]) k.boule('feuille', '#3f5a2c', r, cx + a, cy + b, cz + c, { sy: .55, n: 10 });
  for (let i = 0; i < 6; i++) { const a = i * 1.7 + g; k.cone('mousse', MOUSSE, .05, .5 + .2 * (i % 3), 4, cx + cos(a) * .7, cy - .7 - .2 * (i % 3), cz + sin(a) * .5, { rx: PI }); }
}
export function marais(k, T, [lx, lz]) {
  const o = T.ici(k);
  /* le poirier : corps à l'envers, mains au sol */
  const l = acteur(T, o, { x: 0, y: 1.07, z: 0, rz: PI, ry: .2 }, luke({ haut: '#e8e2d2', bas: '#8a8070', pieds: '#4a3a2a', g: 'bas', d: 'bas' }), 'gd'); l.g.rotation.set(-PI, 0, 0); l.d.rotation.set(-PI, 0, 0);
  const Y = T.piece(o, q => yoda(q, { canne: false, bras: true }), { x: 0, y: 1.075, z: 0, ry: .91 });
  /* ce qui flotte : des pierres, le petit droïde */
  const F = [[-.9, .9, .3, .2], [.8, 1.25, -.2, .16], [-.5, 1.6, -.5, .13], [.6, .55, .6, .12]].map(([x, y, z, r], i) => ({ y, i, p: T.piece(o, q => q.roc('roche', '#6a6458', r, 0, 0, 0, i + 2), { x, y, z }) }));
  const R = T.piece(o, q => r2(q), { x: .9, y: 1.0, z: -.9, rz: .3 }); F.push({ y: .9, i: 5, p: R });
  /* le chasseur dans l'étang */
  const X = T.piece(o, q => xwing(q, .24), { x: lx, y: -.5, z: lz, ry: -2.2 }), R2 = T.piece(o, q => r2(q), { x: lx + 1.8, y: -.3, z: lz - .6, ry: .6 });
  T.anime(t => { const u = phase(t, 15), m = Math.min(1, u / .4), d = Math.max(0, (u - .7) / .3), e = m * m * (3 - 2 * m) * (1 - d * d * (3 - 2 * d));
    X.position.y = -.55 + 1.75 * e + .05 * sin(t * 1.7); X.rotation.x = -.35 + .3 * e; X.rotation.z = .25 * (1 - e) + .04 * sin(t);
    F.forEach(({ y, i, p }) => { p.position.y = y + .12 * sin(t * 1.3 + i * 1.6); p.rotation.y = t * .3 + i; }); l.corps.rotation.z = PI + .03 * sin(t * 2.1); Y.position.x = -.03 * sin(t * 2.1);
    const b = phase(t, 6, .3); R2.position.y = -.65 + .5 * Math.max(0, sin(b * PI * 2)) ** .5; R2.rotation.z = .3 * sin(t * 2); });
}
/* La hutte du maître */
export function hutte(k) {
  k.dome('terre', BOUE, .85, 0, 0, 0, { sy: .85, n: 18 }); k.dome('terre', '#5a4a32', .5, .75, 0, .2, { sy: .9, n: 12 }); k.cyl('terre', BOUE, .14, .18, .35, 8, -.35, .6, -.2);
  lum(k, 1.9, () => { for (const [x, y, z, r] of [[.25, .42, .63, .12], [-.35, .35, .64, .1], [.95, .22, .57, .09]]) k.boule('lumineux', '#ffc870', r, x, y, z, { n: 10, sz: .4 }); });
  k.plaque('lisse', '#2a2018', [[-.16, 0], [.16, 0], [.16, .3], [0, .4], [-.16, .3]], .04, -.1, 0, .82);
  for (const a of [-.6, .2, 1.0]) k.tube('ecorce', '#4a3e2c', [[cos(a) * 1.1, 0, sin(a) * .9], [cos(a) * .7, .75, sin(a) * .5], [0, .95, 0]], .06, 8, 5);
}
