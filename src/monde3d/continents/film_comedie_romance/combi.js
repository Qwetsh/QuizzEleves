/* LE MINIBUS JAUNE QUI NE DÉMARRE QU'EN POUSSANT : sur un anneau de terre battue, le vieux minibus jaune et blanc, la porte latérale grande ouverte, file en toussant ;
   derrière lui toute la famille court pour le rattraper et sauter dedans : le père en polo, la mère, l'oncle barbu, le grand frère tout en noir et la petite fille aux grosses lunettes rouges qui trottine loin derrière. Repère : le centre de l'anneau. */
import { PI, sin, cos, abs, bx, barre, perle, marcheur, roue4, lunettes, trajet } from './communs.js';
import { ANNEAU } from './plan.js';
const JAUNE2 = '#ffd21a', CREME = '#f6f2e4';
/* Le minibus, nez vers +z, 2,3 de long */
export const minibus = q => {
  for (const x of [-.44, .44]) for (const z of [-.72, .72]) roue4(q, x, .18, z, .18, .13, CREME); q.boite('lisse', JAUNE2, 1.0, .55, 2.3, 0, .16, 0); q.boite('lisse', CREME, 1.0, .5, 2.3, 0, .71, 0); q.boite('lisse', CREME, .94, .1, 2.2, 0, 1.21, 0);
  q.plaque('lisse', CREME, [[-.5, 0], [.5, 0], [0, -.34]], .03, 0, .71, 1.15); for (const v of [-1, 1]) { bx(q, 'lisse', '#9ac8e0', .4, .3, .02, v * .22, .84, 1.155); perle(q, 'lumineux', '#fff6d8', .08, v * .33, .44, 1.16); } bx(q, 'metal', '#dfe4ec', 1.04, .08, .08, 0, .2, 1.18); bx(q, 'metal', '#dfe4ec', 1.04, .08, .08, 0, .2, -1.18); perle(q, 'metal', '#dfe4ec', .1, 0, .6, 1.17, { sz: .3 });
  for (const v of [-1, 1]) for (let i = 0; i < 4; i++) { if (v > 0 && i === 2) continue; bx(q, 'lisse', '#9ac8e0', .02, .28, .38, v * .505, .82, .75 - i * .48); } bx(q, 'lisse', '#2a2420', .02, .95, .5, .505, .2, -.0); bx(q, 'lisse', JAUNE2, .5, .7, .03, .74, .22, -.25, -1.2);
};
export function combi(k, T, H) {
  const [cx, cz, a, b] = ANNEAU, P = Array.from({ length: 18 }, (_, i) => { const t = i / 18 * Math.PI * 2, x = cx + a * cos(t), z = cz + b * sin(t); return [x, H(x, z), z]; }), voie = trajet(P);
  k.dans(cx, H(cx, cz), cz, 0, 1, () => { for (let i = 0; i < 4; i++) k.roc('pierre', '#c8b090', .18 + .06 * (i % 2), (i - 1.5) * .5, -.05, .1 * sin(i * 2), i, { sy: .6 }); barre(k, 'bois', '#8a6040', [.9, 0, 0], [.9, .7, 0], .05, 5); k.plaque('bois', '#f6f4ee', [[0, 0], [.42, 0], [.42, .28], [0, .28]], .03, .7, .6, .02); });
  const bus = T.piece(null, minibus, { s: .95 });
  const F = [['#3a6ab8', '#c8b890', 0, 3, 1], ['#e8a0b8', '#6a6a8a', 2, 1, 1], ['#a8b8c8', '#4a4a5a', 1, 4, 1], ['#15131a', '#15131a', 3, 2, 1.05], ['#e8283a', '#e8283a', 2, 1, .62]].map(([h, bas, p, ch, s], i) => [marcheur(T, null, { s }, { haut: h, bas, p, ch, coupe: i === 1 ? 'long' : i === 3 ? 'long' : 'court', plus: (q, o) => { if (i === 4) lunettes(q, o.T, '#c8202a'); if (i === 2) q.boule('lisse', '#5a4030', .1, 0, o.T - .08, .06, { n: 8, sy: .9, sz: .6 }); } }), i]);
  T.anime(t => { const u = t / 15, sec = abs(sin(t * 9)) * .03; voie(u, bus); bus.position.y += sec; bus.rotation.z = .02 * sin(t * 7);
    F.forEach(([m, i]) => { const v = u - .085 - i * .045 - (i === 4 ? .04 : 0); voie(v, m.corps); m.corps.position.y += .05 * abs(sin(t * 9 + i)); m.marche(t * 9 + i * 1.3, .95); if (i < 2) { m.g.rotation.x = -1.45; m.d.rotation.x = -1.45; } else if (i === 4) { m.g.rotation.x = -2.4; m.d.rotation.x = -.4 + .8 * sin(t * 9); } }); });
}
