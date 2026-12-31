/* LA PISTE DE BOWLING : une piste de bois verni posée dans l'herbe, ses rigoles et ses dix quilles en triangle ; une boule roule, et c'est l'abat : les quilles s'envolent puis se relèvent.
   Au départ de la piste, le grand flemmard en peignoir, cheveux longs, barbe et lunettes noires, son verre de lait-vodka à la main, regarde rouler sa boule. Repère : le milieu de la piste. */
import { sin, cos, bx, perle, acteur, lunettes, phase, lisse } from './communs.js';
export function bowling(k, T) {
  const n = T.ici(k), L = 3.4;
  k.boite('bois', '#d8a868', L, .08, .62, 0, 0, 0); for (const v of [-1, 1]) { k.boite('lisse', '#3a3440', L, .05, .14, 0, 0, v * .38); k.boite('bois', '#a8784a', L, .1, .06, 0, 0, v * .48); } for (let i = 0; i < 5; i++) bx(k, 'lisse', '#2a2420', .03, .004, .03, -1.0 + i * .08, .081, -.12 + i * .06);
  k.boite('lisse', '#1a1820', .5, .5, .9, L / 2 + .2, 0, 0); k.boite('lisse', '#e8283a', .52, .1, .92, L / 2 + .2, .5, 0);
  /* les quilles, la boule, l'abat */
  const Q = []; for (let r = 0; r < 4; r++) for (let j = 0; j <= r; j++) { const x = 1.05 + r * .13, z = (j - r / 2) * .14, q = T.piece(n, p => { p.tour('lisse', '#fbf8f0', [[.001, 0], [.035, .01], [.05, .08], [.03, .15], [.022, .19], [.032, .24], [.001, .27]], 10); p.cyl('lisse', '#d8202a', .025, .025, .02, 10, 0, .155, 0); }, { x, y: .08, z }); Q.push([q, x, z, r * 7 + j]); }
  const b = T.piece(n, p => { p.boule('lisse', '#2a2a8a', .09, 0, .09, 0, { n: 12 }); for (const [a, c] of [[0, .05], [.6, .05], [-.5, .04]]) perle(p, 'lisse', '#0a0a20', .018, sin(a) * .03, .15, c); }, { y: .08 });
  T.anime(t => { const u = phase(t, 4.5), v = lisse(.05, .45, u), choc = Math.max(0, (u - .45) / .3), debout = u > .85; b.position.x = -1.3 + 2.5 * v; b.rotation.z = -v * 30; b.scale.setScalar(u < .52 ? 1 : .001);
    Q.forEach(([q, x, z, i]) => { const f = debout || u < .45 ? 0 : Math.min(1, choc * 1.6), a = i * 2.39; q.position.set(x + f * .5 * cos(a * .3), .08 + f * (1 - f) * 1.4 + .02, z + f * .5 * sin(a)); q.rotation.set(f * 3 * sin(a), 0, -f * 2.5); }); });
  /* le flemmard en peignoir */
  const d = acteur(T, n, { x: -1.75, z: .45, ry: .9, s: 1.1 }, { haut: '#c8b088', bas: '#c8b088', robe: true, p: 0, ch: 3, coupe: 'long', pieds: '#e8dcc8', plus: (q, o) => { q.boule('lisse', '#4a3426', .1, 0, o.T - .09, .06, { n: 8, sy: 1.1, sz: .6 }); lunettes(q, o.T + .01, '#1a1820'); for (const v of [-1, 1]) bx(q, 'tissu', '#a8906a', .06, .45, .03, v * .08, .2, .13, 0, v * .2); bx(q, 'tissu', '#a8906a', .26, .04, .2, 0, .44, 0); },
    main: (q, v, m) => { if (v > 0) { q.cyl('lisse', '#f4ecd8', .035, .03, .1, 8, m[0], m[1], m[2] + .03); q.cyl('lisse', '#ffffff', .036, .036, .02, 8, m[0], m[1] + .1, m[2] + .03); } } }, 'gd');
  T.anime(t => { d.d.rotation.set(-1.3 + .15 * sin(t * .8), 0, .1); d.g.rotation.set(-.2, 0, -.2 - .1 * sin(t)); d.corps.rotation.z = .04 * sin(t * .9); });
}
