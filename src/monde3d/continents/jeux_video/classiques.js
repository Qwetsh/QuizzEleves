/* LES CLASSIQUES : le puits des briques qui tombent, la poursuite du glouton jaune et des quatre fantômes, la clairière de l'épée,
   la créature jaune et sa balle rouge et blanche, la boucle du hérisson bleu. Aucun nom, aucun logo : des couleurs et des silhouettes.
   Chaque scène : repère local, façade vers +z ; rend { groupe, maj } pour ses pièces mobiles. */
import { THREE, Kit } from '../../socle/index.js';
import { PI, cube, lum, sprite, DESSINS, PAL, neon, cadre, fini, gabarit, faisceaux } from './pixels.js';
const TAU = 2 * PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, pas = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clair = (c, q = .4) => new THREE.Color(c).lerp(new THREE.Color('#ffffff'), q);
/* Un seul maillage répété (pièces, anneaux, pastilles) : f remplit un Kit d'une seule matière */
function repete(f, n, graine = 50) { const q = new Kit(graine); q.varie = 0; f(q); const m = fini(q).children[0], o = new THREE.InstancedMesh(m.geometry, m.material, n); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; return o; }

/* ===== Le puits : sept formes de quatre carrés, un tas presque rangé, et la barre turquoise qui descend dans la dernière colonne libre ===== */
export function puits(k) {
  const g = new THREE.Group(), c = .32, W = 10, N = 13, X0 = -W * c / 2, Y0 = .35, COL = { I: '#22d8f0', O: '#ffd21f', T: '#b04cf0', S: '#3fd64a', Z: '#f0303a', J: '#3a62f0', L: '#ff8a1f' };
  const TAS = ['IIIIJJJ.OO', 'LLLTJZZ.OO', 'LSTTZZT.LL', 'SSJTITT.OL', 'S.J.I.T.OL', '.JJ.I.....', '....I.....'];
  const bloc = (q, col, x, y) => { q.boite('brillant', col, c * .94, c * .94, c * .94, x, y, 0); cube(q, 'brillant', clair(col), c * .56, c * .56, .02, x, y + c * .19, c * .47); };
  k.boite('metal', '#3a3f7c', 3.7, .34, .9, 0, .02, 0); k.boite('lisse', '#0b0c22', W * c + .1, N * c + .1, .12, 0, Y0 - .05, -.22);
  k.varie = 0; for (let i = 1; i < W; i++) cube(k, 'lisse', '#20245a', .014, N * c, .01, X0 + i * c, Y0, -.155);
  for (const s of [-1, 1]) { k.boite('metal', '#5f66a8', .16, N * c + .3, .5, s * (W * c / 2 + .1), Y0 - .1, 0); neon(k, '#25e0ff', [[s * (W * c / 2 + .1), Y0, .27], [s * (W * c / 2 + .1), Y0 + N * c + .1, .27]], .03); } k.boite('metal', '#5f66a8', W * c + .36, .16, .5, 0, Y0 + N * c + .1, 0);
  TAS.forEach((l, j) => [...l].forEach((q, i) => { if (COL[q]) bloc(k, COL[q], X0 + (i + .5) * c, Y0 + j * c); }));
  /* la forme suivante, dans son cadre */
  k.dans(-W * c / 2 - .85, Y0 + 2.7, -.05, 0, 1, () => { k.boite('lisse', '#0b0c22', 1.1, 1.1, .1, 0, 0, -.1); cadre(k, '#ff2fb4', 1.06, 1.06, 0, .02, -.03, .022, 1.5); for (const [x, y] of [[-.3, .25], [0, .25], [.3, .25], [.3, .55]]) bloc(k, COL.L, x, y); }); k.varie = .05;
  const pk = new Kit(31); pk.varie = 0; for (let j = 0; j < 4; j++) bloc(pk, COL.I, 0, j * c); const barre = fini(pk); g.add(barre);
  const fk = new Kit(32); fk.varie = 0; fk.eclat = 1.5; cube(fk, 'lumineux', '#ffffff', W * c, 4 * c, c, 0, 0, 0); const eclair = fini(fk); eclair.position.set(0, Y0, 0); g.add(eclair);
  return { groupe: g, maj(t) { const u = t % 6.6, col = u < 1.2 ? 4 + Math.floor(u / .4) : 7, rang = u < 4.4 ? N - 4 - Math.floor(u / .75) : Math.max(0, 4 - (u - 4.4) / .25 * 4);
    barre.visible = u < 5.6; barre.position.set(X0 + (col + .5) * c, Y0 + rang * c, 0); eclair.visible = u > 4.7 && u < 5.6 && Math.floor(u * 9) % 2 === 0; } };
}

/* ===== La poursuite dans le ciel : à l'aller le glouton avale les pastilles, les fantômes à ses trousses ; il gobe la grosse pastille, se retourne,
   et ce sont les fantômes, devenus bleus, qui détalent. ===== */
export function poursuite(x0, x1, Y, Z) {
  const g = new THREE.Group(), D = [1.8, 3.25, 4.7, 6.15], R = .72;
  const machoire = s => { const q = new Kit(60); q.varie = 0; q.dome('brillant', '#ffd60a', R, 0, 0, 0, { n: 24, ...(s < 0 ? { rz: PI } : {}) }); q.cyl('brillant', '#b87a00', R * .985, R * .985, .02, 24, 0, s < 0 ? -.02 : 0, 0); if (s > 0) for (const v of [-1, 1]) q.boule('brillant', '#1a1420', .085, .12, .42, v * .5, { n: 8 }); return fini(q); };
  const glouton = new THREE.Group(), haut = machoire(1), bas = machoire(-1); glouton.add(haut, bas); g.add(glouton);
  const fantome = (c, peur) => { const q = new Kit(61), b = peur ? '#2a35e8' : c; q.varie = 0; q.cyl('brillant', b, .52, .52, .62, 18, 0, -.35, 0); q.dome('brillant', b, .52, 0, .27, 0, { n: 18 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; q.cone('brillant', b, .2, .26, 6, cos(a) * .34, -.61, sin(a) * .34, { rx: PI }); }
    if (peur) { for (const s of [-1, 1]) q.boule('brillant', '#ffe2c0', .075, s * .17, .24, .47, { n: 6 }); for (let i = 0; i < 6; i++) cube(q, 'brillant', '#ffe2c0', .13, .045, .04, -.3 + i * .12, -.08, .51, { rz: i % 2 ? .55 : -.55 }); }
    else for (const s of [-1, 1]) { q.boule('brillant', '#ffffff', .15, s * .2 + .05, .22, .44, { n: 10, sy: 1.25, sz: .5 }); q.boule('brillant', '#2030c0', .078, s * .2 + .11, .2, .5, { n: 8, sz: .6 }); }
    return fini(q); };
  const F = ['#ff2a2a', '#ffa0d8', '#30e8ff', '#ffa030'].map(c => { const o = new THREE.Group(); o.add(fantome(c, false), fantome(c, true)); g.add(o); return o; });
  const pasP = .95, NP = Math.floor((x1 - x0 - .8) / pasP), P = repete(q => { q.eclat = 1.35; q.boule('lumineux', '#ffe6b0', .13, 0, 0, 0, { n: 8 }); }, NP, 62), O = new THREE.Object3D(); g.add(P);
  const gk = new Kit(63); gk.eclat = 1.5; gk.boule('lumineux', '#fff0c8', .3, 0, 0, 0, { n: 12 }); const grosse = fini(gk); grosse.position.set(x1 + .75, Y, Z); g.add(grosse);
  return { groupe: g, maj(t) { const T = 8, u = t % (2 * T), aller = u < T, f = (aller ? u : 2 * T - u) / T, cx = x0 + (x1 - x0) * f, a = .06 + .55 * abs(sin(t * 9));
    glouton.position.set(cx, Y + sin(t * 9) * .03, Z); glouton.rotation.y += ((aller ? 0 : PI) - glouton.rotation.y) * .25; haut.rotation.z = a; bas.rotation.z = -a;
    F.forEach((o, i) => { o.position.set(cx - D[i], Y + sin(t * 5 + i * 1.7) * .12, Z); o.children[0].visible = aller; o.children[1].visible = !aller; o.rotation.z = aller ? sin(t * 4 + i) * .05 : sin(t * 19 + i) * .07; });
    for (let i = 0; i < NP; i++) { const x = x0 + .9 + i * pasP, vu = aller ? x > cx + .45 : x > cx + 3.2; O.position.set(x, Y, Z); O.scale.setScalar(vu ? 1 : .001); O.updateMatrix(); P.setMatrixAt(i, O.matrix); } P.instanceMatrix.needsUpdate = true;
    grosse.visible = aller ? Math.floor(t * 4) % 2 === 0 && f < .99 : cx < x1 - 6; } };
}

/* ===== La clairière : l'épée à garde bleue plantée dans son socle, le héros en tunique verte et bonnet pointu qui n'ose pas encore,
   trois triangles d'or, trois cœurs (le dernier vide), une fée. ===== */
export function clairiere(k) {
  const g = new THREE.Group(), V = '#2fa84a', B = '#3b3fd6';
  k.boite('pierre', '#6a6796', 5, .4, 2.8, 0, -.25, 0); for (let i = 0; i < 3; i++) k.cyl('pierre', i % 2 ? '#a9adc0' : '#9498ac', 1.45 - i * .3, 1.52 - i * .3, .16, 6, 0, .14 + i * .16, 0, { ry: PI / 6 });
  k.cyl('pierre', '#b8bccb', .3, .44, .22, 6, 0, .62, 0); k.varie = 0;
  k.dans(0, .84, 0, 0, 1.7, () => { cube(k, 'metal', '#e2ecff', .115, .62, .03, 0, -.06, 0); lum(k, 1.2, '#c4e6ff', .036, .6, .036, 0, -.04, 0); for (const s of [-1, 1]) k.boite('brillant', B, .21, .07, .08, s * .13, .56, 0, 0, 0, s * .4); k.boite('brillant', B, .15, .13, .09, 0, .53, 0); k.boule('brillant', '#ffd23a', .036, 0, .6, .05, { n: 8 }); k.cyl('brillant', B, .03, .03, .2, 8, 0, .66, 0); k.cyl('brillant', V, .035, .035, .06, 8, 0, .73, 0); k.boule('brillant', B, .052, 0, .9, 0, { n: 8 }); });
  /* colonnes brisées, jarres, pierres précieuses à six pans */
  for (const [x, z, h] of [[-2.05, -.85, 1.7], [2.05, -.85, .8], [2.2, .7, .35]]) { k.cyl('pierre', '#a9adc0', .2, .23, h, 10, x, .15, z); k.boite('pierre', '#9498ac', .56, .12, .56, x, .15, z); if (h > 1) k.boite('pierre', '#b8bccb', .54, .14, .54, x, .15 + h, z); k.boule('feuille', '#5fae5a', .16, x + .1, .15 + h * .6, z + .16, { n: 7, sy: .6 }); }
  for (const [x, z, s] of [[1.5, .9, 1], [1.05, 1.1, .75]]) k.tour('lisse', '#b0623a', [[.08, 0], [.17, .1], [.18, .22], [.1, .31], [.13, .36]].map(p => [p[0] * s, p[1] * s]), 10, x, .15, z);
  [[-.5, 1.15, '#2fd65a'], [.15, 1.2, '#3a7cff'], [.6, 1.0, '#f0303a']].forEach(([x, z, c], i) => k.add('cristal', new THREE.OctahedronGeometry(.11), c, { x, y: .33, z, sx: .8, sy: 1.6, sz: .45, ry: i * .7, rz: .15 }));
  /* le héros : tunique et long bonnet verts, cheveux blonds, oreilles pointues, bouclier bleu, la main tendue vers l'épée */
  k.dans(-1.5, .15, .55, .95, 1.3, () => { const S = '#f2c9a0', H = '#ffd84a', C = '#7a4a2a';
    for (const s of [-1, 1]) { k.boite('brillant', C, .13, .2, .2, s * .09, 0, .02); k.cyl('brillant', '#f0ead8', .055, .055, .14, 7, s * .09, .2, 0); k.cone('brillant', S, .035, .13, 5, s * .185, .86, -.02, { rz: -s * 1.1 }); cube(k, 'brillant', '#241a20', .035, .05, .02, s * .06, .9, .152); k.boite('brillant', H, .07, .2, .08, s * .13, .82, .09, 0, 0, -s * .2); }
    k.cyl('brillant', V, .13, .22, .42, 10, 0, .3, 0); k.cyl('brillant', C, .17, .18, .05, 10, 0, .46, 0); k.boule('brillant', '#ffd23a', .03, 0, .485, .175, { n: 6 });
    k.cyl('brillant', V, .045, .05, .3, 7, .2, .52, .13, { rx: -1.15, rz: .1 }); k.boule('brillant', S, .055, .22, .74, .28, { n: 7 }); k.cyl('brillant', V, .045, .05, .24, 7, -.2, .44, .04, { rz: -.25 });
    k.boule('brillant', S, .16, 0, .9, 0, { n: 14 }); k.dome('brillant', H, .17, 0, .915, -.02, { n: 12 }); k.cone('brillant', V, .17, .46, 10, 0, .9, -.16, { rx: -1.0 }); k.cyl('brillant', V, .168, .172, .07, 12, 0, .97, -.03, { rx: -.25 });
    k.dans(-.28, .5, .17, -.3, 1, () => { k.plaque('metal', '#d4d9ea', [[-.17, .22], [.17, .22], [.17, -.02], [0, -.26], [-.17, -.02]], .03); k.plaque('brillant', '#2a4ad0', [[-.14, .19], [.14, .19], [.14, 0], [0, -.21], [-.14, 0]], .03, 0, 0, .02); k.plaque('brillant', '#ffd23a', [[-.05, .06], [.05, .06], [0, .145]], .02, 0, 0, .045); k.plaque('brillant', '#e0303a', [[-.045, -.09], [.045, -.09], [0, .0]], .02, 0, 0, .045); }); });
  k.varie = .05;
  /* au-dessus : les trois triangles d'or et la rangée de cœurs */
  const tk = new Kit(70); tk.varie = 0; tk.eclat = 1.12; { const a = .52, h = a * .866; for (const [x, y] of [[-a / 2, 0], [a / 2, 0], [0, h]]) for (const z of [0, .05]) tk.plaque(z ? 'lumineux' : 'metal', z ? '#ffd23a' : '#c98a10', [[-a / 2 + .02, .02], [a / 2 - .02, .02], [0, h - .02]], .05, x, y, z); }
  const tri = fini(tk); g.add(tri);
  const ck = new Kit(71); ck.varie = 0; for (let i = 0; i < 3; i++) sprite(ck, DESSINS.coeur, i < 2 ? PAL : { r: '#3d3852', c: '#4d4768', w: '#5d5778' }, .045, (i - 1) * .62, 0, 0, { ep: .12 }); const coeurs = fini(ck); g.add(coeurs);
  const fk = new Kit(72); fk.varie = 0; fk.eclat = 1.7; fk.boule('lumineux', '#c8f4ff', .075, 0, 0, 0, { n: 8 }); fk.eclat = 1.1; for (const s of [-1, 1]) fk.boule('lumineux', '#ffffff', .1, s * .1, .07, -.02, { n: 6, sx: .9, sy: .5, sz: .12, rz: s * .5 }); const fee = fini(fk); g.add(fee);
  g.add(faisceaux([[[0, 7, -.4], [0, .8, 0], 1.25, '#ffeab0', .55]]));
  return { groupe: g, maj(t) { tri.position.set(0, 3.15 + sin(t * 1.1) * .08, 0); tri.rotation.y = sin(t * .5) * .5; coeurs.position.set(0, 4.25 + sin(t * 1.1 + 1) * .05, 0);
    fee.position.set(-1.5 + cos(t * 1.7) * .55, 1.75 + sin(t * 2.3) * .22, .55 + sin(t * 1.7) * .55); } };
}

/* ===== La capture : la grosse balle rouge et blanche qui remue trois fois, et la créature jaune aux joues rouges qui sautille à côté ===== */
export function capture(k) {
  const g = new THREE.Group(), r = .66;
  k.varie = .12; for (let i = 0; i < 26; i++) { const x = -1.9 + (i * 7 % 13) * .31, z = -.75 + (i * 5 % 7) * .26; if (abs(x + .8) < .55 && abs(z) < .5 || abs(x - .75) < .4 && abs(z - .1) < .35) continue; for (let j = 0; j < 3; j++) k.cone('feuille', j % 2 ? '#2f9a4a' : '#3fb85a', .07, .34 + j * .08, 4, x + (j - 1) * .07, -.03, z + (j % 2) * .06, { rz: (j - 1) * .25 }); } k.varie = .05;
  const bk = new Kit(80); bk.varie = 0; bk.dome('brillant', '#ee1c25', r, 0, r, 0, { n: 24 }); bk.dome('brillant', '#f6f6f6', r, 0, r, 0, { n: 24, rz: PI }); bk.cyl('brillant', '#1a1a22', r * 1.012, r * 1.012, .1, 24, 0, r - .05, 0); bk.cyl('brillant', '#1a1a22', .21, .21, .08, 16, 0, r - .04, r - .03, { rx: PI / 2 }); bk.cyl('brillant', '#ffffff', .13, .13, .1, 16, 0, r - .05, r - .02, { rx: PI / 2 }); bk.boule('brillant', '#ffffff', .12, -.25, r + .36, .36, { n: 8, sx: 1.3, sy: .7, sz: .3 });
  const balle = fini(bk); balle.position.set(-.8, 0, 0); g.add(balle);
  /* la créature : oreilles à pointe noire, joues rouges, queue en éclair */
  const q = new Kit(81), J = '#ffd62a', N = '#1c1a1c'; q.varie = 0; q.boule('brillant', J, .36, 0, .42, 0, { n: 16, sy: 1.12, sz: .92 }); q.boule('brillant', J, .34, 0, .98, .02, { n: 16, sy: .95 });
  for (const s of [-1, 1]) { q.pousse(s * .2, 1.2, 0, 0, 1, 0, -s * .55); q.cyl('brillant', J, .055, .1, .32, 8, 0, 0, 0); q.cone('brillant', N, .055, .2, 8, 0, .32, 0); q.tire();
    q.boule('brillant', '#e8303a', .09, s * .25, .88, .23, { n: 8, sz: .45 }); q.boule('brillant', N, .052, s * .13, 1.03, .31, { n: 8, sz: .6 }); q.boule('brillant', '#ffffff', .02, s * .13 + .015, 1.05, .345, { n: 5 });
    q.boule('brillant', J, .1, s * .3, .56, .2, { n: 8, sx: .75, sy: 1.2 }); q.boule('brillant', J, .12, s * .19, .07, .17, { n: 8, sy: .55, sz: 1.5 }); cube(q, 'brillant', '#9a5a22', .3, .06, .02, s * .0, .5 + s * .09, -.33); }
  q.boule('brillant', N, .022, 0, .96, .355, { n: 5 }); cube(q, 'brillant', '#7a2a2a', .08, .025, .02, 0, .88, .345);
  q.plaque('brillant', J, [[0, 0], [.12, 0], [.2, .22], [.38, .18], [.5, .5], [.74, .44], [.92, .98], [.56, .9], [.5, .66], [.32, .7], [.24, .42], [.1, .46]], .07, .22, .3, -.28, { ry: -.25 }); q.plaque('brillant', '#9a5a22', [[0, 0], [.12, 0], [.165, .12], [.04, .16]], .075, .22, .3, -.28, { ry: -.25 });
  const bete = fini(q); g.add(bete);
  return { groupe: g, maj(t) { const u = t % 5, e = pas(0, .2, u) * pas(2.6, 2.2, u); balle.rotation.z = sin(u * TAU / .8) * .32 * e * (.35 + .65 * abs(sin(u * PI / .8))); balle.position.y = abs(sin(u * 14)) * .05 * pas(3.2, 3.05, u) * pas(2.9, 3.05, u);
    const s = t * 3.2; bete.position.set(.8, abs(sin(s)) * .22, .1); bete.rotation.set(0, -.2 + sin(s * .5) * .12, sin(s) * .06); } };
}

/* ===== La boucle : piste à damier ocre et brun, herbe dessus, anneaux d'or ; le hérisson bleu aux souliers rouges file, tourne la boucle
   et plonge dans le grand anneau. La piste se décale d'un côté à l'autre de la boucle, comme une vraie. ===== */
export function boucle(k) {
  const g = new THREE.Group(), R = 1.12, xa = -3.3, xb = 3.5, ys = .44, yc = ys + R, dz = .28, NS = 30;
  k.varie = .04; for (let i = 0; i < 20; i++) { const l = (xb - xa) / 20, x = xa + (i + .5) * l; for (let j = 0; j < 2; j++) cube(k, 'lisse', (i + j) % 2 ? '#de8a3e' : '#96502a', l, j ? .34 : .36, 1.12, x, j ? .02 : -.34, 0); }
  k.boite('lisse', '#3fc24a', xb - xa + .12, .1, 1.2, (xa + xb) / 2, ys - .1, 0); for (let i = 0; i < 23; i++) cube(k, 'lisse', '#3fc24a', .15, .07 + (i % 3) * .05, .04, xa + .15 + i * .3, ys - .15 - (i % 3) * .05, .6);
  for (let i = 0; i < NS; i++) { const a = (i + .5) / NS * TAU, l = TAU * (R + .12) / NS * 1.06, z = ((i + .5) / NS - .5) * 2 * dz, at = (r, e, c, p) => cube(k, 'lisse', c, l, e, p, sin(a) * r, yc - cos(a) * r - e / 2, z, { rz: a }); at(R + .13, .22, i % 2 ? '#de8a3e' : '#96502a', .52); at(R + .01, .05, '#3fc24a', .58); }
  /* palmier, grand anneau d'arrivée */
  k.dans(xa - .25, -.1, -.1, 0, 1, () => { for (let i = 0; i < 6; i++) k.cyl('bois', i % 2 ? '#a86a34' : '#8a5226', .1, .12, .3, 8, sin(i * .35) * .12, i * .28, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.boule('feuille', i % 2 ? '#3fc24a' : '#2fa23c', .5, .1 + cos(a) * .38, 1.72 - .06, sin(a) * .38, { n: 8, sx: 1, sy: .16, sz: .36, ry: -a, rz: -.5 }); } });
  k.varie = 0; k.tore('brillant', '#ffcf1f', .62, .1, xb + .1, ys + .95, dz, { ry: .55, n: 28 }); k.varie = .05;
  const AN = [[-2.9, ys + .45, -dz], [-2.3, ys + .45, -dz], [-1.7, ys + .45, -dz], [-.38, yc, 0], [.38, yc, 0], [0, yc + .42, 0], [1.6, ys + .45, dz], [2.2, ys + .45, dz], [2.8, ys + .45, dz]];
  const A = repete(q => q.tore('brillant', '#ffcf1f', .17, .045, 0, 0, 0, { n: 16 }), AN.length, 91), O = new THREE.Object3D(); g.add(A);
  /* le hérisson (il regarde vers +x) */
  const h = new Kit(92), B = '#1f4fe0', S = '#ffcf9a'; h.varie = 0; h.boule('brillant', B, .17, 0, .3, 0, { n: 12 }); h.boule('brillant', S, .11, .08, .28, 0, { n: 8 }); h.boule('brillant', B, .2, .05, .56, 0, { n: 14 }); h.boule('brillant', S, .1, .17, .5, 0, { n: 8 }); h.boule('brillant', '#1a1420', .03, .27, .52, 0, { n: 5 });
  for (const [x, y, z] of [[-.16, .68, 0], [-.2, .54, 0], [-.14, .42, 0], [-.15, .6, .12], [-.15, .6, -.12], [-.14, .3, 0]]) h.cone('brillant', B, .11, .3, 6, x, y - .15, z, { rz: PI / 2 - (y - .5) * .9 });
  for (const s of [-1, 1]) { h.boule('brillant', '#ffffff', .085, .16, .61, s * .07, { n: 8, sx: .55, sy: 1.15 }); h.boule('brillant', '#1a1420', .035, .205, .6, s * .07, { n: 5 }); h.cone('brillant', B, .06, .12, 4, .02, .72, s * .11); h.boule('brillant', '#e8202a', .1, s * .13 + .03, .06, s * .08, { n: 8, sx: 1.5, sy: .6 }); cube(h, 'brillant', '#ffffff', .05, .1, .15, s * .13 + .03, .02, s * .08); h.boule('brillant', '#ffffff', .065, s * .2, .3 + s * .03, s * .17, { n: 6 }); }
  const bleu = gabarit(fini(h), .45); g.add(bleu);
  const L1 = -xa, L2 = TAU * R, L3 = xb, v = 5, T = (L1 + L2 + L3) / v + 1.6;
  return { groupe: g, maj(t) { const u = t % T, s = u * v, fin = s - (L1 + L2 + L3); let x, y, z, a = 0, e = 1;
    if (s < L1) { x = xa + s; y = ys; z = -dz; e = pas(0, .5, s); } else if (s < L1 + L2) { a = (s - L1) / R; x = sin(a) * R; y = yc - cos(a) * R; z = -dz + 2 * dz * a / TAU; } else if (fin < 0) { x = s - L1 - L2; y = ys; z = dz; } else { const f = Math.min(1, fin / (v * .5)); x = xb + .1 * f; y = ys + sin(f * PI / 2) * .65; z = dz; e = 1 - f; }
    bleu.position.set(x, y + (a ? 0 : abs(sin(t * 22)) * .03), z); bleu.rotation.z = a; bleu.scale.setScalar(Math.max(.001, e * .95));
    AN.forEach((p, i) => { const pris = i < 3 ? s > p[0] - xa : i > 5 ? s > L1 + L2 + p[0] : false; O.position.set(p[0], p[1] + sin(t * 2 + i) * .04, p[2]); O.rotation.set(0, t * 3 + i * .6, 0); O.scale.setScalar(pris ? .001 : 1); O.updateMatrix(); A.setMatrixAt(i, O.matrix); }); A.instanceMatrix.needsUpdate = true; } };
}
