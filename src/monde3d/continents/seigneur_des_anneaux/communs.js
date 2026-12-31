/* PIÈCES COMMUNES de l'île « Le Seigneur des anneaux » : la troupe, les figurants et les chevaux viennent des autres îles de cinéma ; ici la palette de la Terre du Milieu
   et les costumes qu'on reconnaît de loin : chapeau pointu et barbe du magicien gris, robe blanche, cheveux blonds et arc de l'elfe, barbe rousse et hache du nain, pieds nus et poilus des hobbits,
   cape noire en lambeaux sans visage ; et des formes souples (fuseaux) pour les bêtes, les géants de pierre et la créature des marais. */
export * from '../film_western_guerre/communs.js';
export { etoffe, coulees } from '../star_wars/communs.js';
import { THREE, PI, TAU, sin, cos, bx, barre, perle, nappe, lum } from '../film_western_guerre/communs.js';
import { etoffe } from '../star_wars/communs.js';
export const GRISM = '#9897a2', BLANC = '#f3f1ea', SUIE = '#16131a', SUIE2 = '#2a2530', LAVE = '#ff6a18', BRAISE = '#ffb03a', ANNEAU = '#f4c24a', ELFE = '#6f8a52', ROHAN = '#2f6a3a', CENDRE = '#3d3337', PIERREB = '#e9e5da';
export const PEAUH = '#f0c49c', CHEVH = ['#5a3420', '#8a5a2a', '#c08a48', '#6a3e22'];
/* --- Fuseau : un tube souple qui passe par des centres [x, y, z, rayon de côté, rayon en hauteur] (sections ovales), bouts fermés en pointe douce --- */
export function fuseau(k, m, c, P, { n = 10, nu = null, pointe = .35 } = {}) {
  const N = nu || Math.max(6, (P.length - 1) * 4), Q = P.map(p => new THREE.Vector3(p[0], p[1], p[2])), cb = new THREE.CatmullRomCurve3(Q, false, 'centripetal'), V = [], I = [], L = N + 1;
  const tan = new THREE.Vector3(), cot = new THREE.Vector3(), hau = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= N; i++) {
    const t = i / N, s = t * (P.length - 1), j = Math.min(P.length - 2, Math.floor(s)), f = s - j, e = f * f * (3 - 2 * f), rl = P[j][3] + (P[j + 1][3] - P[j][3]) * e, rh = (P[j][4] ?? P[j][3]) + ((P[j + 1][4] ?? P[j + 1][3]) - (P[j][4] ?? P[j][3])) * e, b = Math.min(1, t / .08, (1 - t) / .08) ** pointe, o = cb.getPoint(t);
    cb.getTangent(t, tan); cot.crossVectors(Math.abs(tan.y) > .95 ? X : Y, tan).normalize(); if (Math.abs(tan.y) > .95) cot.copy(X); hau.crossVectors(tan, cot).normalize();
    for (let a = 0; a <= n; a++) { const w = -a / n * TAU, x = cos(w) * rl * b, y = sin(w) * rh * b; V.push(o.x + cot.x * x + hau.x * y, o.y + cot.y * x + hau.y * y, o.z + cot.z * x + hau.z * y); }
  }
  for (let i = 0; i < N; i++) for (let a = 0; a < n; a++) { const p = i * (n + 1) + a, q = p + n + 1; I.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); k.add(m, g.toNonIndexed(), c); return k;
}
/* --- Costumes ; T = hauteur du milieu de la tête --- */
export const barbe = (q, T, c, l = .3, w = .1) => { q.cone('lisse', c, w, l, 8, 0, T - .04 - l, .07, { rx: PI + .12 }); q.boule('lisse', c, .09, 0, T - .05, .09, { n: 8, sx: 1.25, sy: .6, sz: .7 }); };
/* Le grand chapeau gris : large bord, cône haut et cassé vers l'arrière */
export const chapeauPointu = (q, T, c = '#8e8d98') => { q.pousse(0, T + .06, -.01, 0, 1, -.1); q.cyl('tissu', c, .3, .31, .02, 20, 0, 0, 0); q.cone('tissu', c, .14, .34, 12, 0, .02, 0); q.cone('tissu', c, .06, .24, 8, 0, .3, -.06, { rx: -.6 }); q.tire(); };
export const cape = (q, c, l = .64, w = .2, y = .73) => q.add('tissu', nappe((u, v) => [(u - .5) * 2 * w * (1 + .55 * v), y - l * v, -.11 - .1 * v - .05 * sin(PI * u)], 6, 4), c);
export const oreilles = (q, T, c) => { for (const v of [-1, 1]) q.cone('lisse', c, .03, .1, 5, v * .12, T - .01, -.01, { rz: -v * 1.1 }); };
export const piedsHobbit = (q, pe = PEAUH, poil = '#5a3420') => { for (const v of [-1, 1]) { bx(q, 'lisse', pe, .14, .075, .27, v * .072, 0, .07); for (let i = 0; i < 3; i++) perle(q, 'lisse', poil, .035, v * .072 + (i - 1) * .035, .075, .1 + .03 * (i % 2)); } };
export const baton = (q, m, c = '#6a4a30', h = 1.25, bout = null) => { barre(q, 'lisse', c, [m[0], m[1] - .5, m[2] + .02], [m[0], m[1] + h - .5, m[2] - .02], .04, 6); q.boule('lisse', c, .06, m[0], m[1] + h - .48, m[2] - .02, { n: 7, sy: 1.3 }); if (bout) lum(q, 2.2, r => perle(r, 'lumineux', bout, .07, m[0], m[1] + h - .4, m[2] - .02)); };
export const epee = (q, m, c = '#d6dbe4', l = .5, lame = 'lisse') => { barre(q, lame, c, [m[0], m[1] - .02, m[2] + .02], [m[0], m[1] + l, m[2] + .12], .035); barre(q, 'lisse', '#c8a050', [m[0] - .06, m[1] - .01, m[2] + .02], [m[0] + .06, m[1] - .01, m[2] + .02], .025); };
/* Cheveux longs qui tombent dans le dos (elfes, dames) */
export const criniere = (q, T, c, l = .45) => { q.boule('lisse', c, .14, 0, T + .03, -.03, { n: 11 }); q.add('lisse', nappe((u, v) => { const a = (u - .5) * 2.6; return [sin(a) * (.13 + .03 * v), T - .02 - l * v, -cos(a) * (.11 + .04 * v) - .02]; }, 8, 4), c); };
const hobbitPlus = (o = {}) => (q, a) => { if (!o.nu) piedsHobbit(q, o.peau || PEAUH, o.chev || CHEVH[0]); perle(q, 'lisse', '#f2ead6', .05, 0, .72 + a.h, .08, { sx: 1.6, sy: .5 }); if (o.capeC) cape(q, o.capeC, .5, .18); o.encore?.(q, a); };
export const hobbit = (o = {}) => ({ haut: '#8a3a2a', bas: '#6a5236', coupe: 'boucles', peau: PEAUH, chev: CHEVH[0], pieds: o.peau || PEAUH, ...o, plus: hobbitPlus(o) });
export const HOB = { frodon: { haut: '#e9e0c8', veste: '#7a2e22', bas: '#5a4a34', chev: '#2a1a14', capeC: '#6e7a5a' }, sam: { haut: '#e8dcc0', veste: '#7a5a2a', bas: '#6a5a3a', chev: CHEVH[2], peau: '#e9b48a', sac: true }, merry: { haut: '#3a5a7a', bas: '#7a6a4a', chev: CHEVH[1] }, pippin: { haut: '#5a7a2a', bas: '#6a5236', chev: CHEVH[3] } };
const sacSam = (q, { h }) => { bx(q, 'tissu', '#8a6a3a', .26, .32, .14, 0, .42 + h, -.16); q.cyl('metal', '#9a9aa8', .1, .1, .05, 12, .02, .76 + h, -.2, { rx: PI / 2 }); barre(q, 'metal', '#5a5a66', [.02, .66 + h, -.25], [.02, .5 + h, -.3], .025); };
export const unHobbit = (n, o = {}) => hobbit({ ...HOB[n], ...(HOB[n].sac ? { encore: sacSam } : {}), ...o });
/* Les héros : [échelle, options d'équipier] ; les hobbits font les deux tiers des grands */
export const HEROS = {
  gandalf: [1.14, { robe: true, haut: GRISM, bas: GRISM, peau: '#efcaa8', coupe: 'long', chev: '#d6d5da', plus: (q, { T }) => { barbe(q, T, '#dcdbe0', .36); chapeauPointu(q, T); cape(q, '#7d7c88', .7, .22); } }],
  blanc: [1.14, { robe: true, haut: BLANC, bas: BLANC, peau: '#efcaa8', coupe: 'long', chev: '#ffffff', pieds: '#e8e4dc', plus: (q, { T }) => { barbe(q, T, '#ffffff', .3); cape(q, '#ffffff', .7, .22); } }],
  saroumane: [1.12, { robe: true, haut: '#f6f4ee', bas: '#f6f4ee', peau: '#e8c4a4', coupe: 'long', chev: '#f4f4f6', plus: (q, { T }) => { barbe(q, T, '#ffffff', .44, .09); cape(q, '#dcd8d0', .7, .2); } }],
  frodon: [.66, unHobbit('frodon')], sam: [.68, unHobbit('sam')], merry: [.66, unHobbit('merry')], pippin: [.65, unHobbit('pippin')],
  aragorn: [1.1, { haut: '#3f4a3a', veste: '#4a3428', bas: '#2e2826', coupe: 'long', chev: '#21160f', pieds: '#2a1e18', plus: (q, { T }) => { q.boule('lisse', '#2a1d16', .1, 0, T - .07, .05, { n: 8, sy: .6, sz: .8 }); cape(q, '#33402e', .66, .2); barre(q, 'metal', '#c9ccd6', [-.15, .5, .06], [-.2, .1, .14], .03); } }],
  legolas: [1.08, { haut: ELFE, bas: '#6a5a44', coupe: 'aucun', peau: '#f6dcc4', pieds: '#5a4a34', plus: (q, { T }) => { criniere(q, T, '#f6e09a', .42); oreilles(q, T, '#f6dcc4'); q.cyl('lisse', '#7a4a2a', .05, .05, .42, 8, .1, .45, -.14, { rz: -.4 }); for (let i = 0; i < 4; i++) barre(q, 'lisse', '#e8e0c8', [.2 + .02 * i, .82, -.14], [.25 + .02 * i, .9, -.14], .012); q.tore('lisse', '#c8a060', .36, .016, -.2, .58, -.13, { arc: PI * .9, rz: PI * .55, n: 14 }); } }],
  gimli: [.86, { haut: '#8a3a28', veste: '#9a9aa4', bas: '#5a3a28', coupe: 'long', chev: '#c2502a', p: 3, pieds: '#3a2a20', plus: (q, { T }) => { q.boule('lisse', '#c2502a', .16, 0, T - .14, .07, { n: 10, sy: 1.3, sz: .7 }); q.cone('lisse', '#c2502a', .13, .3, 8, 0, T - .5, .07, { rx: PI }); q.dome('metal', '#8f8a84', .15, 0, T + .02, 0, { n: 12, sy: 1.05 }); bx(q, 'metal', '#8f8a84', .03, .12, .03, 0, T - .07, .14); barre(q, 'lisse', '#5a3a22', [.22, .2, .12], [.2, .95, .18], .045); q.plaque('metal', '#c6cad2', [[0, 0], [.2, .1], [.22, -.1], [0, -.05]], .03, .22, .86, .17, { ry: PI / 2 }); q.plaque('metal', '#c6cad2', [[0, 0], [-.2, .1], [-.22, -.1], [0, -.05]], .03, .2, .86, .19, { ry: PI / 2 }); } }],
  boromir: [1.1, { haut: '#7a2626', veste: '#4a3020', bas: '#3a302a', coupe: 'long', chev: '#7a4a2a', pieds: '#2a1e18', plus: (q, { T }) => { q.tore('tissu', '#6a4a30', .14, .05, 0, .74, 0, { rx: PI / 2, n: 12 }); q.cyl('lisse', '#8a6a3a', .22, .22, .05, 16, 0, .52, -.15, { rx: PI / 2 }); perle(q, 'metal', '#c9a050', .05, 0, .52, -.2); q.cone('lisse', '#f0e6d0', .045, .22, 8, .16, .42, .08, { rz: -1.9 }); } }],
  galadriel: [1.12, { robe: true, haut: '#f8f6f0', bas: '#f8f6f0', peau: '#f8e2d2', coupe: 'aucun', pieds: '#f0ece4', plus: (q, { T }) => { criniere(q, T, '#e0b450', .55); q.tour('tissu', '#eef0f6', [[.3, .02], [.25, .18], [.18, .36]], 16); lum(q, 1.6, r => r.tore('lumineux', '#e8f0ff', .14, .008, 0, T + .07, 0, { rx: PI / 2, n: 16 })); } }],
  arwen: [1.08, { robe: true, haut: '#4a5a7a', bas: '#4a5a7a', peau: '#f6dcc8', coupe: 'aucun', pieds: '#3a3a4a', plus: (q, { T }) => { criniere(q, T, '#1e1418', .45); cape(q, '#3a4a6a', .66, .22); } }],
  eowyn: [1.04, { haut: '#e8e4d8', veste: '#8a8a90', bas: '#5a4a3a', peau: '#f6dcc8', coupe: 'aucun', pieds: '#3a2a20', plus: (q, { T }) => { criniere(q, T, '#f2d88a', .42); q.cyl('lisse', '#c8b070', .22, .22, .04, 16, -.2, .55, .05, { rz: PI / 2 }); perle(q, 'metal', '#d8d0b0', .05, -.23, .55, .05); } }],
};
/* --- Le Nazgûl : grand manteau noir évasé aux bords déchirés, capuche vide, gantelets, épée pâle ; debout ou à cheval (repère du cavalier, face à +z). bras = angle d'épaule de l'épée --- */
const dent = u => { const f = (u * 9) % 1; return f < .5 ? f * 2 : 2 - f * 2; };
export function nazgul(q, { y = 0, h = 1.15, epee: e = true, bras = .5, monte = false } = {}) {
  q.dans(0, y, 0, 0, 1, () => {
    const H = h, bas = monte ? .25 : 0;
    etoffe(q, SUIE, (u, v) => { const a = (u - .5) * TAU * .96, r = .12 + .25 * v ** 1.4 + .02 * sin(a * 3), d = monte ? .14 * v * v : 0; return [sin(a) * r * (monte ? 1.35 : 1), H * .86 - v * (H * .86 - bas) + .13 * v * v * dent(u) - d, -cos(a) * r * .85 - .02]; }, 18, 5);
    q.boule('tissu', SUIE, .17, 0, H * .78, -.02, { n: 10, sy: .6, sx: 1.15 });
    etoffe(q, SUIE2, (u, v) => { const a = (u - .5) * TAU * .78, r = .15 * sin(PI * (.25 + .75 * v)) + .02; return [sin(a) * r, H + .12 - v * .27, -cos(a) * r * 1.05 - .02 + .06 * v]; }, 12, 5);
    q.boule('lisse', '#030204', .1, 0, H - .02, .03, { n: 8, sy: 1.25, sz: .6 });
    for (const v of [-1, 1]) { const m = v > 0 ? [.24, H * .78 - .3 + bras * .3, .1 + bras * .18] : [-.21, H * .5, .1]; etoffe(q, SUIE, (u, w) => { const a = u * TAU, r = .05 + .045 * w; const P = [v * .16, H * .78, -.02], x = P[0] + (m[0] - P[0]) * w, yy = P[1] + (m[1] - P[1]) * w + .04 * w * dent(u * .5), z = P[2] + (m[2] - P[2]) * w; return [x + cos(a) * r, yy, z + sin(a) * r]; }, 8, 3); perle(q, 'metal', '#3a3640', .045, ...m); if (v > 0 && e) barre(q, 'metal', '#dfe4ec', [m[0], m[1], m[2]], [m[0] + .05, m[1] + .62 - bras * .4, m[2] + .25 + bras * .35], .04, 5, .015); }
  });
}
/* Cheval noir des Nazgûl (en monture : naseaux rouges, crins hirsutes) */
export const NOIRC = { c: '#141116', crin: '#08070a', selle: null, jambes: '#100d12' };
/* Feu qui danse : quelques flammes en cônes lumineux */
export const flammes = (q, r = .2, n = 5, c = BRAISE, c2 = LAVE) => { for (let i = 0; i < n; i++) { const a = i * 2.4, e = i ? r * .55 : 0; q.cone('lumineux', i % 2 ? c2 : c, r * (i ? .5 : .75), r * (i ? 1.6 : 2.6), 6, cos(a) * e, 0, sin(a) * e, { rz: cos(a) * .2, rx: sin(a) * .2 }); } };
export const vole = (t, R, v, d = 0) => { const a = t * v + d; return [cos(a) * R, sin(a) * R, a]; };
/* La neige des sommets : un drap posé sur le relief au-dessus de l'altitude seuil (son bord s'enfonce dans la pente), en un seul maillage lisse. zone = [x0, x1, z0, z1] */
export function neiges(ile, zones, { pas = .14 } = {}) {
  const V = [], I = []; for (const { zone: [x0, x1, z0, z1], seuil, bruit: b = .35 } of zones) {
    const nx = Math.ceil((x1 - x0) / pas), nz = Math.ceil((z1 - z0) / pas), o = V.length / 3, K = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * pas, z = z0 + j * pas, h = ile.hauteur(x, z), s = seuil + b * (sin(x * 3.1 + z * 1.7) * .5 + sin(x * 1.3 - z * 4.1) * .5) + .5 * Math.max(0, ile.pente(x, z) - 1.4); V.push(x, h + Math.max(-.14, Math.min(.03, (h - s) * .3)), z); K.push(h - s); }
    const id = (i, j) => j * (nx + 1) + i; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = id(i, j), c = id(i + 1, j), d = id(i, j + 1), e = id(i + 1, j + 1); for (const [p, q, r] of [[a, d, c], [c, d, e]]) if (Math.max(K[p], K[q], K[r]) > 0) I.push(o + p, o + q, o + r); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
