/* L'AUDITION SOUS LA DOUCHE : sur une petite scène noire, la danseuse aux boucles folles, justaucorps et jambières, est assise à califourchon sur une chaise de bois ; elle se renverse en arrière
   et tire la chaînette : une cascade d'eau lui tombe dessus et éclabousse le plancher, sous le projecteur. Repère : le milieu de la scène. */
import { PI, sin, cos, bx, barre, perle, lum, acteur, phase } from './communs.js';
export function flashdance(k, T) {
  const n = T.ici(k);
  k.boite('bois', '#2a2228', 1.7, .14, 1.3, 0, 0, 0); k.boite('lisse', '#4a3a44', 1.74, .03, 1.34, 0, .14, 0);
  barre(k, 'metal', '#2a2a30', [-.75, .14, -.6], [-.75, 2.3, -.6], .05); barre(k, 'metal', '#2a2a30', [-.75, 2.3, -.6], [.1, 2.3, -.1], .04); k.cyl('metal', '#c8ccd4', .07, .12, .12, 10, .1, 2.16, -.1);
  barre(k, 'metal', '#c8ccd4', [.1, 2.16, -.1], [.18, 1.6, -.05], .008); perle(k, 'metal', '#c8ccd4', .02, .18, 1.6, -.05);
  /* la chaise, la danseuse renversée en arrière, bras tendu vers la chaînette */
  k.dans(0, .17, 0, 0, 1, () => { for (const [x, z] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) barre(k, 'bois', '#8a5a3a', [x, 0, z], [x, .42, z], .035); bx(k, 'bois', '#8a5a3a', .42, .04, .42, 0, .42, 0); for (const x of [-.18, .18]) barre(k, 'bois', '#8a5a3a', [x, .42, -.2], [x, .9, -.22], .035); bx(k, 'bois', '#8a5a3a', .42, .14, .03, 0, .72, -.21); });
  const f = acteur(T, n, { y: .36, z: .02, s: 1.05 }, { haut: '#3a3a44', bas: '#3a3a44', p: 2, ch: 6, coupe: 'boucles', pieds: '#e8dcc8', assis: true, plus: (q, o) => { for (const v of [-1, 1]) q.cyl('tissu', '#c8a0b8', .075, .075, .16, 8, v * .07, .1, .26); } }, 'gd');
  T.anime(t => { const u = phase(t, 5), r = Math.min(1, u * 4) * (1 - Math.max(0, (u - .85) / .15)); f.corps.rotation.x = -.5 * r; f.d.rotation.set(-2.6 * r, 0, .3); f.g.rotation.set(-.4, 0, -.9 * r - .2); });
  /* la cascade d'eau, les éclaboussures */
  const E = T.piece(n, q => { for (let i = 0; i < 9; i++) barre(q, 'lumineux', i % 2 ? '#bfe8ff' : '#8fd0ff', [.05 * cos(i * 2.4), 0, .05 * sin(i * 2.4)], [.12 * cos(i * 2.4), -1.15, .12 * sin(i * 2.4)], .014); }, { x: .1, y: 2.1, z: -.1, eclat: 1.3 });
  const G = [0, 1, 2, 3, 4, 5].map(i => T.piece(n, q => perle(q, 'lumineux', '#cfefff', .03), { eclat: 1.4 }));
  T.anime(t => { const u = phase(t, 5), on = u > .3 && u < .85; E.scale.set(1, on ? 1 : .001, 1); G.forEach((g, i) => { const v = phase(t, .7, i / 6), a = i * 1.05; g.position.set(.1 + cos(a) * .5 * v, .2 + .5 * v * (1 - v) * 2, -.1 + sin(a) * .5 * v); g.scale.setScalar(on ? 1 : .001); }); });
  lum(k, 1.6, q => q.cyl('lumineux', '#fff2c8', .1, .1, .03, 10, .7, .16, .55));
}
