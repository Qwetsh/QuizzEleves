/* L'ATELIER DES MAQUETTES : sur une grande table, une ville miniature avec sa rivière, son pont et son petit train qui tourne ; un technicien géant y pose un gratte-ciel du bout des doigts,
   un autre promène un dirigeable au bout d'une canne à pêche, le fil bien visible, et une caméra posée à ras des toits filme la rue comme si elle était vraie. Repère : le milieu de la table. */
import { PI, TAU, sin, cos, hasard, bx, barre, perle, lum, equipier, acteur, camera, trepied, NOIRM, GRISM, ACIERC, ROUGEV, ORV } from './communs.js';
export const FUMEE_MAQ = [1.1, 1.0, -.75];
const Y = .52, COUL = ['#e8d2b0', '#c9d6e6', '#f2b8a0', '#b8d8c0', '#e6e0f0', '#f6d68a', '#a8b8d8', '#d8a8b8'];
export function maquette(k, T) {
  const n = T.ici(k), r = hasard(17);
  /* la table sur tréteaux, le plateau gris, les rues, la rivière et son pont */
  for (const v of [-1, 1]) { for (const w of [-1, 1]) barre(k, 'bois', '#9a6238', [v * 1.8, 0, w * 1.15], [v * 1.75, Y - .06, w * .7], .07); bx(k, 'bois', '#9a6238', .08, .08, 1.5, v * 1.77, Y - .14, 0); } k.boite('bois', '#b98850', 4.5, .08, 2.9, 0, Y - .08, 0); bx(k, 'lisse', '#8f9aa0', 4.3, .02, 2.7, 0, Y, 0);
  for (const z of [-.42, .98]) bx(k, 'lisse', '#4a4a56', 4.0, .012, .16, 0, Y + .02, z); for (const x of [-.95, .95]) bx(k, 'lisse', '#4a4a56', .16, .012, 2.3, x, Y + .02, 0); lum(k, .6, q => bx(q, 'lumineux', '#5ab8f0', 4.0, .014, .34, 0, Y + .02, .42)); for (const v of [-1, 1]) bx(k, 'lisse', '#d8d0c0', .5, .03, .05, .2, Y + .05, .42 + v * .12); for (let i = 0; i < 3; i++) k.tore('lisse', '#d8d0c0', .1, .016, .05 + i * .15, Y + .04, .42, { arc: PI, n: 10, ry: PI / 2 });
  /* les immeubles : bas au bord, grands au milieu ; fenêtres claires, toits sombres, un clocher et un gratte-ciel à flèche */
  for (let x = -1.85; x < 1.9; x += .34) for (let z = -1.12; z < 1.2; z += .34) { if ((x / 1.86) ** 2 + (z / 1.12) ** 2 > 1 || Math.abs(x + .8) < .2 || Math.abs(x - .9) < .2 || Math.abs(z + .3) < .17 || Math.abs(z - .55) < .26 || Math.hypot(x + .1, z + .05) < .3) continue; const c = 1 - Math.min(1, Math.hypot(x / 2, z / 1.3)), h = .1 + r(.05, .22) + .75 * c * c * r(.5, 1.2), l = r(.22, .28), p = r(.22, .28), cc = COUL[(Math.round(x * 3) * 3 + Math.round(z * 3) + 40) % 8];
    bx(k, 'lisse', cc, l, h, p, x, Y, z); bx(k, 'lisse', '#5a5a68', l + .02, .025, p + .02, x, Y + h, z); for (let e = .07; e < h - .04; e += .08) bx(k, 'lisse', '#fff6da', l + .004, .028, p * .7, x, Y + e, z); if (h > .55) bx(k, 'lisse', cc, l * .6, .14, p * .6, x, Y + h, z); }
  for (const [x, z] of [[-1.5, .26], [-1.1, .27], [-.4, .82], [.4, .84], [1.3, .26], [1.6, .82]]) { k.cyl('bois', '#6a4a30', .012, .015, .06, 5, x, Y, z); k.boule('lisse', '#4fae3a', .055, x, Y + .09, z, { n: 7 }); }
  k.dans(-.1, Y, -.05, 0, 1, () => { bx(k, 'lisse', '#d8dce8', .3, 1.05, .3); bx(k, 'lisse', '#c9ceda', .22, .25, .22, 0, 1.05); bx(k, 'lisse', '#b9becc', .14, .18, .14, 0, 1.3); k.cone('metal', ACIERC, .05, .4, 6, 0, 1.48); for (let e = .1; e < 1.0; e += .1) bx(k, 'lisse', '#fff0c0', .31, .03, .2, 0, e); });
  k.cyl('lisse', '#b8584a', .045, .065, .48, 10, 1.1, Y, -.75); k.tore('lisse', '#3a3a44', .048, .012, 1.1, Y + .47, -.75, { rx: PI / 2, n: 10 });
  k.dans(1.55, Y, -.95, 0, 1, () => { bx(k, 'pierre', '#e6d6b4', .2, .55, .2); k.cone('lisse', '#8a3a3a', .16, .28, 4, 0, .55, 0, { ry: PI / 4 }); });
  /* le petit train autour de la ville */
  const A = 2.02, B = 1.28; for (const d of [-.035, .035]) k.tube('metal', ACIERC, Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU; return [cos(a) * (A + d), Y + .03, sin(a) * (B + d)]; }), .008, 64, 4, true); for (let i = 0; i < 52; i++) { const a = i / 52 * TAU; bx(k, 'bois', '#6a4a30', .03, .012, .12, cos(a) * A, Y + .012, sin(a) * B, Math.atan2(-A * sin(a), B * cos(a)) + PI / 2); }
  const W = [0, 1, 2].map(i => T.piece(n, q => { if (!i) { bx(q, 'lisse', ROUGEV, .1, .1, .22, 0, 0, 0); q.cyl('lisse', NOIRM, .045, .045, .2, 8, 0, .085 - .1, .02, { rx: PI / 2 }); bx(q, 'lisse', NOIRM, .1, .1, .07, 0, .1, -.08); q.cyl('lisse', NOIRM, .02, .02, .07, 6, 0, .13, .07); } else { bx(q, 'lisse', i % 2 ? '#2f7fe0' : ORV, .1, .1, .2, 0, 0, 0); bx(q, 'lisse', '#fff6da', .102, .03, .16, 0, .05, 0); } }, { y: Y + .035 }));
  T.anime(t => W.forEach((o, i) => { const a = t * .5 - i * .125, x = cos(a) * A, z = sin(a) * B; o.position.x = x; o.position.z = z; o.rotation.y = Math.atan2(-A * sin(a), B * cos(a)); }));
  /* le technicien qui pose un gratte-ciel, penché au-dessus de la ville */
  const g = acteur(T, n, { x: 2.55, z: -.25, ry: -PI / 2, s: 1.1 }, { haut: '#e6a03a', bas: '#3a4a6a', p: 1, ch: 2, coiffe: 'casquette', cc: '#3a4a6a', main: (q, v) => { if (v > 0) { bx(q, 'lisse', '#f2b8a0', .2, .5, .2, .05, -.62, .1); bx(q, 'lisse', '#fff6da', .21, .03, .14, .05, -.4, .1); } } }, 'd');
  T.anime(t => { const u = .5 + .5 * sin(t * .8); g.corps.rotation.x = .5 + .1 * u; g.d.rotation.x = -.85 - .45 * u; });
  /* le dirigeable au bout de la canne à pêche, et son pêcheur */
  const P = [-2.55, 1.02, .45], B2 = [-1.2, 2.25, .1]; equipier(k, -2.72, 0, .45, PI / 2, { haut: '#5a8a4a', bas: '#6a5a48', p: 2, ch: 5, coiffe: 'chapeau', cc: '#c9a66a', d: 'devant', g: 'devant' }); barre(k, 'bois', '#c9965c', P, B2, .03, 5); perle(k, 'lisse', '#2a2a34', .05, -2.35, 1.12, .4, { sz: .6 });
  const D = T.piece(n, q => { barre(q, 'lisse', '#e8e8f0', [0, 0, 0], [0, -.9, .55], .006); q.boule('lisse', '#c9ccd8', .14, 0, -1.02, .55, { n: 14, sx: 2.6 }); bx(q, 'lisse', '#6a6e80', .16, .05, .07, 0, -1.2, .55); bx(q, 'lisse', ROUGEV, .12, .3, .015, -.3, -1.17, .55); bx(q, 'lisse', ROUGEV, .12, .015, .3, -.3, -1.03, .55); }, { x: B2[0], y: B2[1], z: B2[2] });
  T.anime(t => { D.rotation.y = t * .7; D.rotation.z = .06 * sin(t * 1.3); });
  /* la caméra à ras des toits, son opérateur */
  k.dans(.9, Y + .02, 1.16, PI, .7, () => { k.cyl('lisse', NOIRM, .12, .14, .1, 10); k.dans(0, .1, 0, 0, 1, () => camera(k)); }); equipier(k, 1.0, 0, 1.75, PI, { haut: '#8a4a7a', bas: NOIRM, p: 4, ch: 0, coupe: 'chignon', g: 'devant', d: 'devant' });
}
