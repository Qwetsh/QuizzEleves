/* LE GRAND MODÈLE D'ANATOMIE. Repère : y = 0 à la taille du socle, +z devant, +x = GAUCHE DU CORPS (donc à droite de l'image).
   Côté droit du corps : la peau, sculptée en ivoire. Côté gauche : les muscles superficiels. Devant : une fenêtre découpée sur les organes. */
import { respire } from '../../socle/respire.js';
import { THREE, Kit, lisse } from '../../socle/index.js';
import { boule, ell, seg3, chaine, prisme, plan, contour, champ, projeter, sculpter, poser, finir, ombreur, devant, tuyau, nappe, sin, cos, PI, max, min, abs, sqrt } from './sculpt.js';
import { coeur } from './coeur.js';
const IV = '#e8d6b6', MU = '#cf7a62', MU2 = '#bd6852', MU3 = '#dc8d74', TE = '#f0dfbd', COUPE = '#e8a690', cIV = new THREE.Color(IV), cMU = new THREE.Color(MU2), cTE = new THREE.Color(TE);
/* Contour de la fenêtre, symétrique */
const DEMI = [[.55, 4.5], [1, 4.28], [1.26, 3.7], [1.33, 3], [1.22, 2.25], [1.1, 1.65], [1.16, 1.05], [1.02, .5], [.6, .18]], CONT = contour([[0, 4.42], ...DEMI, [0, .08], ...DEMI.map(p => [-p[0], p[1]]).reverse()], 48), reduit = (e, z0 = -.6, z1 = 2.5) => prisme(CONT.map(([x, y]) => [x * (1 - e / 1.3), 2.3 + (y - 2.3) * (1 - e / 2.2)]), z0, z1, 0, { op: '&', k: .1 });
const deux = f => [f(-1), f(1)];
/* ---------- le corps ---------- */
function tronc() {
  const c = (x, y) => x < 0 ? cIV : y < .62 ? cTE : cMU; // la couture suit le milieu du corps
  return [ell(0, 3.15, -.05, 1.6, 1.85, 1.02, { c, k: .2 }), ell(0, 1.6, -.02, 1.36, 1.5, .86, { c, k: .35 }), ell(0, .3, 0, 1.55, 1.15, .98, { c, k: .4 }), ell(0, 4.2, -.18, 1.55, .5, .62, { c, k: .3 }),
    ...deux(q => ell(q * 1.3, 3, -.42, .42, 1.25, .5, { c, k: .25, rz: q * .1 })), seg3([0, 4.5, -.24], [0, 5.7, -.16], .56, .5, { c, k: .22 }),
    seg3([-.3, 5.2, -.34], [-1.6, 4.55, -.2], .34, .3, { c, k: .3 }), ell(-.8, 3.74, .52, .85, .56, .34, { c, k: .3, rz: .12 }), // trapèze et grand pectoral, côté peau
    seg3([-.16, 4.6, .42], [-1.5, 4.68, -.02], .075, .08, { c, k: .12 }), seg3([-.6, 5.75, -.25], [-.13, 4.68, .36], .11, .08, { c, k: .14 })]; // clavicule et sterno-cléido-mastoïdien sous la peau
}
const ouverture = () => prisme(CONT, -.5, 4, .01, { op: '-', c: COUPE, k: .1 });
const EPD = [-1.78, 4.25, -.12], COD = [-2.36, 1.98, -.25], POD = [-2.62, 1.64, 1.5];
const brasPeau = () => [ell(-1.8, 4.08, -.12, .5, .78, .54, { c: IV, k: .22, rz: -.16 }), seg3(EPD, COD, .4, .29, { c: IV, k: .15 }), ell(-2.08, 3.12, .08, .29, .72, .3, { c: IV, k: .2, rz: -.24 }), ell(-2.12, 3.2, -.36, .28, .75, .27, { c: IV, k: .2, rz: -.24 }), boule(...COD, .3, { c: IV, k: .12 }), seg3(COD, POD, .3, .185, { v: .075, w: .28, c: IV, k: .12 })];
/* Muscles superficiels du bras gauche, du cou et du flanc */
function muscles() {
  const m = (A, B, r, s, v, o) => seg3(A, B, r, s, { v, c: MU, k: .035, ...o }), t = (A, B, r, s = r) => seg3(A, B, r, s, { c: TE, k: .04 });
  return [
    seg3([1.78, 4.25, -.12], [2.36, 1.98, -.25], .3, .22, { c: MU2, k: .1 }), boule(2.36, 1.98, -.25, .25, { c: TE, k: .08 }), seg3([2.36, 1.98, -.25], [2.62, 1.64, 1.5], .22, .15, { c: MU2, k: .08 }),
    seg3([.28, 5.35, -.42], [1.62, 4.62, -.26], .3, .22, { c: MU2, k: .12 }), seg3([.24, 5.8, -.6], [1.1, 4.86, -.36], .2, .2, { c: MU2, k: .1 }), // trapèze
    m([.62, 5.8, -.22], [.16, 4.68, .4], .085, .06, .09, { c: MU }), m([.6, 5.7, -.24], [.5, 4.68, .32], .07, .06, .07, { c: MU3 }), m([.1, 5.35, .32], [.1, 4.66, .4], .07, .06, .03, { c: MU2 }), // sterno-cléido-mastoïdien (deux chefs), muscles sous-hyoïdiens
    seg3([.16, 4.6, .42], [.82, 4.68, .28], .1, .09, { c: MU2, k: .08 }), seg3([.82, 4.68, .28], [1.5, 4.72, -.14], .09, .09, { c: MU2, k: .08 }), // sous la clavicule
    m([1.36, 4.72, .1], [2.09, 3.3, .02], .13, .06, .2), m([1.76, 4.66, -.1], [2.14, 3.28, -.06], .13, .07, .25, { c: MU3 }), m([1.56, 4.6, -.46], [2.1, 3.32, -.2], .1, .06, .2), // deltoïde : faisceaux avant, moyen, arrière
    m([1.84, 3.86, .2], [2.3, 2.3, .06], .07, .05, .17, { c: MU }), m([2, 3.86, .16], [2.38, 2.32, .06], .07, .05, .16, { c: MU3 }), t([2.33, 2.34, .08], [2.44, 1.94, .3], .055, .035), // biceps brachial (deux chefs) et son tendon
    m([2.3, 3.05, -.08], [2.54, 2.05, -.02], .07, .07, .11, { c: MU2 }), // brachial
    m([1.86, 3.9, -.46], [2.22, 2.45, -.5], .08, .06, .19), m([2.08, 3.85, -.4], [2.38, 2.5, -.46], .08, .06, .17, { c: MU3 }), t([2.3, 2.6, -.5], [2.38, 1.95, -.48], .09, .1), // triceps et son tendon
    m([2.56, 2.5, -.1], [2.62, 1.88, .85], .07, .05, .11, { c: MU3 }), t([2.62, 1.88, .85], [2.46, 1.72, 1.5], .05, .035), // brachio-radial
    m([2.62, 2.12, -.18], [2.72, 1.78, .95], .07, .05, .11), t([2.72, 1.79, .95], [2.64, 1.74, 1.55], .05, .04), m([2.64, 1.92, -.2], [2.82, 1.66, .95], .07, .05, .1, { c: MU2 }), t([2.82, 1.66, .95], [2.8, 1.64, 1.55], .045, .035), // extenseurs
    m([2.18, 1.98, -.12], [2.42, 1.6, .9], .08, .05, .12, { c: MU }), t([2.42, 1.6, .9], [2.5, 1.56, 1.5], .05, .04), ];
}
/* Muscles du tronc, posés avant la découpe de la fenêtre : grand pectoral, dentelé antérieur, oblique externe */
function flanc() { const m = (A, B, r, s, v, c, k = .035) => seg3(A, B, r, s, { v, c, k }), T = [MU, MU3];
  return [[[.2, 4.42, .4], [1.92, 3.74, .22], .1], [[.16, 4.15, .56], [1.92, 3.7, .24], .12], [[.2, 3.86, .66], [1.92, 3.66, .24], .12], [[.3, 3.58, .7], [1.92, 3.62, .22], .12], [[.5, 3.3, .7], [1.92, 3.58, .18], .1]].map(([a, b, v], i) => m(a, b, .13, .07, v, T[i % 2])).concat(
    [0, 1, 2, 3, 4].map(i => m([1.4 - .01 * i, 3.1 - .27 * i, .48 - .03 * i], [1.66 - .05 * i, 3.45 - .27 * i, -.3], .05, .1, .06, T[i % 2])), // digitations du dentelé, sur les côtes
    [0, 1, 2, 3, 4, 5].map(i => m([.95 + .05 * i, 1.9 - .24 * i, .84 - .07 * i], [1.52 - .015 * i, 2.35 - .24 * i, -.2 - .03 * i], .09, .1, .05, T[(i + 1) % 2]))); }
function main(q, c, ct) { // paume vers le bas ; le pouce est du côté du corps
  const X = x => q * x, o = { c, k: .05 }, L = [ell(X(2.62), 1.57, 1.72, .27, .15, .34, { c, k: .12 }), ell(X(2.64), 1.55, 2.03, .36, .145, .34, { c, k: .12 }), ell(X(2.4), 1.5, 1.84, .16, .14, .3, { c, k: .1, ry: q * -.35 })];
  for (const [x, z, l, e] of [[2.41, 2.27, .72, -.1], [2.57, 2.34, .82, -.02], [2.73, 2.31, .76, .05], [2.88, 2.2, .6, .13]]) L.push(...chaine([[X(x), 1.57, z - .14, .094], [X(x + e * .45), 1.61, z + l * .42, .086], [X(x + e * .8), 1.53, z + l * .76, .078], [X(x + e), 1.42, z + l, .066]], o));
  L.push(...chaine([[X(2.42), 1.5, 1.66, .12], [X(2.17), 1.48, 2.02, .1], [X(2.12), 1.46, 2.3, .088], [X(2.14), 1.42, 2.52, .07]], o));
  if (ct) for (const [x, z, l, e] of [[2.41, 2.27, .72, -.1], [2.57, 2.34, .82, -.02], [2.73, 2.31, .76, .05], [2.88, 2.2, .6, .13]]) L.push(...chaine([[2.56 + (x - 2.64) * .35, 1.74, 1.5, .028], [x, 1.69, z - .1, .028], [x + e * .45, 1.7, z + l * .42, .024], [x + e * .8, 1.61, z + l * .76, .02]], { c: ct, k: .03 }));
  return L;
}
const VISAGE = [[0, 6.42, -.14, .72, .73, .88, .1], [0, 6.5, .3, .54, .44, .4, .25], [0, 5.92, .24, .54, .7, .52, .22], [0, 5.55, .18, .44, .34, .48, .2], [0, 5.38, .52, .2, .16, .2, .2], [0, 5.62, .5, .34, .24, .24, .22]];
function visage() { const c = IV, o = k => ({ c, k }); return [...VISAGE.map(([x, y, z, a, b, d, k]) => ell(x, y, z, a, b, d, o(k))), ...deux(q => ell(q * .38, 5.62, 0, .13, .26, .26, o(.18))), ...deux(q => ell(q * .36, 5.92, .46, .17, .13, .14, o(.18))),
  ...deux(q => ell(q * .285, 6.1, .84, .19, .12, .22, { op: '-', k: .2 })), ...deux(q => ell(q * .32, 6.34, .5, .2, .06, .12, o(.2))), seg3([0, 6.24, .62], [0, 5.9, .86], .06, .085, o(.12)), boule(0, 5.87, .87, .085, o(.07)), ...deux(q => boule(q * .09, 5.84, .79, .06, o(.05)))]; }
const bouche = (x, d, y = 0, e = 0) => projeter(d, [x, 5.6 + y + .55 * x * x, .9], e); // léger sourire
function tete() {
  const c = IV, F = visage(), L = [];
  const O = [[-.03, .01], [-.06, .12], [-.02, .22], [.07, .25], [.15, .18], [.16, .05], [.1, -.09], [.04, -.21], [-.03, -.2], [-.05, -.1]]; // hélix et lobe de l'oreille
  for (const q of [-1, 1]) { const P = ([u, v], r) => [q * (.605 + .5 * (u + .06)), 6.02 + v, -.02 - u, r]; L.push(ell(q * .645, 6.02, -.09, .045, .21, .1, { c, k: .05, ry: -q * .46 }), ...chaine(O.map((p, i) => P(p, i > 6 ? .045 : .032)), { c, k: .035 }), ...chaine([[.1, .12], [.11, .02], [.06, -.08]].map(p => P(p, .025)), { c, k: .03 }), seg3(P([-.03, -.02]), P([-.045, -.08]), .035, .03, { c, k: .03 })); }
  return [...F, ...L];
}
function yeux(k) { // globes, iris, pupilles et paupières ouvertes, regard doux vers le chemin
  const H = .37, B = .24, L = 1.12, W = 1.22, d = champ(visage());
  for (const q of [-1, 1]) { const X = q * .285, Y = 6.085, Z = .485, R = .17; k.boule('vernis', '#f3ecdc', R, X, Y, Z, { n: 20 });
    k.pousse(X, Y, Z, 0, 1, .1); const cal = (a, c, e) => k.add('vernis', new THREE.SphereGeometry(R + e, 22, 6, 0, 6.2832, 0, a), c, { rx: PI / 2 }); cal(.46, '#1f6f78', .003); cal(.41, '#43aeb0', .005); cal(.2, '#17202c', .007); k.boule('lisse', '#ffffff', .016, -.04, .045, R + .003, { n: 8 }); k.tire();
    const at = (a, b, r) => [X + r * sin(a) * cos(b), Y + r * sin(b) + q * .02 * sin(a), Z + r * cos(a) * cos(b)], bord = (s, a) => (s > 0 ? H : -B) * cos(a * W * 1.05 / L * 1.2);
    const paup = s => nappe((u, v) => { const a = (u - .5) * 2 * L, b = bord(s, a), e = b + (s * 1.3 - b) * v; return at(a, e, R + (s > 0 ? .02 : .012) + .008 * sin(v * PI) - .04 * v * v); }, 20, 8, { teinte: () => IV, inverse: s < 0 }); for (const s of [1, -1]) { poser(k, 'nacre', paup(s)); k.tube('nacre', s > 0 ? '#b98463' : '#d9b392', Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - .5) * 2 * L; return at(a, bord(s, a), R + .018); }), s > 0 ? .017 : .01, 14, 5); }
    k.tube('nacre', '#b98a66', [[.11, 6.35], [.22, 6.385], [.34, 6.385], [.47, 6.33]].map(([x, y]) => projeter(d, [q * x, y, .8], .004)), .024, 12, 6); }
  const lev = (y, r) => tuyau([-.235, -.16, -.08, 0, .08, .16, .235].map(x => bouche(x, d, y * (1 - (x / .24) ** 2) - (y > 0 && !x ? .008 : 0), -.012)), u => .008 + r * sin(PI * u) ** .8, { n: 26, rad: 10 }); poser(k, 'nacre', lev(.022, .032), {}, '#d9a586'); poser(k, 'nacre', lev(-.036, .042), {}, '#dcab8c');
  k.tube('nacre', '#a8694c', [-.25, -.13, 0, .13, .25].map(x => bouche(x, d, 0, .022 - .08 * Math.abs(x))), .009, 14, 5);
}
/* Liseré de la fenêtre : un jonc posé sur la peau, le long de la découpe */
function lisere(k) { const d = champ([...tronc(), ...flanc()]), P = CONT.map(([x, y]) => { let z = 1.6; for (let i = 0; i < 40 && d(x, y, z) > .004; i++) z -= Math.max(.01, d(x, y, z) * .8); return [x, y, z - .015]; }); k.tube('nacre', '#f3e4c4', P, .056, 150, 8, true); }
/* ---------- les organes ---------- */
const coupole = (x, z) => { const g = (a, h, r) => h * Math.exp(-(((x - a) / r) ** 2) * 1.1); return 2.02 + max(g(-.62, .94, .62), 0) + g(.62, .78, .6) - .14 * z * z - .1 * z; };
function poumons(k) {
  const ob = (y, z) => y - 3.36 + 1.3 * z, sil = (d, e) => d + .05 * Math.exp(-((e / .032) ** 2)), P = ['#f3b3a6', '#eb9887', '#d97d6e'], c = P.map(x => new THREE.Color(x));
  const base = (q) => { const F = [ell(q * .73, 3.56, -.04, .55, 1.06, .68, { k: .1 }), ell(q * .8, 3.06, -.02, .6, .8, .74, { k: .25 }), ell(.2, 3.15, .4, q > 0 ? .62 : .42, .66, .5, { op: '-', k: .1 }), seg3([0, 4.6, -.1], [0, 2.4, 0], .3, .3, { op: '-', k: .1 }), reduit(.05), { f: (x, y, z) => (y - coupole(x, z) - .05) * .6, k: .08, op: '-', c: null }]; return F; };
  for (const q of [-1, 1]) poser(k, 'vernis', devant(sculpter({ min: q < 0 ? [-1.42, 2.2, -.85] : [.05, 2.2, -.85], max: q < 0 ? [-.05, 4.72, .85] : [1.42, 4.72, .85], pas: .06, lisser: 1, leger: 1.2, F: base(q), relief: (x, y, z, d) => { if (abs(d) > .2) return d; const o = ob(y, z); d = sil(d, o * .61); if (q < 0 && o > 0) d = sil(d, y - 3.4 - .05 * x); return d; }, teinte: (x, y, z) => { const o = ob(y, z); return o < 0 ? c[2] : q < 0 && y < 3.4 + .05 * x ? c[1] : c[0]; } })));
}
function abdomen(k) { // foie, vésicule, estomac, rate : ils descendent un peu quand le diaphragme s'abaisse
  const sous = { f: (x, y, z) => (y - coupole(x, z) + .03) * .7, k: .06, op: '&', c: null }, F = '#9c4a38';
  poser(k, 'vernis', devant(sculpter({ min: [-1.4, 1.5, -.75], max: [.85, 3.1, 1.05], pas: .056, F: [ell(-.62, 2.3, .12, .8, .72, .74, { k: .1, c: F }), ell(.06, 2.46, .34, .74, .42, .44, { k: .16, c: '#a85440', rz: .1 }), sous, reduit(.04), plan(-.34, 1, .32, 2.42, { op: '-', k: .07, c: '#86382b' })], relief: (x, y, z, d) => abs(d) < .15 ? d + .045 * Math.exp(-(((x + .04 + .1 * (y - 2.5)) / .022) ** 2)) : d })));
  poser(k, 'vernis', devant(sculpter({ min: [-.7, 1.6, .3], max: [-.15, 2.3, .95], pas: .035, F: [seg3([-.4, 2.2, .5], [-.46, 1.84, .7], .07, .125, { c: '#6f9a4a' })] })));
  poser(k, 'vernis', devant(sculpter({ min: [-.4, 1.4, -.5], max: [1.35, 3.05, .85], pas: .052, F: [...chaine([[.1, 2.62, -.24, .08], [.24, 2.45, -.06, .1], [.44, 2.42, .04, .19]], { c: '#ebb27c', k: .1 }), ell(.72, 2.6, .02, .36, .3, .34, { c: '#ebb27c', k: .15 }), ...chaine([[.68, 2.5, .08, .33], [.76, 2.15, .24, .3], [.56, 1.86, .42, .24], [.24, 1.78, .5, .17], [0, 1.86, .46, .12], [-.14, 1.96, .36, .095]], { c: '#ebb27c', k: .12 }), sous, reduit(.03)], relief: (x, y, z, d) => abs(d) < .1 ? d + .008 * sin(x * 26 + y * 14) : d })));
  poser(k, 'vernis', devant(sculpter({ min: [.85, 1.8, -.7], max: [1.4, 2.8, .2], pas: .05, F: [ell(1.1, 2.24, -.24, .16, .36, .3, { c: '#8d3b5e' }), sous] })));
}
function diaphragme(k) { const n = 44; poser(k, 'vernis', nappe((u, v) => { const x = (u - .5) * 2.5, z0 = -.5, z1 = .62 - .28 * (x / 1.25) ** 4, w = v * 4, h = .035; const z = w < 1.5 ? z0 + (z1 - z0) * w / 1.5 : w < 2.5 ? z1 + .05 * sin((w - 1.5) * PI) : z1 + (z0 - z1) * (w - 2.5) / 1.5, s = w < 1.5 ? 1 : w < 2.5 ? cos((w - 1.5) * PI) : -1; return [x, coupole(x, min(z, z1)) + .012 + h * s, z]; }, n, 16, { teinte: (u, v) => v > .3 && v < .7 ? '#d9694f' : '#b9503f' })); }
function intestins(k) {
  const bosse = u => .185 * (1 - .25 * lisse(.8, 1, u)) * (.86 + .2 * abs(sin(u * PI * 27))), COL = [[-.86, .52, .42], [-.95, .85, .44], [-.97, 1.25, .44], [-.9, 1.6, .46], [-.6, 1.62, .6], [-.2, 1.44, .74], [.25, 1.42, .74], [.7, 1.66, .56], [.98, 1.92, .22], [1, 1.5, .3], [1, 1.05, .36], [.95, .62, .38], [.72, .36, .5], [.42, .42, .62], [.16, .34, .5], [0, .1, .25]];
  poser(k, 'vernis', devant(tuyau(COL, (u, a) => bosse(u) * (1 - .1 * Math.exp(-((a - 1.5) ** 2) * 9)), { n: 210, rad: 14, teinte: (u, a) => abs(sin(u * PI * 27)) < .28 ? '#c2705c' : '#dd937c' }))); poser(k, 'vernis', devant(tuyau([[-.84, .44, .46], [-.74, .28, .54], [-.62, .26, .6]], .045, { n: 10, rad: 7 })), {}, '#e8a58e'); // appendice
  const G = []; for (let r = 0; r < 6; r++) for (let i = 0; i <= 5; i++) { const s = r % 2 ? 1 - i / 5 : i / 5, l = .66 - .05 * abs(r - 2.5) ; G.push([(s - .5) * 2 * l, 1.24 - .155 * r + .075 * sin(i * 2.6 + r * 1.3), .5 + .2 * cos((s - .5) * 2.6) + .09 * sin(i * 3.3 + r * 2.1)]); }
  poser(k, 'vernis', devant(tuyau(G, u => .112 + .01 * sin(u * 190), { n: 300, rad: 10, teinte: u => sin(u * 40) > 0 ? '#f3ae9c' : '#efa28f' }))); const G2 = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= 3; i++) { const s = r % 2 ? 1 - i / 3 : i / 3; G2.push([(s - .5) * 1.3, 1.15 - .24 * r + .06 * sin(i * 2 + r), .36 + .06 * sin(i * 3 + r)]); } poser(k, 'vernis', devant(tuyau(G2, .13, { n: 90, rad: 8 })), {}, '#e29482');
}
function trachee(k) { const c = u => (u * 15 % 1) < .55 ? '#f4e6cb' : '#e2a48e'; poser(k, 'vernis', tuyau([[0, 4.75, .05], [0, 4.4, .06], [0, 4.02, .02]], u => .125 + .014 * ((u * 13 % 1) < .55 ? 1 : 0), { n: 60, rad: 12, teinte: c })); for (const q of [-1, 1]) poser(k, 'vernis', tuyau([[0, 4.06, .02], [q * .2, 3.86, -.02], [q * (q < 0 ? .4 : .46), 3.68, -.08]], .085, { n: 14, rad: 9 }), {}, '#eed3b8'); }
/* ---------- l'ensemble : { groupe, maj(t) } ---------- */
export async function statue() {
  const G = new THREE.Group(), fixe = new Kit(3), F1 = [...tronc(), ...flanc(), ouverture()];
  await respire(); poser(fixe, 'nacre', sculpter({ min: [-3, -.15, -1.35], max: [3, 5.25, 1.62], pas: .076, lisser: 1, F: [...F1, ...brasPeau(), ...muscles()], flou: .014 }));
  await respire(); poser(fixe, 'nacre', sculpter({ min: [-1.05, 5.15, -1.15], max: [1.05, 7.25, 1.1], pas: .042, F: [tronc()[6], tronc()[7], tronc()[10], ...muscles().slice(3, 8), ...tete()], flou: .014 }));
  for (const q of [-1, 1]) { await respire(); poser(fixe, 'nacre', sculpter({ min: q < 0 ? [-3.2, 1.2, 1.45] : [1.9, 1.2, 1.45], max: q < 0 ? [-1.9, 2, 3.3] : [3.2, 2, 3.3], pas: .042, F: [...(q < 0 ? brasPeau().slice(5) : muscles().slice(2, 3)), ...main(q, q < 0 ? IV : MU2, q > 0 && TE)] })); }
  await respire(); poser(fixe, 'nacre', tuyau([[.12, 4.58, .45], [.45, 4.63, .47], [.85, 4.73, .35], [1.2, 4.79, .08], [1.56, 4.72, -.2]], u => (.068 + .03 * (2 * u - 1) ** 4) * Math.min(1, .45 + 9 * u, .45 + 9 * (1 - u)), { n: 34, rad: 10 }), {}, TE); // clavicule, en S
  await respire(); yeux(fixe); lisere(fixe); trachee(fixe); await respire(); intestins(fixe); await respire(); G.add(finir(fixe, { ombre: false }), ombreur({ min: [-3.1, -.2, -1.4], max: [3.1, 7.3, 3.2], pas: .15, F: [...F1, ...brasPeau(), ...muscles().filter((_, i) => i < 12), ...visage()] }, .08));
  const kp = new Kit(4), ka = new Kit(5); poumons(kp); abdomen(ka); diaphragme(ka); const P = finir(kp, { ombre: false }), A = finir(ka, { ombre: false }), C = coeur({ pas: .066, ombre: false }); C.groupe.scale.setScalar(.64); C.groupe.position.set(.12, 3.16, .4); G.add(P, A, C.groupe);
  const maj = t => { const r = .5 - .5 * cos(t * 2 * PI / 5.2), i = r * r * (3 - 2 * r); P.scale.set(1 + .012 * i, 1 + .05 * i, 1 + .05 * i); P.position.y = -4.6 * .05 * i; A.position.y = -.075 * i; C.groupe.position.y = 3.16 - .04 * i; C.maj(t); }; maj(0); return { groupe: G, maj };
}
