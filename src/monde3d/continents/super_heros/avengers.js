/* LE CERCLE DES AVENGERS : au carrefour dévasté, dos à dos et face au monde, le capitaine au bouclier étoilé, le dieu blond à la cape rouge qui brandit sa hache sous la foudre,
   l'armure rouge et or main tendue, l'espionne rousse, l'archer qui vise le ciel… et, derrière eux, le géant vert qui fait tournoyer le dieu de la malice par la cheville
   pour l'écraser au sol, encore et encore. Un taxi jaune gît sur le toit. */
import { PI, sin, cos, bx, barre, perle, lum, acteur, equipier, cape, bouclier, capitaine, ferman, HULK, LOKI, CYAN } from './communs.js';
const OR = '#e8b43a', clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hache = (q, [x, y, z]) => { barre(q, 'lisse', '#7a5a3a', [x, y + .1, z], [x, y - .5, z + .02], .035, 6); q.boite('metal', '#9aa4b4', .05, .16, .24, x, y - .6, z + .12); q.cone('metal', '#9aa4b4', .05, .12, 6, x, y - .62, z - .02, { rx: -PI / 2 }); };
const taxi = q => { q.boite('laque', '#f5c518', 1.2, .3, .6, 0, 0, 0); q.boite('laque', '#f5c518', .7, .25, .56, -.05, .3, 0); bx(q, 'lisse', '#b8d8f0', .6, .2, .57, -.05, .32, 0); for (const x of [-.4, .4]) for (const v of [-1, 1]) q.cyl('lisse', '#1c1c22', .13, .13, .08, 10, x, -.05, v * .3, { rx: PI / 2 }); bx(q, 'lisse', '#1c1c22', .5, .02, .62, 0, .15, 0); };
export function avengers(k, T) {
  const n = T.ici(k), A = (a, r = 1.15) => ({ x: sin(a) * r, z: cos(a) * r, ry: a });
  /* le capitaine, bouclier au bras */
  const C = acteur(T, n, { ...A(0), s: 1.4 }, capitaine({ pas: .12, main: (q, v, m) => { if (v > 0) { q.pousse(m[0] + .04, m[1] + .1, m[2] + .06, 0, 1, -.2); bouclier(q, .22); q.tire(); } } }), 'gd'); C.d.rotation.set(-1.25, 0, .25); C.g.rotation.set(-.3, 0, -.3);
  /* le dieu du tonnerre, hache levée, et la foudre */
  const Th = acteur(T, n, { ...A(1.15), s: 1.45 }, { haut: '#3a3e4a', bas: '#3a3e4a', chev: '#e8c05a', coupe: 'long', p: 2, pieds: '#4a3a3a', main: (q, v, m) => { if (v > 0) hache(q, m); }, plus: (q, a) => { cape(q, '#c8262a', { vent: .35, l: .74, w: .38 }); for (const v of [-1, 1]) q.boule('metal', '#b8c0cc', .05, v * .07, .62, .1, { n: 8 }); } }, 'gd');
  Th.d.rotation.set(-3.0, 0, .2); Th.g.rotation.set(-.2, 0, -.25);
  const F = T.piece(n, q => lum(q, 3, r => { let p = [0, 0, 0]; for (let i = 0; i < 5; i++) { const s = [p[0] + (i % 2 ? .25 : -.2), p[1] + .55, p[2] + (i % 2 ? .1 : -.05)]; barre(r, 'lumineux', '#dff0ff', p, s, .06); p = s; } }), { x: A(1.15).x + .25, y: 2.45, z: A(1.15).z });
  /* l'armure, main tendue, répulseur allumé */
  const I = acteur(T, n, { ...A(-1.2), s: 1.4 }, ferman({ main: (q, v, m) => { if (v < 0) lum(q, 3, r => r.cyl('lumineux', '#eaffff', .045, .045, .02, 10, m[0], m[1] - .04, m[2], {})); } }), 'gd'); I.g.rotation.set(-1.55, 0, -.1);
  /* l'espionne rousse et l'archer */
  equipier(k, A(-2.3).x, 0, A(-2.3).z, -2.3, { s: 1.35, haut: '#22222a', bas: '#22222a', chev: '#c8441a', coupe: 'long', p: 2, pieds: '#22222a', g: 'devant', d: 'hanche', plus: (q, a) => { bx(q, 'lisse', '#c8262a', .06, .05, .02, 0, .5, .11); bx(q, 'metal', '#3a3a44', .04, .04, .14, a.mg[0], a.mg[1] - .02, a.mg[2] + .06); } });
  equipier(k, A(2.4).x, 0, A(2.4).z, 2.4, { s: 1.35, haut: '#4a3a6a', bas: '#2a2a36', chev: '#7a5a3a', p: 0, pieds: '#2a2a36', g: [[.2, .78, .12], [.18, 1.0, .28]], d: [[.12, .7, .08], [.05, .86, .12]], plus: (q, { mg: [x, y, z] }) => { q.tore('lisse', '#4a3a5a', .32, .016, x, y, z - .3, { arc: PI, rz: PI / 2, ry: PI / 2, n: 14 }); barre(q, 'lisse', '#e8e8e8', [x, y + .32, z - .3], [x, y - .32, z - .3], .008, 3); barre(q, 'metal', '#c8c8d0', [x, y - .02, z - .3], [x, y + .05, z + .25], .012, 3); } });
  /* le géant vert et le dieu de la malice */
  const H = acteur(T, n, { x: 0, z: -1.6, s: 2.1 }, { haut: HULK, bas: '#6a3a8a', peau: HULK, chev: '#1a1a1a', coupe: 'court', pieds: HULK, pas: .16, plus: (q, a) => { q.tour('lisse', HULK, [[.1, .5], [.2, .58], [.22, .68], [.14, .76]], 12, 0, 0, 0, { sz: .8 }); bx(q, 'lisse', '#2a1a1a', .08, .02, .02, 0, a.T - .05, .125); } }, 'gd');
  const Lk = T.piece(H.d, q => equipier(q, 0, 0, 0, 0, { haut: '#3aa85a', bas: '#2a4a2a', veste: '#2f8a4a', peau: '#f0d8c8', chev: '#1a1418', coupe: 'long', pieds: '#2a2a1a', g: 'leve', d: 'leve', plus: (r, a) => { r.dome('dore', OR, .14, 0, a.T + .02, -.01, { n: 12 }); for (const v of [-1, 1]) barre(r, 'dore', OR, [v * .07, a.T + .1, .05], [v * .2, a.T + .45, -.16], .05, 5, .015); } }), { y: -.4, z: .05, rz: PI, s: .5 });
  H.g.rotation.set(-.4, 0, -.6);
  T.anime(t => { const f = clamp(1.7 * sin(t * 2.1), -1, 1), u = (sin(t * .9) + 1) / 2; H.d.rotation.set(0, 0, PI + 2.25 * f); H.corps.rotation.z = -.08 * f; Lk.rotation.z = PI - .15 * f; F.scale.setScalar(sin(t * 6) > .5 || sin(t * 2.3) > .92 ? 1 : .001); C.corps.rotation.y = .1 * sin(t * .8); });
  /* le taxi jaune sur le toit, les débris */
  T.piece(n, taxi, { x: 2.0, y: .58, z: 1.0, rz: PI, ry: .6 }); for (let i = 0; i < 7; i++) bx(k, 'lisse', '#9a98a8', .3 + .1 * sin(i), .12, .22, -1.6 + cos(i * 2.1) * 1.9, 0, .8 + sin(i * 1.7) * .9, i);
}
