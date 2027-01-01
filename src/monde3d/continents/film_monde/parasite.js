/* PARASITE, la ville coupée en deux : en haut de la colline, la maison d'architecte, grandes baies vitrées, pelouse impeccable, le tipi de l'enfant et un bel arbre ; un long escalier descend
   sous la pluie, l'eau dévale les marches. En bas (soussol) : le demi-sous-sol, sa fenêtre au ras du trottoir, l'eau qui monte, la sœur assise sur les toilettes perchées tout en haut, le fils qui serre la grosse pierre décorative,
   le père qui pagaie dans l'eau jusqu'aux genoux. Repères : le milieu de la pelouse (haut) ; le milieu de la pièce (bas). */
import { PI, sin, cos, bx, barre, perle, lum, equipier, acteur, averse } from './communs.js';
const BLANC = '#f2f0ea', BOIS = '#a8784a', VITRE = '#9ad0e8', BETON = '#a9a69e';
export function parasite(k, T) {
  /* la pelouse, le dallage, la maison : deux grands volumes blancs décalés, baies, auvent */
  bx(k, 'lisse', '#6ac24a', 2.9, .05, 1.6, .1, 0, .2); bx(k, 'pierre', '#d8d2c4', 2.9, .06, .3, .1, 0, -.7);
  k.dans(.1, 0, -1.3, 0, 1, () => { k.boite('lisse', BLANC, 2.8, .75, 1.0, 0, 0, 0); k.boite('lisse', '#3a3a40', 2.2, .55, .9, .3, .75, -.1); bx(k, 'lisse', BLANC, 3.2, .08, 1.4, .2, 1.3, 0); lum(k, 1.15, q => { bx(q, 'lumineux', VITRE, 2.4, .6, .02, -.05, .08, .51); bx(q, 'lumineux', '#ffe8b0', 1.8, .4, .02, .3, .82, .36); }); for (let i = 0; i < 5; i++) bx(k, 'metal', '#2a2a30', .03, .6, .03, -1.25 + i * .6, .08, .52); bx(k, 'bois', BOIS, 2.9, .04, .5, 0, 0, .72); });
  /* le tipi rayé, l'arbre, le salon de jardin */
  k.dans(-.9, 0, .45, .4, 1, () => { k.cone('tissu', '#f4e4c0', .32, .75, 8, 0, .05, 0); for (const y of [.25, .4]) k.cyl('tissu', y > .3 ? '#2a8ad0' : '#d72a2a', .32 * (1 - y / .8), .32 * (1 - (y - .05) / .8), .05, 8, 0, y, 0); for (let i = 0; i < 4; i++) barre(k, 'bois', BOIS, [0, .7, 0], [cos(i * 1.6) * .06, .95, sin(i * 1.6) * .06], .015); bx(k, 'lisse', '#3a2a22', .16, .3, .02, 0, .05, .3, 0, -.4); });
  k.dans(1.2, 0, .3, 0, 1, () => { barre(k, 'ecorce', '#5a4232', [0, 0, 0], [.05, .9, 0], .11, 6, .07); k.boule('feuille', '#3f9a3a', .5, .05, 1.2, 0, { n: 12, sy: .8 }); k.boule('feuille', '#4fae44', .35, .25, 1.05, .25, { n: 10 }); }); for (const x of [.2, .5]) bx(k, 'bois', '#f2f0ea', .2, .22, .2, x, 0, .5);
  /* le long escalier qui descend vers la ville, l'eau qui dévale */
  for (let i = 0; i < 14; i++) { const x = -1.6 - i * .075, z = .9 + i * .16, y = -i * .1; bx(k, 'pierre', BETON, .55, 1.6 + y, .17, x, -1.6, z); lum(k, 1.1, q => bx(q, 'lumineux', '#7ab8e0', .4, .012, .17, x, y, z)); }
  for (const v of [-1, 1]) barre(k, 'metal', '#5a5a64', [-1.6 + v * .3, .35, .9], [-2.6 + v * .3, -1.05, 3.1], .02);
  const R = T.ici(k); R.add(averse(260, [-3, 2, -1.6, 2.6, -2, 3.4], { c: '#b8d8ff', f: .55, l: .35, v: 6 }));
  const ado = acteur(T, R, { x: -.4, z: .5, ry: -.6, s: .55 }, { haut: '#f4f1ea', bas: '#3a4a7a', p: 2, ch: 3 }, 'd'), arc = T.piece(ado.d, q => { barre(q, 'bois', '#8a5a2a', [0, -.38, .06], [0, -.2, .45], .015); barre(q, 'bois', '#d72a2a', [0, -.38, .06], [0, -.6, .3], .015); });
  T.anime(t => { ado.d.rotation.x = -1.4 + .2 * sin(t * 1.5); ado.corps.rotation.y = -.6 + .5 * sin(t * .4); });
}
export function soussol(k, T) {
  /* la pièce, sans plafond, creusée sous le trottoir : murs gris, fenêtre au ras de la rue, linge pendu */
  for (const [x, z, l, p] of [[0, -.85, 2.0, .1], [-1.0, 0, .1, 1.8], [1.0, 0, .1, 1.8]]) bx(k, 'platre', '#c9c2b0', l, .95, p, x, 0, z); bx(k, 'pierre', BETON, 2.3, .5, .55, 0, 0, 1.15); bx(k, 'platre', '#c9c2b0', 2.0, .45, .1, 0, .5, .85);
  bx(k, 'pierre', '#8f8c86', 2.3, .04, .6, 0, .5, 1.15); lum(k, 1.2, q => bx(q, 'lumineux', '#ffe2a0', .9, .3, .02, .1, .55, .79)); for (let i = 0; i < 5; i++) bx(k, 'metal', '#3a3a40', .02, .32, .03, -.32 + i * .21, .54, .9);
  /* les toilettes perchées sur leur estrade, tout en haut, au fond */
  bx(k, 'pierre', '#d8d2c4', .55, .55, .5, -.65, 0, -.55); for (let i = 0; i < 3; i++) bx(k, 'pierre', '#d8d2c4', .2, .18 * (i + 1), .15, -.25, 0, -.62 + i * .14);
  k.dans(-.68, .55, -.6, .3, 1, () => { k.cyl('lisse', '#fbfbfb', .1, .08, .16, 12, 0, 0, 0); k.cyl('lisse', '#f4f4f4', .12, .12, .03, 12, 0, .16, .02); bx(k, 'lisse', '#fbfbfb', .22, .26, .1, 0, .1, -.14); });
  equipier(k, -.68, .58, -.55, .3, { assis: true, haut: '#2a2a34', bas: '#2a2a34', p: 2, ch: 3, coupe: 'long', s: .6, d: 'bouche' });
  /* l'eau qui monte, le père et le fils avec la grosse pierre */
  lum(k, 1.05, q => bx(q, 'lumineux', '#4a8ab8', 1.9, .02, 1.7, 0, .26, 0)); for (let i = 0; i < 6; i++) bx(k, 'lisse', '#7aaee0', .05, .45, .015, -.6 + i * .25, .5, .82);
  equipier(k, .3, 0, .1, -.4, { haut: '#6a6a5a', bas: '#3a3a3a', p: 2, ch: 5, s: .72, g: 'devant', d: 'devant' });
  equipier(k, -.2, 0, .35, .5, { haut: '#e8dcc0', bas: '#3a3a44', p: 2, ch: 3, s: .66, g: 'devant', d: 'devant', plus: q => q.roc('roche', '#8a8478', .14, 0, .55, .24, 4, { sy: .8 }) });
  const R = T.ici(k), mere = acteur(T, R, { x: .6, z: -.45, ry: -.9, s: .7 }, { robe: true, haut: '#8a4a5a', p: 2, ch: 1, coupe: 'chignon' }, 'gd');
  R.add(averse(140, [-1.4, 1.4, 0, 2.6, -1, 1.6], { c: '#b8d8ff', f: .5, l: .35, v: 6 }));
  T.anime(t => { mere.g.rotation.x = mere.d.rotation.x = -1.5 + .5 * sin(t * 4); mere.corps.rotation.x = -.3; });
}
