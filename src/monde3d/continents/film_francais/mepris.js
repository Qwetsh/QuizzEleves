/* LA VILLA SUR LE CAP : au bout du promontoire rocheux, la longue maison rouge brique posée sur la falaise, son grand escalier en pyramide renversée qui monte jusqu'au toit-terrasse,
   le mur blanc courbe dressé comme une voile ; sur la terrasse, une blonde en peignoir est allongée sur une serviette jaune, un livre ouvert sur le ventre, face au large.
   Repère : le pied de l'escalier ; la maison s'étire vers -x, la mer vers +z. */
import { PI, sin, bx, acteur } from './communs.js';
const ROUGE = '#c0462e', ROUGE2 = '#a63a26';
export function mepris(k, T) {
  const n = T.ici(k), L = 2.8, P = .9, H = .9;
  k.dans(-L / 2 - .2, 0, 0, 0, 1, () => { k.boite('platre', ROUGE, L, H, P); bx(k, 'pierre', '#d8cbb0', L + .08, .05, P + .08, 0, H, 0); for (let i = 0; i < 5; i++) for (const z of [P / 2, -P / 2]) bx(k, 'lisse', '#2a3046', .22, .3, .03, -L / 2 + .3 + i * .55, .32, z); bx(k, 'pierre', '#8a7a68', L - .1, .3, P - .1, 0, -.3, 0);
    /* le mur blanc courbe, la serviette, la belle au soleil */
    k.plaque('platre', '#f4f0e6', [...Array(9)].map((_, i) => [-.5 + i * .125, .45 * sin(i / 8 * PI) ** .8]).concat([[.5, 0], [-.5, 0]]), .07, -.5, H + .05, -.05, { ry: .12 }); for (let i = 0; i < 4; i++) bx(k, 'lisse', '#e8e0d0', .3, .03, .03, .35 + i * .3, H + .05, .34); bx(k, 'lisse', '#ffd21a', .98, .02, .36, .05, H + .05, .05, .2); });
  const b = acteur(T, n, { x: -1.1, y: H + .11, z: .05, ry: .2 + PI / 2, rx: -PI / 2 + .08, s: .9 }, { haut: '#f8f4ec', bas: '#f2cba8', robe: false, p: 2, ch: 2, coupe: 'long', pieds: '#f2cba8', plus: (q, { T: h }) => { q.boule('lisse', '#f0cf6a', .15, 0, h + .02, -.05, { n: 12 }); q.boule('lisse', '#f0cf6a', .14, 0, h - .1, -.12, { n: 10, sy: 1.3, sz: .6 }); bx(q, 'lisse', '#3a6ad8', .2, .02, .14, 0, .5, .16, 0, .5); } }, 'd');
  T.anime(t => { b.d.rotation.set(-.6 - .3 * Math.max(0, sin(t * .6)), 0, .4); b.corps.position.y = H + .11 + .01 * sin(t * 1.5); });
  /* l'escalier : marches qui s'élargissent en montant vers le toit */
  for (let i = 0; i < 10; i++) { const w = .5 + i * .07; bx(k, 'pierre', i % 2 ? ROUGE : ROUGE2, (10 - i) * .12, (i + 1) * H / 10, w, (10 - i) * .06 - .2, 0, 0); }
  for (let i = 0; i < 4; i++) k.boule('pierre', '#a8a090', .4 + .1 * (i % 3), -2.6 + i * 1.1, -.1, .7 + .2 * sin(i * 2), { n: 7, sy: .6 });
}
