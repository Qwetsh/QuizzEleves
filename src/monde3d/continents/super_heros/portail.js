/* LE PORTAIL DU SORCIER : debout dans l'herbe, le sorcier en robe bleue et cape rouge au grand col trace de ses mains un cercle d'étincelles orange qui tourne ;
   à travers, on aperçoit un autre ciel. Deux petits boucliers de runes dorées flottent devant ses paumes. */
import { PI, TAU, sin, cos, barre, perle, lum, acteur, cape } from './communs.js';
const anneau = (q, R, n, c, e) => lum(q, e, r => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + .6) / n * TAU; barre(r, 'lumineux', c[i % c.length], [cos(a) * R, sin(a) * R, 0], [cos(b) * R * 1.04, sin(b) * R * 1.04, 0], R > .5 ? .09 : .04, 3); } });
export function portail(k, T) {
  k.cyl('lisse', '#2a3a8a', .82, .82, .02, 28, 0, 1.0, -.02, { rx: PI / 2 }); lum(k, 1.3, q => { q.cyl('lumineux', '#7ab8ff', .6, .6, .02, 24, 0, 1.0, -.01, { rx: PI / 2 }); for (let i = 0; i < 9; i++) perle(q, 'lumineux', '#ffffff', .025, cos(i * 2.4) * .45 * (.3 + i / 12), 1.0 + sin(i * 2.4) * .45 * (.3 + i / 12), .01); });
  const n = T.ici(k), R = [0, 1].map(j => T.piece(n, q => anneau(q, .9 + j * .07, 30, ['#ff8a1a', '#ffc04a', '#ff6a0a'], 3), { y: 1.0, rz: j }));
  const S = acteur(T, n, { x: 1.15, z: .25, ry: -.7, s: 1.35 }, { haut: '#2a3a7a', bas: '#2a3a7a', veste: '#3a4a9a', chev: '#2a2024', ch: 3, pieds: '#3a2a20', plus: (q, a) => { cape(q, '#c8262a', { vent: .3, l: .72, w: .36, evase: .8 }); q.cyl('lisse', '#c8262a', .17, .12, .12, 12, 0, .72, -.02); perle(q, 'dore', '#e8c04a', .035, 0, .66, .11); perle(q, 'lisse', '#c9c2bd', .03, .07, a.T + .07, .1); } }, 'gd');
  S.g.rotation.set(-1.5, 0, -.45); S.d.rotation.set(-1.45, 0, .2);
  for (const [B, v] of [[S.g, -1], [S.d, 1]]) T.piece(B, q => anneau(q, .1, 10, ['#ffc04a', '#ff8a1a'], 2.6), { x: v * .05, y: -.44, z: .08, rx: PI / 2 });
  T.anime(t => { R[0].rotation.z = t * 1.6; R[1].rotation.z = -t * 1.1; S.corps.rotation.y = -.7 + .06 * sin(t * 1.3); });
}
