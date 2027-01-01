/* LA CUVE DE CHEWING-GUM : dans la cour de l'usine, la grande cuve d'acier déborde de pâte vert vif qui fait des bulles ; deux hommes en costume y sont tombés,
   englués jusqu'à la taille, bras en l'air, des paquets de pâte sur les épaules, pendant que le grand malaxeur continue de tourner au-dessus d'eux.
   Repère : le centre de la cuve. */
import { PI, TAU, sin, cos, bx, barre, perle, acteur, moustache, echelle, phase, lisse } from './communs.js';
const VERT = '#5ee04a', VERT2 = '#3fc23a', ACIER = '#c8ccd6';
export function gum(k, T) {
  const n = T.ici(k), R = .95, H = .72;
  /* la cuve sur ses pieds, son bord roulé, la pâte qui déborde et coule */
  for (let i = 0; i < 4; i++) barre(k, 'metal', '#8a90a0', [.75 * cos(i * TAU / 4 + .4), 0, .75 * sin(i * TAU / 4 + .4)], [.75 * cos(i * TAU / 4 + .4), .2, .75 * sin(i * TAU / 4 + .4)], .1, 6);
  k.cyl('metal', ACIER, R, R * .92, H - .18, 24, 0, .18, 0, { ouvert: true }); k.cyl('metal', '#aab0bc', R * .92, R * .92, .03, 24, 0, .18, 0); k.tore('metal', '#e0e4ec', R, .045, 0, H, 0, { rx: PI / 2, n: 32 }); for (const y of [.36, .54]) k.tore('metal', '#9aa0ae', R * .97, .02, 0, y, 0, { rx: PI / 2, n: 28 });
  k.cyl('lisse', VERT, R - .02, R - .02, .04, 24, 0, H - .08, 0); for (let i = 0; i < 5; i++) { const a = i * 1.3 + .4; k.tube('lisse', VERT2, [[R * cos(a), H + .02, R * sin(a)], [(R + .06) * cos(a), H - .1, (R + .06) * sin(a)], [(R + .02) * cos(a), H - .3 - .1 * (i % 2), (R + .02) * sin(a)]], .05, 6, 6); perle(k, 'lisse', VERT2, .07, (R + .02) * cos(a), H - .32 - .1 * (i % 2), (R + .02) * sin(a)); }
  k.boule('lisse', VERT, .32, 1.15, .02, .5, { n: 9, sy: .25 }); echelle(k, [-.95, 0, -.5], [-.86, H + .05, -.42], .3, '#8a90a0');
  /* le malaxeur : un portique et une pale qui tourne dans la pâte */
  barre(k, 'metal', '#5a6070', [-1.2, 0, -.6], [-1.2, 1.75, -.6], .1, 8); barre(k, 'metal', '#5a6070', [-1.2, 1.7, -.6], [0, 1.7, -.15], .09, 8); k.cyl('metal', '#3a4050', .14, .14, .25, 10, 0, 1.5, -.15);
  const M = T.piece(n, q => { barre(q, 'lisse', '#9aa0ae', [0, 0, 0], [0, -.85, 0], .05, 6); for (const v of [-1, 1]) bx(q, 'lisse', '#9aa0ae', .5, .06, .1, v * .25, -.85, 0, 0, .4 * v); }, { y: 1.5, z: -.15 }); T.anime(t => { M.rotation.y = t * 1.1; });
  /* les deux englués */
  const pate = (q, h) => { q.boule('lisse', VERT, .09, .12, .72, .02, { n: 7, sy: .7 }); q.boule('lisse', VERT, .07, -.1, h + .1, -.02, { n: 7 }); q.tube('lisse', VERT2, [[-.05, h + .1, .05], [-.08, h - .02, .12], [-.06, h - .1, .12]], .025, 5, 5); };
  const A = [[-.32, .2, .3, '#3a3a48', 0], [.35, .05, -.4, '#5a4a3a', 1]].map(([x, z, ry, c, i]) => [acteur(T, n, { x, y: H - .5, z, ry }, { haut: c, veste: c, bas: c, p: i ? 1 : 0, ch: i ? 3 : 0, noeud: i ? null : '#c8302a', plus: (q, { T: h }) => { if (!i) moustache(q, h, '#3a2a20'); pate(q, h); } }, 'gd'), i]);
  T.anime(t => A.forEach(([o, i]) => { const u = sin(t * 1.3 + i * 2); o.corps.position.y = H - .5 + .04 * u; o.corps.rotation.z = .08 * sin(t * .9 + i); o.g.rotation.set(-2.6 + .3 * sin(t * 2.1 + i), 0, -.3); o.d.rotation.set(-2.4 - .3 * sin(t * 2.3 + i), 0, .3); }));
  /* les bulles qui gonflent et éclatent */
  const B = [[.4, .45], [-.5, -.35], [.05, -.55], [.55, -.1]].map(([x, z], i) => [T.piece(n, q => q.dome('lisse', '#8af07a', .14, 0, 0, 0, { n: 12 }), { x, y: H - .06, z }), i]);
  T.anime(t => B.forEach(([o, i]) => { const u = phase(t, 2.2 + i * .4, i * .3); o.scale.setScalar(Math.max(.001, lisse(0, .85, u) * (u < .9 ? 1 : 0))); }));
}
