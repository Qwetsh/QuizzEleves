/* LA MAISON DE NOËL PIÉGÉE : une grande maison de brique rouge aux volets verts, le toit poudré de neige, des guirlandes lumineuses partout, une couronne sur la porte et le sapin illuminé derrière la fenêtre.
   Les deux cambrioleurs tombent dans tous les pièges : le grand maigre glisse sur les marches verglacées et s'envole les pieds en l'air ; le petit trapu prend en pleine figure le pot de peinture qui se balance au bout de sa corde.
   Dans le jardin, le petit garçon, les mains plaquées sur les joues, pousse son célèbre cri. Repère : le pied de la façade, le jardin vers +z. */
import { PI, sin, cos, abs, bx, barre, perle, acteur, croisee } from './communs.js';
const BR = '#a8322a', VERT2 = '#1f5a3a', NEIGE = '#f6f8ff', GIVRE = '#cfe8ff';
export function kevin(k, T, A) {
  const n = T.ici(k), L = 3.4, Hm = 1.95;
  k.boite('brique', BR, L, Hm, 1.3, 0, 0, -.65); k.boite('lisse', '#efe8dc', L + .08, .1, 1.38, 0, Hm * .5, -.65); k.prisme('lisse', '#3a3a48', L + .3, 1.05, 1.6, 0, Hm, -.65); k.prisme('lisse', NEIGE, L + .36, 1.0, 1.5, 0, Hm + .1, -.65);
  k.boite('brique', '#8a2a24', .34, 1.0, .34, .95, Hm + .4, -.85); k.boite('lisse', NEIGE, .4, .08, .4, .95, Hm + 1.4, -.85);
  for (const [x, y] of [[-1.15, .3], [1.15, .3], [-1.15, 1.2], [0, 1.2], [1.15, 1.2]]) { croisee(k, x, y, .005, .44, .52, { c: '#f4f0e8', v: '#ffd890', e: 1.05 }); for (const v of [-1, 1]) bx(k, 'lisse', VERT2, .14, .56, .03, x + v * .3, y - .02, .02); }
  /* le sapin illuminé derrière la grande fenêtre ; la porte et sa couronne ; le perron verglacé et son auvent */
  k.cone('feuille', '#2f6b3a', .17, .4, 8, -1.15, .32, -.06); for (let i = 0; i < 5; i++) perle(k, 'lumineux', ['#ff3a3a', '#ffd23a', '#3a8aff'][i % 3], .03, -1.15 + .1 * cos(i * 2.4), .38 + i * .06, .0);
  bx(k, 'lisse', '#2a1a18', .56, .95, .04, 0, .3, .01); bx(k, 'lisse', VERT2, .5, .9, .05, 0, .3, .03); k.tore('feuille', '#2f7a3a', .14, .045, 0, .9, .08, { n: 14 }); k.boule('lisse', '#d8202a', .05, 0, .78, .11, { n: 8, sx: 1.6, sy: .7 });
  for (let i = 0; i < 3; i++) { const p = .7 - i * .2; k.boite('pierre', i % 2 ? '#c8c0b8' : '#d8d0c8', 1.0, .1, p, 0, i * .1, p / 2); k.boite('lisse', GIVRE, .9, .014, p - .04, 0, i * .1 + .1, p / 2); }
  k.boite('lisse', '#efe8dc', 1.2, .08, .55, 0, 1.32, .27); k.boite('lisse', NEIGE, 1.24, .06, .58, 0, 1.4, .27); for (const v of [-1, 1]) barre(k, 'lisse', '#efe8dc', [v * .55, .3, .5], [v * .55, 1.32, .5], .05, 6);
  A.file(k, [[-L / 2 - .1, Hm + .02, .18], [L / 2 + .1, Hm + .02, .18]], .13, .04, { c: '#ff4a4a' }); A.file(k, [[-L / 2 - .1, Hm * .5 + .1, .03], [L / 2 + .1, Hm * .5 + .1, .03]], .16, .035, { c: '#5ab8ff' }); A.file(k, [[-.62, 1.3, .56], [.62, 1.3, .56]], .12, .035, { c: '#ffd23a' });
  /* le pot de peinture et le petit cambrioleur qui le prend en pleine figure */
  const pot = T.piece(n, q => { barre(q, 'lisse', '#e8dcc8', [0, 0, 0], [0, -.75, 0], .012); q.cyl('metal', '#c8ccd4', .09, .09, .18, 10, 0, -.95, 0); q.cyl('lisse', '#3a8ae0', .092, .092, .07, 10, 0, -.9, 0); }, { x: .45, y: 1.3, z: .5, ry: .5 });
  const ha = acteur(T, n, { x: .8, z: 1.32, ry: PI - .4, s: .95 }, { haut: '#5a4a3a', bas: '#3a3a48', veste: '#5a4a3a', p: 0, ch: 1, coiffe: 'beret', cc: '#2a2a30', plus: (q, o) => q.boule('lisse', '#3a2a24', .08, 0, o.T - .08, .07, { n: 8, sy: .6, sz: .5 }) }, 'gd');
  T.anime(t => { const u = sin(t * 2.2), choc = Math.max(0, u - .4) / .6; pot.rotation.x = -.45 - .5 * u; ha.corps.rotation.x = -.4 * choc; ha.corps.rotation.z = .2 * sin(t * 6) * choc; ha.g.rotation.set(-.4 - 2.2 * choc, 0, -.4); ha.d.rotation.set(-.4 - 2.2 * choc, 0, .4); });
  /* le grand maigre qui s'envole des marches verglacées */
  const ma = acteur(T, n, { x: -.62, z: .7, ry: PI, s: 1.15 }, { haut: '#3a4a5a', bas: '#2a2a3a', veste: '#3a4a5a', p: 1, ch: 0, coiffe: 'beret', cc: '#7a2a2a' }, 'gd');
  T.anime(t => { const w = sin(t * 3.1); ma.corps.rotation.x = -1.75 - .25 * w; ma.corps.position.y = .7 + .1 * abs(w); ma.g.rotation.set(-1.8 + .9 * w, 0, -1.0); ma.d.rotation.set(-1.8 - .9 * w, 0, 1.0); });
  /* le petit garçon au cri, les mains sur les joues */
  acteur(T, n, { x: 1.7, z: 1.7, ry: -.2, s: .85 }, { haut: '#d8202a', bas: '#3a4a6a', p: 1, ch: 4, g: [[.13, .6, .1], [.11, .88, .1]], d: [[.13, .6, .1], [.11, .88, .1]], plus: (q, o) => perle(q, 'lisse', '#2a1418', .045, 0, o.T - .05, .12, { sy: 1.4 }) });
  for (const [x, z, s] of [[-2.15, .5, .8], [2.2, -.2, .7]]) k.dans(x, 0, z, 0, s, () => { k.cyl('ecorce', '#5a3e2c', .07, .09, .3, 6); for (let i = 0; i < 3; i++) { k.cone('feuille', '#2f6b4a', .55 - i * .13, .55, 9, 0, .3 + i * .32, 0); k.cone('lisse', NEIGE, (.55 - i * .13) * .6, .25, 9, 0, .62 + i * .32, 0); } for (let i = 0; i < 6; i++) perle(k, 'lumineux', ['#ff3a3a', '#ffd23a', '#3a8aff'][i % 3], .05, .4 * cos(i * 2.1) * (1 - i / 7), .45 + i * .13, .4 * sin(i * 2.1) * (1 - i / 7)); });
  k.dans(-2.3, 0, 1.7, .3, 1, () => { k.boule('lisse', NEIGE, .26, 0, .22, 0, { n: 12 }); k.boule('lisse', NEIGE, .19, 0, .6, 0, { n: 12 }); k.boule('lisse', NEIGE, .13, 0, .88, 0, { n: 10 }); k.cone('lisse', '#ff8a2a', .03, .14, 6, 0, .88, .12, { rx: PI / 2 }); for (const v of [-1, 1]) { perle(k, 'lisse', '#1a1418', .022, v * .05, .92, .115); barre(k, 'bois', '#5a3e2c', [v * .17, .62, 0], [v * .4, .82, 0], .02); } k.cyl('lisse', '#1a1418', .1, .1, .14, 10, 0, .98, 0); k.tore('tissu', '#d8202a', .14, .035, 0, .74, 0, { rx: PI / 2, n: 12 }); });
}
