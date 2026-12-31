/* LES MARAIS DES MORTS : une eau noire et immobile, des mottes d'herbe rase, des roseaux secs ; au ras de l'eau flottent des flammèches comme des bougies, et dans l'eau, les visages pâles des morts.
   Gollum les guide : maigre, pâle, à quatre pattes sur les mottes, énormes yeux ronds, grandes oreilles, trois mèches sur le crâne, un pagne ; il brandit un poisson qui gigote et se retourne vers ses maîtres.
   Le porteur, fasciné, se penche vers un visage ; le jardinier le retient. Repère : le milieu du marais, au niveau de l'eau. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, lum, acteur, HEROS, fuseau, hasard } from './communs.js';
import { tdPrecious, tdBall, tdLeaf, tdReflet, tdMarais } from './maquette.js';
const PG = '#cfc2a4', PG2 = '#a99c80', OEIL = '#f2f6ff';
/* Gollum accroupi comme une grenouille, tourné vers +z, environ 0,6 de haut : genoux pointus remontés le long du torse, mains à plat devant, tête énorme portée en avant ;
   renvoie le corps, la tête et le bras qui brandit le poisson */
export function gollum(T, R, pos) {
  const C = T.piece(R, q => {
    fuseau(q, 'lisse', PG, [[0, .26, -.13, .075, .07], [0, .33, -.02, .085, .075], [0, .4, .1, .07, .065], [0, .46, .17, .038]], { n: 9 }); for (let i = 0; i < 5; i++) perle(q, 'lisse', PG2, .016, 0, .3 + i * .035, -.09 + i * .055);
    for (let i = 0; i < 3; i++) q.tore('lisse', PG2, .062 - i * .004, .006, 0, .36 + i * .025, .02 + i * .03, { rx: PI / 2 - .9, n: 10, arc: PI, rz: PI });
    bx(q, 'tissu', '#4a3a2a', .17, .07, .14, 0, .2, -.14); bx(q, 'tissu', '#3a2c20', .08, .1, .03, 0, .13, -.06);
    for (const v of [-1, 1]) {
      fuseau(q, 'lisse', PG, [[v * .06, .25, -.12, .045], [v * .13, .33, -.02, .04], [v * .16, .4, .05, .032]], { n: 6 }); fuseau(q, 'lisse', PG, [[v * .16, .4, .05, .032], [v * .15, .22, -.02, .028], [v * .14, .04, -.07, .024]], { n: 6 }); perle(q, 'lisse', PG2, .03, v * .16, .405, .055);
      bx(q, 'lisse', PG2, .065, .025, .17, v * .14, 0, -.05); for (let j = -1; j <= 1; j++) barre(q, 'lisse', PG2, [v * .14 + j * .02, .01, .03], [v * .14 + j * .03, .005, .08], .014, 3);
      if (v < 0) { fuseau(q, 'lisse', PG, [[v * .07, .4, .1, .032], [v * .12, .24, .15, .026], [v * .11, .04, .24, .022]], { n: 6 }); for (let j = -1; j <= 1; j++) barre(q, 'lisse', PG2, [v * .11, .03, .24], [v * .11 + j * .03, .005, .31], .012, 3); }
    }
  }, pos);
  const Te = T.piece(C, q => {
    tdPrecious(q); q.boule('lisse', PG, .12, 0, .02, 0, { n: 14, sx: 1.12, sy: .95 }); q.boule('lisse', PG, .075, 0, -.05, .07, { n: 10, sx: 1.1, sy: .7 }); bx(q, 'lisse', '#3a2626', .07, .01, .02, 0, -.08, .13); perle(q, 'lisse', PG2, .016, 0, -.02, .135); perle(q, 'lisse', '#f0f0e0', .012, .012, -.075, .14);
    for (const v of [-1, 1]) { q.boule('lisse', OEIL, .062, v * .056, .035, .1, { n: 12 }); q.boule('lisse', '#3a98e0', .038, v * .06, .036, .148, { n: 10, sz: .45 }); perle(q, 'lisse', '#06060a', .021, v * .061, .037, .162); perle(q, 'lisse', '#ffffff', .009, v * .05, .052, .168); q.boule('lisse', PG2, .05, v * .056, .095, .085, { n: 8, sy: .3, sz: .8 });
      q.plaque('lisse', PG, [[0, -.035], [.11, .0], [.2, .07], [.1, .055], [0, .045]].map(([a, b]) => [v * a, b]), .012, v * .1, .01, -.01, { ry: -v * .45 }); }
    for (let i = 0; i < 3; i++) barre(q, 'lisse', '#2a2420', [-.03 + i * .03, .11, -.02], [-.06 + i * .055, .17, -.09], .006, 3);
  }, { y: .5, z: .23 });
  const P = T.piece(C, q => { fuseau(q, 'lisse', PG, [[0, 0, 0, .03], [.05, .13, .06, .026], [.06, .28, .08, .022]], { n: 6 }); q.dans(.06, .33, .08, 0, 1, () => { tdBall(q, PG, 0, -.041, -.015, .034, .034, .031); tdLeaf(q, '#5899ab', [0, .028, -.057], [0, .077, .014], .019, 'lisse', 1.56); q.boule('lisse', '#8ab0c0', .04, 0, 0, 0, { n: 8, sx: .5, sz: 2.4 }); q.cone('lisse', '#6a90a8', .05, .07, 4, 0, 0, -.13, { rx: -PI / 2, sx: .3 }); perle(q, 'lisse', '#111111', .008, .02, .012, .07); }); }, { x: .07, y: .4, z: .1 });
  return { C, Te, P };
}
export function marais(k, T, { rx, rz }) {
  const r = hasard(17), D = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; D.push([cos(a) * rx * .97, sin(a) * rz * .97]); } k.plaque('laque', '#121a18', D, .02, 0, .005, 0, { rx: -PI / 2 });
  const M = [[-1.7, -.6], [-1.05, -.25], [-.45, .1], [.15, .35], [1.35, .3], [1.9, -.05], [-.6, -.85], [1.0, -.7], [.2, 1.05]]; M.forEach(([x, z], i) => { k.boule('feuille', i % 2 ? '#5e6e40' : '#4e5e36', .28 + r(0, .1), x, -.08, z, { n: 9, sy: .45 }); for (let j = 0; j < 5; j++) { const a = r(0, 6.3), d = r(.08, .22), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; barre(k, 'lisse', j % 2 ? '#9a8c5a' : '#7a6e48', [px, 0, pz], [px + r(-.05, .05), .3 + r(0, .2), pz + r(-.05, .05)], .014, 3); } });
  /* les visages pâles dans l'eau, les flammèches */
  lum(k, .9, q => { for (const [x, z] of [[-1.3, .55], [.5, -.25], [-.2, .7], [1.5, .75], [-1.1, -.95], [.9, 1.0]]) q.dans(x, .015, z, r(-.4, .4), 1, () => { tdReflet(q); q.boule('lumineux', '#c8e0d0', .11, 0, 0, 0, { n: 9, sy: .25, sz: 1.25 }); for (const v of [-1, 1]) perle(q, 'lumineux', '#3a5048', .018, v * .04, .022, .03); bx(q, 'lumineux', '#3a5048', .04, .01, .01, 0, .022, -.06); }); });
  const R = T.ici(k), Fl = [[-1.5, .1, 0], [-.3, -.6, 1], [.6, 1.0, 2], [1.7, .5, 3], [-.9, .95, 4], [1.2, -.4, 5]].map(([x, z, i]) => [T.piece(R, q => lum(q, 2.8, p => { p.cone('lumineux', '#e8ff9a', .035, .12, 5, 0, 0, 0); perle(p, 'lumineux', '#fff8d0', .03, 0, .02, 0); }), { x, y: .12, z }), i]);
  /* le guide sur son rocher pâle (on le repère de loin), ses maîtres sur les mottes */
  k.roc('roche', '#ddd6c6', .32, .75, -.05, .45, 5, { sy: .5 });
  const G = gollum(T, R, { x: .75, y: .02, z: .45, ry: 1.9, s: 1.0 }), F = acteur(T, R, { x: -.45, y: .04, z: .1, ry: 2.4, s: HEROS.frodon[0] }, HEROS.frodon[1], 'd'), S = acteur(T, R, { x: -1.05, y: .04, z: -.25, ry: 1.4, s: HEROS.sam[0] }, HEROS.sam[1], 'd');
  T.anime(t => { const b = sin(t * 2.2); G.C.position.y = .12 + .015 * abs(b); G.C.rotation.x = .05 * b; G.Te.rotation.y = 1.9 * (.5 + .5 * sin(t * .45)) - .2; G.Te.rotation.x = -.15 + .1 * sin(t * 1.3); G.P.rotation.x = -.3 + .25 * sin(t * 3); Fl.forEach(([o, i]) => { o.position.y = .12 + .05 * sin(t * 1.4 + i); o.scale.setScalar(.85 + .25 * sin(t * 4 + i * 2)); }); F.corps.rotation.x = .35 + .1 * sin(t * .7); F.d.rotation.set(-1.0 + .2 * sin(t * .7), 0, .2); S.d.rotation.set(-1.4, 0, .4); }); tdMarais(k, rx, rz);
}
