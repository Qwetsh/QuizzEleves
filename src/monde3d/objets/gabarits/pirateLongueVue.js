/* LONGUE-VUE DU CORSAIRE : trois tubes de laiton qui coulissent, fût gainé de cuir cousu, bagues moletées, pare-soleil évasé,
   médaillon au crâne, et, au fond de la lentille, un navire à l'horizon. Un collier et son anneau pour la pendre à la ceinture.
   pirateLongueVue({ laiton, clair, cuir, cuir2, fil, deploye (0 repliée … 1 étirée), os, mer, ciel, roulis, medaillon: { a, rz } })
   Repère : l'axe du tube est y, l'objectif en haut, l'œilleton en bas. roulis : tourne l'image de la lentille, medaillon.rz : le crâne (pour la pose de l'icône). */
import { THREE, Kit } from '../../socle/index.js';
import { rgb, mele, fois, pas01, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { fusion, couture, rinceau, dessiner } from '../garnitures.js';
import { PIRATE as C, pirateNappe, pirateCrane } from './pirateOutils.js';

const PI = Math.PI, TAU = PI * 2;

export function pirateLongueVue(P = {}) {
  const o = { laiton: C.laiton, clair: C.laitonClair, cuir: '#3a0d14', cuir2: '#651b25', fil: '#dcbd80', deploye: 1, os: '#f2d793', mer: '#1f7f88', roulis: 0, medaillon: { a: .35, rz: 0 }, ...P };
  const g = new THREE.Group(), k = new Kit(29), A = rgb(o.cuir), B = rgb(o.cuir2), L1 = rgb(o.laiton), L2 = rgb(o.clair), e = o.deploye; k.varie = .03;
  const M = 'bronze', yA = .5, yB = yA - .06 - .22 * e, yC = yB - .05 - .17 * e, R = .168, RB = .139, RC = .112;   // bas et rayon du fût, du deuxième tube, du troisième
  const tour = (c, pts, m = M) => k.tour(m, c, pts, 64), jonc = (y, r, e = .009) => k.tour(M, o.clair, Array.from({ length: 7 }, (_, i) => { const a = -PI / 2 + PI * i / 6; return [r + Math.cos(a) * e, y + Math.sin(a) * e]; }), 64);
  /* bague moletée : pointes de diamant en quinconce */
  const moletee = (r0, y0, y1, n = 44, rg = 4) => { const dia = (u, v) => { const a = u * TAU; return Math.abs(Math.sin(a * n / 2 + v * rg * PI / 2)) * Math.abs(Math.sin(a * n / 2 - v * rg * PI / 2)); };
    g.add(piece(M, pirateNappe((u, v) => { const a = -u * TAU, r = r0 + .014 * dia(u, v) * pas01(0, .08, v) * pas01(1, .92, v); return [Math.sin(a) * r, y1 + (y0 - y1) * v, Math.cos(a) * r]; }, n * 4, rg * 4, { ep: .002, ferme: true, couleur: (u, v) => mele(fois(L1, .45), L2, dia(u, v)) }))); jonc(y0, r0, .013); jonc(y1, r0, .013); };
  // objectif : pare-soleil évasé à gorge, rebord roulé
  tour(o.laiton, [[R + .004, .985], [R + .014, .998], [R + .016, 1.035], [R + .008, 1.055], [R + .012, 1.08], [R + .032, 1.15], [R + .05, 1.19]]); jonc(1.045, R + .01, .01); jonc(1.0, R + .012, .008);
  k.tore(M, o.clair, R + .044, .02, 0, 1.2, 0, { rx: PI / 2, n: 64 }); k.tour(M, o.laiton, [[.205, 1.205], [.19, 1.196], [.182, 1.184], [.172, 1.172], [.16, 1.168]], 64); k.tore(M, o.clair, .179, .0085, 0, 1.18, 0, { rx: PI / 2, n: 56 });
  /* la lentille : ciel du couchant, mer, soleil bas, trois-mâts à l'horizon ; puis le verre bombé et son reflet */
  k.pousse(0, 1.166, 0, 0, 1, -PI / 2, 0); k.pousse(0, 0, 0, 0, 1, 0, o.roulis); const r = .176, h0 = -.045, loc = geo => geo.applyMatrix4(k.M.at(-1));
  const disque = (y0, y1, T, z) => pirateNappe((u, v) => { const y = y0 + (y1 - y0) * v, w = Math.sqrt(Math.max(0, r * r - y * y)); return [(u * 2 - 1) * w, y, z]; }, 32, 14, { ep: .002, couleur: (u, v) => { const i = Math.min(T.length - 2, Math.floor(v * (T.length - 1))); return mele(rgb(T[i]), rgb(T[i + 1]), v * (T.length - 1) - i); } });
  g.add(piece('papier', fusion([loc(disque(h0, r * .999, ['#f9a94e', '#f6cf8c', '#8fc0cf', '#3f86ad'], 0)), loc(disque(-r * .999, h0, ['#06212e', '#0d4453', o.mer], .001))])));
  k.boule('lumineux', '#ffd98c', .03, .108, h0 + .012, 0, { n: 20, sz: .08 }); k.boite('papier', o.mer, .08, .024, .003, .108, h0 - .022, .002); for (let i = 0; i < 4; i++) k.boite('lumineux', '#f6c46c', .05 - i * .009, .0042, .001, .105, h0 - .013 - i * .021, .0045);
  const N = '#1c100c', nav = (pts, z = .005, c = N) => k.plaque('lisse', c, pts.map(([x, y]) => [x * 1.8 - .016, h0 - .006 + y * 1.6]), .003, 0, 0, z);
  nav([[-.064, .018], [-.05, -.008], [.036, -.008], [.058, .022], [.032, .011], [-.03, .009]]); nav([[.05, .018], [.083, .034], [.081, .037], [.047, .022]]);
  for (const [x, h] of [[-.036, .07], [-.002, .09], [.031, .066]]) { nav([[x - .0016, 0], [x + .0016, 0], [x + .0016, h], [x - .0016, h]]); for (let j = 0; j < 3; j++) { const y = .014 + j * (h - .02) / 3, w = .0135 - j * .0028, hh = (h - .024) / 3; nav([[x - w, y], [x + w, y], [x + w * 1.25, y + hh * .45], [x + w * .85, y + hh * .9], [x - w * .85, y + hh * .9], [x - w * .8, y + hh * .45]], .006); } }
  nav([[-.002, .09], [.02, .097], [-.002, .104]]);
  for (const [x, y, l] of [[-.1, -.075, .05], [-.03, -.1, .07], [.05, -.13, .05], [-.09, -.125, .04]]) k.boite('papier', '#7cc4c4', l, .0035, .001, x, y, .0035); k.tire();
  k.dome('verre', '#0d2a33', .178, 0, 0, .006, { rx: PI / 2, sy: .16, n: 40 });
  for (const [a0, a1, rr, t] of [[2.3, 3.2, .148, .0062], [3.36, 3.6, .147, .005]]) k.tube('lumineux', '#eefaff', serie(12, t => { const a = a0 + (a1 - a0) * t; return [Math.cos(a) * rr, -Math.sin(a) * rr, .008 + .0285 * Math.sqrt(1 - (rr / .178) ** 2)]; }), t, 20, 6);
  k.tire();
  // fût gainé de cuir, coutures sellier, bagues
  g.add(piece('cuirFin', pirateNappe((u, v) => { const a = -u * TAU, y = .99 - (.99 - yA - .05) * v, rr = R - .003 + .003 * (bruit3(Math.sin(a) * 5, y * 7, Math.cos(a) * 5) - .5); return [Math.sin(a) * rr, y, Math.cos(a) * rr]; }, 72, 22, { ep: .004, ferme: true, couleur: (u, v, s, p) => mele(A, B, .1 + .8 * bruit3(p.x * 8, p.y * 8, p.z * 8) * (.6 + .5 * bruit3(p.x * 30, p.y * 30, p.z * 30))) })));
  const cyl = (a, y, rr = R) => [[Math.sin(a) * rr, y, Math.cos(a) * rr], [Math.sin(a), 0, Math.cos(a)]], anneau = y => serie(60, t => cyl(t * TAU, y));
  for (const y of [.955, .6]) couture(k, anneau(y), o.fil, { pas: .029, r: .0058 });
  moletee(R + .006, yA - .005, yA + .058);
  tour(o.laiton, [[RB, yA - .034], [RB + .018, yA - .03], [R, yA - .01], [R - .02, yA]]);
  // deuxième tube : laiton poli, rinceaux ; troisième ; œilleton
  tour(o.laiton, [[RB, yB + .03], [RB, yA - .01]]); moletee(RB + .003, yB - .005, yB + .045, 36, 3); tour(o.laiton, [[RC, yB - .03], [RC + .016, yB - .026], [RB, yB - .008]]);
  tour(o.laiton, [[RC, yC + .02], [RC, yB]]); jonc(yC + .055, RC, .01);
  tour(o.laiton, [[.02, yC - .034], [.075, yC - .03], [.09, yC - .056], [.125, yC - .062], [.136, yC - .05], [.136, yC - .034], [.122, yC - .008], [RC, yC + .014], [RC, yC + .03]]); k.tore(M, o.clair, .131, .012, 0, yC - .052, 0, { rx: PI / 2, n: 56 });
  if (e > .6) for (let i = 0; i < 4; i++) { const a0 = i / 4 * TAU + .55, h = yA - .05 - (yB + .07); dessiner(k, M, o.clair, rinceau(h * .84, .13, { vagues: 1 }), (u, v) => cyl(a0 + u / RB, yB + .072 + v, RB), .0052); }
  // médaillon au crâne sur le cuir
  const Q = o.medaillon, [qm] = cyl(Q.a, .775, R + .002); k.pousse(qm[0], qm[1], qm[2], Q.a, 1, 0, Q.rz || 0);
  const ov = serie(39, t => { const a = t * 39 / 40 * TAU; return [Math.cos(a) * .098, Math.sin(a) * .088]; }); k.plaque(M, '#6b4718', ov, .016, 0, 0, 0, { bord: .004 }); k.tube(M, o.clair, ov.map(([x, y]) => [x, y, .012]), .0095, 72, 8, true);
  g.add(piece(M, loc(pirateCrane({ pas: .03, clair: o.os, sombre: '#1c0f05', portee: .6 }).applyMatrix4(new THREE.Matrix4().makeScale(.135, .135, .11)).applyMatrix4(new THREE.Matrix4().makeTranslation(0, .008, .014))))); k.tire();
  // collier de laiton et anneau de suspension
  const ad = Q.a + PI * .62, [qa] = cyl(ad, .915, R + .016); tour(o.laiton, [[R, .895], [R + .007, .9], [R + .007, .93], [R, .935]]); k.boule(M, o.clair, .02, ...qa, { n: 12 }); k.pousse(Math.sin(ad) * (R + .05), .9, Math.cos(ad) * (R + .05), ad + PI / 2, 1); k.tore(M, o.clair, .036, .0085, 0, 0, 0, { n: 28 }); k.tire();
  g.add(monter(k)); return g;
}
const serie = (n, h) => Array.from({ length: n + 1 }, (_, i) => h(i / n));
