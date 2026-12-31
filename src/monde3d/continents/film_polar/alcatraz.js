/* L'ÉVADÉ D'ALCATRAZ : au milieu de la baie, le rocher-prison, son long bloc cellulaire aux fenêtres grillagées, son phare allumé et sa citerne sur pilotis ; trois évadés pagaient autour sur un radeau d'imperméables.
   Sur la rive, la cellule ouverte comme une maison de poupée : derrière les barreaux, une fausse tête en papier mâché dort sur l'oreiller, et la grille d'aération est descellée. */
import { PI, sin, cos, bx, barre, perle, lum, equipier, acteur } from './communs.js';
const BETON = '#d8ccb0', ROC = '#7a7088';
/* Le rocher, dont l'origine est à fleur d'eau ; rend la lanterne du phare dans le repère du rocher */
export function alcatraz(k, T) {
  for (const [x, z, r, sy] of [[0, 0, 1.25, .9], [-.9, .25, .8, .7], [.95, -.2, .85, .8], [.2, .6, .7, .6], [-.3, -.55, .75, .7], [1.4, .45, .5, .5], [-1.5, -.3, .5, .5]]) k.roc('pierre', ROC, r, x, -.25, z, x * 3 + 1, { sy, sx: 1.2 }); k.boite('pierre', '#8a8296', 2.6, .3, 1.2, 0, .5, 0);
  k.dans(-.1, .8, -.05, 0, 1, () => { k.boite('platre', BETON, 2.0, .82, .7, 0, 0, 0); k.boite('planches', '#6a6478', 2.06, .06, .76, 0, .82, 0); k.boite('platre', '#e4dac0', .8, .26, .52, -.15, .86, 0); k.boite('planches', '#6a6478', .86, .05, .58, -.15, 1.12, 0); bx(k, 'lisse', '#bfb498', 2.04, .05, .74, 0, .4, 0);
    for (const v of [-1, 1]) for (const y of [.08, .48]) for (let i = 0; i < 9; i++) { const x = -.84 + i * .21; bx(k, 'lisse', '#262634', .1, .26, .02, x, y, v * .355); if ((i * 5 + (y > .3 ? 3 : 0) + v) % 7 === 0) lum(k, 1.3, q => bx(q, 'lumineux', '#ffd27a', .08, .22, .02, x, y + .02, v * .357)); for (const d of [-.025, .025]) bx(k, 'metal', '#8a8a96', .012, .26, .025, x + d, y, v * .362); } });
  k.dans(.85, .8, .35, 0, 1, () => { k.tour('platre', '#f4f0e6', [[.15, 0], [.11, 1.2], [.15, 1.22], [.15, 1.25]], 12); lum(k, 2.4, q => q.cyl('lumineux', '#fff0b0', .1, .1, .18, 10, 0, 1.25, 0)); for (const y of [1.24, 1.42]) k.cyl('metal', '#2a2a32', .13, .13, .025, 10, 0, y, 0); k.cone('metal', '#2a2a32', .15, .16, 10, 0, 1.44, 0); });
  k.dans(1.05, .8, -.4, 0, 1, () => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) barre(k, 'metal', '#4a4a56', [a * .12, 0, b * .12], [a * .1, .6, b * .1], .03); k.boite('platre', '#d8ccb0', .3, .22, .3, 0, .6, 0); lum(k, 1.2, q => bx(q, 'lumineux', '#ffd27a', .2, .08, .31, 0, .7, 0)); k.prisme('planches', '#6a6478', .36, .14, .36, 0, .82, 0); });
  k.dans(-.9, .8, .3, 0, 1, () => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) barre(k, 'metal', '#6a6a76', [a * .14, 0, b * .14], [a * .1, .55, b * .1], .03); k.cyl('metal', '#c9c4cf', .17, .17, .26, 12, 0, .55, 0); k.cone('metal', '#9a96a2', .18, .1, 12, 0, .81, 0); });
  /* le radeau des trois évadés, qui fait le tour du rocher */
  const R = T.ici(k), radeau = T.piece(R, q => { q.boule('lisse', '#d8b43a', .42, 0, .05, 0, { n: 12, sy: .22, sx: 1.5 }); q.tore('lisse', '#3a3a2a', .4, .07, 0, .08, 0, { rx: PI / 2, sx: 1.45, n: 18 }); for (const [x, c] of [[-.3, '#3a4a6a'], [0, '#4a4a5a'], [.3, '#3a4a6a']]) equipier(q, x, .02, 0, PI / 2, { s: .7, assis: true, haut: c, bas: '#2a2a36', p: 1, ch: 3, coiffe: 'casquette', cc: '#2a2a3a', d: 'devant', g: 'devant' }); barre(q, 'bois', '#7a5a3a', [.3, .45, -.4], [.4, .3, .4], .03); });
  T.anime(t => { const a = t * .16; radeau.position.set(cos(a) * 2.2, .04 + .03 * sin(t * 2.2), sin(a) * 1.75); radeau.rotation.y = -a; radeau.rotation.z = .05 * sin(t * 1.7); });
  return [.85, 2.14, .35];
}
/* La cellule ouverte sur la rive, face à +z */
export function cellule(k) {
  bx(k, 'pierre', '#8a8a9a', 1.5, .1, 1.2, 0, 0, 0); bx(k, 'platre', '#9a9cac', 1.5, 1.35, .1, 0, .1, -.55); for (const v of [-1, 1]) bx(k, 'platre', '#8a8c9e', .1, 1.35, 1.2, v * .7, .1, 0);
  for (let i = 0; i < 11; i++) barre(k, 'metal', '#3a3a46', [-.62 + i * .124, .1, .58], [-.62 + i * .124, 1.45, .58], .035, 6); for (const y of [.12, .8, 1.4]) bx(k, 'metal', '#3a3a46', 1.4, .05, .05, 0, y, .58);
  k.dans(-.2, .1, -.15, 0, 1, () => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(k, 'metal', '#5a5a66', .04, .34, .04, a * .48, 0, b * .18); bx(k, 'tissu', '#6a6a5a', 1.0, .1, .44, 0, .3, 0); k.boule('tissu', '#5a6a5a', .2, .12, .42, 0, { n: 10, sx: 1.9, sy: .45 }); k.boule('tissu', '#f4f0e6', .13, -.36, .44, 0, { n: 9, sy: .45, sz: 1.3 });
    k.boule('lisse', '#e8b48c', .12, -.36, .55, .0, { n: 12 }); k.boule('lisse', '#6a4a30', .125, -.38, .6, -.01, { n: 10, sy: .7 }); for (const v of [-1, 1]) bx(k, 'lisse', '#2a1e1e', .015, .01, .04, -.25, .58, v * .045); bx(k, 'lisse', '#b8524a', .01, .015, .05, -.245, .52, 0); });
  bx(k, 'lisse', '#121118', .3, .24, .02, .4, .14, -.49); k.dans(.6, .1, -.3, .5, 1, () => { bx(k, 'metal', '#6a6a78', .3, .24, .02, 0, 0, 0, 0, -1.2); for (let i = 0; i < 4; i++) bx(k, 'lisse', '#3a3a46', .26, .015, .03, 0, .03 + i * .06, .02, 0, -1.2); }); barre(k, 'metal', '#d8dbe4', [.25, .11, -.25], [.45, .11, -.18], .02); k.boule('metal', '#d8dbe4', .03, .46, .11, -.18, { sy: .4 });
}
