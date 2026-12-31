/* LA CLASSE SANS TOIT : boiseries sombres, hautes fenêtres, tableau noir et blason. Le professeur en veste de tweed s'en va, son carton sous le bras ; à la porte, il se retourne :
   les élèves en blazer bleu marine sont montés debout sur leurs pupitres pour le saluer, malgré le directeur furieux. Dans la corbeille, les pages arrachées de l'introduction s'envolent. Repère : le milieu de la classe. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, equipier, phase, MARINE, TWEED } from './communs.js';
const BOISERIE = '#5a3a26', BOISC = '#8a5a34', PLATRE = '#efe2c4', ELEVE = (p, ch, o = {}) => ({ haut: '#f4f2ec', veste: MARINE, bas: '#6a6a74', p, ch, noeud: '#b8202a', ...o });
export function cercle(k, T) {
  const n = T.ici(k), W = 3.4, D = 2.4;
  /* plancher, murs : boiseries en bas, plâtre et hautes fenêtres au fond, tableau noir à gauche, porte à droite */
  k.boite('planches', '#a0703f', W + .2, .08, D + .2, 0, -.04, 0); k.boite('bois', BOISERIE, W + .2, .7, .14, 0, 0, -D / 2 - .03); bx(k, 'lisse', PLATRE, W + .2, .95, .12, 0, .7, -D / 2 - .03); bx(k, 'bois', BOISERIE, W + .3, .1, .2, 0, 1.62, -D / 2 - .03);
  for (const x of [-1.05, 0, 1.05]) { lum(k, .9, q => bx(q, 'lumineux', '#ffe4a8', .5, .72, .02, x, .78, -D / 2 + .05)); bx(k, 'bois', BOISERIE, .58, .06, .06, x, .75, -D / 2 + .06); bx(k, 'bois', BOISERIE, .04, .72, .04, x, .78, -D / 2 + .07); bx(k, 'bois', BOISERIE, .5, .04, .04, x, 1.12, -D / 2 + .07); }
  k.plaque('lisse', '#b8202a', [[-.14, .2], [.14, .2], [.14, 0], [0, -.16], [-.14, 0]], .03, -.52, 1.32, -D / 2 + .05); k.plaque('metal', '#e8c060', [[-.1, .16], [.1, .16], [.1, .02], [0, -.1], [-.1, .02]], .035, -.52, 1.32, -D / 2 + .06);
  for (const v of [-1, 1]) { k.boite('bois', BOISERIE, .14, .9, D + .2, v * (W / 2 + .03), 0, 0); bx(k, 'bois', BOISERIE, .2, .08, D + .3, v * (W / 2 + .03), .9, 0); } bx(k, 'lisse', '#2a4a3a', .04, .55, 1.4, -W / 2 + .08, .3, 0); bx(k, 'bois', BOISC, .06, .04, 1.44, -W / 2 + .1, .28, 0); for (let i = 0; i < 5; i++) bx(k, 'lisse', '#f4f4ec', .045, .02, .2 + .15 * (i % 3), -W / 2 + .1, .4 + i * .08, -.4 + .12 * (i % 2));
  bx(k, 'lisse', '#2a1a14', .05, .86, .62, W / 2 + .06, 0, -.3); k.boite('bois', BOISC, .06, .82, .55, W / 2 + .3, 0, -.1, -1.2); k.boite('bois', BOISERIE, W + .2, .32, .12, 0, 0, D / 2 + .03);
  /* l'estrade, le bureau, le directeur furieux, la corbeille et ses pages */
  k.boite('bois', BOISC, .7, .12, 2.0, -1.25, 0, 0); k.boite('bois', BOISERIE, .5, .45, .9, -1.2, .12, .1); bx(k, 'lisse', '#f4f0e0', .2, .02, .26, -1.2, .57, -.05);
  equipier(k, -1.45, .12, .1, PI / 2, { haut: '#e8e8ec', veste: '#2a2a34', bas: '#2a2a34', p: 2, ch: 5, g: 'hanche', d: 'hanche', noeud: '#4a4a5a' }); k.cyl('metal', '#6a6a74', .1, .08, .22, 10, -1.25, .0, .85);
  const PG = Array.from({ length: 7 }, (_, i) => T.piece(n, q => { bx(q, 'lisse', '#fbf8ee', .16, .005, .21, 0, 0, 0); bx(q, 'lisse', '#8a8a96', .1, .006, .01, 0, 0, -.06); }, { graine: i }));
  T.anime(t => PG.forEach((p, i) => { const u = phase(t, 5, i / 7), a = i * 2.3 + u * 5; p.position.set(-1.25 + cos(a) * .35 * u, .25 + 1.7 * sin(PI * u) * (1 - .2 * (i % 3)), .85 + sin(a) * .35 * u); p.rotation.set(u * 9 + i, u * 4, u * 6); p.scale.setScalar(u < .95 ? 1 : .001); }));
  /* les pupitres ; debout dessus, les élèves en blazer ; trois restent assis, tête basse */
  const STAND = [[-.45, -.72], [.3, -.72], [1.05, -.72], [-.45, .02], [.3, .02], [1.05, .74], [-.45, .74]], ASSIS = [[1.05, .02], [.3, .74]];
  for (const [x, z] of [...STAND, ...ASSIS]) { k.boite('bois', BOISC, .4, .05, .42, x, .38, z); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(k, 'metal', '#3a3a44', .03, .38, .03, x + a * .17, 0, z + b * .17); bx(k, 'bois', BOISERIE, .22, .03, .3, x + .32, .26, z); bx(k, 'bois', BOISERIE, .03, .25, .3, x + .44, .26, z); for (const a of [-1, 1]) bx(k, 'metal', '#3a3a44', .02, .26, .02, x + .32 + a * .09, 0, z); bx(k, 'lisse', '#7a2a2a', .16, .04, .12, x - .05, .43, z + .1); }
  STAND.forEach(([x, z], i) => equipier(k, x, .43, z, PI / 2 + (i % 2 ? .15 : -.1), { ...ELEVE(i % 3 ? 2 : 0, i % 4), s: .82, d: i === 2 ? 'bouche' : 'bas', g: 'bas' }));
  ASSIS.forEach(([x, z], i) => equipier(k, x + .3, .14, z, -PI / 2, { ...ELEVE(i + 1, 3), s: .82, assis: true, g: 'devant', d: 'devant' }));
  /* le professeur qui s'en va, son carton, et se retourne sur le pas de la porte */
  const P = acteur(T, n, { x: 1.45, y: 0, z: -.25, ry: -PI / 2, s: .95 }, { haut: '#e8e2d4', veste: TWEED, bas: '#5a4a3a', p: 0, ch: 1, noeud: '#7a3a2a', main: (q, v) => { if (v > 0) { bx(q, 'lisse', '#c8a068', .3, .22, .3, .05, -.5, .12); bx(q, 'lisse', '#f4f0e0', .26, .05, .26, .05, -.29, .12); } } }, 'dg');
  T.anime(t => { const u = phase(t, 10), r = Math.min(1, Math.max(0, (u - .2) * 5), Math.max(0, (.85 - u) * 5)); P.corps.rotation.y = -PI / 2 + 1.2 * (1 - r); P.d.rotation.set(-.5, 0, .1); P.g.rotation.set(-1.9 * r, 0, -.2 * r); });
}
