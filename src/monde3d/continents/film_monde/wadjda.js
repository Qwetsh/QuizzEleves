/* WADJDA, une ruelle de Riyad : murs blancs, balcons fermés de moucharabiehs de bois, un palmier, la porte verte. La fillette en abaya noire, baskets aux pieds, pédale sur son vélo vert
   tout neuf et fait la course avec le garçon du quartier ; elle le dépasse à chaque tour. Repère : le milieu de la ruelle, qui court le long de x. */
import { PI, sin, cos, bx, barre, perle, acteur, trajet, palmier, CHAUX } from './communs.js';
const BOIS = '#8a5a34', VERT = '#2fbf4a';
const velo = (q, c) => { for (const z of [-.28, .28]) q.tore('lisse', '#1b1a22', .17, .02, 0, .17, z, { ry: PI / 2, n: 16 }); barre(q, 'metal', c, [0, .17, -.28], [0, .4, -.02], .03); barre(q, 'metal', c, [0, .4, -.02], [0, .45, .2], .03); barre(q, 'metal', c, [0, .17, .28], [0, .55, .2], .03); barre(q, 'metal', c, [0, .17, -.28], [0, .2, 0], .03); barre(q, 'metal', c, [0, .2, 0], [0, .4, -.02], .03); bx(q, 'lisse', '#2a2430', .07, .03, .14, 0, .44, -.08); barre(q, 'metal', '#c9ccd6', [-.15, .57, .2], [.15, .57, .2], .02); };
export function wadjda(k, T) {
  /* les maisons blanches au fond, moucharabiehs, portes ; devant, un simple muret pour laisser voir la ruelle */
  for (const v of [-1, 1]) for (let i = 0; i < 3; i++) { const x = -1.6 + i * 1.6, h = v > 0 ? .32 : .95 + (i % 2) * .25, z = v * 1.05; k.pousse(x, 0, z + v * .3); bx(k, 'platre', i % 2 ? CHAUX : '#f6efe0', 1.55, h, v > 0 ? .18 : .6, 0, 0, v > 0 ? -.2 : 0); if (v < 0) for (let j = 0; j < 5; j++) bx(k, 'platre', '#e8dcc6', .18, .1, .62, -.6 + j * .3, h, 0); else bx(k, 'platre', '#e8dcc6', 1.58, .05, .22, 0, h, -.2);
      if (v < 0) { k.boite('bois', BOIS, .6, .42, .2, .25, .45, .35); for (let j = 0; j < 5; j++) bx(k, 'bois', '#c99a62', .02, .36, .02, .02 + j * .1, .48, .45); for (let j = 0; j < 3; j++) bx(k, 'bois', '#c99a62', .5, .02, .02, .25, .55 + j * .1, .45); bx(k, 'lisse', i === 1 ? '#2fae5a' : '#7a5a3a', .3, .48, .02, -.45, 0, .31); } k.tire(); }
  palmier(k, 2.35, 0, -.4, 1.7, .25);
  /* la course : la fillette et son vélo vert, le garçon */
  const R = T.ici(k), mk = (c, o) => { const v = T.piece(R, q => velo(q, c), { s: .95 }), p = acteur(T, v, { y: .16, z: -.05, s: .62 }, o, 'gd'); return [v, p]; },
    [v1, fille] = mk(VERT, { robe: true, haut: '#16141c', chev: '#16141c', pieds: '#f4f1ea', p: 1, coupe: 'long', plus: (q, { T: h }) => q.boule('tissu', '#16141c', .15, 0, h + .02, -.02, { n: 10, sy: 1.05 }) }), [v2, gars] = mk('#d72a2a', { haut: '#f4f1ea', bas: '#3a4a7a', p: 3, ch: 3 }), L = trajet([[2.0, 0, -.05], [-2.0, 0, -.25], [-2.3, 0, .2], [2.3, 0, .35]]);
  T.anime(t => { const a = t / 10; L(a + .04 + .03 * sin(t * .5), v1); L(a, v2); for (const [v, p] of [[v1, fille], [v2, gars]]) { v.rotation.z = .05 * sin(t * 5); p.g.rotation.set(-1.3, 0, .3); p.d.rotation.set(-1.3, 0, -.3); p.corps.rotation.x = .25; } });
}
