/* TATOOINE, LA FERME : la cour creusée en cratère, l'igloo blanc de l'entrée, les grands vaporisateurs d'humidité et le glisseur orangé qui flotte au ras du sable.
   Sur la crête voisine, le jeune fermier en tunique blanche, de dos, regarde se coucher les deux soleils. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, coque, arche, acteur, luke, BLANC } from './communs.js';
const MUR = '#efe2c6', MURF = '#cdb48c', OMBRE = '#5a4632';
function vaporisateur(k, x, z, h = 1.7) { k.cyl('lisse', '#7a7e86', .15, .18, .24, 8, x, 0, z); k.cyl('metal', '#a9aeb6', .07, .09, h, 8, x, 0, z); for (const [y, r] of [[.5, .24], [1.0, .17], [h - .08, .13]]) k.cyl('metal', '#d0d4da', r, r, .05, 12, x, y, z); barre(k, 'metal', '#8a8f98', [x, h, z], [x, h + .4, z], .025); }
export function ferme(k, T) {
  /* la cour en cratère : un talus rond, la cour au fond, les portes des pièces creusées tout autour */
  k.tour('platre', MUR, [[1.85, 0], [1.8, .12], [1.62, .3], [1.38, .32], [1.3, .02]], 32); k.cyl('platre', '#c9ae86', 1.32, 1.32, .02, 28, 0, 0, 0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; k.dans(cos(a) * 1.31, 0, sin(a) * 1.31, -a - PI / 2, 1, () => { k.plaque('platre', MURF, arche(.42, .34), .06, 0, 0, -.03); k.plaque('lisse', OMBRE, arche(.28, .26), .02, 0, 0, .02); }); }
  k.dome('platre', MUR, .42, -.3, 0, .2, { sy: .6, n: 16 }); bx(k, 'lisse', '#6a5a48', .5, .12, .4, .5, 0, -.4);
  /* l'igloo de l'entrée et son vestibule */
  k.dome('platre', MUR, .66, 2.4, 0, .5, { sy: .82, n: 22 }); k.plaque('platre', MUR, arche(.56, .6), .4, 2.4, 0, .98); k.plaque('lisse', OMBRE, arche(.34, .44), .02, 2.4, 0, 1.185);
  k.cyl('platre', MURF, .12, .14, .16, 10, 2.4, .5, .5); for (const v of [-1, 1]) bx(k, 'lisse', '#a08a6a', .08, .3, .08, 2.4 + v * .5, 0, .2);
  for (const [x, z, h] of [[-2.3, -.6, 1.7], [-1.3, -1.8, 1.5], [-2.2, 1.2, 1.8], [.7, -2.3, 1.6]]) vaporisateur(k, x, z, h);
  /* le glisseur : baignoire orange, trois réacteurs (un dessus), pare-brise ; il flotte */
  const g = T.piece(T.ici(k), q => { coque(q, 'lisse', '#d98a46', [[.62, .06, .1, .16], [.45, .25, .02, .24], [-.1, .3, 0, .26], [-.55, .28, 0, .24]], { q: 4 }); bx(q, 'lisse', '#3a2a24', .4, .03, .4, -.05, .23, 0); for (const v of [-1, 1]) bx(q, 'lisse', '#8a5a34', .22, .14, .07, -.1, .25, v * .12);
    for (const [y, z] of [[-.14, -.36], [-.14, .36], [.08, 0]]) { q.cyl('lisse', '#c9ccd2', .095, .095, .48, 10, -.6, y, z, { rz: PI / 2 }); lum(q, 2, () => q.cyl('lumineux', '#9fe0ff', .07, .07, .02, 10, -.85, y + .24, z, { rz: PI / 2 })); }
    q.plaque('verre', '#bfe0ff', [[-.22, 0], [.22, 0], [.16, .14], [-.16, .14]], .015, .26, .24, 0, { ry: PI / 2 }); }, { x: -1.0, y: .34, z: 2.2, ry: .25 });
  T.anime(t => { g.position.y = .34 + .05 * sin(t * 1.6); g.rotation.z = .03 * sin(t * 1.1); });
}
/* Sur la crête : le fermier, de dos, face aux soleils */
export function guetteur(k, T) { const o = T.ici(k), l = acteur(T, o, { ry: PI * .9 }, luke({ haut: BLANC, bas: '#e9e0cc' }), 'g'); l.g.rotation.set(-.2, 0, -.25); }
