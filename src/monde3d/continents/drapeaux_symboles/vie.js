/* LE VIVANT : arbres placés un à un, réverbères côté fond de la route, réserves (là où l'herbe haute et les cailloux ne doivent pas pousser). */
import { semer, modele } from '../../socle/index.js';
import { reverbere, banc } from './base.js';
import { ATELIER, CITADELLE, PLACE, TOURNOI, CHEMINS, LAC, surColline, zRoute } from './plan.js';
import { respire } from '../../socle/respire.js';
const L = {
  'pin|0': [[-6.6, -9.8, 1.15], [-4.4, -11.4, 1.0], [6.4, -9.9, 1.1], [18.4, -5.4, .9], [-19.4, -2.4, .85], [-7.8, -10.9, .95], [4.9, -11.4, 1.15], [18.9, -3.6, .7], [-18.6, -4.4, .9]],
  'erable|0': [[-5.4, -7.9, .75], [19.6, -1.8, .62], [-20.2, .0, .6], [19.8, 2.9, .5]], 'cypres|0': [[7.2, -10.6, .95], [17.6, -8.2, .85], [17.9, -7.0, .72], [-6.0, -11.6, .8]],
  'bouleau|0': [[-6.9, -7.2, .62], [6.9, -6.6, .62]]
};
export async function arbres(ile) { await respire(); for (const [cle, P] of Object.entries(L)) { await respire(); const [e, v] = cle.split('|'), Q = P.filter(([x, z]) => ile.dedans(x, z) < 0 || true); semer(ile, modele(e, +v), Q.map(([x, z, s], i) => ({ x, z, s, ry: i * 2.1 + +v })), { enfonce: .06 }); for (const [x, z, s] of Q) ile.reserver(x, z, .4 * s); } }
export async function lampes(k, H) { await respire(); for (const x of [-18.6, -8.6, -1.2, 6.2, 16.6]) { await respire(); const z = zRoute(x) - 1.35; reverbere(k, x, H(x, z), z, 1.45, '#2a5a8a'); } await respire(); for (const [x, z, ry] of [[-10.2, -3.35, .1], [2.2, -.35, .0], [-6.4, -.55, .0]]) banc(k, x, H(x, z), z, ry, '#2f7fa8'); }
export async function reserves(ile) {
  const r = (x, z, q) => ile.reserver(x, z, q); await respire(); for (let a = 0; a < 26; a++) { await respire(); const t = a / 26 * 6.283; r(LAC.x + (LAC.rx + .5) * Math.cos(t), LAC.z + (LAC.rz + .5) * Math.sin(t), .85); } await respire(); r(LAC.x, LAC.z, 3); r(-9.8, 6.7, 2.4); r(-4.2, 6.7, 2.4);
  await respire(); for (let x = -19; x < -6; x += 1.3) for (let z = -11; z < -.8; z += 1.3) if (surColline(x, z) < 1.18) r(x, z, .9);
  await respire(); for (let x = -5; x < 9; x += 1.3) for (let z = -9.4; z < -3.6; z += 1.3) if (x > ATELIER[0] - 5 && !(x > 5.5 && z < -6.4)) r(x, z, .9); await respire(); for (let x = 7.8; x < 17.6; x += 1.4) for (let z = -10.4; z < -3.4; z += 1.4) if (x > CITADELLE[0] - 5) r(x, z, 1.0); r(7.4, -4, 1.2);
  await respire(); r(PLACE[0], PLACE[1], 3.4); r(3.0, 10.8, 1.6); await respire(); for (let x = 8.8; x < 19.6; x += 1.2) for (const z of [2.6, 4.2, 5.4]) r(x, z, .95); r(13.9, 6.4, 1); r(18.1, 6.2, 1.0);
  await respire(); for (const [x, z, q] of [[-12.9, 8.6, 1.3], [-16, 6.1, 1.5], [-18, 7, 1.1], [-3.3, 12, 1.5], [-1.6, 12.2, .8], [-3.4, 13, .9], [-5.7, 12.35, 1.1], [9.6, -2.0, .8], [11, -1.8, .7], [8.6, 5.4, .9], [10.7, 9.3, 1.2], [12.7, 10.7, 1.1], [15.7, 8.6, 1.2], [13.2, 8, 1.1], [-1.15, 5.3, 1.1], [-11.6, 10.3, .5], [-10, 9.7, .5], [TOURNOI[0], TOURNOI[1], 1]]) r(x, z, q);
  await respire(); for (const { p, l } of CHEMINS) for (const q of p) r(q[0], q[1], l * .5 + .1);
}
