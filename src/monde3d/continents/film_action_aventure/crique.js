/* LA PETITE CRIQUE : un naufragé barbu, chemise en lambeaux, agite son drapeau de fortune vers le large.
   Derrière lui, la barque échouée de travers dans le sable avec ses rames, et des noix de coco tombées du palmier. Repère : le milieu de la crique, au niveau 0. */
import { PI, sin, cos, bx, barre, perle, acteur } from './communs.js';
export function crique(k, T, H, [X, Z]) {
  const n = T.ici(k), y = (x, z) => H(X + x, Z + z);
  /* la barque échouée, penchée sur le flanc, à moitié enfoncée */
  k.dans(-.55, y(-.55, .75) - .03, .75, .5, 1, () => { k.pousse(0, 0, 0, 0, 1, 0, .16);
    k.dome('bois', '#3f86c8', 1, 0, .21, 0, { rx: PI, sx: .62, sy: .22, sz: .25, n: 18 }); k.boule('bois', '#c8925a', 1, 0, .205, 0, { sx: .6, sy: .006, sz: .235, n: 18 });
    for (const x of [-.24, .18]) bx(k, 'bois', '#8a5030', .08, .025, .44, x, .2, 0); k.tire(); });
  for (const [x, z, a] of [[.4, 1.15, .3], [.15, 1.32, .1]]) { k.pousse(x, y(x, z) + .03, z, a, 1, 0, PI / 2); barre(k, 'bois', '#c89a62', [0, -.35, 0], [0, .3, 0], .018, 5); bx(k, 'bois', '#c89a62', .025, .18, .08, 0, .28, 0); k.tire(); }
  /* les noix de coco */
  for (const [x, z] of [[.75, -.55], [.9, -.4], [.62, -.36], [1.05, -.7]]) k.boule('lisse', '#6a4428', .065, x, y(x, z) + .04, z, { n: 9 });
  /* le naufragé, et son drapeau blanc au bout d'un bâton */
  const R = acteur(T, n, { x: .15, y: y(.15, .3), z: .3, ry: .55 }, { haut: '#ece4d2', bas: '#c8ac80', p: 3, ch: 1, coupe: 'long', pieds: '#c08a64',
    plus: (q, a) => { q.boule('lisse', '#5a3a24', .1, 0, a.T - .1, .06, { sy: 1.25, n: 10 }); for (let i = 0; i < 5; i++) q.cone('tissu', '#ece4d2', .04, .1, 4, -.1 + .05 * i, .3, .09 - .01 * (i % 2), { rx: PI }); },
    main: (q, v, m) => { if (v < 0) return; barre(q, 'bois', '#8a6a48', [m[0], m[1] + .08, m[2]], [m[0], m[1] - .55, m[2]], .016, 5); q.plaque('tissu', '#fbf8f0', [[0, 0], [.26, .02], [.24, .17], [.01, .15]], .01, m[0], m[1] - .55, m[2]); } }, 'd');
  T.anime(t => { R.d.rotation.z = 2.5 + .45 * sin(t * 4.5); R.d.rotation.x = -.2; R.corps.rotation.z = -.04 * sin(t * 4.5); });
}
