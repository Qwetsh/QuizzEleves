/* LA PLAGE DU KARATÉ : sur un poteau planté dans le sable, le garçon en kimono blanc et bandeau tient la posture de la grue, une jambe repliée, les bras ouverts comme des ailes, puis lance son coup de pied.
   Son vieux maître le regarde, son petit arbre taillé dans les mains ; derrière, la vieille voiture jaune à moitié lustrée, l'éponge qui tourne : on cire, on frotte. Repère : le pied du poteau. */
import { sin, cos, bx, barre, perle, equipier, phase, lisse, roue, feu, BLANC } from './communs.js';
const GI = '#f6f3ea', BANDEAU = '#f2ece0', PEAU = '#e8b48c';
/* Le garçon en kimono, debout sur la jambe droite (la gauche est une pièce à part) */
function grue(q) {
  q.cyl('tissu', GI, .07, .055, .42, 8, .068, .02, 0); bx(q, 'lisse', PEAU, .09, .05, .18, .07, 0, .04); q.tour('tissu', GI, [[.1, .38], [.12, .44], [.145, .64], [.115, .73], [.04, .765]], 12, 0, 0, 0, { sz: .78 }); q.cyl('tissu', '#1a1418', .125, .125, .04, 12, 0, .44, 0, { sz: .8 }); for (const v of [-1, 1]) bx(q, 'tissu', '#1a1418', .03, .12, .02, v * .04, .36, .1);
  for (const v of [-1, 1]) { barre(q, 'tissu', GI, [v * .125, .69, 0], [v * .3, .8, 0], .075, 6); barre(q, 'tissu', GI, [v * .3, .8, 0], [v * .48, .95, .02], .062, 6); perle(q, 'lisse', PEAU, .042, v * .49, .96, .02); }
  q.cyl('lisse', PEAU, .042, .046, .08, 7, 0, .75); q.boule('lisse', PEAU, .125, 0, .9, 0, { n: 12, sy: 1.06 }); for (const v of [-1, 1]) perle(q, 'lisse', '#241a1a', .017, v * .046, .912, .117); q.boule('lisse', '#2a1e1a', .135, 0, .935, -.028, { n: 11 });
  q.cyl('tissu', BANDEAU, .14, .14, .04, 14, 0, .94, -.01); for (const v of [-1, 1]) bx(q, 'tissu', BANDEAU, .025, .16, .02, .04 * v, .8, -.15, 0, .35, v * .3); perle(q, 'tissu', '#d8262e', .03, 0, .96, .135, { sz: .4 });
}
export function karate(k, T, H, [X, Z, h]) {
  const n = T.ici(k), y = (x, z) => H(X + x, Z + z) - h;
  /* le poteau de bois et deux autres plus bas */
  k.cyl('bois', '#8a6040', .14, .16, 1.0, 10, 0, y(0, 0) - .05, 0); k.cyl('bois', '#a07a50', .15, .15, .02, 10, 0, y(0, 0) + .95, 0); for (const [x, z, l] of [[-.55, -.7, .5], [.8, .5, .35]]) k.cyl('bois', '#8a6040', .12, .14, l, 10, x, y(x, z) - .05, z);
  /* le garçon en grue, sur une jambe : bras en ailes, genou levé ; de temps en temps il lance le coup de pied */
  const G = T.piece(n, grue, { y: y(0, 0) + .97, ry: .95 }), J = T.piece(G, q => { barre(q, 'tissu', GI, [0, 0, 0], [0, .06, .24], .068, 8); barre(q, 'tissu', GI, [0, .06, .24], [0, -.2, .27], .058, 8); bx(q, 'lisse', PEAU, .08, .05, .17, 0, -.24, .32); }, { x: -.068, y: .44 });
  T.anime(t => { const u = phase(t, 6), f = lisse(.62, .7, u) * (1 - lisse(.8, .9, u)); G.rotation.y = .95 + .03 * sin(t * .7); G.rotation.z = .03 * sin(t * 1.3); J.rotation.x = -1.3 * f; });
  /* le vieux maître et son petit arbre */
  equipier(k, -1.1, y(-1.1, .5), .5, -.5, { haut: '#e8dcc0', bas: '#3a3a44', p: 4, ch: 0, coupe: 'aucun', g: [[-.1, .55, .18], [-.04, .5, .3]], d: [[.1, .55, .18], [.04, .5, .3]], plus: (q, a) => { bx(q, 'lisse', '#8a8478', .1, .02, .02, 0, a.T - .05, .118); bx(q, 'lisse', '#8a8478', .03, .05, .02, 0, a.T - .12, .108); } });
  k.dans(-1.1 + sin(-.5) * .3, y(-1.1, .5) + .02, .5 + cos(-.5) * .3, 0, 1, () => { bx(k, 'lisse', '#3a5a8a', .16, .06, .12, 0, .48, 0); barre(k, 'bois', '#5a3a2a', [0, .54, 0], [.02, .7, 0], .02); for (const [a, b, c] of [[.06, .74, 0], [-.05, .7, .03], [0, .8, -.02]]) k.boule('feuille', '#3f8a3a', .07, a, b, c, { sy: .55 }); });
  /* la vieille voiture jaune, l'éponge qui frotte en rond */
  k.dans(1.7, y(1.7, -1.2), -1.2, -.7, 1, () => { k.boite('lisse', '#f2c83a', .6, .22, 1.25, 0, .12, 0); k.boule('lisse', '#f2c83a', .3, 0, .34, .28, { sy: .28, sz: .9 }); k.boule('lisse', '#f2c83a', .3, 0, .34, -.25, { sy: .55, sz: .7 }); bx(k, 'lisse', '#2a3448', .5, .12, .4, 0, .4, -.18); for (const z of [-.4, .4]) for (const v of [-1, 1]) { roue(k, v * .3, .13, z, .13, .08, '#1c1a20', BLANC); k.boule('lisse', '#e8b82a', .1, v * .3, .2, z, { sx: .5, sz: 1.3 }); } for (const v of [-1, 1]) feu(k, v * .2, .26, .63, .05); bx(k, 'metal', '#d8dce2', .6, .05, .05, 0, .12, .64); });
  equipier(k, 2.35, y(2.35, -.7), -.7, -2.3, { haut: '#e8e0d0', bas: '#3a4a7a', p: 0, ch: 2, g: 'bas', d: [[.2, .62, .14], [.18, .5, .3]] }); const E = T.piece(n, q => q.boite('tissu', '#ffe04a', .1, .06, .07, 0, 0, 0)); T.anime(t => E.position.set(2.15 + .08 * cos(t * 4), y(2.15, -.85) + .4 + .05 * sin(t * 4), -.85 + .05 * sin(t * 4)));
}
