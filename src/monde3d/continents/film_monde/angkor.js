/* IN THE MOOD FOR LOVE, à Angkor : trois tours en bouton de lotus, de grès gris-vert moussu, une galerie à colonnes, un vieux fromager dont les racines avalent un mur.
   Dans ce mur, un petit trou : l'homme en costume sombre et cheveux gominés y chuchote son secret, la main en cornet, puis le bouche avec un peu de boue ; un jeune moine en robe safran le regarde de loin. Repère : le trou du mur. */
import { PI, sin, cos, bx, barre, perle, equipier, acteur, phase, lisse } from './communs.js';
const GRES = '#8a8f7a', GRES2 = '#6f7462', MOUSSE = '#5a7a3a';
const prang = (k, x, z, s) => { k.pousse(x, 0, z, 0, s); k.boite('pierre', GRES2, .9, .25, .9, 0, 0, 0); k.boite('pierre', GRES, .7, .55, .7, 0, .25, 0); bx(k, 'lisse', '#2a2a24', .22, .38, .02, 0, .25, .355);
  k.tour('pierre', GRES, [[.38, 0], [.36, .12], [.3, .14], [.3, .3], [.25, .32], [.24, .5], [.19, .52], [.17, .68], [.12, .7], [.09, .85], [.04, .95], [.0001, 1.0]], 8, 0, .8, 0, { ry: PI / 8 }); k.tire(); };
export function angkor(k, T) {
  prang(k, 0, -1.2, 1.25); prang(k, -1.35, -.9, .9); prang(k, 1.4, -.95, .9);
  /* la galerie à colonnes carrées et son toit de pierre */
  for (let i = 0; i < 6; i++) { const x = -1.9 + i * .76; bx(k, 'pierre', GRES, .1, .5, .1, x, 0, -.25); } bx(k, 'pierre', GRES2, 4.0, .12, .3, 0, .5, -.25); k.prisme('pierre', GRES2, 4.0, .16, .3, 0, .62, -.25);
  /* le mur au trou, mangé par les racines du fromager */
  k.dans(.4, 0, .55, -.2, 1, () => { k.boite('pierre', GRES, 1.6, .7, .22); for (let i = 0; i < 4; i++) bx(k, 'pierre', GRES2, 1.62, .01, .23, 0, .17 * (i + 1), 0); k.cyl('lisse', '#1b1a18', .045, .045, .04, 10, -.2, .6, .1, { rx: PI / 2 }); perle(k, 'terre', '#8a6a44', .02, -.3, .57, .12);
    barre(k, 'ecorce', '#c9c0b0', [.65, 0, -.25], [.6, 1.9, -.35], .26, 8, .2); k.boule('feuille', '#4a8a3a', .7, .55, 2.1, -.35, { n: 12, sy: .7 }); for (const [a, b, c] of [[.1, .7, .12], [.4, .5, .14], [.8, .2, .2], [.3, 0, .3], [1.0, 0, .2]]) k.tube('ecorce', '#c9c0b0', [[.6, 1.1, -.25], [(a + .6) / 2, (b + 1.1) / 2 + .1, c], [a, b, c], [a - .05, Math.max(0, b - .4), c + .05]], .04, 10, 6); for (let i = 0; i < 5; i++) k.roc('feuille', MOUSSE, .1, -.7 + i * .3, .7, 0, i, { sy: .4 }); });
  /* l'homme au secret, le jeune moine */
  const R = T.ici(k), lui = acteur(T, R, { x: .2, z: .95, ry: PI - .2, s: .9 }, { haut: '#f4f1ea', veste: '#2a2a34', bas: '#2a2a34', p: 2, ch: 3, noeud: '#2a2a34' }, 'gd');
  equipier(k, -1.6, 0, 1.4, .9, { robe: true, haut: '#ff8a1a', peau: '#b87c58', coupe: 'aucun', s: .62, d: 'devant', g: 'devant', plus: (q, { T: h }) => q.tour('tissu', '#ff8a1a', [[.16, .5], [.2, .62], [.14, .72], [.05, .76]], 10, .02, 0, 0, { sz: .8 }) });
  T.anime(t => { const u = phase(t, 10), pres = lisse(.1, .25, u) * (1 - lisse(.8, .95, u)); lui.corps.position.z = .95 - .22 * pres; lui.corps.rotation.x = .3 * pres; lui.g.rotation.set(-2.1 * pres, 0, -.5 * pres); lui.d.rotation.set(-1.9 * pres, 0, .6 * pres); });
}
