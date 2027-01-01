/* LES MARCHES DU MUSÉE : un grand escalier de pierre blonde monte vers une façade à colonnes et fronton. Tout en haut, le boxeur en survêtement gris et bonnet noir saute sur place, les deux poings levés vers le ciel,
   comme au bout de son entraînement à l'aube. Repère : le milieu de l'escalier, au pied de la façade ; les marches descendent vers +z. */
import { PI, sin, abs, bx, barre, perle, acteur, bonnet } from './communs.js';
const BLOND = '#e2c896', BLONDF = '#c8ac78', TOIT = '#4aa09a';
export function rocky(k, T) {
  /* dix marches, deux rampes de pierre, le podium */
  for (let i = 0; i < 10; i++) k.boite('pierre', i % 2 ? BLOND : '#dcc290', 3.6, (i + 1) * .2, .34, 0, 0, 2.9 - i * .32 - .16);
  k.boite('pierre', BLONDF, 7.0, 2.0, 2.9, 0, 0, -1.75); for (const v of [-1, 1]) { k.plaque('pierre', BLONDF, [[-3.2, 0], [-3.2, .4], [.3, 2.42], [.3, 0]], .32, v * 1.96, 0, 0, { ry: PI / 2 }); perle(k, 'pierre', BLOND, .2, v * 1.96, .5, 3.05); k.cyl('metal', '#3a3a46', .04, .05, 1.0, 6, v * 2.4, 2.0, .2); k.boule('lumineux', '#fff2c0', .1, v * 2.4, 3.05, .2, { n: 8 }); }
  /* la façade : six colonnes, entablement, fronton ; derrière, le musée et ses toits verts ; deux ailes */
  k.boite('pierre', BLOND, 4.4, 1.8, 1.9, 0, 2.0, -2.25); for (let i = 0; i < 6; i++) { const x = -1.5 + i * .6; k.cyl('pierre', '#f0dcb0', .13, .15, 1.6, 12, x, 2.05, -.95); k.boite('pierre', BLOND, .34, .08, .34, x, 2.0, -.95); k.boite('pierre', BLOND, .32, .1, .32, x, 3.6, -.95); }
  k.boite('pierre', BLONDF, 4.0, .3, .7, 0, 3.68, -1.05); k.prisme('pierre', BLOND, 4.1, .75, .72, 0, 3.98, -1.05); k.prisme('ardoise', TOIT, 4.6, .9, 2.0, 0, 3.8, -2.25); k.plaque('pierre', BLONDF, [[-1.4, 0], [1.4, 0], [0, .48]], .04, 0, 4.05, -.68);
  for (const v of [-1, 1]) { k.boite('pierre', BLOND, 1.5, 1.4, 2.2, v * 2.8, 2.0, -1.9); k.prisme('ardoise', TOIT, 1.6, .55, 2.3, v * 2.8, 3.4, -1.9); for (let i = 0; i < 2; i++) bx(k, 'lisse', '#5a4a6a', .3, .6, .03, v * 2.8 + (i - .5) * .6, 2.4, -.79); }
  bx(k, 'lisse', '#4a3a3a', .9, 1.2, .04, 0, 2.05, -1.32);
  /* le boxeur, poings au ciel, qui saute sur place */
  const R = acteur(T, T.ici(k), { x: 0, y: 2.0, z: -.12, s: 1.2 }, { haut: '#9a9aa4', bas: '#8a8a94', p: 0, ch: 3, pieds: '#1c1a22', plus: (q, a) => bonnet(q, a.T, '#24222a') }, 'gd');
  T.anime(t => { const b = abs(sin(t * 4.2)), w = sin(t * 8.4); R.corps.position.y = 2.0 + .13 * b; R.g.rotation.set(-.1, 0, -2.6 - .25 * w); R.d.rotation.set(-.1, 0, 2.6 + .25 * w); R.corps.rotation.y = .25 * sin(t * .7); });
}
