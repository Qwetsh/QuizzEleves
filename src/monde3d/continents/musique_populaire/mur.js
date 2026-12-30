/* LE MUR ET LE PRISME : un grand mur de briques blanches resté inachevé, des briques tombées à son pied ; devant, une pochette noire haute comme un homme,
   où un rayon blanc entre dans un triangle et ressort en arc-en-ciel ; au-dessus, un cochon rose gonflable retenu par sa corde.
   Repère : milieu du mur, le joueur est en +z. */
import { THREE, M, TOUT, geo, mobile, perche, hasard, PI, TAU, sin, cos, abs, max, min } from './communs.js';
const LB = .4, HB = .21, RANGS = 10, COLS = 10, ZM = -.78, ARC = ['#ff3b3b', '#ff9a2e', '#ffe23a', '#3ecf5a', '#3a8bff', '#9a5aff'];
/* briques présentes : le haut du mur descend en escalier vers la droite, une brèche s'ouvre à gauche */
const pleine = (i, j) => i < COLS - max(0, j - 4) * 1.1 - (j > 7 ? 1.4 : 0) && !(j >= 7 && i >= 1.2 && i < 3.2 - (9 - j) * .6);
export function mur(k) {
  const r = hasard(17), x0 = -COLS * LB / 2; k.boite('pierre', '#cfc8d6', COLS * LB + .3, .1, .6, 0, -.02, ZM);
  for (let j = 0; j < RANGS; j++) for (let i = 0; i < COLS + (j % 2); i++) { const u = i - (j % 2) * .5; if (!pleine(u, j)) continue; const a = max(0, u), b = min(COLS, u + 1); k.boite('platre', r() < .2 ? '#e6e0e8' : '#f7f4ef', (b - a) * LB - .025, HB - .025, .3, x0 + (a + b) / 2 * LB, .08 + j * HB, ZM, 0, 0, 0); }
  k.boite('platre', '#8f889c', COLS * LB * .98, 4.9 * HB, .2, 0, .08, ZM - .02);
  for (const [x, z, ry, rz] of [[1.75, -.2, .5, 0], [2.15, -.45, -.3, .3], [1.5, .15, 1.2, 0], [-1.15, -.35, .2, .5]]) k.boite('platre', '#f7f4ef', LB - .03, HB - .03, .3, x, .02 + (rz ? .06 : 0), z, ry, 0, rz);
  /* la pochette noire */
  k.dans(-.95, 0, .22, .16, 1, () => { const L = 1.9, y = L / 2 + .14, z = .06, t = .34; k.boite('lisse', '#2b2540', L + .16, .1, .34, 0, 0, 0); k.boite('lisse', '#0b0912', L, L, .1, 0, .09, 0);
    const A = [-t, y - t * .58], B = [t, y - t * .58], C = [0, y + t * 1.15]; for (const [a, b] of [[A, B], [B, C], [C, A]]) perche(k, '#dfeaff', [...a, z], [...b, z], .022, .022, 'lumineux', 5); k.add('lisse', geo([...A, z - .005, ...B, z - .005, ...C, z - .005]), '#1b1830');
    const e = [-t * .55, y + .2], s = [t * .52, y + .26]; k.add('lumineux', geo([-L / 2, y - .06, z, e[0], e[1] - .02, z, e[0], e[1] + .02, z, -L / 2, y - .06, z, e[0], e[1] + .02, z, -L / 2, y - .02, z]), '#ffffff'); k.add('lumineux', geo([e[0], e[1] - .02, z - .002, s[0], s[1] - .1, z - .002, s[0], s[1] + .06, z - .002]), '#aab4d8');
    ARC.forEach((c, i) => { const y0 = s[1] + .06 - i * .027, y1 = y - .02 - i * .075; k.add('lumineux', geo([s[0], y0 - .027, z, L / 2, y1 - .075, z, L / 2, y1, z, s[0], y0 - .027, z, L / 2, y1, z, s[0], y0, z]), c); }); });
}
/* Le cochon gonflable : il flotte et tire doucement sur sa corde */
export function vie(k) {
  const g = mobile(k, .55, 3.75, ZM + .1, q => { const R = '#ff8fb4', R2 = '#ff6f9e'; q.boule('lisse', R, .5, 0, 0, 0, { n: 14, sx: 1.55, sy: 1.0, sz: 1.0 }); q.boule('lisse', R, .34, .78, .12, 0, { n: 11 }); q.cyl('lisse', R2, .13, .15, .16, 10, 1.1, .02, 0, { rz: -PI / 2 }); for (const v of [-1, 1]) { q.boule('lisse', '#7a2a4a', .028, 1.19, .1, v * .055, { n: 5 }); q.boule('lisse', '#2b2540', .035, .98, .28, v * .2, { n: 5 }); q.cone('lisse', R2, .12, .24, 6, .72, .36, v * .2, { rz: -.5, rx: v * .35 }); for (const x of [-.42, .38]) q.cyl('lisse', R, .1, .08, .3, 8, x, -.66, v * .22); }
    q.tube('lisse', R2, [[-.76, .1, 0], [-.92, .22, .06], [-.98, .12, -.04], [-.9, .04, .05], [-1.02, .0, 0]], .03, 12, 5); perche(q, '#fbf2e2', [0, -.48, 0], [.5, -1.85, .0], .012, .012, 'lisse', 4); }, { ry: .35, vif: true, fondre: TOUT });
  const p0 = g.position.clone(); return { groupe: g, maj(t) { g.position.y = p0.y + .1 * sin(t * .7); g.rotation.z = .05 * sin(t * .5); g.rotation.x = .04 * sin(t * .62 + 1); } };
}
