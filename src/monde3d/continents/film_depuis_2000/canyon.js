/* LE CANYON ROUGE DE « 127 HEURES » : une fente étroite entre deux parois de grès en strates ; à son entrée, un rocher s'est coincé et retient le bras du randonneur.
   De l'autre main il fait de grands signes, sa petite caméra posée devant lui le filme ; un corbeau tourne au-dessus. Plus loin, une arche de pierre dit l'Utah. Repère : l'entrée de la fente, ouverte vers +z. */
import { PI, sin, cos, bx, barre, perle, acteur, ROC1, ROC2, ROC3, NOIRS } from './communs.js';
import { butte } from '../film_western_guerre/communs.js';
export function canyon(k, T) {
  const n = T.ici(k);
  /* les deux parois : deux buttes de grès en strates, étirées vers le joueur, entre lesquelles court la fente */
  for (const v of [-1, 1]) k.dans(v * .74, 0, -.2, v * .12, 1, () => butte(k, { r: .9, h: 1.55, hp: .25, pied: 1.12, sx: .58, sz: 1.75, g: v > 0 ? 3 : 7, n: 7 }));
  /* le rocher coincé, le randonneur dessous, bras droit pris */
  k.roc('roche', ROC3, .36, 0, 1.08, 1.05, 5, { sy: .75, sx: 1.1 }); k.roc('roche', '#b9603f', .2, -.1, .05, -.3, 2);
  const a = acteur(T, n, { x: .02, y: 0, z: .98, ry: .25, s: .8 }, { haut: '#4f93d6', bas: '#a8946a', p: 2, ch: 1, d: [[.17, .8, .02], [.12, 1.1, .02]], plus: (q, o) => { bx(q, 'lisse', '#2a5aa0', .24, .32, .12, 0, .38, -.15); q.cyl('lisse', '#2a2a30', .03, .03, .02, 8, 0, o.T + .1, .1, { rx: PI / 2 }); barre(q, 'lisse', '#2a2a30', [-.13, o.T + .06, 0], [.13, o.T + .06, 0], .025); } }, 'g');
  bx(k, 'lisse', '#a8846a', .26, .14, .2, .02, 0, 1.75); k.dans(.02, .14, 1.75, PI + .2, 1, () => { bx(k, 'lisse', NOIRS, .1, .08, .16, 0, 0, 0); k.cyl('lisse', '#3a3a48', .03, .03, .06, 8, 0, .04, .1, { rx: PI / 2 }); perle(k, 'lumineux', '#ff3a2a', .012, .03, .07, -.04); });
  /* l'arche de pierre et deux cheminées de fée */
  k.dans(2.2, -.05, -.5, -.2, .9, () => { k.tube('roche', ROC2, [[-.5, -.1, 0], [-.48, .55, 0], [-.3, 1.05, 0], [.05, 1.25, 0], [.42, 1.0, 0], [.55, .5, 0], [.52, -.1, 0]], .21, 18, 7); k.roc('roche', ROC1, .36, -.5, .05, 0, 4, { sy: .5 }); k.roc('roche', ROC3, .3, .55, .05, .05, 6, { sy: .5 }); });
  for (const [x, z, h] of [[2.7, .9, 1.0], [1.6, 1.45, .65]]) { k.cyl('roche', ROC1, .16, .22, h, 9, x, 0, z); k.boule('roche', '#e8a070', .26, x, h + .04, z, { n: 9, sy: .4 }); }
  /* son bras libre s'agite ; le corbeau plane en rond */
  const c = T.piece(n, q => { q.boule('lisse', NOIRS, .09, 0, 0, 0, { n: 8, sz: 1.8 }); q.cone('lisse', '#3a3a3a', .03, .08, 5, 0, 0, .16, { rx: PI / 2 }); for (const s of [-1, 1]) q.plaque('lisse', NOIRS, [[0, -.07], [s * .32, -.02], [s * .26, .05], [0, .06]], .015, 0, 0, 0, { rx: PI / 2 }); });
  T.anime(t => { a.g.rotation.set(-2.4 + .5 * sin(t * 4), 0, -.3 + .3 * sin(t * 2)); const u = t * .45; c.position.set(.2 + 1.6 * cos(u), 2.5 + .15 * sin(t), .2 + 1.2 * sin(u)); c.rotation.set(0, -u, -.35); });
}
