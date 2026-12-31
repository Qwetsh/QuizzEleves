/* LA CLOCHE D'ANDREÏ ROUBLEV, dans la neige russe : un grand portique de rondins, la cloche de bronze toute neuve qui sort de sa fosse, hissée par une foule de paysans arc-boutés sur les cordes.
   Le garçon qui l'a coulée la regarde monter, les bras en l'air ; puis elle se balance et sonne, et tout recommence. Un peu plus loin, l'église blanche aux bulbes d'or et de bleu étoilé (eglise). Repère : la fosse ; pour l'église, le milieu de la nef. */
import { PI, sin, cos, bx, barre, perle, lum, equipier, acteur, phase, lisse, BRONZE, BRONZE2, CHAUX } from './communs.js';
const ROND = '#8a5a3a', ROND2 = '#6a4228';
export function cloche(k, T) {
  /* la fosse, la terre remuée, le portique */
  k.cyl('terre', '#5a3a2a', 1.0, 1.15, .06, 20, 0, 0, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.roc('terre', '#6a4632', .22, cos(a) * 1.2, .02, sin(a) * 1.0, i, { sy: .5 }); }
  for (const v of [-1, 1]) { barre(k, 'ecorce', ROND, [v * 1.5, 0, -.5], [v * .9, 2.9, 0], .14, 7); barre(k, 'ecorce', ROND, [v * 1.5, 0, .5], [v * .9, 2.9, 0], .14, 7); barre(k, 'ecorce', ROND2, [v * 1.35, .6, -.4], [v * 1.35, .6, .4], .09, 6); }
  barre(k, 'ecorce', ROND, [-1.3, 2.9, 0], [1.3, 2.9, 0], .17, 8); for (const v of [-1, 1]) { k.cyl('bois', ROND2, .1, .1, .08, 10, v * .35, 2.88, 0, { rx: PI / 2 }); barre(k, 'bois', '#c9b48a', [v * .35, 2.88, 0], [v * 1.8, .9, 1.4 + v * .3], .02); }
  /* la cloche, la foule aux cordes, Boriska */
  const R = T.ici(k), clo = T.piece(R, q => { q.tour('metal', BRONZE, [[.0001, .04], [.72, 0], [.71, .07], [.56, .18], [.45, .42], [.4, .72], [.38, .9], [.31, 1.0], [.16, 1.07], [.0001, 1.09]], 24); for (const [y, r] of [[.12, .62], [.5, .435], [.88, .39]]) q.tore('metal', BRONZE2, r, .022, 0, y, 0, { n: 24, rx: PI / 2 }); q.tore('metal', BRONZE2, .1, .035, 0, 1.12, 0, { n: 10 }); }, { y: 1.6 }), corde = T.piece(R, q => q.cyl('lisse', '#c9b48a', .025, .025, 1, 6, 0, 0, 0)),
    battant = T.piece(clo, q => { barre(q, 'metal', BRONZE2, [0, .95, 0], [0, .15, 0], .04); perle(q, 'metal', BRONZE2, .08, 0, .12, 0); }), boulot = [];
  for (const [i, [x, z]] of [[1.9, 1.3], [2.3, 1.5], [2.7, 1.8], [-1.85, 1.55], [-2.25, 1.75], [-2.65, 2.0]].entries()) boulot.push(acteur(T, R, { x, z, ry: x > 0 ? -2.0 : 2.0, rx: -.3 }, { haut: ['#7a5a3a', '#a84a3a', '#5a6a4a', '#8a7a5a', '#6a4a5a', '#9a6a3a'][i], bas: '#4a4038', p: i, ch: i, coiffe: i % 2 ? 'beret' : null, cc: '#5a4a3a', pieds: '#3a2a22' }, 'gd'));
  const bori = acteur(T, R, { x: .6, z: 1.6, ry: -.3 }, { haut: '#e8dcc0', bas: '#5a4a3a', p: 2, ch: 6, coupe: 'boucles', pieds: '#3a2a22' }, 'gd');
  T.anime(t => { const u = phase(t, 16), m = lisse(.05, .38, u) * (1 - lisse(.92, 1, u)), b = lisse(.45, .55, u) * (1 - lisse(.85, .92, u)); clo.position.y = .06 + .8 * m; corde.position.y = clo.position.y + 1.15; corde.scale.set(1, Math.max(.01, 2.85 - corde.position.y), 1); corde.rotation.z = clo.rotation.z * .3; clo.rotation.z = .28 * b * sin(t * 2.6); battant.rotation.z = -.35 * b * sin(t * 2.6 - .5);
    boulot.forEach((p, i) => { const e = (u < .4 ? 1 : .2) * sin(t * 4 + i); p.corps.rotation.x = -.35 - .1 * e; p.g.rotation.x = p.d.rotation.x = -1.6 + .2 * e; }); bori.g.rotation.x = bori.d.rotation.x = -1.2 - 1.6 * b; bori.corps.position.y = .08 * b * Math.abs(sin(t * 6)); });
}
  /* l'église blanche : nef, tambours, bulbes */
export function eglise(k) {
  k.boite('platre', CHAUX, 2.1, 1.5, 1.4); k.prisme('tuile', '#3a6a5a', 2.2, .45, 1.5, 0, 1.5, 0); for (const x of [-.6, 0, .6]) { bx(k, 'lisse', '#3a3c56', .16, .4, .02, x, .6, .705); k.plaque('platre', '#fbf8f2', [[-.12, 0], [.12, 0], [0, .16]], .03, x, 1.02, .7); }
    for (const [x, z, s, c] of [[0, 0, 1.15, 'dore'], [-.75, -.3, .7, 'bleu'], [.75, -.3, .7, 'bleu'], [-.75, .35, .6, 'dore'], [.75, .35, .6, 'bleu']]) { const y = 1.75 + (s > 1 ? .1 : 0); k.cyl('platre', CHAUX, .26 * s, .28 * s, .7 * s, 14, x, y - .3, z); k.cyl('platre', '#e8e2d6', .3 * s, .3 * s, .05, 14, x, y + .38 * s, z);
      const by = y + .42 * s; k.tour(c === 'dore' ? 'dore' : 'lisse', c === 'dore' ? '#ffc23a' : '#2a5fc0', [[.0001, 0], [.3 * s, .06 * s], [.38 * s, .28 * s], [.28 * s, .5 * s], [.06 * s, .7 * s], [.0001, .82 * s]], 16, x, by, z);
      if (c === 'bleu') for (let i = 0; i < 7; i++) { const a = i * 2.4, yy = .15 + (i % 3) * .14; perle(k, 'dore', '#ffd84a', .028 * s * 1.5, x + cos(a) * .37 * s * (1 - (yy - .2) ** 2 * 2), by + yy * s, z + sin(a) * .37 * s); }
      barre(k, 'dore', '#ffd84a', [x, by + .8 * s, z], [x, by + 1.2 * s, z], .03); barre(k, 'dore', '#ffd84a', [x - .1 * s, by + 1.06 * s, z], [x + .1 * s, by + 1.06 * s, z], .025); }
}
