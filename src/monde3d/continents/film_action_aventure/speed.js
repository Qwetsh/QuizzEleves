/* L'AUTOROUTE COUPÉE : un tronçon d'autoroute sur ses piliers, avec un grand trou au milieu. Le bus blanc à bandes bleues n'a pas le droit de ralentir : il fonce, s'envole au-dessus du vide,
   retombe de l'autre côté et file jusqu'au bout… où une grosse explosion l'attend. Une voiture de police le suit, gyrophare allumé. Repère : le milieu du tronçon, la route le long de x. */
import { PI, sin, cos, bx, barre, perle, lum, equipier, phase, lisse, roue, feu, boum, BLANC, BETON, BETONF, ENCRE } from './communs.js';
const L = 3.1, Y = .85, T0 = -.45, T1 = .55, W = .9;
function bus(q) {
  q.boite('lisse', BLANC, .62, .5, 1.7, 0, .12, 0); q.boite('lisse', '#2f6fd8', .63, .08, 1.71, 0, .26, 0); q.boite('lisse', '#2fb8c8', .63, .04, 1.71, 0, .36, 0); for (let i = 0; i < 5; i++) bx(q, 'lisse', '#2a3448', .64, .16, .26, 0, .42, -.62 + i * .3); bx(q, 'lisse', '#2a3448', .5, .22, .02, 0, .36, .855);
  bx(q, 'lisse', '#e8e4dc', .58, .04, 1.6, 0, .62, 0); feu(q, -.22, .2, .86, .045); feu(q, .22, .2, .86, .045); for (const z of [.55, -.55]) for (const v of [-1, 1]) roue(q, v * .31, .12, z, .12, .08); equipier(q, -.14, .12, .62, 0, { haut: '#2a5a8a', bas: '#2a3448', p: 2, ch: 2, coupe: 'long', assis: true, s: .55, g: 'devant', d: 'devant' });
}
export function speed(k, T) {
  const n = T.ici(k);
  /* le tablier en deux morceaux, ses glissières, les tirets, les piliers ; les bouts de ferraille qui pendent au bord du trou */
  for (const [a, b] of [[-L, T0], [T1, L]]) { const m = (a + b) / 2, l = b - a; k.boite('platre', BETON, l, .14, W, m, Y - .14, 0); for (const v of [-1, 1]) bx(k, 'platre', BETONF, l, .1, .06, m, Y, v * (W / 2 - .03)); for (let x = a + .15; x < b - .2; x += .35) bx(k, 'lisse', '#f6f2e0', .18, .005, .03, x, Y, 0); }
  for (const x of [-2.6, -1.4, 1.5, 2.7]) { k.cyl('platre', BETONF, .11, .13, Y - .14, 10, x, -.15, 0); bx(k, 'platre', BETON, .2, .08, W * .9, x, Y - .22, 0); }
  for (const [x, s] of [[T0, 1], [T1, -1]]) for (const z of [-.25, 0, .25]) barre(k, 'metal', '#6a5a50', [x, Y - .07, z], [x + s * .12, Y - .35, z + .05], .015, 3);
  for (const x of [-L - .2, L + .2]) for (const v of [-1, 1]) { k.cyl('lisse', '#d8262e', .05, .06, .3, 8, x, -.05, v * .3); bx(k, 'lisse', BLANC, .12, .06, .02, x, .15, v * .3); }
  /* le bus et la voiture de police : la course, le saut, l'explosion au bout */
  const B = T.piece(n, bus, { ry: PI / 2 }), P = T.piece(n, q => { q.boite('lisse', ENCRE, .34, .12, .6, 0, .05, 0); q.boite('lisse', BLANC, .32, .1, .3, 0, .17, -.04); for (const z of [-.2, .2]) for (const v of [-1, 1]) roue(q, v * .16, .06, z, .06, .05); }, { ry: PI / 2 }), G = T.piece(P, q => lum(q, 2.6, () => { bx(q, 'lumineux', '#ff2a2a', .08, .04, .05, -.05, 0, 0); bx(q, 'lumineux', '#3a7aff', .08, .04, .05, .05, 0, 0); }), { y: .28, z: -.04 });
  boum(T, n, [L - .2, Y + .2, 0], { s: 1.5, periode: 8, decal: .2, duree: .2 });
  T.anime(t => { const u = phase(t, 8), v = Math.min(1, u / .8), x = -L + .5 + (2 * L - .7) * v, sx = (x - (T0 - .5)) / (T1 - T0 + 1.2), saut = sx > 0 && sx < 1 ? .55 * sin(PI * sx) : 0, vu = u < .8;
    B.position.set(x, Y + saut, 0); B.rotation.x = sx > 0 && sx < 1 ? -.25 * cos(PI * sx) : 0; B.scale.setScalar(vu ? 1 : .001); const xp = Math.min(T0 - .45, x - 1.3); P.position.set(Math.max(-L + .3, xp), Y, .1); P.scale.setScalar(u < .85 ? 1 : .001); G.rotation.y = t * 8; });
}
