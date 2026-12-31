/* LA COURSE DE RUE : sur une piste droite tracée dans l'herbe, la petite sportive orange et la grosse voiture noire au moteur qui dépasse du capot démarrent ensemble au signal ;
   la noire se cabre sur ses roues arrière dès le départ. La starter lève les bras, les copains regardent, la ligne d'arrivée est à damier. Repère : le départ, la piste le long de x. */
import { PI, sin, bx, barre, equipier, phase, lisse, roue, feu, BLANC, ENCRE } from './communs.js';
const LONG = 3.6;
function sportive(q) {
  q.boite('lisse', '#f27a1e', .5, .14, 1.0, 0, .06, 0); q.boule('lisse', '#f27a1e', .25, 0, .2, -.05, { sy: .32, sz: 1.5 }); bx(q, 'lisse', '#2a3448', .38, .1, .36, 0, .22, -.08); bx(q, 'lisse', '#f27a1e', .5, .03, .12, 0, .3, -.48); for (const v of [-1, 1]) bx(q, 'lisse', '#f27a1e', .03, .12, .03, v * .2, .2, -.48);
  for (const z of [-.32, .32]) for (const v of [-1, 1]) roue(q, v * .25, .09, z, .09, .07, '#1c1a20', '#c8ccd4'); feu(q, -.17, .14, .505, .035); feu(q, .17, .14, .505, .035); for (let i = 0; i < 3; i++) bx(q, 'lisse', '#2a2a30', .04, .005, .5, -.1 + i * .1, .2, .1, 0, 0, 0);
}
function muscle(q) {
  q.boite('lisse', ENCRE, .56, .2, 1.15, 0, .07, 0); bx(q, 'lisse', '#2a3448', .44, .12, .38, 0, .27, -.12); bx(q, 'lisse', ENCRE, .46, .04, .4, 0, .39, -.12); bx(q, 'metal', '#c8ccd4', .22, .1, .22, 0, .27, .3); for (const v of [-1, 1]) q.cyl('metal', '#9aa0aa', .05, .05, .08, 8, v * .06, .37, .32);
  bx(q, 'metal', '#c8ccd4', .54, .05, .04, 0, .1, .58); for (const z of [-.36, .38]) for (const v of [-1, 1]) roue(q, v * .28, .11, z, z < 0 ? .12 : .1, .09); feu(q, -.2, .17, .58, .035); feu(q, .2, .17, .58, .035);
}
export function course(k, T) {
  const n = T.ici(k);
  /* la piste, ses traits, le départ, l'arrivée à damier */
  k.boite('lisse', '#4a4a52', LONG + .8, .02, 1.3, LONG / 2, 0, 0); for (let x = .2; x < LONG; x += .4) bx(k, 'lisse', '#f2ead0', .2, .005, .04, x, .02, 0); bx(k, 'lisse', BLANC, .06, .005, 1.25, 0, .02, 0);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) bx(k, 'lisse', (i + j) % 2 ? ENCRE : BLANC, .08, .006, .16, LONG + .1 + i * .08, .02, -.56 + j * .16);
  for (const v of [-1, 1]) { barre(k, 'metal', '#8a909a', [LONG + .1, 0, v * .7], [LONG + .1, .9, v * .7], .03); } for (let j = 0; j < 8; j++) bx(k, 'tissu', j % 2 ? ENCRE : BLANC, .02, .14, .175, LONG + .1, .78, -.61 + j * .175);
  equipier(k, -.35, 0, -.9, PI / 2 - .3, { haut: '#e83a8a', bas: ENCRE, p: 2, ch: 4, coupe: 'long', g: 'leve', d: 'leve' }); for (const [x, z, c, p] of [[.8, -.95, '#3a6ad8', 1], [1.3, -1.0, '#e8e0c8', 4], [2.4, -.95, '#8a2a2a', 3]]) equipier(k, x, 0, z, z > 0 ? PI : 0, { haut: c, bas: '#2a2e3a', p, ch: p, g: 'leve', d: p % 2 ? 'bouche' : 'hanche' });
  /* les deux voitures : la course, la noire cabrée au départ */
  const A = T.piece(n, sportive, { ry: PI / 2, z: -.3 }), B = T.piece(n, muscle, { ry: PI / 2, z: .3 });
  T.anime(t => { const u = phase(t, 7), v = lisse(.1, .8, u) ** 1.6, x = .2 + (LONG - .1) * v, vu = u < .86 ? 1 : .001;
    A.position.x = x - .05 * sin(PI * v); B.position.x = x + .05 * sin(PI * v); B.position.y = .14 * (lisse(.1, .16, u) - lisse(.3, .4, u)); B.rotation.x = -.42 * (lisse(.1, .16, u) - lisse(.3, .4, u)); A.scale.setScalar(vu); B.scale.setScalar(vu); });
}
