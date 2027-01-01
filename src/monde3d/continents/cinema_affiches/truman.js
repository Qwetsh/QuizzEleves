/* LE BOUT DU DÉCOR : au fond de la baie, le ciel n'est qu'un grand mur peint, nuages compris, tenu par des étais ; l'étrave d'un petit voilier blanc vient le cogner.
   Un escalier peint en ciel monte à une porte ouverte sur le noir, où un homme en chemise blanche salue avant de sortir ; sur la plage, le projecteur tombé du ciel. Repère : le pied du mur, la baie vers +z. */
import { PI, sin, cos, bx, barre, perle, lum, nappe, acteur, etai, projecteur } from './communs.js';
const CIEL = [[0, .2, '#c8ecff'], [.2, .42, '#98d4f8'], [.42, .68, '#6cbaf0'], [.68, 1, '#469fe2']], X0 = -3.1, X1 = 3.1, HM = 3.9, cz = x => -.15 - .5 * ((x - (X0 + X1) / 2) / ((X1 - X0) / 2)) ** 2;
export function truman(k, T, A) {
  const n = T.ici(k);
  /* le mur de ciel, légèrement courbe, et ses nuages en relief peint */
  for (const [v0, v1, c] of CIEL) lum(k, .95, q => q.add('lumineux', nappe((u, v) => { const x = X1 + (X0 - X1) * u; return [x, -.8 + (HM + .8) * (v0 + (v1 - v0) * v), cz(x)]; }, 16, 2), c));
  k.add('lisse', nappe((u, v) => { const x = X0 + (X1 - X0) * u; return [x, -.8 + (HM + .8) * v, cz(x) - .12]; }, 16, 2), '#9a8a7a'); bx(k, 'lisse', '#e8e0d0', X1 - X0 + .2, .1, .3, 0, HM - .02, -.4);
  for (const [x, y, s] of [[-2.2, 3.1, 1], [-.6, 3.45, .7], [1.9, 3.05, .9], [-1.5, 1.6, .6], [2.4, 1.9, .55]]) for (let i = 0; i < 5; i++) lum(k, 1, q => perle(q, 'lumineux', i % 2 ? '#ffffff' : '#f2f8ff', (.22 + .08 * (i % 3)) * s, x + (i - 2) * .22 * s, y + .06 * sin(i * 2.1) * s, cz(x) + .06, { sz: .25, sy: .7 }));
  for (const x of [-2.6, -1.0, .6, 2.3]) etai(k, x, 3.1, cz(x) - .14, 1.3, { sol: 0, sacs: false });
  /* l'escalier peint en ciel, la porte ouverte sur le noir */
  const NB = 11, xa = -.95, xb = .7, yb = 1.55; for (let i = 0; i < NB; i++) { const x = xa + (xb - xa) * i / NB, y = -.2 + (yb + .2) * (i + 1) / NB; lum(k, .95, q => bx(q, 'lumineux', i % 2 ? '#bfe6fd' : '#a8dcfa', (xb - xa) / NB + .01, y + .3, .42, x, -.3, cz(x) + .2)); bx(k, 'lisse', '#ffffff', (xb - xa) / NB + .01, .025, .44, x, y - .01, cz(x) + .2); }
  lum(k, .95, q => bx(q, 'lumineux', '#a8dcfa', .7, yb + .3, .42, xb + .3, -.3, cz(xb) + .2)); bx(k, 'lisse', '#0a0a12', .56, .98, .04, 1.0, yb, cz(1.0) + .01); k.dans(.72, yb, cz(.72) + .03, -1.45, 1, () => { lum(k, .95, q => bx(q, 'lumineux', '#9cd4f6', .56, .98, .04, .28, 0, 0)); lum(k, 1, q => perle(q, 'lumineux', '#ffffff', .12, .3, .7, .03, { sz: .3, sy: .6 })); perle(k, 'metal', '#d8d8e0', .025, .5, .48, .04); });
  const h = acteur(T, n, { x: .95, y: yb, z: cz(1.0) + .14, ry: .15 }, { haut: '#f4f2ec', bas: '#8a7a5c', p: 2, ch: 1, pieds: '#4a3424' }, 'd'); T.anime(t => { const b = Math.max(0, sin(t * .6)); h.corps.rotation.x = .45 * b ** 2; h.d.rotation.set(-1.9 + 1.4 * b, 0, .2); });
  /* le voilier : l'étrave contre le mur, il tangue */
  const b = T.piece(n, q => { q.boule('lisse', '#fbfaf6', .3, 0, .12, 0, { n: 12, sx: 1, sy: .55, sz: 2.4 }); bx(q, 'lisse', '#c83a3a', .58, .04, 1.3, 0, .18, -.05); bx(q, 'bois', '#c8a070', .48, .03, 1.0, 0, .24, .05); barre(q, 'bois', '#c8a070', [0, .2, -.05], [0, 2.0, -.05], .05, 6); q.plaque('lisse', '#fffdf6', [[0, .3], [0, 1.95], [-.9, .32]], .02, 0, 0, -.05, { ry: PI / 2 }); q.plaque('lisse', '#f4efe2', [[0, .3], [0, 1.7], [.55, .35]], .02, 0, 0, -.3, { ry: PI / 2 }); barre(q, 'bois', '#c8a070', [0, .35, -.05], [0, .35, .95], .035, 5); }, { x: -1.35, y: -.36, z: .2, ry: .8 });
  T.anime(t => { b.position.y = .03 * sin(t * 1.2); b.rotation.x = .04 * sin(t * 1.2); b.rotation.z = .05 * sin(t * .9); });
  /* le projecteur tombé du ciel, renversé sur la plage */
  k.dans(-3.3, .02, 2.0, .6, .85, () => { k.pousse(0, .3, 0, 0, 1, 0, 1.45); projecteur(k, 0, 0, 0, 0, { volets: false, lampe: '#e8eef8', e: 1.2 }); k.tire(); for (let i = 0; i < 7; i++) lum(k, 1.3, q => q.cone('lumineux', '#e8f6ff', .03, .08, 3, .9 + .2 * cos(i * 1.7), 0, .3 + .25 * sin(i * 1.7), { rz: i })); });
  A.push([1.0, 2.1, .1, .9, '#ffffff', .25, 0]);
}
