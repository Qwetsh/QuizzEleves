/* LE CIEL : trois chasseurs gris aux ailes en flèche tournent en patrouille serrée au-dessus du volcan, le dernier fait des tonneaux ; plus bas, deux drôles de machines volantes d'autrefois,
   toile et bois, font le tour de l'île en tanguant, leurs pilotes à grosses lunettes et longue écharpe au vent. Repère : celui de l'île. */
import { PI, sin, cos, bx, barre, perle, lum, equipier, BLANC, ROUGE } from './communs.js';
const GRIS = '#8a929e';
function chasseur(q) {
  q.cyl('lisse', GRIS, .07, .1, 1.3, 10, 0, -.65, 0, { rx: PI / 2 }); q.cone('lisse', GRIS, .07, .3, 10, 0, -.15, .8, { rx: PI / 2 }); bx(q, 'lisse', '#3a4a62', .1, .06, .25, 0, .08, .3);
  for (const v of [-1, 1]) { q.plaque('lisse', GRIS, [[0, .15], [.7, -.25], [.7, -.38], [0, -.3]], .025, v * .08, 0, 0, { rx: -PI / 2, sx: v }); q.plaque('lisse', GRIS, [[0, 0], [.08, 0], [.04, .32], [-.02, .32]], .02, v * .1, .05, -.62, { ry: PI / 2 }); lum(q, 2.4, l => l.cyl('lumineux', '#ffb84a', .045, .045, .02, 10, v * .05, -.01, -.66, { rx: PI / 2 })); }
  perle(q, 'lisse', ROUGE, .02, -.75, -.02, -.3); perle(q, 'lisse', '#3ad84a', .02, .75, -.02, -.3);
}
function machine(q, c) {
  bx(q, 'bois', '#c8a870', .08, .08, 1.1, 0, 0, -.2); for (const y of [.0, .35]) bx(q, 'tissu', c, 1.6, .02, .3, 0, y + .06, .2); for (const x of [-.6, -.2, .2, .6]) barre(q, 'bois', '#8a6a40', [x, .08, .2], [x, .41, .2], .012, 3);
  q.plaque('tissu', c, [[0, 0], [.3, 0], [.3, .2], [.05, .15]], .02, -.01, .02, -.72, { ry: PI / 2 }); bx(q, 'tissu', c, .5, .02, .18, 0, .04, -.68); bx(q, 'metal', '#5a5a60', .1, .1, .1, 0, -.02, .4);
  equipier(q, 0, -.12, -.05, 0, { haut: '#6a4a2a', bas: '#6a4a2a', p: 1, ch: 4, assis: true, s: .5, g: 'devant', d: 'leve', plus: (r, a) => { r.dome('tissu', '#5a3a22', .14, 0, a.T + .03, 0, { sy: .9 }); for (const v of [-1, 1]) r.tore('lisse', '#d8c070', .035, .012, v * .05, a.T + .02, .12, { n: 8 }); bx(r, 'tissu', BLANC, .05, .02, .45, .05, .72, -.3); } });
}
export function ciel(T) {
  const n = T.noeud(), F = [0, 1, 2].map(i => T.piece(n, chasseur, { s: .9 })), M = [['#f2e6c0', 0], ['#e8c8c8', PI]].map(([c, d]) => [T.piece(null, q => machine(q, c)), d]), He = M.map(([m]) => T.piece(m, q => { for (let i = 0; i < 2; i++) bx(q, 'bois', '#6a4a2a', .03, .44, .03, 0, -.22, 0, 0, 0, i * PI / 2); }, { y: -.02, z: .46 }));
  T.anime(t => {
    const a = t * .22; F.forEach((f, i) => { const r = 7.5 + (i === 1 ? -.7 : i === 2 ? .7 : 0), b = a - (i ? .1 : 0); f.position.set(3.6 + cos(b) * r, 10.5 + (i ? -.3 : 0) + .3 * sin(t + i), -6.5 + sin(b) * r * .6); f.rotation.set(0, Math.atan2(-sin(b), .6 * cos(b)), (i === 2 ? t * 2.2 : 0) + .45); });
    M.forEach(([m, d], i) => { const b = -t * .1 + d, R = 17.5; m.position.set(cos(b) * R, 5.2 + .4 * sin(t * .9 + i) + i * .5, sin(b) * R * .62); m.rotation.set(.08 * sin(t * 1.3 + i), Math.atan2(sin(b), -.62 * cos(b)), .15 * sin(t * .7 + i)); He[i].rotation.z = t * 14; });
  });
}
