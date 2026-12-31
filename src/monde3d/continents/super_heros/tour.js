/* LA TOUR DES AVENGERS : la grande tour de verre au sommet évasé, sa piste d'atterrissage en porte-à-faux et son cœur bleu qui luit ; l'homme en armure rouge et or
   en fait le tour en volant, les répulseurs allumés. À côté, quelques tours de verre de la grande ville au soleil (ville(), dans le repère de l'île). */
import { PI, sin, cos, bx, barre, lum, acteur, ferman, tourVerre, trajet, VERRE, VERRE2, ACIER, CYAN } from './communs.js';
export function tour(k, T) {
  /* le fût : deux lames de verre décalées, une échine claire, le sommet en biseau */
  tourVerre(k, -.25, 0, 1.7, 1.6, 5.2, { pas: .38 }); tourVerre(k, .55, .3, 1.1, 1.3, 6.1, { c: VERRE2, pas: .38 });
  bx(k, 'laque', '#e9eef6', .22, 7.0, .3, -.05, 0, .95); k.plaque('laque', VERRE, [[-.85, 0], [.85, 0], [.85, .5], [-.35, 1.6], [-.85, 1.6]], 1.6, -.25, 5.2, 0); k.plaque('laque', '#e9eef6', [[-.9, 0], [.9, 0], [.9, .1], [-.36, 1.7], [-.9, 1.7]], .1, -.25, 5.15, .82);
  /* la piste en porte-à-faux, le cœur qui luit */
  k.cyl('laque', '#dfe6f0', .95, .9, .1, 24, 1.5, 5.0, .4); k.cyl('lisse', '#8a93a8', .5, .5, .02, 20, 1.5, 5.1, .4); barre(k, 'metal', ACIER, [.9, 4.2, .4], [1.5, 4.98, .4], .14);
  lum(k, 2.6, q => { q.cyl('lumineux', CYAN, .32, .32, .05, 18, -.25, 6.1, .83, { rx: PI / 2 }); q.cyl('lumineux', '#e8ffff', .16, .16, .06, 14, -.25, 6.1, .84, { rx: PI / 2 }); });
  k.cyl('metal', '#b8c2d4', .03, .03, 1.2, 6, -.55, 6.8, -.2); k.boule('lumineux', '#ff5a5a', .05, -.55, 8.02, -.2, { n: 6 });
  /* l'armure volante : un tour de la tour, couchée dans le vent */
  const n = T.ici(k), F = T.noeud(n), I = acteur(T, F, { rx: 1.35, s: 1.45 }, ferman({ encore: (q) => { for (const v of [-1, 1]) lum(q, 2.6, r => r.cone('lumineux', '#eaffff', .055, .3, 8, v * .07, -.16, .03, { rx: PI })); } }), 'gd'), voie = trajet([[2.6, 6.2, 0], [0, 6.9, 2.4], [-2.4, 6.0, 0], [0, 5.4, -2.6]]);
  I.g.rotation.set(-.1, 0, -.2); I.d.rotation.set(-3.0, 0, .15);
  T.anime(t => { voie(t * .07, F, 1); F.rotation.z = -.5; I.corps.rotation.y = .2 * sin(t * 2); });
}
export function ville(k, H) { for (const [x, z, l, p, h, r] of [[3.2, -11.6, 1.6, 1.4, 4.6, 2], [9.4, -11.9, 1.5, 1.4, 5.4, 1], [9.4, -6.9, 1.2, 1.1, 2.6, 1], [3.6, -6.4, 1.2, 1.2, 2.2, 1], [10.9, -10.9, 1.1, 1.0, 3.0, 2]]) k.dans(x, H(x, z) - .05, z, 0, 1, () => tourVerre(k, 0, 0, l, p, h, { retraits: r, c: x > 9 ? VERRE : '#a8d8f0' })); }
