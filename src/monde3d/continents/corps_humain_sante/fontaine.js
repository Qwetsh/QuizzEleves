/* LA FONTAINE DU CŒUR et la rivière aux globules rouges. Cœur droit en bleu (sang pauvre en dioxygène), cœur gauche en rouge (sang riche), par convention.
   L'eau jaillit par les artères seulement : aorte (jets rosés) et artères pulmonaires (jets bleutés), puisque le sang quitte le cœur par elles. */
import { Kit, C, vif, tore, tourne, buis, pot, eaux2, THREE, PI, sin, cos } from './communs.js';
import { coeur, TEINTES, battement } from './coeur.js';
import { tuyau, poser } from './sculpt.js';
import { hasard, semer, allege } from '../../socle/index.js';
export function fontaine(k, G, x, y, z) {
  const S = .66, HY = 1.42;
  k.dans(x, y, z, 0, 1, () => {
    vif(k, 'pierre', C.soub, [[2.12, -.6], [2.1, .1], [2, .14], [2, .42]], 48); vif(k, 'lisse', C.clair, [[1.98, .4], [2.12, .42], [2.12, .52], [1.78, .52], [1.78, .1], [0, .1]], 48); tourne(16, a => k.boite('lisse', C.corail, .3, .12, .05, sin(a) * 2.0, .2, cos(a) * 2.0, a));
    k.tour('lisse', C.clair, [[.62, .1], [.6, .2], [.42, .26], [.34, .36], [.36, .46], [.55, .56], [.58, .62], [0, .62]], 24); tore(k, 'metal', C.or, .56, .035, 0, .6, 0, { rx: PI / 2 });
  });
  const c = coeur({ pas: .057, c: TEINTES.ecole, ombre: false }); c.groupe.scale.setScalar(S); c.groupe.position.set(x - .05, y + HY, z); { const o = new Kit(1); o.boule('lisse', '#c8403a', .62, .1, -.1, 0, { n: 10, sy: 1.2 }); const g = o.groupe(); g.children[0].receiveShadow = false; c.groupe.add(g); } G.add(c.groupe);
  const e = new Kit(3); e.add('bassin', new THREE.CircleGeometry(1.8, 48).rotateX(-PI / 2), C.turq, { y: .4 });
  const jet = (A, a, d, h, col, r = .03) => { const [X, Y, Z] = [A[0] * S - .05, A[1] * S + HY, A[2] * S], P = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push([X + sin(a) * d * u, Y + h * 4 * u * (1 - u) * .8 - (Y - .4) * u * u, Z + cos(a) * d * u]); } poser(e, 'jet', tuyau(P, u => r * (1 + 1.1 * u), { n: 18, rad: 7, ferme: false }), {}, col); e.add('jet', new THREE.RingGeometry(.02, .17, 14).rotateX(-PI / 2), '#ffffff', { x: P[8][0], y: .43, z: P[8][2] }); };
  const RO = '#ff9f94', BL = '#8fb8ff'; jet([-.26, 1.82, .02], -.75, 1.15, .22, RO); jet([.02, 1.9, -.08], .1, 1.3, .3, RO); jet([.32, 1.86, -.28], .95, 1.2, .22, RO); jet([-1.04, .86, -.24], -1.65, .85, .12, BL, .036); jet([.97, .98, -.22], 1.65, .9, .12, BL, .036);
  const g = eaux2(e); g.position.set(x, y, z); G.add(g); return c.maj;
}
/* Globule rouge : disque biconcave, profil mesuré d'Evans et Fung (diamètre 7,8 µm ; 2 µm au bord, 0,8 µm au centre) */
export function globule(c = '#d8362f', n = 11, tr = 20) { const k = new Kit(2), Q = 3.91, ep = r => { const u = (r / Q) ** 2; return .5 * Math.sqrt(Math.max(0, 1 - u)) * (.81 + 7.83 * u - 4.39 * u * u); }, P = []; for (let i = 0; i <= n; i++) { const r = Q * sin(i / n * PI / 2); P.push([r, -ep(r)]); } for (let i = n - 1; i >= 0; i--) P.push([P[i][0], -P[i][1]]); P[0][0] = P[P.length - 1][0] = .001; k.varie = 0; k.tour('lisse', c, P.map(p => [p[0] / Q, p[1] / Q]), tr); return k.groupe(); }
/* Quelques globules échoués sur les rives (huit au plus, espacés), les autres dérivent au fil de l'eau */
export function globules(ile, v, G) {
  const r = hasard(12), g = globule('#d8362f', 5, 11), P = []; for (let i = 3; i < v.trace.length - 3; i++) { const [a, b] = [v.trace[i - 1], v.trace[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { if (P.length > 7 || r() < .9 || P.some(p => Math.hypot(p.x - v.trace[i][0], p.z - v.trace[i][1]) < 1.3)) continue; const d = v.largeur * r(.46, .66) * s, x = v.trace[i][0] - (b[1] - a[1]) / l * d, z = v.trace[i][1] + (b[0] - a[0]) / l * d; if (ile.dedans(x, z) < .02 || ile.occupe(x, z, .05)) continue; P.push({ x, z, y: ile.hauteur(x, z) + .035, s: r(.12, .21), rx: r(-.18, .18), rz: r(-.18, .18), c: ['#ffffff', '#ffe6e0', '#f0c8c0'][i % 3] }); } } semer(ile, g, P);
  const G1 = globule('#d8362f', 6, 14), n = allege() ? 14 : 34, m = new THREE.InstancedMesh(G1.children[0].geometry, G1.children[0].material, n), O = new THREE.Object3D(), N = v.trace.length - 1, fin = v.trace.findIndex((p, i) => i > N * .4 && ile.dedans(p[0], p[1]) < .012), F = (fin < 0 ? N : fin) - 1; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.userData.vif = true; G.add(m);
  const L = Array.from({ length: n }, (_, i) => ({ d: i / n, v: r(-.3, .3), s: r(.12, .19), a: r(0, 6) })); return t => { L.forEach((q, i) => { const u = (q.d + t * .035) % 1 * (F - 2) + 2, j = u | 0, f = u - j, a = v.trace[j], b = v.trace[Math.min(N, j + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, w = v.largeur * q.v; O.position.set(a[0] + dx * f - dz / l * w, v.alt(u / N) - .12 + .02 * sin(t * 1.5 + q.a), a[1] + dz * f + dx / l * w); O.rotation.set(.25 * sin(t * .8 + q.a), t * .3 + q.a, .25 * cos(t * .7 + q.a)); O.scale.setScalar(q.s * Math.min(1, (u - 2) * .6, (F - u) * .8 + .15)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; };
}
