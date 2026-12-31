/* LE MONT VENTEUX : au sommet de la colline, le cercle de pierres de la tour en ruine ; cinq spectres noirs encapuchonnés, épées levées, se referment sur le porteur de l'Anneau tombé à terre,
   qui clignote, à moitié invisible. Le rôdeur accourt en faisant tournoyer une torche. Repère : pied de la colline, au centre. */
import { PI, TAU, sin, cos, bx, barre, lum, acteur, HEROS, capuche, flammes, BRAISE, SUIE, SUIE2 } from './communs.js';
export const SOMMET = .82;
const spectre = (q) => { q.tour('tissu', SUIE, [[.3, 0], [.25, .3], [.19, .7], [.16, .92], [.09, 1.04]], 10); capuche(q, 1.14); for (const v of [-1, 1]) barre(q, 'tissu', SUIE2, [v * .15, .95, 0], [v * .22, .7, .22], .085, 6); barre(q, 'metal', '#c9ccd6', [.22, .68, .25], [.26, 1.25, .55], .025, 4); };
export function venteux(k, T) {
  k.boule('roche', '#7d776c', 1.7, 0, -.6, 0, { n: 18, sy: .84 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; k.roc('roche', '#6a645a', .3, cos(a) * 1.45, .05, sin(a) * 1.35, i); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, h = [.7, .45, 0, .25, .6, .8, .3, 0, .5, .65, .2, 0, .75, .4, .55, .3][i]; if (!h) continue; k.boite('pierre', i % 2 ? '#a39c8c' : '#8e887a', .3, h, .24, cos(a) * .95, SOMMET - .12, sin(a) * .95, -a + PI / 2); }
  for (const [x, z, a] of [[1.1, .7, .5], [-1.0, .9, 1.2]]) bx(k, 'pierre', '#8e887a', .4, .2, .24, x, SOMMET - .2, z, a, .3);
  /* le hobbit à terre, l'épée tendue, qui clignote quand il passe l'anneau */
  const R = T.ici(k), F = acteur(T, R, { y: SOMMET - .05, z: .05, ry: PI * .15, s: HEROS.frodon[0] }, { ...HEROS.frodon[1], assis: true }, 'gd'); F.d.rotation.set(-1.6, 0, .2); F.g.rotation.set(-.5, 0, -.8);
  const S = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU + .6; return [T.piece(R, spectre, { x: cos(a) * .75, y: SOMMET - .1, z: sin(a) * .75, ry: -a - PI / 2 }), a]; });
  const A = acteur(T, R, { x: 1.3, y: 0, z: 1.05, ry: -PI * .7, s: HEROS.aragorn[0] }, HEROS.aragorn[1], 'gd'), Fl = T.piece(A.d, q => { barre(q, 'bois', '#5a3a22', [.05, -.4, .06], [.05, .1, .06], .03); lum(q, 2.6, r => r.dans(.05, .1, .06, 0, 1, () => flammes(r, .1, 5, BRAISE))); });
  T.anime(t => { const u = .5 + .5 * sin(t * .8); S.forEach(([o, a], i) => { const r = .62 + .2 * u + .04 * sin(t * 3 + i); o.position.set(cos(a) * r, SOMMET - .1 + .04 * sin(t * 2 + i), sin(a) * r); o.rotation.x = -.15 * u; }); F.corps.scale.setScalar(HEROS.frodon[0] * (sin(t * 1.7) > .6 ? .001 : 1)); A.d.rotation.set(-2.4 + .5 * sin(t * 4), 0, .2); A.g.rotation.set(-1.0, 0, -.3); A.corps.position.y = .03 * Math.abs(sin(t * 6)); Fl.rotation.z = .3 * sin(t * 4); });
}
