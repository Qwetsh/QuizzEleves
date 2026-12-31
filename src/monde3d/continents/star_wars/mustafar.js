/* MUSTAFAR, LA PLANÈTE DE FEU : au fond, un volcan noir dont le cratère rougeoie et d'où la lave descend jusqu'au bord de l'île ; des aiguilles de roche noire.
   Devant, le duel au-dessus du fleuve de lave : le maître en robe brune, sabre bleu levé, tient la hauteur sur son promontoire, face à son ancien élève en noir,
   juché sur une petite plateforme flottante qui tangue au-dessus du feu. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, jedi, sabre, BLEU } from './communs.js';
const NOIRR = '#2a2228', NOIRR2 = '#3a3036';
/* Aiguilles de roche : [x, z, hauteur] dans le repère de l'île, altitude donnée par h(x, z) */
export function aiguilles(k, h, L) { L.forEach(([x, z, H], i) => { k.roc('roche', i % 2 ? NOIRR : NOIRR2, .45, x, h(x, z) + H * .3, z, i + 3, { sy: H * 1.3, sx: .9 }); k.roc('roche', NOIRR, .3, x + .4, h(x, z) + H * .15, z + .2, i + 5, { sy: H * .8 }); }); }
/* Le cratère qui rougeoie */
export function cratere(k, y) { lum(k, 2.6, () => { k.cyl('lumineux', '#ff7a1a', .55, .55, .02, 20, 0, y, 0); k.cyl('lumineux', '#ffc040', .3, .3, .02, 14, 0, y + .02, 0); }); }
export function duel(k, T, [ox, oz, oh], [ax, az, ah]) {
  const o = T.ici(k), vers = Math.atan2(ax - ox, az - oz);
  /* le maître, sur la hauteur */
  const m = acteur(T, o, { x: ox, y: oh, z: oz, ry: vers }, jedi({ haut: '#e0cfac', bas: '#c9b08a', manteau: '#7a5436', chev: '#c0783a', barbe: true, p: 2 }), 'gd'); m.d.rotation.set(-2.3, 0, .2); m.g.rotation.set(-.6, 0, -.6);
  T.piece(m.d, q => sabre(q, BLEU, [.05, -.38, .06], [0, 0, 1], .78), {});
  /* l'élève, sur sa plateforme flottante */
  const P = T.piece(o, q => { q.cyl('metal', '#5a5e68', .55, .5, .08, 18, 0, -.08, 0); q.tore('metal', '#8a8e98', .54, .03, 0, 0, 0, { rx: PI / 2, n: 24 }); q.cone('metal', '#3a3c44', .25, .5, 10, 0, -.58, 0, { rx: PI }); lum(q, 2.4, () => { perle(q, 'lumineux', '#ff5a3a', .05, 0, -.6, 0); for (let i = 0; i < 6; i++) perle(q, 'lumineux', '#ffb060', .03, cos(i) * .5, -.04, sin(i) * .5); }); }, { x: ax, y: ah, z: az });
  const a = acteur(T, P, { x: 0, y: 0, z: 0, ry: vers + PI }, jedi({ haut: '#2a2226', bas: '#1e1a1e', manteau: '#141216', chev: '#4a3020', coupe: 'long', pieds: '#141216' }), 'gd'); a.g.rotation.set(-.9, 0, -.5);
  T.piece(a.d, q => sabre(q, BLEU, [.05, -.38, .06], [0, 0, 1], .74), {});
  T.anime(t => { P.position.y = ah + .12 * sin(t * 1.4); P.rotation.z = .08 * sin(t * 1.1); P.rotation.x = .05 * sin(t * .8); const u = sin(t * 3.1);
    a.d.rotation.set(-1.4 + .5 * u, 0, .3 * u); a.corps.rotation.x = .1 + .06 * u; m.d.rotation.set(-2.3 + .25 * Math.max(0, -u), 0, .2); m.corps.position.y = oh + .02 * Math.abs(sin(t * 1.5)); });
}
