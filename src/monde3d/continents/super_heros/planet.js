/* LE GRAND JOURNAL : la tour Art déco crème à gradins, son globe doré cerclé d'un anneau tout en haut. Contre sa façade, l'homme d'acier en bleu et cape rouge
   retient d'une main l'hélicoptère qui tombait du toit, et de l'autre bras la journaliste rattrapée au vol. */
import { PI, sin, bx, barre, perle, anneau, acteur, superman, CREME, VERRE, ACIER } from './communs.js';
const OCRE = '#d8c49a', BLEUH = '#2f6fd6';
/* Hélicoptère de reportage, nez vers +x, rotor en haut */
export function helico(q) {
  q.boule('laque', BLEUH, 1, 0, 0, 0, { sx: .62, sy: .4, sz: .38, n: 14 }); q.boule('laque', '#f4f4f0', 1, .02, -.08, 0, { sx: .6, sy: .25, sz: .39, n: 14 }); q.boule('lisse', '#bfe4ff', 1, .32, .08, 0, { sx: .3, sy: .26, sz: .3, n: 10 });
  barre(q, 'laque', BLEUH, [-.4, .04, 0], [-1.25, .14, 0], .1, 6, .07); q.plaque('laque', BLEUH, [[0, 0], [.16, 0], [.08, .3]], .03, -1.3, .1, 0); q.cyl('metal', '#3a3c48', .05, .05, .02, 8, -1.3, .26, .03, { rx: PI / 2 });
  barre(q, 'metal', '#3a3c48', [-1.3, .26, .045], [-1.3, .46, .05], .02); barre(q, 'metal', '#3a3c48', [-1.3, .26, .045], [-1.3, .06, .05], .02);
  for (const v of [-1, 1]) { barre(q, 'metal', '#3a3c48', [-.42, -.46, v * .26], [.42, -.46, v * .26], .04, 5); for (const u of [-.22, .22]) barre(q, 'metal', '#3a3c48', [u, -.46, v * .26], [u, -.3, v * .16], .03); }
  q.cyl('metal', '#3a3c48', .06, .08, .12, 8, 0, .38, 0); for (const a of [.3, .3 + PI / 2]) bx(q, 'metal', '#2a2c34', 2.2, .02, .09, 0, .5, 0, a);
}
export function planet(k, T) {
  /* le socle, le fût à pilastres, les gradins */
  k.boite('platre', OCRE, 3.0, .9, 2.4, 0, 0, 0); bx(k, 'lisse', '#c9b07a', 3.1, .1, 2.5, 0, .9, 0); for (let i = 0; i < 5; i++) bx(k, 'lisse', '#6a5a40', .34, .6, .04, -1.2 + i * .6, 0, 1.21);
  k.boite('platre', CREME, 2.1, 4.4, 1.8, 0, 1.0, 0); for (let i = 0; i <= 6; i++) { const x = -1.05 + i * .35; bx(k, 'platre', '#fff4dc', .12, 4.5, .08, x, 1.0, .92); if (i < 6) for (let j = 0; j < 9; j++) bx(k, 'lisse', '#7aa8d8', .2, .3, .04, x + .175, 1.25 + j * .46, .9); }
  for (const s of [-1, 1]) for (let j = 0; j < 9; j++) bx(k, 'lisse', '#7aa8d8', .04, .3, 1.2, s * 1.06, 1.25 + j * .46, 0);
  let y = 5.4; for (const [l, p, h] of [[1.7, 1.5, .55], [1.3, 1.15, .5], [.9, .8, .45]]) { k.boite('platre', CREME, l, h, p, 0, y, 0); bx(k, 'lisse', '#e9cf8e', l + .08, .06, p + .08, 0, y + h - .03, 0); y += h; }
  /* le globe doré et ses anneaux */
  k.cyl('dore', '#d9a83a', .32, .42, .3, 14, 0, y, 0); const G = y + 1.15; k.boule('dore', '#f1c246', .82, 0, G, 0, { n: 24 });
  for (let i = 0; i < 4; i++) anneau(k, 'dore', '#c48f2a', .825, .018, 0, G, 0, { ry: i * PI / 4 }); for (const e of [-.45, 0, .45]) anneau(k, 'dore', '#c48f2a', .82 * Math.cos(e), .018, 0, G + .82 * Math.sin(e), 0, { rx: PI / 2 });
  anneau(k, 'dore', '#ffd65a', 1.18, .05, 0, G, 0, { rx: PI / 2 - .35, rz: .3 }); barre(k, 'metal', ACIER, [0, y + .3, 0], [0, G + 1.0, 0], .03);
  /* l'homme d'acier, l'hélicoptère, la journaliste */
  const n = T.ici(k), P = [1.55, 4.1, 1.25], S = acteur(T, n, { x: P[0], y: P[1], z: P[2], s: 1.55, ry: -.25 }, superman({ vent: .5 }), 'gd');
  S.d.rotation.set(-3.0, 0, .1); S.g.rotation.set(-.5, 0, -.5);
  const H = T.piece(S.corps, helico, { x: .16, y: 1.4, z: .05, rz: -.22, ry: .6, s: .62 }), L = acteur(T, S.corps, { x: -.3, y: .2, z: .16, s: .82, ry: .4, rz: .25 }, { haut: '#e8e0d0', bas: '#c43a3a', robe: true, peau: '#f0c8a8', chev: '#3a2418', coupe: 'long' }, 'd');
  L.d.rotation.set(-2.6, 0, .4);
  T.anime(t => { S.corps.position.y = P[1] + .12 * sin(t * 1.3); S.corps.rotation.z = .05 * sin(t * .9); H.rotation.z = -.22 + .05 * sin(t * 1.7); L.corps.rotation.z = .25 + .1 * sin(t * 1.9); });
}
