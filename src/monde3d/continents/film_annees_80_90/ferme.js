/* LA FERME DE L'IOWA ET LA TONDEUSE : grange rouge au toit brisé, silo blanc, balles de foin rondes. Sur le chemin de terre qui fait le tour, le vieil homme à lunettes et chapeau clair
   avance au pas sur sa petite tondeuse verte, tirant sa remorque-cabane de bois : un long, très long voyage pour aller voir son frère. Repère : le milieu de la cour. */
import { PI, sin, cos, bx, barre, perle, equipier, phase, lunettes, hor } from './communs.js';
import { TONDEUSE } from './plan.js';
const GRANGE = '#c0282a', VERT = '#2f8a3a', JAUNE = '#f2c81a', PLANCHE = '#9a7048';
function tondeuse(q) { /* le nez vers +z */
  q.boite('lisse', VERT, .34, .26, .55, 0, .2, .32); q.boite('lisse', VERT, .44, .1, .9, 0, .14, .05); bx(q, 'lisse', '#24402a', .3, .02, .5, 0, .46, .32); bx(q, 'lisse', '#3a3a44', .36, .04, .5, 0, .06, .25); q.boite('lisse', JAUNE, .3, .06, .26, 0, .4, -.22); q.boite('lisse', JAUNE, .3, .24, .05, 0, .42, -.36, 0, -.2);
  barre(q, 'metal', '#2a2a30', [0, .4, .1], [0, .62, .02], .03); q.tore('lisse', '#2a2a30', .09, .015, 0, .63, .02, { rx: PI / 2 - .5, n: 12 }); barre(q, 'metal', '#3a3a44', [0, .14, -.4], [0, .12, -.62], .03);
  for (const v of [-1, 1]) { hor(q, 'lisse', '#1c1a20', .22, .12, v * .27, .22, -.18, 14); hor(q, 'lisse', JAUNE, .12, .13, v * .27, .22, -.18, 10); hor(q, 'lisse', '#1c1a20', .12, .09, v * .2, .12, .55, 12); hor(q, 'lisse', JAUNE, .065, .1, v * .2, .12, .55, 8); perle(q, 'lumineux', '#fff2c0', .035, v * .1, .38, .6); }
  equipier(q, 0, .2, -.22, 0, { assis: true, haut: '#5a6ab0', bas: '#3a4a7a', p: 2, ch: 6, chev: '#e8e4dc', coiffe: 'chapeau', cc: '#d8c8a0', g: 'devant', d: 'devant', s: .92, plus: (r, a) => { lunettes(r, a.T, '#3a3036', 1.1); for (let i = 0; i < 3; i++) bx(r, 'tissu', '#c84a3a', .26, .02, .02, 0, a.h + .45 + i * .09, .1); } });
}
function cabane(q) { /* la remorque, le timon vers +z */
  q.boite('planches', PLANCHE, .52, .5, .78, 0, .14, 0); q.prisme('ardoise', '#6a5a4a', .64, .22, .88, 0, .64, 0); bx(q, 'bois', '#6a4a30', .2, .34, .02, 0, .16, .4); perle(q, 'metal', '#e8c060', .02, .06, .32, .41); bx(q, 'lisse', '#f4e8c0', .14, .12, .02, -.27, .4, .1, PI / 2);
  barre(q, 'metal', '#3a3842', [0, .12, .38], [0, .12, .62], .03); q.cyl('metal', '#3a3842', .035, .035, .3, 8, .14, .76, -.2); for (const v of [-1, 1]) { hor(q, 'lisse', '#1c1a20', .12, .07, v * .29, .12, -.1, 12); hor(q, 'metal', '#c8c4cc', .06, .075, v * .29, .12, -.1, 8); } bx(q, 'lisse', '#c82a2a', .1, .14, .08, .16, .14, .5);
}
export function ferme(k, T, H) {
  /* la grange : murs rouges, toit brisé gris, grande porte blanche en croix, lucarne à foin */
  k.dans(0, 0, -.6, 0, 1, () => { k.boite('planches', GRANGE, 1.9, 1.1, 1.5, 0, 0, 0); k.plaque('planches', GRANGE, [[-.95, 0], [.95, 0], [.95, .02], [.55, .5], [0, .72], [-.55, .5], [-.95, .02]], 1.5, 0, 1.1, 0);
    for (const v of [-1, 1]) { k.boite('ardoise', '#5a5a66', .7, .05, 1.62, v * .76, 1.33, 0, 0, 0, v * -.9); k.boite('ardoise', '#5a5a66', .62, .05, 1.62, v * .28, 1.71, 0, 0, 0, v * -.38); }
    bx(k, 'lisse', '#f4f0e8', .7, .8, .03, 0, 0, .76); for (const [a, b] of [[[-.33, 0], [.33, .78]], [[.33, 0], [-.33, .78]]]) barre(k, 'lisse', '#f4f0e8', [a[0], a[1] + .02, .78], [b[0], b[1], .78], .05); bx(k, 'lisse', '#f4f0e8', .8, .05, .04, 0, .8, .77); bx(k, 'lisse', '#3a2820', .3, .3, .03, 0, 1.25, .76); bx(k, 'lisse', '#f4f0e8', .36, .04, .04, 0, 1.55, .77); });
  /* le silo et son dôme, les balles de foin */
  k.cyl('metal', '#e8e4dc', .42, .42, 2.3, 18, 1.45, 0, -.9); for (let i = 1; i < 6; i++) k.cyl('metal', '#c8c4bc', .425, .425, .03, 18, 1.45, i * .4, -.9); k.dome('metal', '#c8302a', .44, 1.45, 2.3, -.9, { n: 18 });
  for (const [x, z, ry] of [[-1.5, .25, .3], [-1.2, .8, 1.2], [1.15, .6, -.4], [.7, 1.05, .9]]) { k.cyl('tissu', '#e8c060', .26, .26, .38, 14, x, .26 - .19, z, { rx: PI / 2, ry }); k.cyl('tissu', '#d0a040', .2, .2, .385, 12, x, .26 - .19, z, { rx: PI / 2, ry }); }
  /* le voyage au pas sur la tondeuse */
  /* (sur la route de campagne, aller et retour, demi-tour au bout ; repère de l'île) */
  const [[ax, az], [bx2, bz]] = TONDEUSE, cap = Math.atan2(bx2 - ax, bz - az), N = T.noeud(null), A = T.piece(N, tondeuse, { z: .5, s: 1.15 }), R = T.piece(N, cabane, { z: -.62, s: 1.15 });
  T.anime(t => { const u = phase(t, 64), w = u < .45 ? u / .45 : u < .5 ? 1 : u < .95 ? 1 - (u - .5) / .45 : 0, sm = v => v * v * (3 - 2 * v), tour = u < .45 ? 0 : u < .5 ? sm((u - .45) / .05) : u < .95 ? 1 : 1 + sm((u - .95) / .05), m = .08 + .84 * w, x = ax + (bx2 - ax) * m, z = az + (bz - az) * m;
    N.position.set(x, H(x, z) + .02, z); N.rotation.y = cap + PI * tour; A.rotation.z = .02 * sin(t * 9); A.position.y = .008 * Math.abs(sin(t * 11)); });
}
