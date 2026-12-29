/* LA PLACE DE LA COUPE : une grande coupe d'or inventée, un podium où une équipe la fête, et le demi-cercle des ballons géants sur leurs colonnes. */
import { THREE, Kit, C, PI, TAU, sin, cos, hasard, coul, allege, secteur, revolution, nappe, tige, plaqueG, etoile, nombre } from './communs.js';
import { peau } from './ballons.js';
export function dallage(k) { k.cyl('platre', C.creme2, 2.62, 2.7, .36, 44, 0, -.3, 0); secteur(k, 'lisse', C.orange, 0, 0, 2.3, 2.5, 0, TAU, .066, 44); secteur(k, 'lisse', C.marine, 0, 0, 1.94, 2.0, 0, TAU, .066, 40); for (let i = 0; i < 12; i++) secteur(k, 'lisse', i % 2 ? '#f0dfb8' : '#e9b765', 0, 0, .3, 1.9, i * TAU / 12, (i + 1) * TAU / 12, .066, 4); }
/* La coupe : 3,9 de haut avec son socle */
export function coupe(k) {
  k.dans(0, .06, -.62, 0, 1, () => {
    for (const [r, h, y, c] of [[1.12, .2, 0, C.creme2], [.94, .2, .2, C.creme], [.74, .62, .4, C.marine]]) k.cyl('platre', c, r - .03, r, h, 8, 0, y, 0, { ry: PI / 8 }); k.cyl('metal', C.or, .8, .8, .07, 8, 0, 1.02, 0, { ry: PI / 8 }); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + PI / 2; k.add('metal', plaqueG('etoileC', () => etoile(5, .5, .21), .1), C.or, { x: cos(a) * .7, y: .74, z: sin(a) * .7, ry: PI / 2 - a, sx: .3, sy: .3, sz: .3 }); }
    k.tour('metal', '#ffbe32', [[.0001, 1.08], [.5, 1.08], [.5, 1.16], [.3, 1.24], [.15, 1.36], [.1, 1.5], [.17, 1.58], [.17, 1.64], [.1, 1.72], [.13, 1.86], [.34, 2.0], [.62, 2.2], [.8, 2.5], [.88, 2.86], [.93, 3.1], [1.0, 3.18], [1.0, 3.24], [.9, 3.24], [.84, 3.0], [.0001, 2.9]], 40);
    k.tour('metal', '#ff8a1f', [[.835, 2.6], [.862, 2.62], [.898, 2.84], [.88, 2.86]], 40); for (let i = 0; i < 14; i++) { const a = i * TAU / 14; tige(k, 'metal', '#ffd97a', [cos(a) * .3, 1.985, sin(a) * .3], [cos(a) * .8, 2.5, sin(a) * .8], .012, .03, 5); }
    for (const s of [-1, 1]) { k.tube('metal', C.or, [[s * .86, 2.98, 0], [s * 1.2, 3.12, 0], [s * 1.44, 2.86, 0], [s * 1.36, 2.42, 0], [s * 1.0, 2.2, 0], [s * .6, 2.16, 0]], .062, 26, 8); k.boule('metal', '#ffd97a', .1, s * 1.44, 2.9, 0, { n: 9 }); }
    k.dans(0, 3.52, 0, .5, 1, () => { k.boule('metal', '#ffcf5a', .56, 0, 0, 0, { n: 26 }); for (const e of [0, PI / 3, 2 * PI / 3]) k.tore('metal', '#d98a1c', .56, .022, 0, 0, 0, { rx: PI / 2 + .5 * cos(e), ry: e, n: 34 }); });
  });
}
/* Podium à trois marches : 1 au milieu, 2 à gauche de la première place, 3 à droite, vus par le public à l'inverse */
export const MARCHES = [[0, .5, 1], [-1.02, .34, 2], [1.02, .22, 3]];
export function podium(k) { for (const [x, h, n] of MARCHES) { k.boite('platre', n === 1 ? C.orange : C.creme, 1, h, .62, x, .06, .95); k.boite('lisse', n === 1 ? C.creme : C.orange, 1.02, .04, .64, x, .04 + h, .95); nombre(k, n === 1 ? C.creme : C.orange2, String(n), h * .58, x, .06 + h * .5, 1.268); } }
/* Ballons géants : football, basket, volley, handball, rugby, palet et crosses de hockey */
export function ballonsGeants(k) {
  const L = ['volley', 'foot', 'rugby', 'hockey', 'basket', 'hand'], h = [1.15, 1.6, 1.95, 1.95, 1.6, 1.15]; L.forEach((n, i) => { const a = PI + .16 + (PI - .32) * i / 5, x = cos(a) * 2.42, z = sin(a) * 2.3 + .1, H = h[i], R = .43; k.dans(x, 0, z, 0, 1, () => {
    k.boite('platre', C.creme2, .5, .12, .5, 0, .06, 0); k.cyl('platre', C.creme, .15, .18, H - .3, 12, 0, .18, 0); for (const y of [.3, H - .2]) k.cyl('lisse', [C.or, C.orange, C.sarcelle, C.ciel, C.orange, C.rouge][i], .185, .185, .06, 12, 0, y, 0); k.cyl('platre', C.creme2, .3, .17, .12, 12, 0, H - .12, 0); k.tore('lisse', C.marine, .24, .035, 0, H + .02, 0, { rx: PI / 2, n: 16 });
    if (n === 'hockey') { k.dans(0, H + .34, 0, 0, 1, () => { k.cyl('lisse', '#23202b', .4, .4, .22, 24, 0, -.11, .02, { rx: PI / 2 - .25 }); for (const s of [-1, 1]) { tige(k, 'bois', '#e7b765', [s * .5, .56, -.16], [-s * .3, -.24, -.16], .035, .035, 6); tige(k, 'lisse', C.marine, [-s * .3, -.24, -.16], [-s * .56, -.27, -.1], .05, .04, 6); } }); }
    else k.dans(0, H + .02 + (n === 'rugby' ? .3 : R * .86), 0, .5 + i, 1, () => { if (n === 'rugby') k.dans(0, .06, 0, 1.0, 1, () => peau.rugby(k, .46)); else peau[n](k, R); }); }); });
}
/* L'équipe qui fête sa coupe et deux équipes qui applaudissent */
export function fete(k, T) {
  const B = { bg: [168, 16, 10], bd: [168, 16, 10] }, B2 = { bg: [150, 26, 24], bd: [150, 26, 24], jg: [16, 8, 30], jd: [16, 8, 30] }, clap = [{ bg: [70, -6, 40], bd: [70, -6, 40] }, { bg: [70, 16, 40], bd: [70, 16, 40] }], tenue = (m, s) => ({ s: .52, maillot: m, short: s, bas: m, pantalon: false });
  const p = T.poser(k, 0, .56, .98, 0, { ...tenue(C.orange, C.creme), coiffe: 'boucles' }, { bg: [172, 5, 4], bd: [172, 5, 4] }, { bg: [150, 8, 40], bd: [150, 8, 40], jg: [10, 6, 20], jd: [10, 6, 20] }, 2.4); T.poser(k, -.32, .56, .86, .2, { ...tenue(C.orange, C.creme), coiffe: 'queue' }, B, B2, 5); T.poser(k, .33, .56, .86, -.2, { ...tenue(C.orange, C.creme), coiffe: 'foulard', couvre: C.creme }, B2, B, 5);
  for (const [x, y, m, i] of [[-1.24, .4, C.bleu, 0], [-.84, .4, C.bleu, 1], [.84, .28, C.sarcelle, 0], [1.24, .28, C.sarcelle, 1]]) T.poser(k, x, y, .96, -x * .2, tenue(m, '#f7f3e8'), clap[0], clap[1], 11 + i); return p;
}
/* La petite coupe tenue à bout de bras : géométrie de 1 de haut, posée entre les deux mains */
export function coupeDeMain() { const k = new Kit(3); k.varie = 0; k.tour('lisse', C.or, [[.0001, 0], [.3, 0], [.3, .1], [.09, .2], [.07, .4], [.3, .52], [.42, .75], [.46, 1], [.38, 1], [.0001, .7]], 14); for (const s of [-1, 1]) k.tore('lisse', C.or, .2, .045, s * .46, .78, 0, { n: 12 }); const g = k.groupe().children[0]; return g.geometry; }
/* Confettis qui tombent sur la place, sans fin */
export function confettis(k) {
  const n = allege() ? 26 : 60, r = hasard(9), o = new THREE.InstancedMesh(new THREE.PlaneGeometry(.075, .05), new THREE.MeshStandardMaterial({ roughness: .6, side: THREE.DoubleSide }), n), M = new THREE.Matrix4(), O = new THREE.Object3D(), L = Array.from({ length: n }, () => [r(-1.9, 1.9), r(0, 1), r(-.3, 1.7), r(.8, 1.4), r(0, 6), r(1.5, 3.5)]); const c = [C.orange, C.or, C.bleu, C.sarcelle, C.rose, C.creme]; for (let i = 0; i < n; i++) o.setColorAt(i, coul(c[i % 6])); o.userData.vif = true; o.frustumCulled = false; o.name = 'confettis'; const B = k.M.at(-1).clone();
  return { groupe: o, maj(t) { L.forEach(([x, u, z, v, a, w], i) => { const q = (u + t * v * .085) % 1, y = 4.1 * (1 - q) + .1; O.position.set(x + .25 * sin(t * .9 + a), y, z + .2 * cos(t * .7 + a)); O.rotation.set(t * w + a, a + t * .8, t * w * .6); O.scale.setScalar(Math.min(1, q * 9, (1 - q) * 14)); O.updateMatrix(); o.setMatrixAt(i, M.multiplyMatrices(B, O.matrix)); }); o.instanceMatrix.needsUpdate = true; } };
}
