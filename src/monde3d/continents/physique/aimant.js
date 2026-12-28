/* L'AIMANT EN FER À CHEVAL et sa limaille : chaque grain suit le champ de deux pôles (calculé), du nord (rouge) au sud (bleu). */
import { L } from './plan.js';
import { THREE, C, Kit, rev, tige, hasard, coul, allege, PI, sin, cos, hypot, atan2 } from './communs.js';
const A = .98, E = .82, R1 = A + E / 2, R0 = A - E / 2, JAMBE = 1.08, DISQUE = 2.72;
export const champ = (x, z) => { const a = x + A, b = x - A, p = hypot(a, z) ** 3 + .02, q = hypot(b, z) ** 3 + .02, u = a / p - b / q, v = z / p - z / q, l = hypot(u, v) || 1; return [u / l, v / l, l]; };
/* Lignes de champ dans le plan du sol, suivies pas à pas depuis le pôle nord */
function lignes(n) { const S = []; for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * PI, P = []; let x = -A + cos(a) * .3, z = sin(a) * .3, sorti = false; for (let j = 0; j < 400; j++) { P.push([x, z]); let [u, v] = champ(x, z); const [u2, v2] = champ(x + u * .02, z + v * .02); x += u2 * .04; z += v2 * .04; if (hypot(x, z) > DISQUE) { sorti = true; break; } if (hypot(x - A, z) < .3) break; } S.push(P); if (sorti) S.push(P.map(([a, b]) => [-a, b])); } return S; }
const sousPied = (x, z) => Math.abs(Math.abs(x) - A) < E / 2 + .03 && Math.abs(z) < E / 2 + .03;
export function aimant(k, H) {
  const [x, z] = L.aimant, y = H(x, z) + .06; k.pousse(x, y, z); k.varie = .02;
  const ar = (R, s) => Array.from({ length: 15 }, (_, i) => { const a = PI / 2 + s * i / 14 * PI / 2; return [cos(a) * R, JAMBE + sin(a) * R]; }), moitie = s => [...ar(R1, s), [-s * R1, .3], [-s * R0, .3], ...ar(R0, s).reverse()]; // s = 1 : moitié gauche
  for (const [s, c] of [[1, C.rouge], [-1, C.bleu]]) { k.plaque('lisse', c, moitie(s), E - .1, 0, 0, 0, { bord: .05 }); k.boite('metal', C.acierC, E, .34, E, -s * A, 0, 0); } k.boite('metal', C.acierC, .09, E + .06, E + .06, 0, JAMBE + A - E / 2 - .03, 0);
  /* lettres des pôles : N et S */
  k.dans(-A, .72, E / 2 + .02, 0, 1, () => { for (const s of [-1, 1]) k.boite('lisse', C.blanc, .085, .46, .03, s * .14, 0, 0); k.plaque('lisse', C.blanc, [[-.18, .46], [-.08, .46], [.18, 0], [.08, 0]], .03); });
  k.dans(A, .72, E / 2 + .02, 0, 1, () => k.tube('lisse', C.blanc, [[.15, .37, 0], [.08, .44, 0], [-.07, .43, 0], [-.14, .33, 0], [-.05, .25, 0], [.07, .2, 0], [.14, .11, 0], [.06, .02, 0], [-.08, .02, 0], [-.15, .09, 0]], .042, 30, 6));
  limaille(k); /* petites boussoles posées sur le bord : la pointe rouge suit le champ */
  for (const a of [.35, 1.0, 2.14, 2.79, 3.9, 5.5]) { const X = cos(a) * (DISQUE - .06), Z = sin(a) * (DISQUE - .06); boussole(k, X, Z, .2); }
  k.tire();
}
function boussole(k, X, Z, r) { const [u, v] = champ(X, Z); k.pousse(X, 0, Z); rev(k, 'metal', C.laiton, [[r * 1.05, 0], [r * 1.1, .09], [r * .92, .1], [r * .9, .07], [0, .07]], 18); k.cyl('lisse', C.blanc, r * .88, r * .88, .012, 18, 0, .068, 0); k.pousse(0, .1, 0, atan2(-v, u)); aiguille(k, r); k.tire(); k.tire(); }
const aiguille = (k, r) => { for (const [s, c] of [[1, C.rouge], [-1, C.acierC]]) { const P = [[0, .012, -r * .2], [0, .012, r * .2], [s * r * .8, .004, 0]]; if (s < 0) P.reverse(); k.add('lisse', new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)), c); } k.boule('metal', C.laiton, r * .1, 0, .015, 0, { n: 6 }); };
/* Limaille : éclats fins le long des lignes, touffes dressées au pied des pôles, poussière éparse */
function limaille(k) {
  const r = hasard(12), P = [], K = [], c = coul('#2a2d38'), grain = (x, z, a, l, w, y = .012) => { const u = cos(a), v = sin(a), q = [[x - u * l, z - v * l], [x - v * w, z + u * w], [x + u * l, z + v * l], [x + v * w, z - u * w]], t = r(.7, 1.5); for (const [i, h] of [[0, 0], [1, .5], [2, 0], [0, 0], [2, 0], [3, .5]]) { P.push(q[i][0], y + h * .02, q[i][1]); K.push(c.r * t, c.g * t, c.b * t); } };
  const S = lignes(allege() ? 26 : 38); for (const L of S) { let d = 0, lim = r(0, .09); for (let i = 1; i < L.length; i++) { d += .04; if (d < lim) continue; d = 0; lim = r(.085, .15); const [x, z] = L[i]; if (sousPied(x, z)) continue; const [u, v] = champ(x, z), a = atan2(v, u); for (const w of [0, 1]) grain(x + r(-.018, .018), z + r(-.018, .018), a + r(-.12, .12), r(.05, .085), r(.011, .019)); } }
  for (let i = 0; i < (allege() ? 260 : 620); i++) { const a = r(0, 6.283), q = DISQUE * Math.sqrt(r()), x = cos(a) * q, z = sin(a) * q; if (sousPied(x, z)) continue; const [u, v] = champ(x, z); grain(x, z, atan2(v, u) + r(-.25, .25), r(.025, .05), .009); }
  const o = k.lots.lisse ||= { p: [], n: [], c: [] }, M = k.M.at(-1), v = new THREE.Vector3(); for (let i = 0; i < P.length; i += 3) { v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(M); o.p.push(v.x, v.y, v.z); o.n.push(0, 1, 0); o.c.push(K[i], K[i + 1], K[i + 2]); }
  for (const s of [-1, 1]) for (let i = 0; i < 64; i++) { const f = i % 4, t = r(-.5, .5) * E, d = E / 2 + r(.01, .05), [X, Z, nx, nz] = f === 0 ? [t, d, 0, 1] : f === 1 ? [t, -d, 0, -1] : f === 2 ? [d, t, 1, 0] : [-d, t, -1, 0], y = r(.02, .2), l = r(.1, .22); tige(k, 'lisse', '#2f3340', [s * A + X, y, Z], [s * A + X + nx * l + r(-.05, .05), y + l * r(.0, .5), Z + nz * l + r(-.05, .05)], .016, .003, 4); }
}
/* La grande boussole fait le tour du disque sur son rail : l'aiguille tourne avec le champ */
export function rondeBoussole(ile) {
  const k = new Kit(5).fondre({ metal: 'lisse' }), a = new Kit(6), [x, z] = L.aimant, y = ile.hauteur(x, z) + .1, R = 2.92; rev(k, 'lisse', C.acierF, [[.24, .02], [.26, .1], [.2, .12]], 20); rev(k, 'lisse', C.laiton, [[.33, .1], [.36, .24], [.3, .26], [.29, .21], [0, .21]], 26); k.cyl('lisse', C.blanc, .28, .28, .012, 24, 0, .208, 0); for (let i = 0; i < 8; i++) k.boite('lisse', C.noir, .05, .005, .012, cos(i * PI / 4) * .24, .222, sin(i * PI / 4) * .24, -i * PI / 4);
  aiguille(a, .3); const o = k.groupe(), n = a.groupe({ ombre: false }); n.position.y = .245; o.add(n); o.userData.vif = n.userData.vif = true; ile.groupe.add(o); return t => { const w = t * .13 + 1.2, X = cos(w) * R, Z = sin(w) * R, [u, v] = champ(X, Z); o.position.set(x + X, y, z + Z); n.rotation.y = atan2(-v, u) + .05 * sin(t * 2.1); };
}
