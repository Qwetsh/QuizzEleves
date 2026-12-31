/* LA BAIE DU GRAND BLEU : une crique d'eau turquoise ouverte sur le large. Les dauphins y bondissent en arcs, deux par deux ; au milieu, la bouée orange et le câble de plongée
   qui file vers le fond, et la barque blanche d'où l'apnéiste en combinaison noire, monopalme aux pieds, s'apprête à basculer, un dauphin venu le saluer contre la coque.
   Repère : celui de l'île ; B = la baie du plan (centre, demi-axes). */
import { PI, sin, cos, bx, barre, equipier, coque, phase } from './communs.js';
const dauphin = q => { const C = '#7896b8', F = '#6a86a8'; q.boule('lisse', C, .15, 0, 0, 0, { n: 12, sz: 3.0 }); q.boule('lisse', C, .125, 0, .03, .3, { n: 10, sz: 1.25 }); q.cone('lisse', C, .045, .17, 8, 0, -.095, .5, { rx: PI / 2 }); q.boule('lisse', '#e6edf3', .11, 0, -.06, .06, { n: 10, sz: 2.7, sy: .65 });
  q.plaque('lisse', F, [[-.06, 0], [.14, 0], [.24, .2]], .03, 0, .12, .04, { ry: PI / 2 }); for (const v of [-1, 1]) { q.plaque('lisse', F, [[0, 0], [.13, -.05], [.09, .03]], .02, v * .12, -.07, .17, { rx: PI / 2, ry: v > 0 ? 0 : PI, rz: -.45 }); q.boule('lisse', '#141822', .022, v * .105, .05, .36, { n: 6 }); } q.plaque('lisse', F, [[-.24, .08], [0, -.03], [.24, .08], [0, .01]], .025, 0, 0, -.47, { rx: PI / 2 }); };
export function grandBleu(k, T, B) {
  const y0 = (B.y ?? 0) - .12;
  /* bouée, câble et la barque */
  const b = T.piece(null, q => { q.boule('lisse', '#ff7a1a', .2, 0, 0, 0, { n: 12 }); barre(q, 'lisse', '#2a2a30', [0, .15, 0], [0, .55, 0], .02); q.plaque('lisse', '#ffffff', [[0, 0], [.22, .05], [0, .14]], .01, .01, .4, 0); barre(q, 'lisse', '#f2e8a0', [0, -.1, 0], [0, -1.0, 0], .02); }, { x: B.x + .3, y: y0, z: B.z - .2 });
  const ba = T.piece(null, q => { coque(q, 'laque', '#f6f4ee', [[-.7, .26, .0, .32], [-.4, .36, -.06, .34], [.2, .36, -.06, .34], [.55, .26, .0, .36], [.75, .04, .12, .4]], { q: 3, n: 12 }); bx(q, 'bois', '#b98a5a', 1.1, .03, .5, -.05, .26, 0); for (const v of [-1, 1]) bx(q, 'lisse', '#2a6ad8', 1.4, .05, .02, 0, .2, v * .34);
    equipier(q, -.15, .2, .22, 0, { assis: true, s: .85, haut: '#16161c', bas: '#16161c', p: 2, ch: 3, pieds: '#16161c', g: [[.2, .5, .02], [.25, .3, .08]], d: [[.2, .5, .02], [.25, .3, .08]], plus: (k2, { T: h }) => { k2.boule('lisse', '#16161c', .14, 0, h + .02, -.01, { n: 12 }); bx(k2, 'lisse', '#9ad8ff', .2, .08, .04, 0, h - .01, .12); bx(k2, 'lisse', '#1a3a8a', .36, .02, .6, 0, 0, .55); } }); }, { x: B.x - 1.9, y: y0 - .02, z: B.z + .2, ry: .3 });
  T.anime(t => { b.position.y = y0 + .03 * sin(t * 1.4); b.rotation.set(.08 * sin(t * 1.1), 0, .08 * cos(t * 1.3)); ba.position.y = y0 - .02 + .03 * sin(t * 1.2 + 1); ba.rotation.set(.04 * sin(t * 1.2), .3, .05 * sin(t * .9)); });
  /* les dauphins qui bondissent par paires, et celui qui vient saluer contre la barque */
  const D = [[0, 0], [1, .07], [2, .5], [3, .57]].map(([i, d]) => [T.piece(null, dauphin), i, d]);
  T.anime(t => D.forEach(([o, i, d]) => { const s = phase(t, 4.2, d) * 2 - 1, n = Math.floor(t / 4.2 + d), h = (i < 2 ? .6 : 2.4) + .9 * sin(n * 1.7 + (i >> 1)), cx = B.x + (i < 2 ? -.4 : .65) + .35 * cos(n * 2.3 + i), cz = B.z - .1 + (i % 2) * .35, y = y0 - .3 + 1.25 * (1 - s * s);
    o.position.set(cx + sin(h) * s * .75, y, cz + cos(h) * s * .75); o.rotation.set(Math.atan(3.3 * s), h, 0); o.scale.setScalar(Math.max(.001, Math.min(1, (y - y0 + .3) * 4))); }));
  const sa = T.piece(null, dauphin, { x: B.x - 1.3, y: y0, z: B.z + .85, ry: -1.1 }); T.anime(t => { const u = sin(t * 1.7); sa.position.y = y0 + .1 + .08 * u; sa.rotation.set(-.7 - .15 * u, -1.1, 0); });
}
