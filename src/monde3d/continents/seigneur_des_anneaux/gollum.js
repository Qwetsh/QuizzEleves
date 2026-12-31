/* « MON PRÉCIEUX » : la créature maigre et pâle, accroupie sur son rocher au milieu de la mare, énormes yeux ronds, grandes oreilles, trois cheveux sur le crâne ; elle tient à deux mains un poisson qui gigote
   et le porte à sa bouche en se balançant. Repère : sommet du rocher. */
import { PI, sin, abs, bx, barre, perle, BLANC } from './communs.js';
const PG = '#cdbfa2', PG2 = '#a99a7e';
export function gollum(k, T, y0) {
  k.roc('roche', '#6f6a62', .55, 0, y0 - .2, 0, 2); k.roc('roche', '#7a756c', .35, .45, y0 - .45, .25, 3); k.roc('roche', '#655f58', .28, -.5, y0 - .5, -.1, 4);
  const R = T.ici(k), C = T.piece(R, q => {
    for (const v of [-1, 1]) { barre(q, 'lisse', PG, [v * .08, .28, -.05], [v * .2, .5, .2], .065, 6, .05); barre(q, 'lisse', PG, [v * .2, .5, .2], [v * .17, .03, .18], .055, 6, .04); bx(q, 'lisse', PG2, .1, .04, .2, v * .17, 0, .22); }
    bx(q, 'tissu', '#5a4a3a', .22, .1, .14, 0, .26, -.03); barre(q, 'lisse', PG, [0, .28, -.06], [0, .62, .1], .11, 8, .09); for (let i = 0; i < 4; i++) q.tore('lisse', PG2, .095 - i * .004, .008, 0, .38 + i * .06, -.01 + i * .03, { rx: PI / 2 + .45, n: 10, arc: PI, rz: PI });
    q.boule('lisse', PG, .17, 0, .8, .16, { n: 12, sy: .92 }); q.boule('lisse', PG, .1, 0, .7, .28, { n: 9, sy: .7 }); for (const v of [-1, 1]) { q.boule('lisse', '#eef4ff', .065, v * .068, .84, .29, { n: 9 }); perle(q, 'lisse', '#6ab0e0', .035, v * .07, .84, .345); perle(q, 'lisse', '#0c0c10', .018, v * .07, .84, .37); q.plaque('lisse', PG2, [[0, -.05], [.2, .02], [.26, .12], [.08, .06], [0, .05]].map(([a, b]) => [v * a, b]), .015, v * .15, .8, .12, { ry: -v * .4 }); }
    bx(q, 'lisse', '#5a3a3a', .1, .015, .02, 0, .7, .36); for (let i = 0; i < 3; i++) barre(q, 'lisse', '#3a3430', [-.04 + i * .04, .96, .14], [-.07 + i * .07, 1.03, .05], .008, 3);
  }, { y: 0 }), B = [-1, 1].map(v => T.piece(C, q => { barre(q, 'lisse', PG, [0, 0, 0], [v * .02, -.12, .14], .045, 5); barre(q, 'lisse', PG, [v * .02, -.12, .14], [-v * .03, .02, .28], .04, 5); perle(q, 'lisse', PG, .035, -v * .03, .02, .3); }, { x: v * .1, y: .58, z: .1 }));
  const P = T.piece(C, q => { q.boule('lisse', '#8ab0c0', .07, 0, 0, 0, { n: 9, sx: .7, sz: 2.3 }); q.cone('lisse', '#6a90a8', .07, .1, 4, 0, 0, -.2, { rx: -PI / 2, sx: .3 }); perle(q, 'lisse', '#111111', .012, .04, .02, .1); perle(q, 'lisse', BLANC, .02, .045, .02, .11); }, { x: 0, y: .62, z: .4, ry: PI / 2 });
  T.anime(t => { const b = sin(t * 1.6); C.rotation.x = .12 + .08 * b; C.position.y = .02 * abs(b); C.rotation.y = .3 * sin(t * .5); B.forEach(o => { o.rotation.x = -.2 + .25 * b; }); P.rotation.set(.3 * sin(t * 11), PI / 2 + .5 * sin(t * 9), 0); P.position.y = .6 + .06 * b; });
}
