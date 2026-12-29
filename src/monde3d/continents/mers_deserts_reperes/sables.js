/* LE SABLE QUI BOUGE : rides du vent sur le dos de la grande dune, langues de sable et grains qui coulent sur la face raide. */
import { THREE, Kit, hasard, mix, lisse, allege, finir, sin, abs, max, min, PI } from './communs.js';
import { crete, dehors, dune, DUNE, hCrete } from './plan.js';
import { respire } from '../../socle/respire.js';
/* Rides : petites crêtes en travers du vent. face au vent claire, revers sombre. */
export async function ridesDuVent(k, H) {
  const pas = allege() ? .5 : .3; await respire(); for (let i = 0; i < 21; i++) { await respire(); const u0 = -.62 - i * .335; for (const [m, c] of [[-1, '#e6a850'], [1, '#c08038']]) { await respire(); const T3 = []; let p0 = null; for (let v = -3.2; v <= 5; v += pas) {
    const u = u0 + .13 * sin(v * 1.7 + i * .35) + .06 * sin(v * 3.9 + i * 1.3), [x, z] = dehors(crete(v) + u, v), e = max(0, min(1, 1.2 * sin(v * 1.35 + i * 2.4) + .8)) * lisse(.6, 1.2, dune(x, z)), l = m * (.04 + .075 * e), [X, Z] = dehors(crete(v) + u + l, v), p = e < .08 ? null : [[x, H(x, z) + .05 * e, z], [X, H(X, Z) - .012, Z]];
    if (p && p0) { const [a, b] = p0, [c1, d] = p; T3.push(...(m > 0 ? [...a, ...c1, ...b, ...b, ...c1, ...d] : [...a, ...b, ...c1, ...b, ...d, ...c1])); } p0 = p; } if (!T3.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T3, 3)); k.add('neige', g, c); } }
}
const LANGUES = [-2.0, -1.1, -.25, .6, 1.45, 2.3, 3.1, 3.8];
const chute = (v, H) => { const l = hCrete(v) / .57, w = v * 1.0; return Array.from({ length: 8 }, (_, i) => { const [x, z] = dehors(crete(v) + .22 + l * .86 * i / 7, w + .05 * sin(i + v * 3)); return [x, H(x, z), z]; }); };
/* Langues de sable frais, plus claires : étroites en haut, étalées en bas, bombées au milieu, posées sur la pente */
export async function coulees(k, H) { await respire(); LANGUES.forEach((v, i) => { const P = chute(v, H).slice(0, 6 + i % 3), n = P.length - 1, T3 = [], C = P.map(([x, , z], j) => { const u = j / n, w = (.05 + .24 * u ** 1.3) * (u > .95 ? .6 : 1); return [-1, 0, 1].map(q => { const X = x + .12 * abs(q) * -u, Z = z + q * w; return [X, H(X, Z) + (q ? -.012 : .035 + .03 * u), Z]; }); }); for (let j = 0; j < n; j++) for (const q of [0, 1]) { const a = C[j][q], b = C[j][q + 1], c = C[j + 1][q], d = C[j + 1][q + 1]; T3.push(...a, ...b, ...c, ...b, ...d, ...c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T3, 3)); k.add('neige', g, i % 2 ? '#eab45c' : '#e6ac54'); }); }
/* Grains qui roulent sans fin du haut vers le bas */
export function grains(G, H) {
  const n = allege() ? 40 : 110, r = hasard(17), q = new Kit(5); q.boite('lisse', '#f6cb7e', 1, 1, 1, 0, -.5, 0); const s = finir(q).children[0], o = new THREE.InstancedMesh(s.geometry, s.material, n), O = new THREE.Object3D(); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.userData.vif = true; o.name = 'grains'; G.add(o);
  const S = Array.from({ length: n }, (_, i) => ({ P: chute(LANGUES[i % LANGUES.length] + r(-.14, .14), H), v: r(.09, .16), p: r(0, 1), e: r(.016, .034) }));
  return t => { S.forEach(({ P, v, p, e }, i) => { const u = (t * v + p) % 1, w = u * .88 * 7, j = Math.min(6, w | 0), f = w - j, a = P[j], b = P[j + 1]; O.position.set(mix(a[0], b[0], f), mix(a[1], b[1], f) + .03 + .03 * abs(sin(u * 40)), mix(a[2], b[2], f)); O.rotation.set(t * 3 + i, i, 0); O.scale.setScalar(e * min(1, 8 * u, 6 * (1 - u))); O.updateMatrix(); o.setMatrixAt(i, O.matrix); }); o.instanceMatrix.needsUpdate = true; };
}
