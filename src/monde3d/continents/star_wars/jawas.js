/* TATOOINE, LES JAWAS : leur forteresse à chenilles couleur rouille, rampe baissée ; devant, les petits marchands encapuchonnés aux yeux jaunes alignent leurs droïdes à vendre :
   le grand doré, le petit bleu et blanc qui tourne la tête, un droïde-batterie… et le petit rouge dont la tête fume, comme dans le film. */
import { PI, sin, cos, bx, barre, perle, lum, acteur, r2, teteR2, jawa, z6po, fumee, ROUILLE, BLANC } from './communs.js';
const RF = '#6a4a36', RC = '#a8805e', CH = '#3a3430';
export function jawas(k, T) {
  /* la forteresse : profil en trapèze, quatre blocs de chenilles, bandeau vitré en haut de l'avant */
  k.pousse(0, 0, -.25, 0, 1.2); const P = [[-1.95, .55], [-1.6, 1.3], [-1.5, 1.6], [-.95, 2.2], [1.15, 2.28], [1.8, 2.0], [1.88, .55]];
  k.plaque('metal', ROUILLE, P, 1.7, 0, 0, 0); bx(k, 'lisse', RF, 1.9, .07, 1.5, .1, 2.2, 0);
  for (const v of [-1, 1]) { for (const x of [-1.05, 1.05]) { bx(k, 'metal', CH, 1.4, .6, .45, x, 0, v * .66); for (let i = 0; i < 7; i++) bx(k, 'lisse', '#57504a', .07, .62, .47, x - .6 + i * .2, -.01, v * .66); } for (let i = 0; i < 5; i++) bx(k, 'metal', i % 2 ? RC : RF, .5, .32, .03, -1.0 + i * .55, .95 + (i % 2) * .4, v * .855); for (const y of [.75, 1.3, 1.85]) bx(k, 'metal', RF, 2.9, .05, .03, -.05 + (y - 1.3) * -.3, y, v * .86); bx(k, 'lisse', '#2a2420', 2.2, .06, .03, .1, 1.62, v * .86); }
  k.pousse(-1.23, 1.88, 0, 0, 1, 0, .83); bx(k, 'lisse', '#1a1614', .5, .05, 1.5, 0, 0, 0); k.tire(); lum(k, 1.8, () => { for (const z of [-.5, 0, .5]) perle(k, 'lumineux', '#ffe08a', .05, -1.8, .95, z); });
  /* la porte ouverte sur le flanc et sa rampe */
  bx(k, 'lisse', '#1a1412', .9, .7, .03, .3, .58, .86); k.pousse(.3, .58, .87, 0, 1, .78); bx(k, 'metal', RC, .9, .04, .82, 0, 0, .41); k.tire(); k.tire();
  /* les droïdes à vendre, alignés devant */
  const o = T.ici(k); acteur(T, o, { x: -1.15, z: 2.15, ry: .15 }, z6po());
  const r = T.piece(o, q => r2(q, false), { x: -.4, z: 2.3, s: .95 }), t2 = T.piece(r, q => teteR2(q, 0), { y: .51 });
  T.piece(o, q => { q.cyl('lisse', BLANC, .15, .15, .34, 14, 0, .17, 0); q.cyl('lisse', '#c0302a', .14, .155, .16, 14, 0, .51, 0); bx(q, 'lisse', '#c0302a', .1, .12, .03, 0, .3, .145); for (const v of [-1, 1]) { barre(q, 'lisse', BLANC, [v * .18, .44, 0], [v * .19, .06, .02], .07); bx(q, 'lisse', BLANC, .09, .06, .18, v * .19, 0, .02); } perle(q, 'lisse', '#121218', .03, 0, .6, .12); }, { x: .35, z: 2.25, ry: -.1 });
  fumee(o, .35, .72, 2.25, { couleur: '#5a5450', taille: .16, monte: .7, n: 6, opacite: .45, vent: .2 });
  T.piece(o, q => { bx(q, 'lisse', '#5f6358', .34, .36, .3, 0, .14, 0); bx(q, 'lisse', '#3a3e38', .36, .04, .32, 0, .5, 0); for (const v of [-1, 1]) { barre(q, 'lisse', '#2a2c28', [v * .1, .16, 0], [v * .1, 0, 0], .05); bx(q, 'lisse', '#2a2c28', .1, .03, .14, v * .1, 0, .02); } lum(q, 2, () => perle(q, 'lumineux', '#7aff9a', .025, .1, .4, .16)); }, { x: 1.05, z: 2.2, ry: -.3 });
  /* les marchands */
  const J = [[-1.85, 1.7, .5], [-.8, 2.85, .1], [.0, 2.85, -.2], [1.75, 1.7, -.6], [.95, 1.55, PI]].map(([x, z, ry], i) => T.piece(o, q => jawa(q, ['#6a4a32', '#5a3e2a', '#7a5638', '#634530', '#6e4c34'][i]), { x, z, ry }));
  T.anime(t => { t2.rotation.y = .9 * sin(t * .8); J.forEach((j, i) => { j.position.y = .03 * Math.abs(sin(t * 3 + i)); j.rotation.z = .08 * sin(t * 2.2 + i * 1.7); }); });
}
