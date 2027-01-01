/* PIÈCES COMMUNES de l'île « Affiches de films » : la troupe et les figurants viennent des autres îles de cinéma ; ici les affiches sans un mot (des aplats de couleur sur papier blanc),
   le grand panneau sur pieds et sa passerelle, l'affiche collée par terre, la colonne Morris, le seau de colle, et les colleurs en bleu de travail avec leur grande brosse. */
export * from '../film_sf_fantastique/communs.js';
export { marcheur, etoffe, DEVANT, LEVE } from '../film_muet_age_or/communs.js';
export { fumee, etincelles } from '../../socle/index.js';
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, disque, anneau, echelle } from '../film_sf_fantastique/communs.js';
export const PAPIER = '#f6f1e4', MORRIS = '#2c5a3e', MORRIS2 = '#1f4430', BLEU = '#2f62b8', ACIER = '#c9ced8', CHROME = '#e4e8ee', ROSEB = '#ff5fae', ROSE2 = '#ffa6d2', BLANC = '#fbf8f2', NUITB = '#141a3a';
/* AFFICHE sans un mot : papier l × h, bas à y = 0, face vers +z. dessin(a) pose des aplats en coordonnées 0..1 de l'image :
   a.fond(c), a.rect(c, u0, v0, u1, v1), a.poly(c, [[u, v], …]), a.rond(c, u, v, r, n, sy) (r en largeur d'image). m = 'lumineux' : affiche éclairée, couleurs franches */
export function affiche(k, l, h, dessin, { marge = .06, papier = PAPIER, m = 'lumineux', e = .03, eclat = .92 } = {}) {
  bx(k, 'lisse', papier, l, h, e, 0, 0, -e / 2); const L = l - 2 * marge, Hh = h - 2 * marge, X = u => -L / 2 + u * L, Y = v => marge + v * Hh; let z = .003;
  const f = g => m === 'lumineux' ? lum(k, eclat, g) : g(k), p = () => (z += .006), a = {
    fond: c => (f(q => bx(q, m, c, L, Hh, .004, 0, marge, p())), a), rect: (c, u0, v0, u1, v1) => (f(q => bx(q, m, c, (u1 - u0) * L, (v1 - v0) * Hh, .004, X((u0 + u1) / 2), Y(v0), p())), a),
    poly: (c, P) => (f(q => q.plaque(m, c, P.map(([u, v]) => [X(u), Y(v)]), .004, 0, 0, p())), a), rond: (c, u, v, r, n = 20, sy = 1) => (f(q => q.plaque(m, c, disque(r * L, n).map(([x, y]) => [x, y * sy]), .004, X(u), Y(v), p())), a) };
  dessin(a); return a;
}
/* Ciel étoilé d'affiche : des grains blancs semés */
export const etoiles = (a, n = 14, v0 = .4, g = 3) => { for (let i = 0; i < n; i++) a.rond('#ffffff', (Math.sin(i * 12.9 + g) * .5 + .5) * .94 + .03, v0 + (Math.sin(i * 7.3 + g * 2) * .5 + .5) * (.97 - v0), .006 + .006 * (i % 3), 5); };
/* GRAND PANNEAU sur pieds : affiche l × h dont le bas est à y = haut ; poteaux d'acier, jambes de force, passerelle grillagée et lampes à col de cygne */
export function panneau(k, l, h, haut, dessin, { c = '#3b3a52', lampes = 3, o = {} } = {}) {
  const P = l > 3 ? [-l * .34, l * .34] : [-l * .3, l * .3]; for (const x of P) { barre(k, 'metal', c, [x, 0, -.18], [x, haut + h * .85, -.18], .12); barre(k, 'metal', c, [x, 0, -1.0], [x, haut + h * .5, -.2], .08); bx(k, 'lisse', '#8a8496', .34, .08, .34, x, 0, -.18); }
  barre(k, 'metal', c, [P[0], haut + h * .25, -.2], [P[1], haut + h * .7, -.2], .06); barre(k, 'metal', c, [P[1], haut + h * .25, -.2], [P[0], haut + h * .7, -.2], .06); bx(k, 'bois', '#6e5a4a', l + .14, h + .14, .06, 0, haut - .07, -.08);
  for (const [w, hh, x, y] of [[l + .18, .07, 0, haut - .1], [l + .18, .07, 0, haut + h + .03], [.07, h + .2, -l / 2 - .06, haut - .1], [.07, h + .2, l / 2 + .06, haut - .1]]) bx(k, 'lisse', c, w, hh, .1, x, y, -.02);
  if (haut > .5) { bx(k, 'metal', '#5c5a70', l, .04, .42, 0, haut - .2, .2); for (let i = 0; i <= 8; i++) barre(k, 'metal', c, [-l / 2 + i * l / 8, haut - .16, .4], [-l / 2 + i * l / 8, haut + .2, .4], .02); barre(k, 'metal', c, [-l / 2, haut + .2, .4], [l / 2, haut + .2, .4], .03); }
  for (let i = 0; i < lampes; i++) { const x = (i + .5 - lampes / 2) * l / lampes; k.tube('metal', c, [[x, haut + h + .06, -.06], [x, haut + h + .32, .12], [x, haut + h + .36, .45], [x, haut + h + .28, .58]], .022, 8, 5); lum(k, 2, q => q.cone('lumineux', '#fff2c8', .09, .06, 8, x, haut + h + .2, .6)); k.cone('lisse', c, .1, .1, 8, x, haut + h + .26, .6); }
  k.dans(0, haut, 0, 0, 1, () => affiche(k, l, h, dessin, o));
}
/* AFFICHE COLLÉE PAR TERRE, à plat (dessus à y), son haut vers -z ; un coin se décolle. Rend le repère du coin pour l'animer */
export function parTerre(k, l, h, dessin, { y = .012, o = {} } = {}) { k.dans(0, y + .03, h / 2, 0, 1, () => { k.pousse(0, 0, 0, 0, 1, -PI / 2); affiche(k, l, h, dessin, { m: 'lisse', ...o }); k.tire(); }); }
/* COLONNE MORRIS : socle, fût vert, quatre affiches tout autour, frise, dôme côtelé et sa couronne ; 2,7 de haut */
export function morris(k, dessins = [], { r = .48, h = 1.9 } = {}) {
  k.tour('metal', MORRIS2, [[r + .12, 0], [r + .12, .1], [r + .05, .14], [r + .03, .26], [r, .3]], 18); k.cyl('lisse', MORRIS, r, r, h, 20, 0, .28); const q = dessins.length || 1;
  dessins.forEach((d, i) => k.dans(0, .42, 0, i * TAU / q, 1, () => { k.pousse(0, 0, r + .006); affiche(k, .44, h - .34, d, { marge: .025 }); k.tire(); }));
  k.cyl('metal', MORRIS2, r + .06, r + .02, .14, 20, 0, h + .26); k.cyl('dore', '#d8a84a', r + .07, r + .07, .05, 20, 0, h + .33); k.dome('lisse', MORRIS, r + .04, 0, h + .38, 0, { n: 20, sy: .72 }); for (let i = 0; i < 8; i++) barre(k, 'metal', MORRIS2, [cos(i * TAU / 8) * (r + .04), h + .4, sin(i * TAU / 8) * (r + .04)], [cos(i * TAU / 8) * .1, h + .38 + .34 * (r + .04) / .52, sin(i * TAU / 8) * .1], .04);
  k.cyl('metal', MORRIS2, .08, .12, .12, 10, 0, h + .7); perle(k, 'dore', '#d8a84a', .07, 0, h + .86, 0);
}
/* Seau de colle à anse, brosse plantée dedans */
export function seau(k, x, y, z, { brosse = true } = {}) { k.dans(x, y, z, 0, 1, () => { k.cyl('metal', '#9aa0ae', .15, .12, .26, 12); k.cyl('lisse', '#f4f4ea', .14, .14, .02, 12, 0, .23); anneau(k, 'metal', '#5a5e6a', .15, .008, 0, .26, 0, { arc: PI, n: 12 }); if (brosse) { barre(k, 'bois', '#c9965c', [0, .1, 0], [.12, .72, -.05], .03, 5); bx(k, 'lisse', '#e8e0c8', .26, .07, .07, .14, .74, -.05, 0, 0, .2); } }); }
/* Rouleau d'affiches couché (axe x) */
export const rouleau = (k, x, y, z, l = .8, c = PAPIER, b = '#ff5a5a', ry = 0) => { k.dans(x, y, z, ry, 1, () => { k.cyl('lisse', c, .07, .07, l, 10, 0, .07 - l / 2, 0, { rz: PI / 2 }); for (const v of [-1, 1]) k.cyl('lisse', b, .072, .072, .02, 10, v * l / 2, .07 - .01, 0, { rz: PI / 2 }); }); };
/* COLLEUR D'AFFICHES : bleu de travail, casquette, brosse à long manche dans la main droite. colle(t) : la brosse balaie l'affiche de haut en bas */
export function colleur(T, parent, pos, o = {}) {
  const a = acteur(T, parent, pos, { haut: BLEU, bas: BLEU, coiffe: 'casquette', cc: '#e6dcc0', pieds: '#3a2a22', ...o, main: (q, v, m) => { if (v > 0 && o.brosse !== false) { barre(q, 'bois', '#c9965c', [m[0], m[1] + .1, m[2]], [m[0], m[1] - .72, m[2] + .05], .03, 5); bx(q, 'lisse', '#e8e0c8', .34, .08, .08, m[0], m[1] - .76, m[2] + .05); for (let i = 0; i < 5; i++) bx(q, 'lisse', '#d8c8a0', .05, .06, .05, m[0] - .14 + i * .07, m[1] - .82, m[2] + .05); } if (v < 0 && o.rouleau) q.cyl('lisse', PAPIER, .06, .06, .7, 8, m[0] - .35, m[1], m[2] + .02, { rz: PI / 2 }); } }, 'gd');
  a.colle = (t, f = 1.6, d = 0) => { const s = sin(t * f + d); a.d.rotation.set(-1.6 - .55 * s, 0, -.1); a.g.rotation.set(-.4 - .3 * s, 0, .15); a.corps.rotation.z = .04 * s; return a; }; return a;
}
/* Échelle double appuyée : de pied (au sol) à tete (contre le mur) */
export const appui = (k, pied, tete, l = .36) => echelle(k, pied, tete, l, '#c9965c');
