/* LE CARGO LÉGENDAIRE fait le tour de la galaxie de poche : soucoupe grise à deux mandibules, cockpit en tube sur le côté, réacteurs bleus à l'arrière ;
   deux chasseurs TIE le prennent en chasse en tirant des traits verts. Au-dessus de Hoth croise un destroyer en triangle. Repère : celui de l'île. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, tie, trajet, phase } from './communs.js';
const COQ = '#c9cdd3', COQF = '#9a9ea8', COQS = '#6e727c';
function cargo(q) {
  q.tour('lisse', COQ, [[.0, -.2], [.92, -.15], [1.08, -.03], [1.08, .03], [.92, .13], [.4, .22], [.01, .25]], 32); q.cyl('lisse', COQF, .42, .42, .06, 20, 0, .2, 0); q.dome('lisse', COQS, .18, 0, .26, -.05, { n: 12, sy: .6 });
  for (const v of [-1, 1]) { q.plaque('lisse', COQ, [[-.13, 0], [.13, 0], [.11, .78], [-.11, .78]], .14, v * .26, 0, .8, { rx: PI / 2 }); bx(q, 'lisse', COQF, .22, .03, .7, v * .26, .07, 1.2); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .5; bx(q, 'lisse', COQF, .34, .02, .2, cos(a) * .66, .17, sin(a) * .66, -a); }
  q.pousse(-.82, .02, .42, -.62); q.cyl('lisse', COQ, .15, .15, .7, 12, 0, -.35, 0, { rx: PI / 2 }); q.dome('lisse', COQ, .15, 0, 0, .35, { n: 12, rx: PI / 2 }); bx(q, 'lisse', '#1a1c24', .22, .06, .06, 0, .03, .43); q.tire();
  q.pousse(.32, .28, .1, 0, 1, -.5); q.cyl('lisse', COQF, .2, .02, .04, 14, 0, 0, 0); q.tire(); barre(q, 'lisse', COQS, [.32, .22, .1], [.32, .3, .1], .03);
  lum(q, 2.6, () => q.tore('lumineux', '#8fd8ff', 1.09, .045, 0, 0, 0, { rx: PI / 2, arc: PI * .62, rz: PI * 1.19, n: 30 }));
}
export function faucon(T) {
  const voie = trajet([[-20.5, 6.2, 5], [-13, 7.4, 11.5], [-2, 6.6, 13.5], [9, 7.6, 12.5], [19.5, 6.6, 6.5], [21, 7.6, -4], [12, 8.4, -12.5], [0, 9.0, -13.5], [-12, 8.0, -13], [-21.5, 7.2, -5]]);
  const F = T.piece(null, cargo, { s: 1.15 }), tir = (c) => q => lum(q, 2.8, () => barre(q, 'lumineux', c, [0, 0, 0], [0, 0, .9], .06, 6));
  const C = [.028, .05].map(d => ({ d, p: T.piece(null, tie, { s: .9 }), b: [0, 1].map(() => T.piece(null, tir('#5aff6a'), {})) }));
  T.anime(t => { const u = phase(t, 38); voie(u, F, .6); F.rotation.z = -.32 + .1 * sin(t * .7);
    C.forEach(({ d, p, b }, i) => { voie(u - d, p, .6); p.position.y += .3 * sin(t * 1.3 + i * 2); b.forEach((x, j) => { const v = phase(t, .9, j * .5 + i * .25); voie(u - d + v * (d - .004), x); x.position.y = p.position.y; x.scale.setScalar(v < .85 ? 1 : .001); }); });
  });
}
/* Le destroyer en triangle : coque en coin, gradins, tour de commandement à deux boules, réacteurs bleus */
export function destroyer(T, [x, y, z], ry = 0, s = 1) {
  const D = T.piece(null, q => {
    const coin = (l, w, h, c, y0) => { q.plaque('lisse', c, [[0, l / 2], [w / 2, -l / 2], [-w / 2, -l / 2]], h, 0, y0 + h / 2, -3.2 + l / 2, { rx: PI / 2 }); };
    coin(6.4, 3.4, .18, '#8a909a', -.22); coin(6.4, 3.4, .32, '#c0c5cd', -.04); coin(4.6, 2.2, .22, '#b0b6bf', .28); coin(2.8, 1.3, .2, '#a6acb6', .5);
    bx(q, 'lisse', '#a0a6b0', .9, .5, .9, 0, .7, -2.3); bx(q, 'lisse', '#b0b6bf', .36, .55, .3, 0, 1.2, -2.5); bx(q, 'lisse', '#c0c5cd', 1.3, .14, .32, 0, 1.75, -2.5); for (const v of [-1, 1]) q.boule('lisse', '#d0d4da', .13, v * .48, 1.98, -2.5, { n: 10 });
    lum(q, 2.6, () => { for (const [v, r] of [[0, .3], [-.75, .22], [.75, .22]]) q.cyl('lumineux', '#9fe0ff', r, r, .04, 14, v, .1, -3.22, { rx: PI / 2 }); for (let i = 0; i < 14; i++) perle(q, 'lumineux', '#fff0c0', .025, (i % 7 - 3) * .32, .22, -1.6 + (i > 6 ? .6 : 0)); });
  }, { x, y, z, ry, s });
  T.anime(t => { D.position.y = y + .12 * sin(t * .4); D.rotation.z = .02 * sin(t * .3); });
}
