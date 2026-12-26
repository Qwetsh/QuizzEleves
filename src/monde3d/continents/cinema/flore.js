/* MASSIFS : fleurs serrées le long de rubans courbes, semées sur le relief. Trois formes, une seule matière par forme. */
import { THREE, Kit, hasard, allege, PI, TAU, sin, cos, bx, perle, barre } from './communs.js';
import { semer } from '../../socle/index.js';
import { respire } from '../../socle/respire.js';
const G = new THREE.IcosahedronGeometry(1, 0), grain = (k, c, r, x, y, z, sy = 1) => k.add('lisse', G, c, { x, y, z, sx: r, sy: r * sy, sz: r });
const formes = [
  k => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; grain(k, '#ffffff', .056, cos(a) * .064, .27, sin(a) * .064, .4); } grain(k, '#c98a2a', .036, 0, .285, 0); },
  k => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.cone('lisse', '#ffffff', .042, .13, 4, cos(a) * .026, .24, sin(a) * .026, { rx: sin(a) * .25, rz: -cos(a) * .25 }); } },
  k => { for (let j = 0; j < 7; j++) grain(k, '#ffffff', .046 - .004 * j, .012 * cos(j * 2.4), .16 + j * .042, .012 * sin(j * 2.4)); }];
export async function massifs(ile, R, C) {
  await respire(); const r = hasard(31), T = [[], [], []], V = [], d = allege() ? 5 : 9; await respire(); for (const [P, w0, c] of R) { await respire(); const cv = new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x, 0, z))), l = cv.getLength(), n = Math.round(l * w0 * d * 3.4); for (let i = 0; i < n; i++) { await respire(); const u = r(), v = r(-1, 1), w = w0 * (.4 + .6 * sin(PI * Math.min(1, .08 + u * .92))), p = cv.getPointAt(u), t = cv.getTangentAt(u), x = p.x - t.z * v * w, z = p.z + t.x * v * w; if (!ile.libre(x, z, .08) || ile.route.dist(x, z) < 1.3 || ile.dedans(x, z) < .012) continue; const q = Math.abs(v) > .72 ? 1 : 0, L = C[c]; T[(c + q) % 3].push({ x, z, y: ile.hauteur(x, z) - .02, s: r(.85, 1.35), ry: r(0, 6), rx: r(-.15, .15), rz: r(-.15, .15), c: L[q ? 1 : r() < .8 ? 0 : 2] }); if (i % 3 === 0) V.push({ x, z, y: ile.hauteur(x, z) - .02, s: r(.8, 1.3), ry: r(0, 6) }); } }
  await respire(); formes.forEach((f, i) => { const k = new Kit(9 + i); k.varie = .06; f(k); semer(ile, k.groupe({ ombre: false }), T[i], { ombre: false }); }); const k = new Kit(12); await respire(); for (let i = 0; i < 6; i++) { await respire(); const a = i / 6 * TAU; k.add('feuille', new THREE.ConeGeometry(.035, .24, 3).translate(0, .12, 0), i % 2 ? '#6d8f3a' : '#56783a', { x: cos(a) * .05, z: sin(a) * .05, rx: sin(a) * .5, rz: -cos(a) * .5 }); } await respire(); semer(ile, k.groupe({ ombre: false }), V, { ombre: false });
}
