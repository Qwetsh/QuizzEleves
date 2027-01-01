/* LE BALLET DE « BLACK SWAN » : une scène d'opéra, cadre doré et rideaux rouges, toile de fond où une grande lune se reflète sur un lac. Au centre le cygne noir, tutu de plumes noires,
   enchaîne ses fouettés en tournant sur une pointe ; le cygne blanc ondule des bras comme des ailes ; la rampe d'ampoules borde la scène. Repère : le milieu du bord de scène, la salle vers +z. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, disque, BLANC, NOIRS } from './communs.js';
export const POURSUITES = [[[-1.9, 2.5, 1.6], [.2, .36, -.35]], [[1.9, 2.5, 1.6], [-.65, .36, -.25]]];
const ROUGE = '#b8202c', ROUGE2 = '#8e1622', OR = '#e8b84a';
/* Tutu : plateau de plumes autour de la taille, et deux ailes de plumes accrochées aux bras */
const tutu = (q, c, c2) => { q.cyl('tissu', c, .23, .26, .035, 16, 0, .42, 0); for (let i = 0; i < 12; i++) q.cone('tissu', c2, .045, .12, 3, cos(i * TAU / 12) * .24, .44, sin(i * TAU / 12) * .24, { rz: PI / 2 + .25, ry: -i * TAU / 12 }); };
const aile = (q, v, c) => { for (let i = 0; i < 4; i++) q.plaque('tissu', c, [[0, 0], [.05, -.04], [.04, -.22 - i * .02], [0, -.24 - i * .02]], .01, v * (.02 + i * .012), -.06 - i * .07, -.02, { ry: v * PI / 2 }); };
export function scene(k, T, A) {
  const n = T.ici(k);
  /* le plateau, le cadre doré, les rideaux en plis, le lambrequin festonné */
  k.boite('bois', '#5a3a2a', 3.2, .32, 1.7, 0, 0, -.5); bx(k, 'metal', OR, 3.24, .06, .05, 0, .27, .36); k.boite('lisse', ROUGE2, 3.1, .3, .04, 0, 0, .37);
  for (const v of [-1, 1]) { k.boite('lisse', OR, .22, 2.2, .3, v * 1.62, 0, -.1); k.cyl('lisse', OR, .12, .14, .08, 10, v * 1.62, 2.2, -.1); for (let i = 0; i < 5; i++) k.cyl('tissu', i % 2 ? ROUGE : ROUGE2, .07, .1, 1.95, 7, v * (1.42 - i * .1), .3, -.02 - i * .015); barre(k, 'lisse', OR, [v * 1.5, 1.1, .08], [v * 1.1, 1.0, .12], .03); }
  k.boite('lisse', OR, 3.46, .3, .3, 0, 2.2, -.1); for (let i = 0; i < 9; i++) k.cyl('tissu', ROUGE, .17, .17, .06, 10, -1.36 + i * .34, 2.04, .02, { rx: PI / 2, sy: .6 }); bx(k, 'tissu', ROUGE, 3.0, .2, .06, 0, 2.06, .02);
  k.plaque('lisse', OR, [...disque(.3, 16, 0, 0, 0)].filter((_, i) => i <= 8), .06, 0, 2.5, -.1);
  /* la toile de fond : nuit bleue, lune pleine, lac et silhouettes de sapins */
  bx(k, 'lisse', '#1f2f6a', 3.0, 2.0, .04, 0, .3, -1.3); lum(k, 1.3, q => { q.plaque('lumineux', '#fff4d8', disque(.36, 24), .02, .5, 1.6, -1.27); bx(q, 'lumineux', '#9ab8f0', 3.0, .22, .02, 0, .5, -1.27); q.plaque('lumineux', '#fff4d8', disque(.2, 16).map(([a, b]) => [a * .5, b * .25]), .02, .5, .62, -1.26); });
  for (let i = 0; i < 9; i++) k.cone('lisse', '#13204a', .14 + .05 * (i % 3), .5 + .2 * ((i * 7) % 3), 5, -1.4 + i * .35, .72, -1.25);
  /* la rampe d'ampoules */
  A.file(k, [[-1.45, .36, .32], [1.45, .36, .32]], .13, .03, { c: '#ffd890', e: 2.4 });
  /* le cygne noir qui fait ses fouettés, le cygne blanc qui ondule */
  const cn = acteur(T, n, { x: .2, y: .32, z: -.35, s: .75 }, { haut: NOIRS, bas: '#2a2630', p: 0, ch: 1, coupe: 'chignon', pieds: '#2a2630', plus: q => tutu(q, NOIRS, '#3a3448'), main: (q, v) => aile(q, v, NOIRS) }, 'gd');
  const cb = acteur(T, n, { x: -.85, y: .32, z: -.3, ry: .5, s: .72 }, { haut: BLANC, bas: '#f0ecf4', p: 1, ch: 0, coupe: 'chignon', pieds: '#f4d8e0', plus: q => { tutu(q, BLANC, '#e8e4f4'); perle(q, 'lisse', '#f0f0f8', .05, 0, 1.04, -.04, { sx: 2.2, sy: .6 }); }, main: (q, v) => aile(q, v, BLANC) }, 'gd');
  T.anime(t => {
    const f = t * 1.4 % 1, tour = f < .55 ? f / .55 : 1; cn.corps.rotation.y = (Math.floor(t * 1.4) + tour * tour * (3 - 2 * tour)) * TAU; cn.corps.position.y = .32 + .04 * sin(PI * Math.min(1, f / .55));
    for (const [c, a] of [[cn.g, -1], [cn.d, 1]]) c.rotation.set(-.1, 0, a * (f < .55 ? 1.45 : 1.1 + .3 * sin(t * 4)));
    cb.g.rotation.set(0, 0, -1.1 - .45 * sin(t * 2.2)); cb.d.rotation.set(0, 0, 1.1 + .45 * sin(t * 2.2 + .6)); cb.corps.rotation.y = .5 + .2 * sin(t * .7); cb.corps.position.y = .32 + .015 * sin(t * 2.2);
  });
}
