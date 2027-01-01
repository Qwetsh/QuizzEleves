/* LE TABLEAU DU COULOIR : un grand tableau vert sur roulettes, couvert de calculs à la craie. Le jeune agent d'entretien, en chemise de travail, a laissé son balai et son seau jaune :
   craie en main, il aligne la solution que personne ne trouvait, trait après trait. Repère : le pied du tableau, qui regarde vers +z. */
import { PI, sin, cos, bx, barre, perle, acteur, phase, hasard, frise } from './communs.js';
const VERT = '#2f5a44', CRAIE = '#f4f4ee', CADRE = '#9a6a3a';
/* Un signe à la craie dans le plan du tableau : 0 trait, 1 égal, 2 plus, 3 fraction, 4 vague, 5 carré */
const signe = (q, j, x, y, s = 1) => { const b = (a, c) => barre(q, 'lisse', CRAIE, [x + a[0] * s, y + a[1] * s, 0], [x + c[0] * s, y + c[1] * s, 0], .014, 3);
  if (j === 0) b([-.06, 0], [.06, 0]); if (j === 1) { b([-.04, .015], [.04, .015]); b([-.04, -.015], [.04, -.015]); } if (j === 2) { b([-.035, 0], [.035, 0]); b([0, -.035], [0, .035]); }
  if (j === 3) { b([-.07, 0], [.07, 0]); b([-.03, .04], [.03, .04]); b([-.03, -.04], [.03, -.04]); } if (j === 4) { b([-.06, 0], [-.02, .03]); b([-.02, .03], [.02, -.03]); b([.02, -.03], [.06, 0]); } if (j === 5) { b([-.03, -.03], [.03, -.03]); b([.03, -.03], [.03, .03]); b([.03, .03], [-.03, .03]); b([-.03, .03], [-.03, -.03]); } };
export function will(k, T) {
  const n = T.ici(k), r = hasard(97);
  /* le tableau sur son chevalet à roulettes, ses calculs déjà là */
  for (const v of [-1, 1]) { barre(k, 'metal', '#8a8a96', [v * .95, .12, -.25], [v * .95, 1.75, 0], .045); barre(k, 'metal', '#8a8a96', [v * .95, .12, .25], [v * .95, 1.75, 0], .045); barre(k, 'metal', '#8a8a96', [v * .95, .12, -.25], [v * .95, .12, .25], .04); for (const z of [-.25, .25]) perle(k, 'lisse', '#2a2a30', .06, v * .95, .06, z); }
  k.boite('lisse', CADRE, 1.86, 1.06, .06, 0, .58, .02); bx(k, 'lisse', VERT, 1.74, .94, .02, 0, .64, .055); bx(k, 'lisse', CADRE, 1.7, .04, .12, 0, .58, .1); perle(k, 'lisse', CRAIE, .02, .3, .64, .12, { sx: 2 });
  k.pousse(0, 0, .067); for (let l = 0; l < 6; l++) { let x = -.78; while (x < (l < 4 ? .1 : -.3)) { const j = r() * 6 | 0; signe(k, j, x + .05, 1.47 - l * .14, .9 + r(-.1, .25)); x += .09 + r(0, .08); } } k.tire();
  /* les traits qui s'ajoutent un à un, puis l'éponge efface tout */
  const S = frise(14, i => [T.piece(n, q => signe(q, [3, 1, 4, 2, 5, 0, 1][i % 7], 0, 0, 1.1)), .2 + (i % 5) * .13, 1.42 - (i / 5 | 0) * .16]);
  T.anime(t => { const u = phase(t, 16), m = u < .85 ? u / .8 * 14 : 0; S.forEach(([p, x, y], i) => { p.position.set(x, y, .069); p.scale.setScalar(i < m ? 1 : .001); }); const [, x, y] = S[Math.min(13, m | 0)]; W.d.rotation.set(-2.1 + .5 * (y - 1.2) + .12 * sin(t * 14), 0, .35 - .35 * x); });
  /* l'agent d'entretien, craie levée ; son balai appuyé au tableau, son seau à roulettes */
  const W = acteur(T, n, { x: .95, y: 0, z: .42, ry: PI + .75, s: 1.05 }, { haut: '#6a7a8a', bas: '#3a4458', p: 2, ch: 1, pieds: '#3a2a20' }, 'd');
  barre(k, 'bois', '#c8a070', [-1.1, .05, .45], [-1.02, 1.5, .1], .03); k.boite('tissu', '#e8e2d0', .2, .1, .14, -1.1, 0, .47);
  k.dans(-1.5, 0, .35, .4, 1, () => { k.boite('lisse', '#f2c81a', .42, .3, .32, 0, .06, 0); bx(k, 'lisse', '#5a8ab8', .36, .02, .26, 0, .3, 0); bx(k, 'lisse', '#d8a810', .12, .22, .3, .12, .36, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) perle(k, 'lisse', '#2a2a30', .04, a * .16, .04, b * .12); });
}
