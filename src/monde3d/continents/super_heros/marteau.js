/* LE MARTEAU QUE PERSONNE NE SOULÈVE : au fond du cratère de sable, le marteau du dieu du tonnerre, manche dressé ; un gros costaud tire dessus de toutes ses forces,
   penché en arrière, pendant que la file d'attente patiente sur le bord du cratère ; une camionnette, corde tendue jusqu'au manche, fait patiner ses roues. Rien ne bouge. */
import { PI, sin, bx, barre, perle, corde, ligne, acteur, equipier } from './communs.js';
const mjolnir = q => { q.boite('metal', '#8a92a2', .56, .32, .34, 0, 0, 0); for (const v of [-1, 1]) bx(q, 'metal', '#a8b0c0', .03, .34, .36, v * .265, -.01, 0); barre(q, 'lisse', '#6a4a30', [0, .3, 0], [0, .95, 0], .07, 8); for (let i = 0; i < 6; i++) q.tore('tissu', '#4a2e1e', .04, .012, 0, .38 + i * .1, 0, { rx: PI / 2 + .3, n: 8 }); q.cyl('metal', '#8a92a2', .05, .045, .06, 8, 0, .95, 0); q.tore('tissu', '#4a2e1e', .07, .012, 0, 1.06, 0, { n: 10 }); };
const camionnette = q => { q.boite('laque', '#d8682a', .7, .4, .7, .45, .18, 0); q.boite('laque', '#d8682a', .5, .3, .68, .45, .55, 0); bx(q, 'lisse', '#b8d8f0', .03, .22, .6, .7, .6, 0); q.boite('laque', '#d8682a', .8, .32, .7, -.3, .18, 0); bx(q, 'lisse', '#c8562a', .8, .06, .72, -.3, .5, 0);
  for (const x of [-.45, .45]) for (const v of [-1, 1]) q.cyl('lisse', '#1c1c22', .16, .16, .1, 10, x, .11, v * .36, { rx: PI / 2 }); bx(q, 'metal', '#9aa0b0', .1, .06, .08, -.74, .14, 0); };
export function marteau(k, T, sol) {
  k.dans(0, sol(0, 0) - .08, 0, .3, 1, () => mjolnir(k));
  const n = T.ici(k), y0 = sol(-.55, 0);
  /* le costaud qui tire */
  const C = acteur(T, n, { x: -.55, y: y0, ry: PI / 2, s: 1.25 }, { haut: '#e8e0d0', bas: '#3a5a8a', p: 3, ch: 3, pieds: '#4a3a2a', pas: .18, plus: (q, a) => { q.tour('lisse', '#b87c58', [[.03, .62], [.13, .66], [.12, .74], [.04, .78]], 10); } }, 'gd');
  T.anime(t => { const e = .5 + .5 * sin(t * 9); C.corps.rotation.x = -.42 - .06 * e; C.corps.position.y = y0 + .02 * e; C.g.rotation.set(-1.25 - .05 * e, 0, .15); C.d.rotation.set(-1.25 - .05 * e, 0, -.15); });
  /* la file d'attente, sur le bord */
  const L = [[-2.0, -.35, { haut: '#2a2a3a', veste: '#2a2a3a', noeud: '#c8262a', p: 0 }], [-2.55, -.2, { haut: '#f0c030', coiffe: 'casquette', cc: '#c8262a', p: 1, s: .75 }], [-3.05, 0, { haut: '#6a9a3a', robe: true, coupe: 'chignon', p: 2 }], [-3.5, .25, { haut: '#e86a2a', coiffe: 'chapeau', cc: '#8a5a2a', p: 4 }], [-3.9, .55, { haut: '#3a8ad8', coupe: 'boucles', p: 5, g: 'hanche', d: 'bouche' }]];
  for (const [x, z, o] of L) equipier(k, x, sol(x, z), z, PI / 2 - .2, { ch: x * 3 | 0, g: 'hanche', d: 'hanche', ...o, s: (o.s || 1) * 1.15 });
  /* la camionnette, corde tendue */
  const V = T.piece(n, camionnette, { x: 2.5, y: sol(2.5, -.5), z: -.5, ry: -.15, s: 1.15 });
  ligne(k, 'tissu', '#d8c89a', [[0, sol(0, 0) + .9, 0], [1.5, sol(1.5, -.4) + .5, -.4], [1.62, sol(2.5, -.5) + .18, -.4]], .03, 4);
  T.anime(t => { V.position.y = sol(2.5, -.5) + .02 * Math.abs(sin(t * 25)); V.rotation.z = .02 * sin(t * 31); });
}
