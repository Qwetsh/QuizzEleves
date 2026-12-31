/* BONNIE ET CLYDE : la petite banque de campagne à colonnes, portes grandes ouvertes ; les deux amants en fuite en sortent au pas de course, elle en béret et jupe longue, lui en feutre clair et bretelles, un sac de billets à chaque main.
   Leur berline des années trente, criblée d'impacts, les attend moteur tournant, et les billets volent derrière eux. Repère : le perron de la banque, face à +z. */
import { PI, sin, cos, bx, barre, perle, lum, acteur, auto, feutre, CHEMISE } from './communs.js';
const PIERRE = '#e2d8c4', SAC = '#cdb88a';
const sac = (q, x, y, z) => { q.boule('tissu', SAC, .12, x, y - .1, z, { n: 9, sy: 1.15 }); q.cyl('tissu', '#b8a274', .045, .06, .06, 8, x, y + .02, z); };
export function banque(k, T) {
  k.dans(0, 0, -.75, 0, 1, () => { k.boite('pierre', PIERRE, 2.4, 1.6, 1.3, 0, 0, 0); bx(k, 'pierre', '#cfc4ae', 2.5, .14, 1.4, 0, 1.6, 0); k.prisme('pierre', PIERRE, 1.5, .4, .3, 0, 1.74, .58); for (let i = 0; i < 3; i++) bx(k, 'pierre', '#c9bfa8', 1.6 - i * .2, .08, .3, 0, i * .08, .75 + .22 - i * .1);
    for (const v of [-1, 1]) { k.tour('pierre', '#f2ece0', [[.1, 0], [.09, .04], [.075, .08], [.07, 1.32], [.1, 1.38], [.1, 1.42]], 12, v * .52, .18, .82); lum(k, 1.2, q => bx(q, 'lumineux', '#ffd88a', .32, .5, .02, v * .88, .5, .66)); for (let i = 0; i < 4; i++) barre(k, 'metal', '#3a3a46', [v * .88 - .12 + i * .08, .5, .69], [v * .88 - .12 + i * .08, 1.0, .69], .02); }
    bx(k, 'lisse', '#16151c', .56, .9, .02, 0, .18, .655); for (const v of [-1, 1]) bx(k, 'bois', '#5a3a28', .28, .9, .04, v * .42, .18, .76, v * .9); bx(k, 'dore', '#d8b04a', .9, .08, .04, 0, 1.2, .66); });
  k.dans(1.15, 0, 1.3, -.12, 1, () => auto(k, '#9a8c6a', { forme: 'ancienne', trous: 16 }));
  const R = T.ici(k), bonnie = acteur(T, R, { x: -.55, z: .55, ry: .9 }, { haut: '#e8dcc6', bas: '#a8926a', robe: true, p: 2, ch: 2, coupe: 'court', coiffe: 'beret', cc: '#e8d0a8', pieds: '#4a2e22', plus: q => { q.tour('tissu', '#c8243a', [[.07, 0], [.11, .03], [.08, .07]], 10, 0, .7, 0); } }, 'gd'), clyde = acteur(T, R, { x: -.2, z: .4, ry: 1.1 }, { haut: CHEMISE, bas: '#8a7a5a', p: 0, ch: 0, pieds: '#3a2418', coiffe: null, plus: (q, { T: t }) => { for (const v of [-1, 1]) bx(q, 'lisse', '#5a3a28', .025, .3, .02, v * .06, .42, .11); bx(q, 'lisse', '#7a2a2a', .03, .2, .02, 0, .47, .113); feutre(q, t, '#ece2cc', '#5a3a28'); } }, 'gd');
  for (const [a, v] of [[bonnie, 0], [clyde, 1]]) for (const b of [a.g, a.d]) T.piece(b, q => sac(q, 0, -.36, .07), {});
  const B = Array.from({ length: 9 }, (_, i) => T.piece(R, q => { bx(q, 'lisse', '#8fbf7a', .16, .01, .08, 0, 0, 0); bx(q, 'lisse', '#5f8f5a', .05, .012, .05, 0, 0, 0); }));
  T.anime(t => { for (const [a, d] of [[bonnie, 0], [clyde, 1.7]]) { const w = t * 7 + d; a.g.rotation.x = .6 * sin(w); a.d.rotation.x = -.6 * sin(w); a.corps.position.y = .04 * Math.abs(sin(w)); }
    B.forEach((o, i) => { const u = (t * .35 + i / 9) % 1; o.position.set(-.3 + .9 * u + .25 * sin(i * 2.1), .35 + .9 * Math.sin(u * PI) + .12 * sin(t * 3 + i), .1 + .6 * u - .3 * cos(i)); o.rotation.set(t * 2 + i, t * 1.3 + i, t * 1.7); o.scale.setScalar(Math.max(.001, Math.min(1, u * 8, (1 - u) * 5))); }); });
}
