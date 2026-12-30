/* LA TOUR DES ÂGES, le gros œuvre. Une rampe en spirale monte de la grotte à la fusée ; à chaque tour, les murs changent de siècle : roche peinte et brique émaillée, marbre et faïence turquoise, piliers laqués et ogives, fonte et verre éclairé, puis le pas de tir. Le long de la rampe, un fil de lampes : le chemin de la flamme (relais.js).
   Repère : l'axe de la tour, y = 0 au sol. Devant = angle PI/2, est = 0, ouest = PI. La moitié avant de chaque étage est une galerie ouverte où vivent les gens ; la rampe grimpe par derrière, d'est en ouest. */
import { THREE, H, PI, TAU, sin, cos, abs, min, mix, lisse, hach, allege, rond, anneauG, nappe, rev, barre, fonce, lumiere, une, geo } from './base.js';
import { baie, archivolte, colonne } from '../villes_monuments/communs.js';
import { fbm } from '../../socle/index.js';
/* Altitude du sol, rayon du plancher, rayon du mur du fond ; plafond = plancher du dessus moins DALLE */
export const Y = [.2, 2.52, 4.76, 6.86, 8.7], R = [5.15, 4.35, 3.5, 2.72, 2.02], K = [3.05, 2.45, 1.8, 1.12], DALLE = .22, LR = .62;
const H_ = i => Y[i + 1] - DALLE - Y[i]; // hauteur sous plafond
/* f reçoit un repère posé à l'angle a, au rayon r, tourné vers le dehors */
export const a_ = (k, a, r, y, f, s = 1) => { const [x, z, ry] = rond(a, r); k.dans(x, y, z, ry, s, () => f(k)); };
/* Où passe celui qui monte : étage i, u de 0 à 1 (0 à .45 devant, d'ouest en est ; le reste sur la rampe, par derrière) → [x, y, z, cap] */
export const TOURNANT = .42;
export function montee(i, u) { const r = i > 3 ? 1.6 : R[i + 1] + .33; if (u < TOURNANT) { const a = PI * (1 - u / TOURNANT); return [cos(a) * r, Y[i], sin(a) * r, atan(a)]; } const v = (u - TOURNANT) / (1 - TOURNANT), a = -PI * v; return [cos(a) * r, mix(Y[i], Y[min(4, i + 1)], v), sin(a) * r, atan(a)]; }
const atan = a => Math.atan2(sin(a), -cos(a)); // cap de qui tourne dans le sens des angles décroissants
const plancher = (k, i, c, m = 'pierre') => { rev(k, m, c, [[0, Y[i] - DALLE], [R[i] - .06, Y[i] - DALLE], [R[i], Y[i] - DALLE + .05], [R[i], Y[i] - .04], [R[i] - .04, Y[i]], [0, Y[i]]], 64); };
/* ---------- Silhouettes peintes à l'ocre, sur la roche ---------- */
const BISON = [[-.5, .0], [-.46, .22], [-.34, .34], [-.1, .5], [.12, .47], [.3, .32], [.46, .3], [.52, .18], [.44, .06], [.34, .1], [.28, -.02], [.27, -.22], [.21, -.22], [.18, 0], [-.1, .02], [-.28, .02], [-.32, -.22], [-.38, -.22], [-.4, .02], [-.47, -.1]], CERF = [[-.42, .1], [-.3, .26], [.1, .25], [.24, .42], [.12, .55], [.08, .75], [.14, .75], [.17, .6], [.25, .52], [.24, .74], [.3, .74], [.3, .5], [.36, .47], [.5, .36], [.48, .3], [.36, .3], [.24, .14], [.22, -.26], [.17, -.26], [.13, .06], [-.24, .06], [-.28, -.26], [-.33, -.26], [-.34, .06]];
const MAIN = [[-.07, 0], [-.09, .1], [-.16, .15], [-.14, .19], [-.07, .16], [-.075, .29], [-.045, .3], [-.03, .19], [-.02, .33], [.012, .33], [.02, .19], [.045, .31], [.075, .3], [.065, .17], [.1, .25], [.125, .235], [.09, .08], [.07, 0]];
export function tour(k) {
  const f = k.fins, al = allege();
  /* ---------- socle et planchers ---------- */
  rev(k, 'pierre', '#e8c49a', [[R[0] + .5, -.3], [R[0] + .5, .02], [R[0] + .25, .02], [R[0] + .25, .11], [R[0], .11], [R[0], Y[0]], [0, Y[0]]], 72);
  plancher(k, 1, '#dca06c'); plancher(k, 2, H.marbre, 'lisse'); plancher(k, 3, '#cf9a6a', 'planches'); plancher(k, 4, '#a9b2c4', 'lisse');
  /* ---------- la rampe : bande, garde-corps, arcs qui la portent, fil de lampes ---------- */
  const TON = [['#e0a878', '#c4825a'], [H.marbre2, H.turq], ['#d8a274', H.rougeF], ['#8fa0ac', H.fonte]];
  for (let i = 0; i < 4; i++) { const r0 = R[i + 1] - .02, r1 = r0 + LR, n = al ? 26 : 46, h = u => mix(Y[i] + .005, Y[i + 1], u); k.add(i === 3 ? 'lisse' : 'pierre', anneauG(r0, r1, 0, -PI, n, h, .15), TON[i][0]); k.add('lisse', anneauG(r1 - .06, r1 + .02, -.12, -PI, n, u => h((u * (PI - .12) + .12) / PI) + .2, .22), TON[i][1]);
    const m = [15, 13, 11, 9][i]; for (let j = 1; j < m; j++) { const u = j / m, a = -PI * u, y = h(u) - .15, [x, z, ry] = rond(a, r1 - .1); if (y - Y[i] > .25) k.boite(i === 3 ? 'lisse' : 'pierre', TON[i][0], .16, y - Y[i] + .02, .16, x, Y[i], z, ry); }
    lumiere(k, 1.5, () => { const q = [26, 22, 18, 14][i]; for (let j = 0; j <= q; j++) { const u = j / q, a = -PI * u; a_(k, a, r1 - .02, h(u) + .27, () => k.add('lumineux', lampeG(), '#ffc65a', { sx: .055, sy: .07, sz: .055 })); } }); }
  /* la même rangée de lampes sur le bord des planchers, devant */
  lumiere(k, 1.45, () => { for (let i = 1; i < 5; i++) { const q = [0, 24, 20, 16, 12][i]; for (let j = 1; j < q; j++) a_(k, PI * j / q, R[i] - .02, Y[i] + .03, () => k.add('lumineux', lampeG(), '#ffc65a', { sx: .045, sy: .055, sz: .045 })); } });
  aube(k, f); marbre(k, f); papier(k, f); fonte(k, f);
}
const lampeG = () => une('ha-lampion', () => new THREE.IcosahedronGeometry(1, 0));
/* ---------- 0. La grotte peinte (ouest et centre) et la brique émaillée (est) ---------- */
const paroi = (a, v) => { const u = (a - 1.12) / (TAU - .5 - 1.12), w = lisse(0, .06, u) * lisse(1, .95, u); return K[0] + w * (.42 * (fbm(u * 26, v * 3 + 2, 3) - .42) + .5 * lisse(.6, 1, v) * (fbm(u * 14 + 5, 3, 2) + .1)); };
function aube(k, f) {
  const al = allege(), h = H_(0), A = 1.12, B = PI + .75; // la roche va de A à l'arrière, la brique occupe l'est
  k.add('roche', nappe((u, v) => { const a = mix(A, TAU - .5, u), q = paroi(a, v); return [cos(a) * q, Y[0] + v * h, sin(a) * q]; }, al2(90), al2(14), true), '#cf8d62');
  rev(k, 'brique', '#d08a58', [[K[0], Y[0]], [K[0], Y[1] - DALLE]], 24, 0, 0, 0, { a0: PI / 2 - A - .06, a1: PI / 2 + .55 });
  /* peintures : bisons, cerfs, mains soufflées ; des touches d'ocre posées une à une sur le relief de la paroi */
  const touche = (a, y, c, r) => { const q = paroi(a, y / h) + .012, [x, z, ry] = rond(a, q); f.add('lisse', une('ha-touche', () => { const P = []; for (let i = 0; i < 6; i++) P.push(0, 0, .25, cos(i * PI / 3), sin(i * PI / 3), 0, cos((i + 1) * PI / 3), sin((i + 1) * PI / 3), 0); return geo(P); }), c, { x, y: Y[0] + y, z, ry, sx: r, sy: r, sz: r }); };
  const dedans = (P, x, y) => { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) o = !o; return o; };
  const peint = (a, y, P, c, s, sx = 1) => { const p = al ? .06 : .043; for (let i = -18; i <= 18; i++) for (let j = -12; j <= 22; j++) { const X = i * p + p * .5 * (j & 1), Z = j * p * .87; if (dedans(P, X / s * sx, Z / s)) touche(a - X / K[0], y + Z, fonce(c, .85 + .3 * hach(i, j)), p * .72); } };
  peint(2.62, 1.12, BISON, '#7a2f1c', .95); peint(2.13, 1.2, CERF, '#3a231c', .85); peint(1.75, 1.3, BISON, '#a8431f', .72, -1); peint(3.0, 1.35, CERF, '#a8431f', .7, -1);
  for (let i = 0; i < 9; i++) { const a = 1.42 + .083 * i, y = .62 + .17 * ((i * 7) % 4), c = i % 2 ? '#8a2f1c' : '#4a2418'; if (abs(a - 2.13) < .2 && y > .8) continue; for (let j = -7; j <= 7; j++) for (let l = -7; l <= 7; l++) { const X = j * .026, Z = l * .026; if (X * X + Z * Z < .031 && !dedans(MAIN, X / .72 * (i % 3 ? 1 : -1), (Z + .1) / .72)) touche(a - X / K[0], y + Z, fonce(c, .9 + .3 * hach(j, l)), .0185); } }
  /* piliers bruts devant la grotte, contreforts émaillés devant la brique */
  for (const [a, s] of [[PI - .12, 1.2], [2.36, 1], [1.33, 1.05]]) a_(k, a, R[1] - .3, Y[0], () => { k.roc('roche', '#c4835a', .42 * s, 0, .25, 0, 2 + (a * 3 | 0), { sy: 1.1, sx: 1.0, sz: .8 }); k.roc('roche', '#d29468', .33 * s, .03, .95, 0, 4, { sy: 1.6, sz: .85 }); k.roc('roche', '#c4835a', .42 * s, 0, 1.8, 0, 1 + (a * 2 | 0), { sy: 1.1, sz: .8 }); });
  for (const a of [.95, .55, .15]) a_(k, a, R[1] - .28, Y[0], () => { k.boite('brique', '#c9814f', .4, h, .34, 0, 0, 0); for (const [y, c] of [[.0, H.lapisF], [.18, H.or], [1.15, H.turq], [1.45, H.lapis], [1.78, H.or]]) f.boite('lisse', c, .43, y ? .1 : .18, .37, 0, y, 0); for (let i = 0; i < 3; i++) f.cyl('lisse', H.ivoire, .05, .05, .02, 8, 0, 1.48 + .0 * i, .19, { rx: PI / 2 }); });
  /* le mur bleu de Babylone : briques vernissées, rosettes, un lion qui marche */
  rev(k, 'lisse', H.lapis, [[K[0] + .03, Y[0] + .35], [K[0] + .03, Y[0] + 1.75]], 16, 0, 0, 0, { a0: PI / 2 - .92, a1: PI / 2 + .2 }); for (const y of [.35, 1.68]) rev(f, 'lisse', H.or, [[K[0] + .05, Y[0] + y], [K[0] + .05, Y[0] + y + .08]], 16, 0, 0, 0, { a0: PI / 2 - .92, a1: PI / 2 + .2 }); for (let i = 0; i < 9; i++) a_(f, -.12 + i * .125, K[0] + .05, Y[0] + 1.5, () => { for (let j = 0; j < 8; j++) f.boule('lisse', H.ivoire, .035, cos(j * PI / 4) * .06, sin(j * PI / 4) * .06, 0, { n: 5, sz: .4 }); f.boule('lisse', H.or, .032, 0, 0, .012, { n: 6, sz: .5 }); });
  a_(f, .72, K[0] + .07, Y[0] + .62, () => f.plaque('lisse', H.or, [[-.55, .34], [-.4, .5], [.1, .48], [.24, .64], [.42, .62], [.52, .48], [.44, .4], [.36, .4], [.32, .28], [.4, .02], [.3, 0], [.18, .24], [-.05, .24], [.0, 0], [-.1, 0], [-.18, .22], [-.32, .22], [-.36, 0], [-.46, 0], [-.44, .24], [-.6, .16], [-.72, .3], [-.68, .34], [-.6, .26]].map(([x, y]) => [x * .85, y * .85]), .05));
  /* corniche de l'étage : merlons à degrés et frise émaillée */
  rev(k, 'lisse', H.lapis, [[R[1] + .02, Y[1] - .2], [R[1] + .02, Y[1] - .05]], 60); const n = 44; for (let i = 0; i < n; i++) a_(f, i / n * TAU, R[1] + .025, Y[1] - .175, () => { f.boite('lisse', i % 2 ? H.or : H.turq, .2, .1, .02, 0, 0, 0, 0, 0, i % 2 ? 0 : 0); f.boule('lisse', i % 2 ? H.rouge : H.ivoire, .035, 0, .05, .012, { n: 5, sz: .5 }); });
  void B;
}
const al2 = n => allege() ? Math.round(n * .55) : n;
/* ---------- 1. Le marbre d'Alexandrie (ouest) et la faïence de Bagdad (est) ---------- */
function marbre(k, f) {
  const h = H_(1); rev(k, 'lisse', '#f7dcae', [[K[1], Y[1]], [K[1], Y[2] - DALLE]], 48); rev(k, 'lisse', H.turqF, [[K[1] + .03, Y[1]], [K[1] + .03, Y[2] - DALLE]], 26, 0, 0, 0, { a0: PI / 2 - 1.5, a1: PI / 2 + .2 });
  /* rayonnages : rouleaux à l'ouest, livres à l'est */
  for (let i = 0; i < 5; i++) a_(k, 1.95 + i * .27, K[1] + .1, Y[1] + .25, () => { k.boite('lisse', H.boisC, .6, .05, .2, 0, 0, 0); k.boite('lisse', H.boisC, .6, .05, .2, 0, .42, 0); k.boite('lisse', H.boisC, .6, .05, .2, 0, .84, 0); for (const v of [-1, 1]) k.boite('lisse', H.bois, .05, .9, .22, v * .3, 0, 0); if (i !== 2) for (let j = 0; j < 14; j++) { const y = .1 + .42 * (j % 2) + (j % 4 > 1 ? .085 : 0); f.cyl('lisse', [H.papier, '#f0d9a4', H.papier][j % 3], .042, .042, .2, 7, -.23 + (j >> 1) * .075, y - .1, .01, { rx: PI / 2 }); f.cyl('lisse', [H.rouge, H.or, H.lapis][j % 3], .018, .018, .21, 5, -.23 + (j >> 1) * .075, y - .1, .012, { rx: PI / 2 }); } });
  for (let i = 0; i < 4; i++) a_(k, .16 + i * .31, K[1] + .12, Y[1] + .3, () => { for (let r = 0; r < 3; r++) { f.boite('lisse', H.or, .64, .035, .18, 0, r * .4, 0); if (r < 2) for (let j = 0; j < 9; j++) f.boite('lisse', [H.rouge, H.ivoire, H.lapis, H.or, H.vert, H.violet][(i * 5 + j * 7 + r) % 6], .052, .22 + .06 * hach(j, i, r), .14, -.26 + j * .065, r * .4 + .035, .0, 0, 0, j === 8 ? .18 : 0); } });
  /* colonnes ioniques à l'ouest */
  for (const a of [PI - .1, 2.68, 2.24, 1.8]) a_(k, a, R[2] - .2, Y[1], () => { colonne(k, 'lisse', H.marbre, 0, 0, 0, h - .1, .135, 14); for (const v of [-1, 1]) f.cyl('lisse', H.or, .085, .085, .24, 10, v * .15, h - .27, 0, { rx: PI / 2 }); k.boite('lisse', H.marbre, .5, .1, .4, 0, h - .1, 0); for (let i = 0; i < 8; i++) f.boite('lisse', '#d8c6b6', .012, h * .7, .012, sin((i + .5) * PI / 4) * .13, .22, cos((i + .5) * PI / 4) * .13); });
  /* arcades persanes à l'est : faïence bleue, étoiles, liseré d'or */
  const m = 4, r = R[2] - .16, l = 2 * r * sin(PI / 4 / m) + .02; for (let i = 0; i < m; i++) { const a = (i + .5) / m * (PI / 2 - .14); a_(k, a, r * cos(PI / 4 / m), Y[1], () => { baie(k, 'lisse', i % 2 ? H.turq : H.lapis, l, h, .16, { lo: l - .34, hs: .92, type: 'persan', dos: true }); archivolte(f, 'lisse', H.or, l - .34, .92, 'persan', .045, .035, 0, 0, .005); for (const v of [-1, 1]) for (let j = 0; j < 6; j++) f.cyl('lisse', j % 2 ? H.or : H.ivoire, .05, .05, .02, 4, v * (l / 2 - .085), .14 + j * .29, .0, { rx: PI / 2 }); for (const v of [-.42, 0, .42]) f.cyl('lisse', v ? H.ivoire : H.or, .075, .075, .02, 8, v, h - .2, .0, { rx: PI / 2 }); }); }
  /* frise : triglyphes et métopes, puis carreaux étoilés */
  const n = 40; for (let i = 0; i < n; i++) { const a = i / n * TAU, est = cos(a) > .12 && sin(a) > -.5; a_(f, a, R[2] + .005, Y[2] - .2, () => { if (est) { f.boite('lisse', i % 2 ? H.lapis : H.turq, .54, .17, .02, 0, 0, 0); f.cyl('lisse', H.or, .07, .07, .035, 4, 0, .065, .0, { rx: PI / 2 }); } else { for (const v of [-1, 0, 1]) f.boite('lisse', H.lapis, .045, .15, .025, v * .075, .01, 0); f.boule('lisse', H.or, .045, .27, .085, 0, { n: 6, sz: .4 }); } }); }
}
/* ---------- 2. Les piliers laqués du royaume de Goryeo (ouest) et les ogives de Mayence (est) ---------- */
function papier(k, f) {
  const h = H_(2); rev(k, 'platre', '#f3dcae', [[K[2], Y[2]], [K[2], Y[3] - DALLE]], 40); rev(k, 'pierre', '#d9c3a4', [[K[2] + .03, Y[2]], [K[2] + .03, Y[3] - DALLE]], 22, 0, 0, 0, { a0: PI / 2 - 1.55, a1: PI / 2 + .1 });
  for (let i = 0; i < 5; i++) a_(f, 1.9 + i * .28, K[2] + .02, Y[2] + .1, () => { f.boite('lisse', H.boisF, .46, 1.35, .03, 0, 0, 0); f.boite('lisse', H.papier, .4, 1.25, .035, 0, .05, 0); for (let j = 1; j < 4; j++) f.boite('lisse', H.boisF, .02, 1.25, .045, -.2 + j * .1, .05, 0); for (let j = 1; j < 6; j++) f.boite('lisse', H.boisF, .4, .02, .045, 0, .05 + j * .21, 0); });
  const T = [PI - .1, 2.62, 2.14, 1.68]; for (const a of T) a_(k, a, R[3] - .18, Y[2], () => { k.cyl('pierre', '#b9ab9c', .17, .19, .1, 10, 0, 0, 0); k.cyl('lisse', '#d8392c', .1, .12, h - .35, 12, 0, .1, 0); for (const [y, c, w] of [[h - .42, H.vert, .3], [h - .3, H.turq, .46], [h - .18, H.or, .62]]) { f.boite('lisse', c, w, .11, .13, 0, y, 0); f.boite('lisse', c, .13, .11, w * .9, 0, y, 0); } });
  for (let i = 0; i + 1 < T.length; i++) for (const [y, c] of [[h - .1, '#d8392c'], [h - .24, H.vert]]) { const [x0, z0] = rond(T[i], R[3] - .18), [x1, z1] = rond(T[i + 1], R[3] - .18); barre(k, 'lisse', c, [x0, Y[2] + y, z0], [x1, Y[2] + y, z1], .1, .12); }
  /* avant-toit de tuiles vernissées, coins relevés */
  const au = [PI * .5, PI * .885], toit = s => nappe((u, v) => { const a = mix(au[0], au[1], u), q = R[3] - .02 + v * .5, e = abs(((u * 2) % 1) - .5) * 2; return [cos(a) * q, Y[3] - .02 - .34 * v ** .8 + .26 * v * v * e ** 5 + s, sin(a) * q]; }, al2(44), 6, s === 0); k.add('tuile', toit(0), '#2f9d8c'); k.add('lisse', nappe((u, v) => { const g = toit; void g; const a = mix(au[0], au[1], u), q = R[3] - .02 + v * .5, e = abs(((u * 2) % 1) - .5) * 2; return [cos(a) * q, Y[3] - .07 - .34 * v ** .8 + .26 * v * v * e ** 5, sin(a) * q]; }, al2(44), 4, false), '#d8392c');
  for (let i = 0; i <= 26; i++) { const u = i / 26, a = mix(au[0], au[1], u), e = abs(((u * 2) % 1) - .5) * 2, q = R[3] + .48; a_(f, a, q, Y[3] - .36 + .26 * e ** 5, () => { f.cyl('lisse', H.or, .032, .032, .03, 7, 0, 0, 0, { rx: PI / 2 }); }); }
  /* ogives de pierre blonde, gâbles et pinacles */
  const m = 3, r = R[3] - .14, l = 2 * r * sin(PI / 4 / m) + .02; for (let i = 0; i < m; i++) { const a = (i + .5) / m * (PI / 2 - .06); a_(k, a, r * cos(PI / 4 / m), Y[2], () => { baie(k, 'pierre', '#ecd6b0', l, h, .17, { lo: l - .3, hs: .72, type: 'ogive', dos: true }); archivolte(k, 'lisse', '#f8ead0', l - .3, .72, 'ogive', .06, .05, 0, 0, .005); f.cyl('lisse', H.lapis, .11, .11, .03, 10, 0, h - .23, -.0, { rx: PI / 2 }); for (let j = 0; j < 6; j++) f.boule('lisse', j % 2 ? H.rouge : H.or, .03, cos(j * PI / 3) * .06, h - .215 + sin(j * PI / 3) * .06, .035, { n: 5 }); }); }
  for (let i = 0; i <= m; i++) { const a = i / m * (PI / 2 - .06); a_(k, a, R[3] + .02, Y[2], () => { k.boite('pierre', '#e2c89e', .17, h * .96, .17, 0, 0, 0); k.cone('lisse', '#f8ead0', .1, .5, 4, 0, h * .96 + .16, 0, { ry: PI / 4 }); f.boule('lisse', H.or, .045, 0, h * .96 + .7, 0, { n: 6 }); }); }
}
/* ---------- 3. Fonte, verre et lumière électrique ---------- */
function fonte(k, f) {
  const h = H_(3); rev(k, 'brique', '#b9583e', [[K[3], Y[3]], [K[3], Y[4] - DALLE]], 30); lumiere(k, .85, () => { for (let i = 0; i < 9; i++) a_(k, .25 + i * .33, K[3] + .02, Y[3] + .75, () => { k.boite('lumineux', i % 3 === 1 ? '#ffcf72' : '#ffb95a', .25, .5, .02, 0, 0, 0); f.boite('lisse', H.fonte, .3, .03, .04, 0, .24, 0); f.boite('lisse', H.fonte, .03, .54, .04, 0, -.02, 0); }); });
  const r = R[4] - .1, n = 9; for (let i = 0; i <= n; i++) { const a = -.12 + i / n * (PI + .24); if (i === 4 || i === 5) continue; a_(k, a, r, Y[3], () => { k.cyl('lisse', H.fonte, .04, .055, h, 8, 0, 0, 0); f.cyl('lisse', H.or, .075, .06, .07, 8, 0, h - .3, 0); f.cyl('lisse', H.fonte, .09, .09, .1, 8, 0, 0, 0); for (const v of [-1, 1]) f.tube('lisse', H.fonte, [[0, h - .42, 0], [v * .1, h - .2, 0], [v * .26, h - .04, 0]], .022, 6, 4); }); }
  /* dentelle de fonte au bord du toit, ampoules */
  for (let i = 0; i < 40; i++) a_(f, i / 40 * TAU, R[4] + .01, Y[4] - .3, () => { f.cone('lisse', H.fonte, .055, .16, 4, 0, -.06, 0, { rx: PI }); f.boite('lisse', H.fonte, .33, .05, .03, 0, .1, 0); }); rev(k, 'lisse', '#e8ebf2', [[R[4] + .015, Y[4] - .16], [R[4] + .015, Y[4] - .02]], 48); for (let i = 0; i < 24; i++) a_(f, i / 24 * TAU, R[4] + .02, Y[4] - .15, () => f.boite('lisse', i % 2 ? '#e0382f' : '#ffffff', .52, .12, .02, 0, 0, 0));
}
