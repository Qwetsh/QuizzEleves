/* BÊTES DE L'ARCTIQUE. Museau vers +x, y = 0 au sol ou à la surface de l'eau. */
import { THREE, coul, lisse, mix, fbm, hasard } from '../../socle/index.js';
import { ell, boule, seg3, chaine, sculpter, poser, tuyau, nappe, motif, cellules3, voile, oeil, D, auSol, garde, rot, ecrase, sin, cos, PI, abs, max, min, hypot } from './sculpt.js';
/* --- Ours blanc : long cou, petite tête au profil bombé, larges pattes ; tete > 1 pour l'ourson --- */
function corpsOurs(t, pas) {
  const c = '#f4e6c8', o = { c, k: .2 }, j = { c, k: .1 }, H = (x, y, z, a, b, e, q) => ell(1.3 + x * t, 1.14 + y * t, z * t, a * t, b * t, e * t, q);
  return sculpter({ min: [-1.15, -.06, -.52], max: [1.95, 1.62, .52], pas, flou: .02, F: [ell(0, .94, 0, .74, .37, .34, o), ell(-.52, 1.0, 0, .42, .42, .36, o), ell(.46, .94, 0, .4, .41, .33, o), seg3([.6, 1.02, 0], [1.2, 1.1, 0], .3, .19, o),
    H(0, 0, 0, .19, .155, .15, { c, k: .07 }), seg3([1.3 + .06 * t, 1.12, 0], [1.3 + .26 * t, 1.14 - .075 * t, 0], .118 * t, .088 * t, { c, k: .06 }), H(.345, -.045, 0, .036, .036, .05, { c: '#241b1d', k: .012 }), ...D(q => H(-.1, .145, q * .115, .05, .055, .045, { c, k: .03 })),
    ...D(q => [...chaine([[.46, .86, q * .17, .23], [.5 + q * .13, .46, q * .2, .155], [.5 + q * .2, .12, q * .2, .135]], j), ell(.6 + q * .2, .075, q * .2, .2, .08, .145, j), ...chaine([[-.56, .88, q * .16, .3], [-.44 - q * .12, .5, q * .2, .19], [-.64 - q * .17, .14, q * .2, .135]], j), ell(-.52 - q * .17, .075, q * .2, .2, .08, .14, j)]), ell(-.94, 1.05, 0, .09, .07, .06, j), auSol()],
    teinte: (x, y, z, n, k) => k.lerp(cB, .55 * lisse(-.2, -1, n[1]) + .25 * (1 - lisse(0, .3, y))) });
}
const cB = new THREE.Color('#c9b48e');
export function ours(k, petit = false) {
  const t = petit ? 1.6 : 1.2; poser(k, 'poil', garde('ours' + petit, () => corpsOurs(t, petit ? .11 : .082))); k.pousse(1.3, 1.14, 0, 0, t);
  for (const q of [1, -1]) { oeil(k, .13, .055, q * .112, .021, { ry: q > 0 ? .5 : PI - .5 }); k.boule('poil', '#cdb596', .028, -.075, .15, q * .125, { n: 8, sx: .5 }); k.tube('mouille', '#4a3630', [[.352, -.1, 0], [.31, -.128, q * .045], [.21, -.12, q * .092]], .006, 6, 4); } k.tire();
  for (const q of [1, -1]) for (const x of [.6 + q * .2, -.52 - q * .17]) for (let i = -2; i < 3; i++) k.cone('mouille', '#3a3030', .016, .075, 5, x + .185 - .012 * i * i, .035, q * .2 + i * .045, { rz: -1.9 });
}
/* --- Morse : poitrail dressé, moustache raide, deux longues défenses, peau plissée --- */
export function morse(k) {
  const c = '#966a52', f = '#6b4636', o = { c, k: .2 }, w = [[-1.3, .16, 0], [-.6, .4, 0], [.1, .5, 0], [.5, .8, 0], [.78, 1.15, 0]];
  poser(k, 'cuir', garde('morse', () => sculpter({ min: [-1.85, -.05, -1.0], max: [1.4, 1.65, 1.0], pas: .083, leger: 1.25, flou: .03, F: [...chaine([[-1.3, .16, 0, .17], [-.65, .42, 0, .42], [.05, .52, 0, .54], [.48, .82, 0, .47], [.78, 1.16, 0, .33]], o), ell(.9, 1.28, 0, .25, .22, .22, { c, k: .1 }), ...D(q => [ell(1.08, 1.2, q * .095, .13, .125, .115, { c: '#c99478', k: .03 }), ...chaine([[.42, .5, q * .36, .2], [.56, .2, q * .58, .12], [.62, .08, q * .66, .09]], { c, k: .1 }), ...ecrase([ell(.76, .06, q * .74, .3, .09, .19, { c: f, k: .06, ry: -q * .5 })], 0, .8, 1), ell(-1.5, .1, q * .16, .3, .07, .13, { c: f, k: .06, ry: q * .35 })]), auSol()],
    relief: (x, y, z, d) => d + .012 * sin(x * 17 + y * 15 + 1.4 * sin(z * 5)) * lisse(.85, .4, x) * lisse(.1, .3, y), teinte: (x, y, z, n, k) => k.lerp(coul(f), .3 + .3 * sin(x * 17 + y * 15 + 1.4 * sin(z * 5)) * lisse(.95, .5, x) - .3 * lisse(.6, 1, x)) })));
  const r = hasard(5); for (const q of [1, -1]) { oeil(k, 1.05, 1.375, q * .15, .026, { ry: q > 0 ? .75 : PI - .75 }); k.boule('mouille', '#2c1a18', .022, 1.205, 1.245, q * .04, { n: 6, sy: .7 }); poser(k, 'mouille', garde('dent-m' + q, () => tuyau([[1.13, 1.16, q * .09], [1.19, .98, q * .125], [1.19, .74, q * .125], [1.13, .52, q * .1]], u => .044 * (1 - u * .72), { n: 12, rad: 8, teinte: () => '#f8edd2' }))); for (let i = 0; i < 26; i++) { const a = r(-.9, 1.3), b = r(-1.2, .3); k.cyl('mouille', '#f2dfc2', .003, .0055, .12, 4, 1.085 + .125 * cos(a) * cos(b), 1.13 + .1 * sin(b), q * (.095 + .11 * sin(a)), { rz: -1.9 + b * .3, ry: -q * a * .6 }); } }
}
/* --- Phoque annelé, en banane ; blanc = blanchon --- */
export function phoque(k, blanc = false) {
  const c = blanc ? '#fbf4e6' : '#7b7f8a', v = blanc ? '#fffaf0' : '#cfd0cf', g = garde('phoque' + blanc, () => { const g = sculpter({ min: [-1.05, -.03, -.5], max: [.98, .85, .5], pas: blanc ? .062 : .066, flou: .015, F: [...chaine([[-.72, .2, 0, .09], [-.35, .19, 0, .19], [.05, .23, 0, .235], [.4, .33, 0, .2], [.62, .5, 0, .145]], { c, k: .1 }), ell(.72, .58, 0, .155, .135, .135, { c, k: .05 }), ell(.84, .55, 0, .085, .07, .085, { c: v, k: .03 }), ...D(q => [ell(.32, .1, q * .25, .2, .04, .1, { c, k: .05, ry: q * .7, rx: q * .2 }), ell(-.86, .27, q * .09, .17, .04, .085, { c, k: .04, ry: q * .35, rz: -.35 })]), auSol()], teinte: (x, y, z, n, k) => k.lerp(coul(v), .8 * lisse(-.1, -.8, n[1])) }); return blanc ? g : motif(g, (x, y, z) => { if (y < .2 || x > .62) return -1; const [a] = cellules3(x * 7.5, y * 7.5, z * 7.5, .7); return .085 - abs(a - .33); }, '#c4c8cc', 1); });
  poser(k, 'mouille', g); for (const q of [1, -1]) { oeil(k, .8, .635, q * .095, blanc ? .036 : .028, { ry: q > 0 ? .75 : PI - .75 }); k.boule('mouille', '#241a1c', .015, .915, .585, q * .014, { n: 6 }); for (let i = 0; i < 4; i++) k.cyl('mouille', '#f4ead8', .002, .004, .13, 3, .87, .5 + .012 * i, q * (.06 + .008 * i), { rx: q * 1.25, rz: -.5 }); }
}
/* --- Narval mâle : dos tacheté, longue dent torsadée ; à poser dans l'eau, il sort en biais --- */
export function narval(k) {
  poser(k, 'mouille', garde('narval', () => motif(sculpter({ min: [-1.6, -.5, -.5], max: [.95, .5, .5], pas: .095, flou: .02, F: [...chaine([[-1.5, -.05, 0, .2], [-.8, 0, 0, .36], [0, .02, 0, .37], [.4, .03, 0, .3]], { c: '#8d97a3', k: .15 }), ell(.6, .06, 0, .24, .24, .23, { c: '#8d97a3', k: .08 }), seg3([-.9, .34, 0], [0, .37, 0], .03, .03, { c: '#5a6472', k: .05 }), ...D(q => ell(.15, -.2, q * .36, .2, .04, .1, { c: '#5a6472', k: .04, ry: q * .6, rx: q * .5 }))], teinte: (x, y, z, n, k) => k.lerp(coul('#eceae4'), .9 * lisse(.15, -.55, n[1])) }), (x, y, z) => { const [a, , id] = cellules3(x * 7, y * 7, z * 7, .9); return y > -.12 && x < .62 ? .16 + .22 * id - a : -1; }, '#3f4957', 1)));
  poser(k, 'mouille', garde('dent-n', () => tuyau([[.76, .04, .03], [1.5, .08, .03], [2.35, .12, .03]], (u, a) => (.042 * (1 - u) + .007) * (1 + .16 * sin(a + u * 62)), { n: 90, rad: 9, teinte: (u, v) => sin(v * 2 * PI + u * 62) > .1 ? '#fdf3d8' : '#cdb78c' })));
  for (const q of [1, -1]) oeil(k, .7, .06, q * .205, .022, { ry: q > 0 ? .4 : PI - .4 }); k.boule('mouille', '#2c333d', .03, .42, .325, 0, { n: 7, sy: .4 });
}
/* --- Baleine à bosse, 9,2 de long, nageoires pectorales d'un tiers du corps, sillons sous la gorge, tubercules. Bout du museau en x = 0, corps vers -x, dos vers +y. --- */
const LB = [[0, .06, -.12, .14], [.25, .26, -.44, .42], [.75, .44, -.78, .68], [1.5, .6, -1.02, .88], [2.3, .78, -1.14, 1], [3.2, .94, -1.16, 1.08], [4.2, 1, -1.06, 1.05], [5.2, .94, -.9, .92], [6.2, .76, -.68, .7], [7.2, .53, -.46, .45], [8.4, .32, -.28, .24]];
const cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
function sectionB(x) { let i = 0; while (i < LB.length - 2 && LB[i + 1][0] < x) i++; const t = min(1, max(0, (x - LB[i][0]) / (LB[i + 1][0] - LB[i][0]))), g = q => [LB[max(0, i - 1)], LB[i], LB[i + 1], LB[min(LB.length - 1, i + 2)]].map(l => l[q]); return [1, 2, 3].map(q => max(.03, abs(cr(...g(q), t))) * (q === 2 ? -1 : 1)); }
/* v = 0 sur le dos, .5 sous le ventre */
const surBaleine = (x, v, e = 0) => { const [h, b, l] = sectionB(x), a = v * 2 * PI, m = (h + b) / 2, H = (h - b) / 2, C = cos(a), S = sin(a), p = .88, sy = Math.sign(C) * abs(C) ** p, sz = Math.sign(S) * abs(S) ** p; return [-x, m + (H + e) * sy, (l + e) * sz]; };
const bouche = x => .315 + .06 * lisse(1.5, 2.3, x) - .035 * lisse(.0, .9, x) * (1 - lisse(.9, 2.2, x)); // hauteur de la fente de la bouche
export function baleine(k) {
  const noir = coul('#4c5a68'), gris = coul('#6f7f8b'), blanc = coul('#efe8da'), creux = coul('#a8928f'), c = new THREE.Color();
  poser(k, 'mouille', garde('baleine', () => nappe((u, v) => { const x = 7.6 * u ** 1.25, w = abs(v - .5), s = (1 - lisse(.16, .19, w)) * lisse(.08, .4, x) * (1 - lisse(4.3, 5.1, x)); return surBaleine(max(.001, x), v, s * .034 * cos((v - .5) * 2 * PI * 29)); }, 38, 145, { soude: true, teinte: (u, v) => { const x = 7.6 * u ** 1.25, w = abs(v - .5), lim = .15 + .05 * (fbm(x * 1.6 + 3, v * 9, 3) - .5) * 2 - .06 * lisse(4, 6.5, x), t = lisse(lim + .02, lim - .02, w), s = lisse(.19, .16, w) * lisse(.08, .4, x) * (1 - lisse(4.3, 5.1, x)); c.copy(noir).lerp(gris, .5 * fbm(x * 2, v * 14, 3) + .2 * lisse(.2, .5, v < .5 ? v : 1 - v)); const g = s * (.5 - .5 * cos((v - .5) * 2 * PI * 29)); c.lerp(blanc, t); return c.lerp(creux, g * (t * .75)).clone(); } })));
  for (const q of [1, -1]) {
    k.tube('mouille', '#27313c', Array.from({ length: 16 }, (_, i) => { const x = .02 + 2.3 * i / 15; return surBaleine(x, q > 0 ? bouche(x) : 1 - bouche(x), .004); }), .022, 30, 5);
    { const [x, y, z] = surBaleine(2.42, q > 0 ? .345 : .655, .0); k.boule('mouille', '#5a6875', .15, x, y, z - q * .05, { n: 12, sz: .6 }); k.boule('mouille', '#15181d', .078, x, y - .01, z + q * .02, { n: 12 }); k.boule('lisse', '#ffffff', .02, x + .03, y + .025, z + q * .086, { n: 5 }); }
    for (let i = 0; i < 7; i++) { const [x, y, z] = surBaleine(.35 + i * .27, q > 0 ? .115 + .012 * i : .885 - .012 * i, -.02); k.boule('mouille', '#56636f', .062, x, y, z, { n: 7, sy: .7 }); } for (let i = 0; i < 6; i++) { const [x, y, z] = surBaleine(.22 + i * .3, q > 0 ? .335 + .008 * i : .665 - .008 * i, -.015); k.boule('mouille', '#5f6d79', .055, x, y, z, { n: 7, sz: .7 }); }
    k.boule('mouille', '#161d26', .1, -1.98, .74, q * .07, { n: 8, sx: 1.6, sy: .35, sz: .35, ry: q * .25 }); // évents
  }
  for (let i = 0; i < 6; i++) { const [x, y, z] = surBaleine(.2 + i * .28, 0, -.02); k.boule('mouille', '#56636f', .066, x, y, z, { n: 7, sy: .7 }); } k.boule('mouille', '#5a6875', .2, -1.82, .7, 0, { n: 10, sx: 1.3, sy: .5 });
  const r = hasard(31); for (let i = 0; i < 26; i++) { const [x, y, z] = surBaleine(r(.05, .42), r(.4, .6), .02); k.cyl('mouille', '#e2d8c4', .018, .034, .035, 6, x, y - .02, z); } // balanes du menton
  poser(k, 'mouille', garde('aileron', () => sculpter({ min: [-6.9, .4, -.2], max: [-5.2, 1.4, .2], pas: .07, F: [ell(-5.95, .78, 0, .62, .26, .16, { c: '#4c5a68', k: .1 }), seg3([-5.95, .88, 0], [-6.3, 1.12, 0], .13, .05, { c: '#4c5a68', k: .12 })] })));
  for (const q of [1, -1]) { const X = new THREE.Vector3(-.22, .12, q).normalize(), Y = new THREE.Vector3(1, 0, 0).addScaledVector(X, -X.x).normalize(), Z = new THREE.Vector3().crossVectors(X, Y); k.M.push(k.M.at(-1).clone().multiply(new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(-2.95, -.38, q * .98))); pectorale(k, q); k.tire(); }
}
/* Nageoire pectorale : longue, bord avant bosselé, blanche avec le dessus taché. Attache en (0,0,0), s'étend vers +x, bord avant vers +y. */
export function pectorale(k, q = 1) {
  const L = 3.15, P = [[-.1, -.28], [.6, -.36], [1.4, -.38], [2.2, -.32], [2.8, -.2], [L, .02], [2.98, .16]]; for (let i = 0; i < 8; i++) { const x = 2.72 - i * .36; P.push([x, .2 + .13 * sin(PI * (x + .2) / 3.3) + .06], [x - .18, .2 + .13 * sin(PI * (x + .02) / 3.3) - .035]); } P.push([-.12, .3]);
  voile(k, 'mouille', P, { n: 60, anneaux: 4, e: .2, bord: .2, centre: [1.4, -.04], b: (x, y) => q * (.05 * x * x * .6 - .12 * y * y), teinte: (u, x, y, f) => f * q < 0 ? coul('#f2ecdf') : coul('#f2ecdf').lerp(coul('#3e4a57'), lisse(.42, .56, fbm(x * 1.7 + 4, y * 4, 3) + .22 * (1 - x / L))) });
}
