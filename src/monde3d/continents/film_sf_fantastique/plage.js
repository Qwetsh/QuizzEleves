/* LA PLAGE DE LA FIN : une statue immense, couronne à rayons et flambeau levé, ensevelie jusqu'à la poitrine au bord de l'eau. Un homme à terre tape du poing sur le sable ;
   un cheval attend, et un grand singe en tunique de cuir passe à cheval sur la dune. Repères : statue() au ras du sable ; cavalier() au milieu de sa ronde. */
import { PI, TAU, sin, cos, abs, barre, nappe, acteur, equipier, primate, cheval, jambe, CUIVRE, CUIVREF, SABLE } from './communs.js';
export function statue(k, T) {
  k.pousse(0, -.12, 0, 0, 1.22, -.1, -.24); const M = 'platre', c = CUIVRE, f = CUIVREF;
  /* buste drapé, plis profonds */
  k.add(M, nappe((u, v) => { const a = u * TAU, y = -1.0 + 2.25 * v, s = v > .86 ? 1 - ((v - .86) / .14) ** 2 * .72 : 1, r = (.56 - .1 * v) * s * (1 + .09 * abs(sin(a * 7 + v * 2.4)) + .03 * sin(a * 3)); return [cos(a) * r, y, sin(a) * r * .74]; }, 96, 18), c);
  k.tore(M, f, .27, .055, 0, 1.2, .02, { rx: PI / 2 + .25, sy: .8, n: 22 });
  /* cou, visage serein, chevelure */
  k.cyl(M, c, .13, .17, .3, 14, 0, 1.18, 0); k.boule(M, c, .27, 0, 1.64, .02, { n: 20, sy: 1.22 }); for (const v of [-1, 1]) { k.boule(M, f, .055, v * .1, 1.68, .245, { n: 8, sy: .55 }); barre(k, M, c, [v * .04, 1.76, .27], [v * .17, 1.75, .22], .035); k.boule(M, f, .12, v * .23, 1.62, -.06, { n: 9, sy: 1.9 }); } barre(k, M, c, [0, 1.74, .27], [0, 1.585, .325], .045, 6, .07); for (const v of [-1, 1]) barre(k, M, f, [0, 1.5, .285], [v * .075, 1.51, .265], .034); k.boule(M, c, .075, 0, 1.4, .19, { n: 8, sx: 1.3 }); k.boule(M, f, .2, 0, 1.62, -.22, { n: 10 });
  /* couronne et ses sept rayons */
  k.tore(M, c, .285, .05, 0, 1.83, .0, { rx: PI / 2 + .15, n: 26 }); k.tour(M, c, [[.27, 1.8], [.31, 1.98], [.27, 1.98]], 24); for (let i = 0; i < 7; i++) { const a = (i - 3) / 3 * 1.35; k.pousse(sin(a) * .27, 1.94, cos(a) * .12, 0, 1, .12, -a); k.cone(M, c, .055, .62, 5, 0, 0, 0); k.tire(); }
  /* bras levé, flambeau doré */
  k.boule(M, c, .19, -.38, 1.12, 0, { n: 12 }); barre(k, M, c, [-.38, 1.1, 0], [-.6, 1.68, .06], .3, 10, .22); barre(k, M, c, [-.6, 1.68, .06], [-.56, 2.24, .08], .22, 10, .15); k.boule(M, c, .1, -.56, 2.28, .08, { n: 10 }); k.tour(M, f, [[.045, 2.12], [.06, 2.4], [.16, 2.5], [.19, 2.56], [.19, 2.62], [.12, 2.62]], 14, -.56, 0, .08); k.tour('dore', '#ffc24a', [[.1, 2.62], [.17, 2.74], [.12, 2.92], [.04, 3.08], [0, 3.16]], 10, -.56, 0, .08);
  /* la tablette, serrée contre elle, à demi mangée par le sable */
  k.boule(M, c, .17, .4, 1.08, .02, { n: 12 }); barre(k, M, c, [.42, 1.05, .04], [.56, .56, .28], .26, 9, .2); k.pousse(.5, .1, .4, .5, 1, -.1, -.2); k.boite(M, f, .5, .85, .1); k.tire(); k.tire();
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; k.boule('platre', i % 2 ? SABLE : '#eaa671', .34 + .08 * sin(i * 3), .1 + cos(a) * .72, -.06, sin(a) * .62, { n: 9, sy: .42, sx: 1.5, sz: 1.3 }); }
  /* éclats tombés */
  for (const [x, z, r] of [[1.25, .7, .2], [1.6, .2, .14], [-1.25, .55, .16]]) k.roc(M, f, r, x, .05, z, x * 7 + 9);
  /* l'homme à terre, poings sur le sable ; elle, debout, ne comprend pas */
  const R = T.ici(k), H = acteur(T, R, { x: 1.35, y: -.2, z: 1.55, ry: -2.7 }, { haut: '#4f3a5e', bas: '#5e3524', ch: 1, p: 0, assis: true, pieds: '#d99a6c' }, 'gd'), F = T.piece(R, q => equipier(q, 0, 0, 0, 0, { haut: '#8a3f4a', robe: true, coupe: 'long', ch: 0, p: 5, g: 'bouche', d: 'bas', pieds: '#d99a6c' }), { x: 2.15, z: 1.25, ry: -2.2 });
  T.anime(t => { const a = Math.max(0, sin(t * 3.2)) ** .6, b = Math.max(0, sin(t * 3.2 + PI)) ** .6; H.corps.rotation.x = .5 + .1 * sin(t * 3.2); H.g.rotation.x = -.5 - 1.7 * a; H.d.rotation.x = -.5 - 1.7 * b; F.rotation.z = .04 * sin(t * 1.1); F.rotation.y = -2.2 + .2 * sin(t * .5); });
}
export function cavalier(k, T, H, X, Z) {
  const c = '#6a4436', C = T.piece(null, q => { cheval(q, { c, jambes: false }); q.dans(0, 1.02, -.02, 0, .92, () => primate(q, { c: '#8a5a3e', cuir: '#e6bd92', habit: '#2f8f6a', assis: true, bras: [[[.27, .52, .16], [.12, .46, .4]], [[.32, .7, .1], [.3, .98, .2]]] })); barre(q, 'lisse', '#2a2431', [.28, 1.5, .1], [.28, 2.45, .3], .035, 6); }, { graine: 8 }), J = [[-.15, -.42, 0], [.15, -.42, PI], [-.15, .4, PI / 2 + PI], [.15, .4, PI / 2]].map(([x, z, d]) => [T.piece(C, q => jambe(q, c, 0, 0, 0), { x, y: .86, z }), d]); void k;
  T.anime(t => { const a = t * .2, x = X + 1.35 * sin(a), z = Z + .62 * cos(a), dx = 1.35 * cos(a), dz = -.62 * sin(a); C.position.set(x, H(x, z) + .02 * abs(sin(t * 4)) - .03, z); C.rotation.set(0, Math.atan2(dx, dz), 0); C.scale.setScalar(.9); for (const [o, d] of J) o.rotation.x = .38 * sin(t * 4 + d); });
}
