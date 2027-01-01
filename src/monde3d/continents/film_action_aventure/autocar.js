/* L'AUTOCAR AU BORD DU VIDE : le long car blanc à bande bleue pend à moitié au-dessus du gouffre et bascule doucement, comme une balançoire. À l'arrière, le tas de lingots d'or glisse d'un bout à l'autre ;
   à l'avant, la bande de casseurs se cramponne et le chef rampe vers l'or : il a une idée. Juste à côté, les trois petites voitures rouge, blanche et bleue font la ronde sur leur circuit.
   Repère : celui de l'île ; on passe le point du bord et sa normale. */
import { PI, sin, cos, bx, perle, lum, equipier, trajet, roue, feu, ENCRE, BLANC, ROUGE, BLEU, OR } from './communs.js';
function car(q) {
  /* caisse creuse : bas, toit, montants et vitres, pour voir la bande dedans */
  q.boite('lisse', '#efe6cc', 1.0, .4, 3.6, 0, .16, 0); q.boite('lisse', '#8a2a2a', 1.01, .12, 3.61, 0, .4, 0); q.boite('lisse', '#efe6cc', 1.0, .14, 3.6, 0, .94, 0); bx(q, 'lisse', '#e2d8bc', .8, .04, 3.3, 0, 1.08, 0); bx(q, 'lisse', '#8a2a2a', 1.01, .06, 3.61, 0, .94, 0);
  for (let i = 0; i <= 8; i++) for (const v of [-1, 1]) bx(q, 'lisse', BLANC, .04, .38, .07, v * .48, .56, -1.77 + i * .4425); for (const v of [-1, 1]) bx(q, 'lisse', '#9ec4dc', .015, .38, 3.5, v * .49, .56, 0); bx(q, 'lisse', '#9ec4dc', .9, .36, .015, 0, .57, 1.8); bx(q, 'lisse', BLANC, 1.0, .78, .06, 0, .16, -1.78);
  feu(q, -.36, .32, 1.81, .07); feu(q, .36, .32, 1.81, .07); bx(q, 'lisse', '#cfd3da', .92, .07, .04, 0, .2, 1.82); for (const z of [1.2, -.95, -1.35]) for (const v of [-1, 1]) roue(q, v * .47, .19, z, .19, .12); for (const v of [-1, 1]) feu(q, v * .38, .4, -1.82, .06, '#ff3a2a');
  /* la bande à l'avant, cramponnée aux sièges ; le chef à plat ventre vers l'or */
  for (const [x, z, c, p] of [[-.24, 1.35, '#8a6a4a', 0], [.24, 1.3, '#4a6a8a', 2], [-.22, .85, '#6a8a4a', 4], [.22, .8, '#9a4a4a', 3]]) equipier(q, x, .56, z, PI, { haut: c, bas: '#3a3a44', p, ch: p, g: 'leve', d: 'leve', s: .46 });
  q.pousse(0, .64, .5, 0, .46, -PI / 2); equipier(q, 0, 0, 0, PI, { haut: '#4a4a52', bas: '#2a2a32', p: 1, ch: 3, g: 'leve', d: 'leve' }); q.tire();
}
export function autocar(k, T, H, b, n, M) {
  /* le car : pivot au bord, l'avant sur la terre, l'arrière au-dessus du vide */
  const ry = Math.atan2(-n.x, -n.z), o = T.piece(null, car, { x: b.x + n.x * .5, y: b.y + .12, z: b.z + n.z * .5, ry }), lingots = T.piece(o, q => { for (let i = 0; i < 12; i++) bx(q, 'dore', OR, .2, .08, .34, -.3 + (i % 4) * .2, .065 * 1.3 * Math.floor(i / 4), 0); }, { y: .56, z: -1.2 });
  T.anime(t => { const a = -.26 + .09 * sin(t * .8); o.rotation.set(a, ry, 0, 'YXZ'); lingots.position.z = -1.15 + .3 * sin(t * .8 + .4); });
  /* les trois petites voitures en ronde */
  const [X, Z] = M, P = Array.from({ length: 12 }, (_, i) => { const w = i / 12 * 2 * PI, x = X + cos(w) * 1.05, z = Z + sin(w) * .8; return [x, H(x, z) + .01, z]; }), C = trajet(P);
  k.cyl('lisse', '#6a6870', 1.3, 1.3, .02, 24, X, H(X, Z) - .01, Z, { sz: .8 / 1.05 }); k.cyl('lisse', '#4a8a3a', .7, .7, .03, 20, X, H(X, Z) - .005, Z, { sz: .5 / .7 });
  const V = [ROUGE, BLANC, BLEU].map(c => T.piece(null, q => { q.boite('lisse', c, .3, .16, .48, 0, .06, 0); q.boite('lisse', c === BLANC ? '#2f5aa8' : BLANC, .28, .03, .26, 0, .3, -.04); bx(q, 'lisse', '#2a3448', .27, .09, .27, 0, .21, -.04); feu(q, -.09, .13, .245, .03); feu(q, .09, .13, .245, .03); for (const z of [-.15, .15]) for (const v of [-1, 1]) roue(q, v * .15, .06, z, .06, .05); }));
  T.anime(t => V.forEach((v, i) => C(t * .09 + i / 3, v)));
}
