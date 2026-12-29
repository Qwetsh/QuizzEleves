/* LA DENT DU VENT : une montagne taillée à facettes, son escalier de pierre à lanternes, sa cascade gelée et tout en haut le refuge des moines (le moine au souffle est dans clins.js). */
import { THREE, PI, sin, cos, hypot, max, min, mix, lisse, borne, fbm, hach, geo, coul, allege, N, barre, perche, tronc, nordique, orgues, flocon, caillou, coque, volute, hasard } from './outils.js';
import { tuyau, poser } from '../corps_humain_sante/sculpt.js';
import { MONT, montagne, surEscalier, altEscalier, MARCHES } from './plan.js';
import { respire } from '../../socle/respire.js';
export async function massif(k) {
  await respire(); const pas = allege() ? .34 : .19, X0 = 6.4, Z0 = -13.4, nx = Math.ceil(14.4 / pas), nz = Math.ceil(12.8 / pas), pts = [], R = { roche: [[], []], neige: [[], []] }, a = coul('#6f7da2'), b = coul('#36436c'), d = coul('#8f7f88'), w = coul('#f4f8ff'), w2 = coul('#cfdcf4'), c = new THREE.Color(), U = new THREE.Vector3(), V = new THREE.Vector3();
  await respire(); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + (i + .5 * (hach(i, j, 1) - .5)) * pas, z = Z0 + (j + .5 * (hach(i, j, 2) - .5)) * pas; pts.push([x, montagne(x, z), z]); }
  const face = (A, B, C, id) => { const hm = (A[1] + B[1] + C[1]) / 3; if (max(A[1], B[1], C[1]) < .06) return; U.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]); V.set(C[0] - A[0], C[1] - A[1], C[2] - A[2]); U.cross(V).normalize(); const n = fbm(A[0] * .8 + 3, A[2] * .8, 3) - .5, sn = U.y + .5 * n + .16 * U.x > mix(.92, .2, lisse(.8, 4.8, hm + 3.0 * n)), L = R[sn ? 'neige' : 'roche']; sn ? c.copy(w2).lerp(w, lisse(.6, .95, U.y)) : c.copy(b).lerp(a, borne(.35 + .45 * U.y + .3 * hach(id, 3) - .15)).lerp(d, .38 * lisse(.52, .7, fbm(A[0] * .5, A[1] * 1.6 + A[2] * .3, 3)));
    for (const P of [A, B, C]) { L[0].push(P[0], P[1] - (P[1] < .03 ? .3 : 0), P[2]); L[1].push(c.r, c.g, c.b); } };
  await respire(); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i, A = pts[q], B = pts[q + 1], C = pts[q + nx + 1], D = pts[q + nx + 2]; if (Math.abs(A[1] - D[1]) < Math.abs(B[1] - C[1])) { face(A, C, D, q); face(A, D, B, q + .5); } else { face(A, C, B, q); face(B, C, D, q + .5); } }
  await respire(); for (const [m, [P, C]] of Object.entries(R)) { await respire(); const g = geo(P); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); poser(k, m, g); }
}
/* Une cascade prise par la glace, entre deux volées de marches */
export async function cascadeGelee(k) {
  const r = hasard(27); await respire(); for (let i = 0; i < 17; i++) { await respire(); const x = 13.35 + (i % 9) * .13 + r(-.04, .04), P = [], z1 = r(-3.55, -3.3); for (let j = 0; j <= 7; j++) { await respire(); const z = mix(-4.0, z1, (j / 7) ** 1.0), y = montagne(x, z); P.push([x + .03 * sin(j * 2 + i), y + .05 + .05 * r(), z + .06 + .1 * j / 7]); } const f = P.at(-1); P.push([f[0], f[1] - r(.2, .55), f[2] + .04]); tronc(k, ['#7fc3ea', '#5fa8dc', '#a5dbf4'][i % 3], P, r(.09, .14), .02, { n: 14, cotes: 6, matiere: 'cristal' }); }
}
/* Les marches : de vraies dalles, une rampe de pierres du côté du vide, une lanterne ou un cairn à chaque tournant */
export async function escalierDuVent(k) {
  const n = allege() ? 62 : 84, r = hasard(9); k.varie = .1; await respire(); for (let i = 0; i < n; i++) { await respire(); const q = (i + .5) / n, [x, z, a] = surEscalier(q), y = altEscalier(q); k.boite('pierre', i % 3 ? '#b4bac6' : '#a2a9b8', .8, .24, .3, x, y - .14, z, a + r(-.05, .05)); if (y > 1 && i % 2 === 0) { const s = z > -3.6 || i > 60 ? 1 : 1, p = Math.cos(a), t = -Math.sin(a), v = (p * (x - MONT[0]) + t * (z - MONT[1])) > 0 ? 1 : -1; caillou(k, 'pierre', '#98a2b6', r(.13, .19), x + p * v * .46 * s, y + .06, z + t * v * .46 * s, i, { sy: 1.1 }); } }
  k.varie = .05; await respire(); for (const [q, t] of [[.06, 0], [.19, 1], [.34, 0], [.45, 1], [.58, 0], [.7, 1], [.82, 0], [.92, 1]]) { await respire(); const [x, z, a] = surEscalier(q), y = altEscalier(q), p = Math.cos(a), u = -Math.sin(a), v = (p * (x - MONT[0]) + u * (z - MONT[1])) > 0 ? 1 : -1, X = x + p * v * .55, Z = z + u * v * .55; t ? cairn(k, X, y - .05, Z, .9) : lanterneDePierre(k, X, y - .05, Z); }
}
export function cairn(k, x, y, z, s = 1) { for (let i = 0; i < 5; i++) k.boule('galet', ['#a9b0be', '#8d96a8', '#bcb4a8'][i % 3], (.2 - .032 * i) * s, x + .02 * sin(i * 3), y + (.08 + .165 * i - .011 * i * i) * s, z + .02 * cos(i * 4), { n: 8, sy: .52, ry: i }); }
export function lanterneDePierre(k, x, y, z, s = 1) { k.dans(x, y, z, .3, s, () => { k.cyl('pierre', N.granit2, .1, .15, .5, 6, 0, 0, 0); k.cyl('pierre', N.granit, .19, .15, .09, 6, 0, .5, 0); const e = k.eclat; k.eclat = 1.6; k.cyl('lumineux', '#ffb04a', .085, .085, .17, 6, 0, .59, 0); k.eclat = e; for (let i = 0; i < 3; i++) k.cyl('pierre', N.granit2, .025, .025, .18, 5, cos(i * 2.09) * .12, .59, sin(i * 2.09) * .12); k.cone('pierre', N.granit2, .24, .17, 6, 0, .77, 0); k.boule('neige', N.neige, .13, 0, .87, 0, { n: 7, sy: .5 }); }); }
/* Le refuge : une tour ronde de granit, un toit de bardeaux et une petite terrasse. Repère du sommet */
export function refuge(k) {
  k.cyl('pierre', N.granit2, 1.25, 1.4, .4, 14, 0, -.32, 0); k.dans(-.1, .06, -.35, 0, 1, () => {
    k.tour('pierre', N.granit, [[.78, 0], [.74, .2], [.68, .24], [.64, 1.25], [.72, 1.32], [.72, 1.42]], 18); k.cone('ardoise', '#5d6d92', .98, 1.0, 18, 0, 1.38, 0); k.cone('neige', N.neige, .62, .62, 14, 0, 1.8, 0); k.cyl('bois', N.boisF, .03, .04, .5, 6, 0, 2.3, 0); flocon(k, 'metal', N.or, .19, 0, 2.86, 0, .03);
    const e = k.eclat; k.eclat = 1.4; for (const a of [0, -1.15, 1.15]) k.dans(sin(a) * .67, .52, cos(a) * .67, a, 1, () => { if (!a) return; k.plaque('lumineux', '#ffb850', [[-.1, 0], [.1, 0], [.1, .22], [0, .34], [-.1, .22]], .03); k.boite('bois', N.boisF, .3, .05, .08, 0, -.05, .01); barre(k, 'bois', N.boisF, [-.12, 0, .02], [-.12, .24, .02], .04); barre(k, 'bois', N.boisF, [.12, 0, .02], [.12, .24, .02], .04); }); k.eclat = e;
    k.dans(0, 0, .7, 0, 1, () => { k.plaque('planches', N.boisR, [[-.19, 0], [.19, 0], [.19, .5], [.1, .66], [-.1, .66], [-.19, .5]], .06, 0, .02, .01); k.tube('bois', N.boisF, [[-.23, 0, .02], [-.23, .5, .02], [-.1, .71, .02], [.1, .71, .02], [.23, .5, .02], [.23, 0, .02]], .04, 20, 6); k.boule('metal', N.or, .025, .1, .32, .06, { n: 6 }); });
  });
  for (let i = 0; i < 9; i++) { const a = PI * (.02 + .3 * i / 8) - .55; k.boite('bois', N.boisR, .06, .38, .06, cos(a) * 1.22, .06, sin(a) * 1.22); }
}
