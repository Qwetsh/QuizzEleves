/* LE MOULIN ROUGE : un cabaret écarlate couronné d'un moulin dont les ailes bordées d'ampoules tournent sans fin ; devant, cinq danseuses de french cancan lèvent la jambe en vague, jupons blancs retroussés.
   À côté, sur son socle, le grand éléphant de plâtre, trompe levée, et sur son dos la chambre où brille une fenêtre rose. Repères : le pied de la façade (moulin), le milieu du socle (éléphant). */
import { PI, TAU, sin, cos, abs, bx, barre, perle, lum, marcheur, jupon, croisee, notes } from './communs.js';
const R = '#c8142e', RF = '#7e0c22', OR2 = '#f2c24a';
export function moulin(k, T, A) {
  const n = T.ici(k);
  k.boite('lisse', R, 2.8, 1.35, 1.5, 0, 0, -.78); k.boite('lisse', RF, 2.96, .14, 1.64, 0, 1.35, -.78); k.boite('lisse', RF, 2.9, .12, 1.58, 0, 0, -.78); for (const x of [-1.0, 1.0]) croisee(k, x, .55, -.02, .4, .5, { c: OR2, v: '#ffb0c8', e: 1.1 });
  bx(k, 'lisse', '#2a1018', .7, .85, .04, 0, .05, -.01); k.plaque('lisse', '#2a1018', [[-.35, 0], [.35, 0], [.35, .2], [0, .42], [-.35, .2]], .04, 0, .9, -.01); k.boite('lisse', RF, 1.5, .08, .55, 0, 1.0, .22); for (const v of [-1, 1]) barre(k, 'metal', OR2, [v * .7, 0, .46], [v * .7, 1.0, .46], .04, 6);
  A.file(k, [[-.74, 1.1, .5], [.74, 1.1, .5]], .12, .045, { c: '#fff0c0' }); A.file(k, [[-1.42, 1.45, .05], [1.42, 1.45, .05]], .14, .04, { c: '#ffd0e0' });
  /* le moulin sur le toit */
  k.dans(-.55, 1.49, -.75, 0, 1, () => { k.cyl('lisse', R, .4, .52, 1.25, 8); k.cone('lisse', RF, .58, .62, 8, 0, 1.25, 0); k.cyl('lisse', OR2, .53, .53, .06, 8, 0, 1.2, 0); lum(k, 1.3, q => bx(q, 'lumineux', '#ffd2a0', .2, .3, .02, 0, .45, .47)); });
  const ail = T.piece(n, q => { for (let i = 0; i < 4; i++) { q.pousse(0, 0, 0, 0, 1, 0, i * PI / 2); barre(q, 'lisse', '#5a0c1a', [0, 0, 0], [0, 1.3, 0], .07); for (const s of [.04, .34]) barre(q, 'lisse', R, [s, .24, 0], [s, 1.3, 0], .04); for (let j = 0; j < 6; j++) barre(q, 'lisse', R, [0, .26 + j * .2, 0], [.34, .26 + j * .2, 0], .028); for (let j = 0; j < 6; j++) perle(q, 'lumineux', '#ffe9a0', .038, .36, .3 + j * .2, .03); q.tire(); } q.cyl('lisse', RF, .1, .1, .12, 10, 0, -.06, 0, { rx: PI / 2 }); }, { x: -.55, y: 2.5, z: -.16 }); T.anime(t => { ail.rotation.z = -t * .7; });
  /* le french cancan : la jambe en l'air en vague, jupons retroussés */
  const D = [-1.15, -.58, 0, .58, 1.15].map((x, i) => { const c = ['#e8283a', '#15131a', '#ffcf2a', '#2f6fd0', '#ff6fb0'][i], a = marcheur(T, n, { x, z: 1.0 }, { haut: c, bas: '#1a1720', p: [2, 0, 2, 3, 2][i], ch: i + 1, coupe: 'chignon', pieds: '#1a1720' }); a.jupe = jupon(T, a.corps, c, { r: .32, h: .3, c2: '#ffffff' }); return a; });
  T.anime(t => D.forEach((a, i) => { const w = t * 4.2 - i * .7, s = Math.max(0, sin(w)), l = s * s; a.j[1].rotation.x = -2.1 * l; a.j[0].rotation.x = .1 * l; a.corps.position.y = .05 * abs(cos(w)); a.jupe.rotation.x = -.45 * l; a.g.rotation.set(-.4 - .6 * l, 0, -1.0); a.d.rotation.set(-.3, 0, .9 + .3 * l); a.corps.rotation.y = .2 * sin(t * 1.2 + i); }));
  notes(T, n, [[-1.2, 1.8, .6], [.8, 2.0, .5], [0, 2.6, .2]], { c: ['#ffd0e0', '#ff4f6a', '#ffe9a0'] });
}
export function elephant(k, T) {
  const G1 = '#a8aec4', G2 = '#8a90a8';
  k.boite('lisse', '#d8c8a8', 3.1, .32, 1.6, .2, 0, 0); k.boite('metal', OR2, 3.2, .06, 1.7, .2, .32, 0);
  k.dans(0, .38, 0, 0, .85, () => {
    k.boule('lisse', G1, 1, 0, 1.62, 0, { n: 22, sx: 1.25, sy: .85, sz: .8 }); for (const x of [-.7, .7]) for (const v of [-1, 1]) { k.cyl('lisse', G1, .28, .31, 1.25, 12, x, 0, v * .42); k.cyl('lisse', '#f4ead8', .32, .32, .06, 12, x, 0, v * .42); }
    k.boule('lisse', G1, .62, 1.25, 1.95, 0, { n: 18, sx: .92 }); for (const v of [-1, 1]) { k.boule('lisse', G2, .62, 1.02, 1.95, v * .52, { n: 16, sx: .2, sy: .95, sz: .78, ry: -v * .3 }); perle(k, 'lisse', '#1c1620', .06, 1.62, 2.12, v * .32); k.tube('lisse', '#fff4e0', [[1.62, 1.62, v * .22], [1.9, 1.48, v * .28], [2.08, 1.6, v * .26]], .055, 8, 6); }
    k.tube('lisse', G1, [[1.72, 1.8, 0], [2.0, 1.4, 0], [2.08, .95, 0], [2.3, .7, 0], [2.55, .82, 0], [2.6, 1.1, 0]], .15, 20, 10); k.tube('lisse', G1, [[-1.2, 1.7, 0], [-1.4, 1.35, 0], [-1.42, 1.0, 0]], .05, 8, 6);
    k.boite('tissu', R, 1.5, .05, 1.7, 0, 2.38, 0); for (const v of [-1, 1]) { k.boite('tissu', R, 1.4, .7, .04, 0, 1.7, v * .83); for (let i = 0; i < 7; i++) perle(k, 'metal', OR2, .05, -.6 + i * .2, 1.68, v * .86); }
    k.boite('lisse', '#e8d8b8', 1.15, .62, 1.0, 0, 2.43, 0); k.boite('metal', OR2, 1.25, .08, 1.1, 0, 3.05, 0); k.dome('lisse', R, .62, 0, 3.12, 0, { n: 18, sy: 1.15 }); k.cone('metal', OR2, .07, .5, 8, 0, 3.8, 0); perle(k, 'metal', OR2, .09, 0, 3.82, 0);
    for (const v of [-1, 1]) for (const x of [-.52, .52]) barre(k, 'metal', OR2, [x, 2.43, v * .5], [x, 3.05, v * .5], .06, 6); lum(k, 1.4, q => { q.plaque('lumineux', '#ff9ac8', [[-.2, 0], [.2, 0], [.2, .3], [0, .42], [-.2, .3]], .02, 0, 2.55, .51); q.plaque('lumineux', '#ff9ac8', [[-.2, 0], [.2, 0], [.2, .3], [0, .42], [-.2, .3]], .02, .58, 2.55, 0, { ry: PI / 2 }); });
  });
}
