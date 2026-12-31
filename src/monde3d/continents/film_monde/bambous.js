/* TIGRE ET DRAGON, la forêt de bambous : de hautes tiges vert tendre qui ploient au vent, et tout en haut, deux combattants en robe claire qui se tiennent sur la pointe des cannes,
   épée tendue, et sautent de l'une à l'autre. Plus loin (lanternes) : la cour fermée de la grande maison, ses toits gris relevés et ses lanternes rouges allumées partout. Repères : le centre du bosquet ; le milieu de la cour. */
import { PI, TAU, sin, cos, hasard, bx, barre, perle, lum, acteur, equipier, LAQUE } from './communs.js';
const BAMBOU = '#8ac43a', BAMBOU2 = '#6aa830', NOEUD = '#5a8a2a';
const FEUILLE = [[0, 0], [.035, .1], [.02, .26], [0, .32], [-.02, .26], [-.035, .1]];
const tige = (q, h, c) => { q.cyl('bois', c, .04, .05, h, 7, 0, 0, 0); for (let y = .45; y < h; y += .45) q.cyl('bois', NOEUD, .052, .052, .03, 7, 0, y, 0); for (let i = 0; i < 4; i++) { const y = h * (.55 + i * .13); for (let j = 0; j < 5; j++) { q.pousse(0, y, 0, i * 1.3 + j * 1.257); q.plaque('feuille', (i + j) % 2 ? '#7ab83a' : '#5a9a2a', FEUILLE, .012, 0, 0, .03, { rx: 1.25 + .25 * (j % 2) }); q.tire(); } } };
export function bambous(k, T) {
  const r = hasard(8), R = T.ici(k), hautes = [];
  for (let i = 0; i < 34; i++) { const a = i * 2.39996, d = .3 + 1.5 * Math.sqrt(i / 34), x = cos(a) * d, z = sin(a) * d * .8, h = 2.2 + r(0, 1.1) - (z > .5 ? .9 : 0), c = i % 3 ? BAMBOU : BAMBOU2;
    if (i % 4 === 0) hautes.push([T.piece(R, q => tige(q, h, c), { x, z }), h, i]); else k.dans(x, 0, z, r(0, TAU), 1, () => { k.pousse(0, 0, 0, 0, 1, r(-.06, .06), r(-.06, .06)); tige(k, h, c); k.tire(); }); }
  /* les deux combattants, chacun sur la pointe d'une tige qui ploie */
  const [ta, ha] = hautes[1], [tb, hb] = hautes[4], mk = (t, h, c, ch) => { const p = acteur(T, t, { y: h - .02, s: .55 }, { robe: true, haut: c, chev: '#16141c', coupe: ch, p: 2, pieds: '#3a3440' }, 'd'); T.piece(p.d, q => { barre(q, 'metal', '#e6ecf4', [0, -.38, .06], [0, -.4, .75], .018); bx(q, 'dore', '#e6b04a', .1, .02, .03, 0, -.39, .06); }); return p; };
  const A = mk(ta, ha, '#f4f1ea', 'chignon'), B = mk(tb, hb, '#8ab8e0', 'long');
  T.anime(t => { for (const [o, h, i] of hautes) { o.rotation.x = .07 * sin(t * .9 + i); o.rotation.z = .06 * sin(t * 1.1 + i * 2); }
    const s = sin(t * 1.4); ta.rotation.x = .12 * s; tb.rotation.x = -.12 * s; A.corps.rotation.y = Math.atan2(tb.position.x - ta.position.x, tb.position.z - ta.position.z); B.corps.rotation.y = A.corps.rotation.y + PI; A.d.rotation.x = -1.3 - .5 * sin(t * 3); B.d.rotation.x = -1.3 - .5 * sin(t * 3 + 1.4); A.corps.position.y = ha - .02 + .12 * Math.max(0, sin(t * 1.4)); B.corps.position.y = hb - .02 + .12 * Math.max(0, -sin(t * 1.4)); });
}
export function lanternes(k) {
  /* la cour grise, trois pavillons aux toits relevés, une lanterne rouge devant chaque porte et sur des perches */
  for (const [x, z, ry, l] of [[0, -1.0, 0, 2.6], [-1.45, .15, PI / 2, 1.6], [1.45, .15, -PI / 2, 1.6]]) k.dans(x, 0, z, ry, 1, () => { bx(k, 'pierre', '#8a8a92', l + .2, .14, .9, 0, 0, 0); k.boite('platre', '#b8b2a8', l, .7, .7, 0, .14, 0); for (let i = 0; i < 4; i++) k.cyl('bois', LAQUE, .045, .045, .7, 8, -l / 2 + .15 + i * (l - .3) / 3, .14, .37);
    k.prisme('tuile', '#4a4a56', l + .5, .45, 1.1, 0, .84, 0); for (const v of [-1, 1]) k.cone('tuile', '#4a4a56', .08, .25, 5, v * (l / 2 + .25), 1.0, .48, { rz: -v * .9 }); bx(k, 'lisse', '#2a2430', .4, .5, .02, 0, .14, .36);
    for (const v of [-1, 1]) lum(k, 1.7, q => { q.boule('lumineux', '#ff2a2a', .11, v * .45, .64, .5, { n: 10, sy: 1.25 }); q.cyl('lisse', '#2a2430', .06, .06, .03, 8, v * .45, .77, .5); }); });
  for (const [x, z] of [[-.7, .9], [.7, .9], [0, 1.4]]) { k.cyl('bois', '#3a2a22', .025, .03, 1.2, 6, x, 0, z); lum(k, 1.7, q => q.boule('lumineux', '#ff3a2a', .13, x, 1.12, z, { n: 10, sy: 1.25 })); }
  equipier(k, 0, 0, .3, PI, { robe: true, haut: '#d81e2a', chev: '#16141c', coupe: 'chignon', p: 2, s: .7, d: 'devant' });
}
