/* LONDRES : la grande horloge (tour Élisabeth, 1859 : 96 m, 1 m = 0,066), une aile du palais de Westminster, et le pont à bascule (Tower Bridge, 1894). */
import { THREE, Kit, C, allege, coul, PI, TAU, sin, cos, mix, lisse, max, min, rev, gradins, baie, vitre, archivolte, colonne, tourne, barre, perche, gens, ancre, reverbere } from './outils.js';
const P = '#e3c991', P2 = '#c9aa70', T = '#4f5a68', V = '#5c5563';
/* Pinacle gothique */
const fleche = (k, x, y, z, s = 1, c = P) => { k.boite('platre', c, .075 * s, .14 * s, .075 * s, x, y, z); gradins(k, 'lisse', c, [[.05 * s, .05 * s, 0], [.05 * s, .05 * s, .02 * s], [.0, .0, .2 * s]], x, y + .14 * s, z); k.boule('metal', C.or, .014 * s, x, y + .35 * s, z, { n: 5 }); };
export const HEURE = [10, 9]; // dix heures neuf, sur les quatre faces
export function horloge(k) {
  const a = .4, H1 = 3.28; gradins(k, 'platre', P2, [[.52, .52, -.3], [.52, .52, .1], [.46, .46, .16], [.46, .46, .3], [.42, .42, .34]]); k.boite('platre', P, 2 * a, H1, 2 * a, 0, 0, 0);
  for (const s of [-1, 1]) for (const q of [-1, 1]) { k.cyl('platre', P, .075, .08, H1 + .02, 8, s * a, .1, q * a); for (const y of [.9, 1.7, 2.5]) k.cyl('lisse', P2, .09, .09, .03, 8, s * a, y, q * a); }
  for (let f = 0; f < 4; f++) k.dans(0, 0, 0, f * PI / 2, 1, () => {
    for (let i = 0; i < 4; i++) k.boite('lisse', i % 3 ? P2 : P, .035, H1 - .4, .035, (i - 1.5) * .2, .34, a + .01); for (const y of [.86, 1.66, 2.46, 3.2]) { k.boite('lisse', P2, 2 * a, .04, .05, 0, y, a + .01); }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const y = [.42, .95, 1.75, 2.55][j], h = [.28, .56, .56, .5][j]; vitre(k, 'lisse', V, .055, h - .06, 'ogive', (i - 1) * .2 + s * .042, y, a + .004); } // fenêtres étroites, deux par travée
    /* étage de l'horloge */
    const z = .475; k.boite('lisse', P2, .1 + 2 * z, .05, .06, 0, H1 + .02, z - .02);
    k.boite('metal', C.or, .8, .8, .02, 0, H1 + .1, z + .005); k.boite('lisse', '#25406e', .74, .74, .024, 0, H1 + .13, z + .006); k.cyl('metal', C.or, .355, .355, .03, 32, 0, H1 + .5 - .015, z + .012, { rx: PI / 2 });
    const e0 = k.eclat; k.eclat = 1.02; k.cyl('lumineux', '#fff3d6', .315, .315, .03, 32, 0, H1 + .5 - .015, z + .02, { rx: PI / 2 }); k.eclat = e0; for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; k.boite('lisse', C.noir, i % 3 ? .014 : .024, .055, .008, sin(t) * .275, H1 + .5 + cos(t) * .275 - .0275, z + .038, 0, 0, -t); } k.tore('lisse', C.noir, .225, .006, 0, H1 + .5, z + .036, { n: 28 });
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.boule('metal', C.or, .04, s * .32, H1 + .5 + q * .32, z + .02, { n: 6, sz: .4 });
    const [h, m] = HEURE, am = m / 60 * TAU, ah = (h + m / 60) / 12 * TAU; for (const [t, l, w] of [[ah, .17, .03], [am, .27, .018]]) k.boite('lisse', C.noir, w, l + .05, .012, sin(t) * (l - .05) / 2, H1 + .5 + cos(t) * (l - .05) / 2 - (l + .05) / 2, z + .046, 0, 0, -t); k.boule('metal', C.or, .022, 0, H1 + .5, z + .05, { n: 6 });
    k.boite('lisse', P2, 1.06, .05, .09, 0, H1 + .92, z - .02); k.boite('metal', C.or, 1.0, .02, .1, 0, H1 + .97, z - .02);
    /* beffroi ajouré */
    for (let i = 0; i < 7; i++) baie(k, 'platre', P, .126, .44, .06, { lo: .078, hs: .28, type: 'ogive', n: 6 }, (i - 3) * .126, H1 + .99, .44); k.boite('metal', C.or, .98, .025, .06, 0, H1 + 1.43, .45); for (let i = 0; i < 9; i++) k.cone('lisse', P2, .02, .07, 4, (i - 4) * .11, H1 + 1.45, .46);
    /* lucarnes dorées du toit de fonte */
    for (const [y, n, z2] of [[H1 + 1.56, 3, .4], [H1 + 1.82, 2, .31]]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .2; k.boite('metal', C.or, .07, .08, .07, x, y, z2); k.prisme('metal', T, .09, .06, .1, x, y + .08, z2); }
    for (let i = 0; i < 4; i++) baie(k, 'metal', C.or, .1, .22, .03, { lo: .065, hs: .13, type: 'ogive', n: 6 }, (i - 1.5) * .1, H1 + 2.1, .2);
    k.boite('metal', C.or, .07, .07, .05, 0, H1 + 2.46, .165);
  });
  k.boite('platre', P, .94, .92, .94, 0, H1 + .03, 0); for (const s of [-1, 1]) for (const q of [-1, 1]) { k.cyl('platre', P, .07, .075, .98, 8, s * .465, H1, q * .465); fleche(k, s * .465, H1 + .98, q * .465, 1.15); }
  k.boite('lisse', '#4a3d42', .74, .44, .74, 0, H1 + .98, 0); gradins(k, 'lisse', T, [[.47, .47, 0], [.485, .485, .03], [.41, .41, .14], [.24, .24, .64], [.25, .25, .66], [0, 0, .66]], 0, H1 + 1.44, 0); for (let i = 0; i < 8; i++) { const w = mix(.41, .245, i / 8) + .006; k.boite('lisse', i % 2 ? '#6a7584' : '#414b58', 2 * w, .016, 2 * w, 0, H1 + 1.6 + i * .06, 0); }
  k.boite('lumineux', '#ffd79a', .3, .16, .3, 0, H1 + 2.12, 0); gradins(k, 'lisse', T, [[.24, .24, 0], [.25, .25, .025], [.15, .15, .2], [.05, .05, .62], [0, 0, .7]], 0, H1 + 2.32, 0); perche(k, C.or, [0, H1 + 2.98, 0], [0, H1 + 3.2, 0], .012); k.boule('metal', C.or, .035, 0, H1 + 3.05, 0, { n: 8 }); for (const t of [0, PI / 2]) k.boite('metal', C.or, .1, .014, .014, 0, H1 + 3.12, 0, t);
}
/* Aile du palais : travées à hautes fenêtres, contreforts et pinacles ; l = longueur vers -x */
export function westminster(k) {
  const n = 6, w = .44, L = n * w, H = 1.32, p = 1.0; k.boite('platre', P, L, H, p, -L / 2, 0, 0); k.boite('platre', P2, L + .06, .14, p + .1, -L / 2, -.02, 0);
  for (const [s, ry] of [[1, 0], [-1, PI]]) for (let i = 0; i < n; i++) k.dans(-L / 2 + (i - (n - 1) / 2) * w * s, 0, s * p / 2, ry, 1, () => { for (const [y, h] of [[.2, .34], [.72, .4]]) { archivolte(k, 'lisse', P2, .26, h - .1, 'ogive', .025, .03, 0, y, 0, 0, .12); vitre(k, 'lisse', y > .5 ? '#ffd08a' : V, .26, h - .1, 'ogive', 0, y, .008, 0, .12); for (const x of [-.045, .045]) k.boite('lisse', P2, .014, h, .012, x, y, .008); } k.boite('lisse', P2, w, .035, .05, 0, .64, .01); for (const x of [-w / 2]) { k.boite('platre', P, .08, H + .06, .12, x, 0, .04); fleche(k, x, H + .06, .05, .8); } for (let j = 0; j < 4; j++) k.boite('lisse', P2, .055, .06, .04, -.16 + j * .11, H, 0); });
  gradins(k, 'lisse', T, [[L / 2, p / 2 - .05, 0], [L / 2 - .02, .05, .42], [0, .0, .42]], -L / 2, H + .02, 0); for (let i = 0; i < 3; i++) { const x = -.5 - i * .8; k.boite('platre', P2, .1, .34, .1, x, H + .28, -.18); }
  k.dans(-L, 0, 0, 0, 1, () => { rev(k, 'platre', P, [[.36, 0], [.36, .12], [.3, .16], [.3, 1.72], [.33, 1.75], [.33, 1.82]], 8, 0, 0, 0, { plat: true }); tourne(8, a => { k.dans(sin(a) * .29, 0, cos(a) * .29, a, 1, () => { for (const y of [.3, .85, 1.3]) vitre(k, 'lisse', y > 1 ? '#ffd08a' : V, .1, .22, 'ogive', 0, y, 0); }); fleche(k, sin(a + PI / 8) * .31, 1.8, cos(a + PI / 8) * .31, .6); }, PI / 8); rev(k, 'lisse', T, [[.29, 1.82], [.17, 2.05], [.05, 2.6], [0, 2.7]], 8, 0, 0, 0, { plat: true }); k.boule('metal', C.or, .03, 0, 2.72, 0, { n: 6 }); });
}
/* ---------- Le pont à bascule. x = le long du tablier, eau à y ≈ -0,15 ; 1 m = 0,062 ---------- */
export const PX = 2.15, YD = .78, LB = 1.62; // demi-écart des tours, hauteur du tablier, longueur d'une bascule
const BL = '#6fb4d8', BL2 = '#e8eff2', GR = '#ddd0b2', GR2 = '#a99e8c', TT = '#56627e';
function tourPont(k) {
  const lx = .4, lz = .44; k.plaque('pierre', GR2, [[-.62, -.62], [-.3, -.98], [.3, -.98], [.62, -.62], [.62, .62], [.3, .98], [-.3, .98], [-.62, .62]], .9, 0, -.42, 0, { rx: PI / 2 }); gradins(k, 'pierre', GR, [[.62, .66, .03], [.66, .7, .08], [.66, .7, .13], [0, 0, .13]]);
  k.boite('platre', GR, 2 * lx, 2.36, 2 * lz, 0, .1, 0);
  for (const s of [-1, 1]) for (const q of [-1, 1]) { k.cyl('platre', GR, .1, .115, 2.62, 8, s * lx, .1, q * lz); for (const y of [.95, 1.6, 2.2]) k.cyl('lisse', BL2, .125, .125, .035, 8, s * lx, y, q * lz); rev(k, 'platre', GR, [[.13, 0], [.13, .05], [.1, .07], [.1, .22], [.125, .25]], 8, s * lx, 2.68, q * lz); rev(k, 'lisse', TT, [[.125, 0], [.05, .3], [0, .48]], 8, s * lx, 2.93, q * lz); k.boule('metal', C.or, .026, s * lx, 3.43, q * lz, { n: 6 }); }
  for (let f = 0; f < 4; f++) k.dans(0, 0, 0, f * PI / 2, 1, () => { const z = f % 2 ? lx : lz, l = f % 2 ? lz : lx; for (const y of [.95, 1.6, 2.2]) k.boite('lisse', BL2, 2 * l, .035, .04, 0, y, z + .005);
    for (const [y, h, n] of [[1.04, .34, 3], [1.7, .32, 3]]) for (let i = 0; i < n; i++) { const x = (i - 1) * .19; vitre(k, 'lisse', V, .1, h, 'ogive', x, y, z + .008); archivolte(k, 'lisse', BL2, .1, h, 'ogive', .02, .02, x, y, z); }
    k.boite('platre', GR, .5, .42, .1, 0, 2.42, z - .06); k.plaque('platre', GR, [[-.27, 0], [.27, 0], [0, .42]], .1, 0, 2.84, z - .06); vitre(k, 'lisse', '#ffd08a', .13, .22, 'ogive', 0, 2.5, z - .004); archivolte(k, 'lisse', BL2, .13, .22, 'ogive', .025, .02, 0, 2.5, z - .01); // pignon
    if (f % 2) { vitre(k, 'lisse', '#4a4452', .52, .3, 'ogive', 0, YD - .62 + .5, z + .012, 0, .24); archivolte(k, 'lisse', BL2, .52, .3, 'ogive', .04, .03, 0, YD - .12, z, 0, .24); } else { vitre(k, 'lisse', V, .16, .34, 'ogive', 0, .3, z + .008); } });
  gradins(k, 'lisse', TT, [[lx - .02, lz - .02, 0], [lx - .06, lz - .06, .06], [.09, .1, .86], [.11, .12, .88], [0, 0, .88]], 0, 2.5, 0); k.boite('pierre', GR, .1, .1, .1, 0, 3.36, 0); rev(k, 'lisse', TT, [[.09, 0], [0, .26]], 6, 0, 3.46, 0); perche(k, C.or, [0, 3.7, 0], [0, 3.88, 0], .011); k.boule('metal', C.or, .03, 0, 3.78, 0, { n: 6 });
}
export function pont(k) {
  for (const s of [-1, 1]) k.dans(s * PX, 0, 0, s < 0 ? PI : 0, 1, tourPont);
  /* deux passerelles hautes entre les tours */
  const X = PX - .38; for (const z of [-.24, .24]) { k.boite('metal', BL, 2 * X, .05, .2, 0, 2.18, z); k.boite('metal', BL2, 2 * X, .045, .22, 0, 2.44, z); k.boite('lisse', TT, 2 * X, .04, .16, 0, 2.485, z); k.boite('lisse', '#33456a', 2 * X, .2, .1, 0, 2.23, z); const n = allege() ? 8 : 16; for (const q of [-1, 1]) for (let i = 0; i < n; i++) { const a = mix(-X, X, i / n), b = mix(-X, X, (i + 1) / n); barre(k, 'metal', i % 2 ? BL : BL2, [a, 2.23, z + q * .09], [b, 2.44, z + q * .09], .016); barre(k, 'metal', i % 2 ? BL2 : BL, [a, 2.44, z + q * .09], [b, 2.23, z + q * .09], .016); } }
  /* travées suspendues, culées */
  for (const s of [-1, 1]) k.dans(s * PX, 0, 0, s < 0 ? PI : 0, 1, () => {
    const L = 2.3, A = .4; k.boite('metal', BL, L, .07, .86, A + L / 2, YD - .07, 0); k.boite('pierre', '#8d8792', L, .02, .74, A + L / 2, YD, 0);
    for (const z of [-.42, .42]) { const Y = t => 1.98 - 1.62 * t * (1.42 - .42 * t) + .5 * t ** 3, yb = t => max(YD + .1, Y(t)), n = allege() ? 7 : 14, X2 = t => A + L * t; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, e = t => .16 * sin(min(1, t * 1.05) * PI) + .02; barre(k, 'metal', BL, [X2(a), yb(a), z], [X2(b), yb(b), z], .04); barre(k, 'metal', BL2, [X2(a), yb(a) + e(a), z], [X2(b), yb(b) + e(b), z], .035); barre(k, 'metal', BL2, [X2(a), yb(a), z], [X2(b), yb(b) + e(b), z], .016); if (i) perche(k, BL2, [X2(a), YD, z], [X2(a), yb(a), z], .009); }
      k.boite('metal', BL2, L, .02, .02, A + L / 2, YD + .16, z); for (let i = 0; i <= n; i++) k.boite('metal', BL, .018, .16, .018, X2(i / n), YD, z); k.boite('metal', BL2, L, .03, .03, A + L / 2, YD - .02, z * 1.04); }
    k.dans(A + L + .2, 0, 0, 0, 1, () => { k.boite('pierre', GR2, .62, YD + .5, 1.24, 0, -.5, 0); for (const q of [-1, 1]) { k.boite('pierre', GR, .36, 1.05, .22, 0, YD, q * .5); gradins(k, 'lisse', TT, [[.2, .13, 0], [.06, .03, .26], [0, 0, .28]], 0, YD + 1.05, q * .5); k.boule('metal', C.or, .022, 0, YD + 1.35, q * .5, { n: 5 }); } k.boite('pierre', GR, .3, .22, .8, 0, YD + .72, 0); for (const f of [0, PI]) k.dans(0, YD, 0, f + PI / 2, 1, () => archivolte(k, 'lisse', BL2, .72, .36, 'ogive', .04, .02, 0, 0, .152, 0, .26)); });
    k.dans(A + L + .5, 0, 0, 0, 1, () => { for (let i = 0; i < 6; i++) k.boite('pierre', GR, .17, YD * (6 - i) / 6.2 + .3, .84, .08 + i * .165, -.3, 0); for (const q of [-1, 1]) for (let i = 0; i < 6; i++) k.boite('pierre', GR2, .17, YD * (6 - i) / 6.2 + .46, .1, .08 + i * .165, -.3, q * .46); });
  });
}
/* Les deux bascules (groupes mobiles) : angle(t) de 0 à 1 */
export function bascules(k) {
  const L = [-1, 1].map(s => { const A = ancre(k, s * (PX - .42), YD - .03, 0, s < 0 ? 0 : PI), g = new THREE.Group(), q = new Kit(4).fondre({ pierre: 'metal', lisse: 'metal' }); q.boite('metal', BL, LB + .1, .06, .8, LB / 2 - .05, -.05, 0); q.boite('pierre', '#8d8792', LB + .1, .02, .7, LB / 2 - .05, .012, 0); for (const z of [-.38, .38]) { q.boite('metal', BL2, LB, .02, .02, LB / 2, .17, z); q.boite('metal', BL2, LB, .05, .03, LB / 2, -.09, z); for (let i = 0; i <= 8; i++) q.boite('metal', BL, .018, .17, .018, i / 8 * (LB - .02), .01, z); barre(q, 'metal', BL, [-.02, -.32, z * .8], [LB * .62, -.08, z * .8], .04); } g.add(q.groupe()); A.add(g); A.userData.vif = g.userData.vif = true; return A; });
  return { groupes: L, maj(o) { for (const g of L) g.children[0].rotation.z = o * 1.12; } };
}
/* Le vapeur de la Tamise : coque rouge et noire, cheminée, roues à aubes */
export function vapeur() {
  const q = new Kit(9).fondre({ bois: 'lisse', tissu: 'lisse', planches: 'lisse' }), S = [[-.62, .02], [-.5, .15], [-.2, .2], [.25, .2], [.55, .11], [.72, 0]], G = new THREE.Group(); const f = (e, y) => [...S.map(([x, z]) => [x * e, -z * e]), ...[...S].reverse().map(([x, z]) => [x * e, z * e])];
  q.plaque('lisse', '#8f2f2a', f(.94), .1, 0, .02, 0, { rx: PI / 2 }); q.plaque('lisse', '#2f3447', f(1), .12, 0, .12, 0, { rx: PI / 2 }); q.plaque('lisse', '#f3ead9', f(1.02), .025, 0, .19, 0, { rx: PI / 2 }); q.plaque('lisse', '#c79a62', f(.93), .012, 0, .205, 0, { rx: PI / 2 });
  q.boite('lisse', '#fbf3e2', .6, .15, .24, -.08, .21, 0); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) q.boite('lisse', '#33456a', .06, .06, .01, -.32 + i * .096, .27, s * .122); q.boite('lisse', '#c94a3a', .68, .02, .32, -.08, .36, 0); q.boite('lisse', '#fbf3e2', .16, .12, .16, .12, .38, 0); q.boite('lisse', '#33456a', .1, .05, .17, .13, .43, 0); q.boite('lisse', '#c94a3a', .2, .015, .2, .12, .5, 0); q.cyl('lisse', '#2a2430', .05, .055, .3, 10, -.1, .38, 0); q.cyl('lisse', '#ffb52e', .057, .057, .06, 10, -.1, .52, 0);
  for (const s of [-1, 1]) { q.cyl('lisse', '#f3ead9', .15, .15, .07, 14, -.02, .13, s * .235, { rx: PI / 2 }); q.cyl('lisse', '#c94a3a', .1, .1, .075, 12, -.02, .1275, s * .24, { rx: PI / 2 }); for (let i = 0; i < 8; i++) q.boite('metal', '#fbf3e2', .012, .1, .012, -.55 + i * .15, .21, s * .13 * (i === 0 || i === 7 ? .6 : 1.1)); }
  q.cyl('lisse', '#a9774a', .012, .018, 1.15, 6, .3, .2, 0); q.cyl('lisse', '#a9774a', .008, .008, .4, 5, .3, 1.05, 0, { rx: PI / 2 }); q.plaque('lisse', '#18c4dc', [[0, 0], [-.3, .05], [0, .1]], .008, .3, 1.24, 0);
  gens(q, .38, .21, .06, PI / 2, { s: .5, p: 1, ch: 3, c: '#33456a', chapeau: '#fbf3e2' }); gens(q, -.45, .21, 0, -1.2, { s: .5, p: 0, ch: 2, c: '#ffb52e', d: 'leve' }); G.add(q.groupe()); G.userData.vif = true; return G;
}
export function flaneursLondres(k) { gens(k, -.55, 0, 1.25, .3, { p: 0, ch: 1, d: 'photo', g: 'photo', tient: 'appareil', c: '#1fa3c4', sac: '#e8503a' }); gens(k, .35, 0, 1.5, PI - .2, { p: 3, ch: 3, d: 'montre', c: '#ffb52e' }); gens(k, .62, 0, 1.6, PI, { p: 3, ch: 3, enfant: true, c: '#e8503a', d: 'leve' }); gens(k, -1.4, 0, 1.2, -.4, { p: 4, ch: 5, c: '#54424e', bas: '#2a2430', chapeau: 'canotier' }); }
