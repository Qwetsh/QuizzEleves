/* TIMBUKTU : la mosquée de terre crue du Sahel, son minaret en pain de sucre hérissé de pieux de bois, ses contreforts arrondis. Devant, sur un terrain de sable aux buts de branches,
   les garçons jouent au football… sans ballon : ils courent tous après la même balle invisible, la frappent, et le gardien plonge. Repères : le pied du minaret (mosquee) et le rond central (foot). */
import { PI, sin, cos, bx, barre, marcheur, phase, lisse, BANCO, BANCO2 } from './communs.js';
const pieux = (k, x, y, z, r, h, n, ry = 0) => { for (let j = 0; j < h; j++) for (let i = 0; i < n; i++) { const a = ry + i / n * PI * 2; barre(k, 'bois', '#6a4a2a', [x + cos(a) * r * (1 - j * .1), y + j * .32, z + sin(a) * r * (1 - j * .1)], [x + cos(a) * (r * (1 - j * .1) + .12), y + j * .32, z + sin(a) * (r * (1 - j * .1) + .12)], .025); } };
export function mosquee(k) {
  /* le minaret, carré qui s'effile, au faîte arrondi */
  k.cyl('terre', BANCO, .5, .85, 1.9, 4, 0, 0, 0, { ry: PI / 4 }); k.cyl('terre', BANCO2, .28, .5, .3, 4, 0, 1.9, 0, { ry: PI / 4 }); k.boule('terre', BANCO2, .2, 0, 2.2, 0, { n: 8 }); pieux(k, 0, .35, 0, .62, 5, 8, PI / 8); bx(k, 'lisse', '#3a2a22', .2, .35, .02, 0, .02, .55);
  /* la salle de prière, à créneaux en tétons, contreforts, deux petites tours */
  k.boite('terre', BANCO, 2.6, .85, 1.1, -1.3, 0, -.3); for (let i = 0; i < 9; i++) { const x = -2.5 + i * .3; k.cone('terre', BANCO2, .08, .3, 6, x, .85, .25); k.cyl('terre', BANCO2, .09, .13, .9, 6, x, 0, .27); } for (const x of [-2.4, -.6]) { k.cyl('terre', BANCO, .22, .32, 1.25, 4, x, 0, -.3, { ry: PI / 4 }); k.boule('terre', BANCO2, .15, x, 1.27, -.3, { n: 7 }); pieux(k, x, .3, -.3, .28, 3, 4, PI / 4); }
  for (const x of [-1.8, -1.3, -.85]) { bx(k, 'lisse', '#3a2a22', .2, .4, .02, x, .02, .26); }
}
export function foot(k, T) {
  /* le terrain : lignes de chaux sur le sable, deux buts de branches */
  for (const [x, z, l, p] of [[0, -.9, 3.2, .04], [0, .9, 3.2, .04], [-1.6, 0, .04, 1.84], [1.6, 0, .04, 1.84], [0, 0, .04, 1.8]]) bx(k, 'lisse', '#f6f0e0', l, .012, p, x, .02, z); k.tore('lisse', '#f6f0e0', .3, .015, 0, .025, 0, { rx: PI / 2, n: 24 });
  for (const v of [-1, 1]) { for (const z of [-.35, .35]) barre(k, 'bois', '#8a6a44', [v * 1.6, 0, z], [v * 1.6, .45, z], .04); barre(k, 'bois', '#8a6a44', [v * 1.6, .45, -.38], [v * 1.6, .45, .38], .04); }
  /* les joueurs, la balle qu'on ne voit pas */
  const R = T.ici(k), J = [], M = ['#d72a2a', '#ffd23a'];
  for (let i = 0; i < 8; i++) J.push(marcheur(T, R, { s: .62 }, { haut: M[i % 2], bas: i % 2 ? '#2a2a3a' : '#f4f1ea', p: 1 + (i % 3) * 2, ch: 3, pieds: '#5a3a2a' }));
  const gk = marcheur(T, R, { x: -1.45, s: .62, ry: PI / 2 }, { haut: '#2a9a5a', bas: '#2a2a3a', p: 4, ch: 3, pieds: '#5a3a2a' });
  T.anime(t => { const u = phase(t, 12), bx_ = 1.1 * sin(t * .5) * cos(t * .23) - .4 * lisse(.8, .9, u), bz = .55 * sin(t * .71);
    J.forEach((j, i) => { const a = i * .8 + t * .3, d = .35 + .25 * (i % 3), x = bx_ + cos(a) * d - (i % 2 ? -.15 : .15), z = bz + sin(a) * d * .7, dx = bx_ - x, dz = bz - z; j.corps.position.set(x, .02 * Math.abs(sin(t * 10 + i)), z); j.corps.rotation.y = Math.atan2(dx, dz); j.marche(t * 10 + i, .9); });
    const p = lisse(.84, .9, u) * (1 - lisse(.94, 1, u)); gk.corps.position.set(-1.45, .05 + .12 * p, .5 * sin(t * .6) * (1 - p) + .35 * p); gk.corps.rotation.z = -1.2 * p; gk.g.rotation.x = gk.d.rotation.x = -2.8 * p - .3; });
}
