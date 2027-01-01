/* LE PETIT AVION DU TOUR DU MONDE : un monomoteur de brousse à aile haute, rouge et crème, qui fait sans fin le tour de l'île, d'un continent à l'autre, en penchant dans les virages.
   C'est de lui que tombe la bouteille du Kalahari (kalahari.js) : il passe au-dessus du désert à l'instant AU_DESSUS de chaque tour. Le pilote a des lunettes de vol. */
import { PI, TAU, sin, cos, bx, barre, perle, coque } from './communs.js';
export const TOUR = 44, AU_DESSUS = TOUR / 4, X0 = -.5, RX = 15.5, RZ = 8.9, ALT = 6.6;
export function avion(T) {
  const o = T.piece(null, q => { coque(q, 'lisse', '#e8382e', [[-1.0, .06, .02, .1], [-.6, .13, -.08, .16], [.25, .19, -.14, .2], [.62, .15, -.1, .14], [.75, .08, -.06, .08]], { q: 2.6, n: 12 }); bx(q, 'lisse', '#f4ecd8', .12, .02, .2, 0, .14, -1.0 + .5);
    bx(q, 'lisse', '#a9d8f0', .26, .1, .3, 0, .1, .32); bx(q, 'lisse', '#f4ecd8', 2.0, .04, .34, 0, .22, .18); for (const v of [-1, 1]) { bx(q, 'lisse', '#e8382e', .2, .045, .35, v * .9, .225, .18); barre(q, 'metal', '#c9ccd6', [v * .14, -.08, .2], [v * .55, .21, .2], .025); }
    bx(q, 'lisse', '#f4ecd8', .7, .03, .2, 0, .04, -.92); q.plaque('lisse', '#e8382e', [[0, 0], [.3, 0], [.32, .05], [.08, .34], [0, .34]], .03, 0, .06, -1.0, { ry: PI / 2 }); q.cyl('lisse', '#2a2c34', .1, .12, .08, 12, 0, .02, .78, { rx: PI / 2 }); perle(q, 'lisse', '#ffd23a', .045, 0, .02, .86);
    for (const v of [-1, 1]) { barre(q, 'metal', '#3a3c46', [v * .05, -.07, .3], [v * .18, -.3, .3], .02); q.tore('lisse', '#1b1a22', .055, .025, v * .18, -.3, .3, { ry: PI / 2, n: 10 }); } q.boule('lisse', '#e8b48c', .07, 0, .17, .24, { n: 9 }); q.tore('lisse', '#3a2a22', .03, .01, -.03, .19, .3, { n: 8 }); q.tore('lisse', '#3a2a22', .03, .01, .03, .19, .3, { n: 8 }); }, { s: 1.1 }),
    helice = T.piece(o, q => { for (const v of [-1, 1]) bx(q, 'lisse', '#3a3c46', .05, .42, .015, 0, v > 0 ? 0 : -.42, 0); }, { y: .02, z: .9 });
  T.anime(t => { const a = TAU * t / TOUR, vx = -RX * sin(a), vz = RZ * cos(a); o.position.set(X0 + RX * cos(a), ALT + .3 * sin(t * .8), RZ * sin(a)); o.rotation.set(.04 * sin(t * 1.1), Math.atan2(vx, vz), -.32); helice.rotation.z = t * 40; });
}
