/* LE PONT DE KHAZAD-DÛM : un gouffre creusé dans le sol devant la route, ses parois tombent jusqu'à une mer de feu qui rougeoie et fume ; des piliers des nains, taillés et chapiteautés, en sortent.
   Un pont de pierre étroit, sans parapet, l'enjambe. Au milieu, le magicien gris, bâton levé et épée au poing, barre le passage : « Vous ne passerez pas ! ».
   En face, le Balrog : grande silhouette d'ombre et de braise aux cornes recourbées, crinière de flammes, ailes d'ombre déployées, fouet de feu qui claque. Repère : milieu du gouffre au niveau du sol ; le pont suit x. */
import { PI, TAU, sin, cos, abs, barre, perle, lum, acteur, HEROS, fuseau, etoffe, baton, epee, flammes, LAVE, BRAISE, hasard } from './communs.js';
import { fumee } from '../../socle/index.js';
const CORPS = '#2a1814', CORPS2 = '#3a201a', AILE = '#1c1416';
/* Le Balrog, tourné vers +z, 2,3 de haut ; renvoie ses pièces animées */
function balrog(T, R, pos) {
  const B = T.piece(R, q => {
    for (const v of [-1, 1]) { fuseau(q, 'lisse', CORPS, [[v * .2, 1.0, -.05, .17, .2], [v * .32, .6, .14, .13, .14], [v * .3, .3, .02, .1, .11], [v * .3, .06, .05, .09, .07], [v * .3, 0, .2, .08, .05]], { n: 9 }); lum(q, 2.2, r => { barre(r, 'lumineux', LAVE, [v * .27, .75, .12], [v * .33, .45, .19], .03, 0, .02); barre(r, 'lumineux', BRAISE, [v * .29, .32, .1], [v * .3, .12, .12], .025, 0, .02); }); }
    fuseau(q, 'lisse', CORPS2, [[0, .85, -.06, .26, .2], [0, 1.15, 0, .3, .24], [0, 1.5, .12, .42, .3], [0, 1.78, .22, .3, .22], [0, 1.92, .34, .14, .12]], { n: 11 });
    fuseau(q, 'lisse', CORPS, [[0, 1.9, .3, .17, .17], [0, 1.92, .46, .15, .14], [0, 1.86, .62, .1, .09], [0, 1.82, .7, .06, .05]], { n: 9 });
    for (const v of [-1, 1]) { fuseau(q, 'lisse', '#151012', [[v * .1, 2.0, .38, .06], [v * .3, 2.12, .3, .05], [v * .48, 2.05, .1, .04], [v * .55, 2.18, -.12, .025], [v * .5, 2.36, -.22, .01]], { n: 6 }); lum(q, 3, r => perle(r, 'lumineux', '#ffd040', .035, v * .07, 1.95, .6)); }
    lum(q, 2.4, r => { r.boule('lumineux', LAVE, .05, 0, 1.8, .74, { n: 6 }); const h = hasard(9); for (let i = 0; i < 14; i++) { const a = h(-1.2, 1.2), y = h(1.55, 2.05); r.cone('lumineux', i % 3 ? LAVE : BRAISE, .07, h(.25, .5), 5, sin(a) * .18, y, .2 - .15 * abs(a) - h(0, .1), { rx: -.9 + h(-.2, .2), rz: -a * .5 }); }
      for (let i = 0; i < 9; i++) { const a = h(0, TAU), y = h(1.05, 1.7); barre(r, 'lumineux', i % 2 ? LAVE : '#ff8a2a', [cos(a) * .3, y, .15 + sin(a) * .12], [cos(a) * .27, y - .14, .2 + sin(a) * .1], .025, 0, .015); } });
  }, pos);
  const A = [-1, 1].map(v => T.piece(B, q => { etoffe(q, AILE, (u, w) => { const a = u * 1.25, r = .2 + 1.45 * w; return [v * (sin(a) * r), .1 + cos(a) * r * .8 - .25 * w * w - .12 * w * ((u * 5) % 1), -.25 - .35 * w]; }, 8, 5); for (let i = 0; i < 5; i++) { const a = i / 4 * 1.25; barre(q, 'lisse', '#0e0a0c', [0, .1, -.25], [v * sin(a) * 1.55, .1 + cos(a) * 1.25 - .25, -.6], .035, 5, .015); } }, { x: v * .2, y: 1.62, z: -.05 }));
  const Ep = T.piece(B, q => { fuseau(q, 'lisse', CORPS, [[0, 0, 0, .09], [.06, -.3, .12, .08], [.05, -.55, .3, .07]], { n: 7 }); lum(q, 2.6, r => { barre(r, 'lumineux', '#ffb040', [.05, -.6, .33], [.1, .4, .9], .07, 5, .02); for (let i = 0; i < 5; i++) r.cone('lumineux', i % 2 ? LAVE : BRAISE, .06, .3, 5, .06 + .01 * i, -.4 + i * .18, .45 + i * .1, { rx: -.5 }); }); }, { x: .45, y: 1.68, z: .15 });
  const Fo = T.piece(B, q => { fuseau(q, 'lisse', CORPS, [[0, 0, 0, .09], [-.08, -.3, .1, .08], [-.06, -.55, .22, .07]], { n: 7 }); lum(q, 2.6, r => r.tube('lumineux', LAVE, [[-.06, -.6, .25], [-.1, -.9, .5], [0, -1.3, .75], [.3, -1.6, .9], [.6, -1.7, .8]], .035, 20, 5)); }, { x: -.45, y: 1.68, z: .15 });
  fumee(B, 0, 2.0, 0, { couleur: '#1e1416', taille: 1.1, monte: 1.4, n: 7, opacite: .5, vent: .3 });
  return { B, A, Ep, Fo };
}
export function pont(k, T) {
  /* la mer de feu au fond, les piliers des nains */
  const D = (rx, rz) => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * TAU; return [cos(a) * rx, sin(a) * rz]; }); lum(k, 2.2, q => { q.plaque('lumineux', '#ff5a10', D(.75, 1.6), .02, 0, -2.6, 0, { rx: -PI / 2 }); q.plaque('lumineux', '#ffb030', D(.4, .9), .02, .1, -2.57, .2, { rx: -PI / 2 }); });
  for (const [x, z, h] of [[-.55, -1.5, 2.9], [.6, -1.35, 3.1], [-.5, 1.45, 3.0], [.55, 1.6, 3.15]]) { k.cyl('pierre', '#5a5462', .14, .16, h, 6, x, -2.7, z); k.cyl('pierre', '#6a6472', .24, .15, .22, 6, x, h - 2.9, z); k.cyl('pierre', '#6a6472', .26, .26, .06, 6, x, h - 2.68, z); }
  /* le pont : une lame de pierre très légèrement cintrée */
  const P = []; for (let i = 0; i <= 10; i++) { const u = i / 10 - .5; P.push([u * 2.9, .1 - .05 * (2 * u) ** 2]); } for (let i = 10; i >= 0; i--) { const u = i / 10 - .5; P.push([u * 2.9, -.06 - .22 * (1 - (2 * u) ** 2)]); } k.plaque('pierre', '#6a6470', P, .32, 0, 0, 0);
  const R = T.ici(k), Bg = balrog(T, R, { x: 1.85, y: -.05, z: -.1, ry: -PI / 2 - .45, s: 1.05 });
  const G = acteur(T, R, { x: -.05, y: .08, ry: PI / 2, s: HEROS.gandalf[0] }, HEROS.gandalf[1], 'gd'), Bt = T.piece(G.d, q => baton(q, [.05, -.38, .06], '#6a4a30', 1.25, '#ffffff')); T.piece(G.g, q => epee(q, [-.05, -.38, .06], '#e8eef8', .45));
  const Fr = acteur(T, R, { x: -1.75, y: .02, z: .25, ry: PI / 2 - .3, s: HEROS.frodon[0] }, HEROS.frodon[1], 'd'), Ar = acteur(T, R, { x: -2.05, y: .02, z: -.25, ry: PI / 2 + .2, s: HEROS.aragorn[0] }, HEROS.aragorn[1], 'd');

  T.anime(t => { const b = sin(t * .9); Bg.B.position.y = -.05 + .03 * b; Bg.B.rotation.x = .06 * b; Bg.A.forEach((a, i) => { a.rotation.y = (i ? -1 : 1) * (.35 + .25 * sin(t * .7)); a.rotation.x = .1 * sin(t * .7); }); Bg.Ep.rotation.x = -1.6 + .5 * sin(t * .9); Bg.Fo.rotation.set(-.4 + .6 * sin(t * 1.8), 0, .3 * sin(t * 1.8 + 1));
    const c = (t % 6) / 6, coup = c > .8 ? 1 : 0; G.d.rotation.set(-2.9 + .15 * coup * sin(t * 30), 0, .15); G.g.rotation.set(-1.3, 0, -.3); Bt.scale.setScalar(1); G.corps.position.y = .08 - .04 * coup; Fr.d.rotation.set(-1.7, 0, .2); Ar.d.rotation.set(-1.2 + .2 * sin(t * 2), 0, .2); });
}
