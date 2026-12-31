/* L'AÉROPORT DU « TERMINAL » : le hall vu en coupe, comme une maison de poupée, ses rangées de sièges bleus et son grand tableau des départs où tout clignote en rouge ;
   le voyageur coincé là, manteau et valise, y fait les cent pas, encore et encore. Derrière la baie vitrée, l'avion qu'il ne peut pas prendre, sa passerelle, et la tour de contrôle dont le radar tourne.
   Repère : le milieu du hall, l'avant ouvert vers +z. */
import { PI, sin, cos, bx, barre, perle, lum, marcheur, avion, chiffres, BLANC, VITRE, ACIER, BLEU, NOIRS } from './communs.js';
export function aeroport(k, T) {
  const n = T.ici(k);
  /* le hall : dalle, piliers, toit plat, baie vitrée du fond, tableau des départs */
  k.boite('lisse', '#e8e4dc', 3.0, .1, 1.6, 0, 0, -.2); for (let i = 0; i < 4; i++) bx(k, 'lisse', '#d8d2c6', .02, .01, 1.6, -1.2 + i * .8, .1, -.2);
  for (const x of [-1.45, 1.45]) { k.boite('platre', BLANC, .12, .9, 1.6, x, .1, -.2); bx(k, 'lisse', '#3a8ae0', .14, .05, 1.62, x, 1.0, -.2); } bx(k, 'lisse', '#3a8ae0', 3.0, .08, .14, 0, 1.0, -1.0);
  bx(k, 'lisse', VITRE, 2.8, .9, .04, 0, .1, -1.0); for (let i = 0; i <= 6; i++) bx(k, 'metal', ACIER, .04, .9, .06, -1.4 + i * .467, .1, -.98);
  k.dans(-.2, 1.08, -1.0, 0, 1, () => { for (const x of [-.6, .6]) barre(k, 'metal', NOIRS, [x, 0, 0], [x, .15, 0], .04); bx(k, 'lisse', '#1d1b24', 1.6, .62, .08, 0, .12, 0); lum(k, 1.6, q => { for (let r = 0; r < 5; r++) { bx(q, 'lumineux', '#ffd23a', .34, .06, .02, -.56, .2 + r * .1, .045); for (let j = 0; j < 4; j++) bx(q, 'lumineux', '#ff3a2a', .18, .06, .02, -.2 + j * .22, .2 + r * .1, .045); } }); chiffres(k, 'lumineux', '#ffd23a', '1215', .55, .8, .045, .1, .01); });
  /* les rangées de sièges bleus, une poubelle, un chariot à bagages */
  for (const z of [-.6, -.2]) for (let i = 0; i < 6; i++) k.dans(-1.1 + i * .26, .1, z, 0, 1, () => { bx(k, 'lisse', BLEU, .22, .04, .2, 0, .2, 0); bx(k, 'lisse', BLEU, .22, .22, .04, 0, .22, -.1, 0, -.15); barre(k, 'metal', ACIER, [0, 0, 0], [0, .2, 0], .025); });
  k.dans(1.0, .1, -.45, -.3, 1, () => { bx(k, 'metal', ACIER, .5, .03, .3, 0, .12, 0); for (const x of [-.22, .22]) k.cyl('lisse', NOIRS, .05, .05, .03, 8, x, .05, .14, { rz: PI / 2 }); barre(k, 'metal', ACIER, [-.25, .12, 0], [-.3, .5, 0], .025); bx(k, 'lisse', '#b85a3a', .3, .2, .22, .02, .15, 0); bx(k, 'lisse', '#3a6a5a', .22, .14, .18, .04, .35, 0); });
  /* le voyageur et sa valise, qui arpente le hall */
  const v = marcheur(T, n, { x: 0, y: .1, z: .28, s: .8 }, { haut: '#6a5a48', veste: '#4a4238', bas: '#3a3a44', p: 0, ch: 1, coupe: 'court', main: (q, s) => { if (s > 0) { bx(q, 'lisse', '#5a3a2a', .26, .3, .1, s * .05 + .1, -.6, .06); bx(q, 'lisse', NOIRS, .08, .04, .03, s * .05 + .02, -.44, .06); } } });
  /* dehors : la passerelle, l'avion qui attend, la tour de contrôle et son radar */
  k.dans(2.66, .3, -.75, -PI / 2, .5, () => avion(k, { derive: '#e8402c', trains: true })); bx(k, 'lisse', '#f2c43a', .03, .01, 1.0, 2.66, .01, .1);
  k.dans(2.1, 0, -2.9, 0, 1, () => { k.cyl('platre', BLANC, .22, .3, 2.1, 12, 0, 0, 0); k.cyl('lisse', '#d8dce6', .42, .3, .12, 12, 0, 2.1, 0); lum(k, .9, q => q.cyl('lumineux', '#9ad8ff', .42, .42, .3, 12, 0, 2.22, 0)); for (let i = 0; i < 10; i++) bx(k, 'metal', ACIER, .02, .3, .03, .42 * cos(i * .63), 2.22, .42 * sin(i * .63), -i * .63); k.cone('lisse', '#d8dce6', .46, .2, 12, 0, 2.52, 0); perle(k, 'lumineux', '#ff3a2a', .04, 0, 2.95, 0); barre(k, 'metal', ACIER, [0, 2.7, 0], [0, 2.95, 0], .03); });
  const ra = T.piece(n, q => { bx(q, 'lisse', '#e8ecf4', .5, .14, .04, 0, 0, 0, 0, -.3); barre(q, 'lisse', ACIER, [0, -.15, 0], [0, 0, 0], .03); }, { x: 2.1, y: 2.85, z: -2.9 });
  T.anime(t => { const c = t * .35 % 2, a = c < 1 ? c : 2 - c, e = a * a * (3 - 2 * a); v.corps.position.x = -1.1 + 2.0 * e; v.corps.rotation.y = c < 1 ? PI / 2 : -PI / 2; v.marche(t * 6, .6); ra.rotation.y = t * 1.8; });
}
