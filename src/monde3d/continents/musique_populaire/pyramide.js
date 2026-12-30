/* LA PYRAMIDE : deux robots casqués, l'un d'or, l'autre d'argent, gantés et vêtus de cuir noir, aux machines devant une pyramide de triangles lumineux
   qui change de couleurs en mesure. Repère : pied de la pyramide, le joueur est en +z. */
import { THREE, M, TOUT, mat, coul, geo, perche, enceinte, plan, lisse, PI, TAU, sin, cos, abs, max, min } from './communs.js';
import { musicien } from './corps.js';
import { tous } from './rock.js';
const N = 6, A = .56, HR = .5, PENTE = .2, Z0 = -.55, at = (x, y, dz = 0) => [x, y, Z0 - y * PENTE + dz]; // N rangs de triangles de côté A, hauts de HR ; la face penche en arrière
export function pyramide(k) {
  k.boite('planches', '#3a3350', N * A + .9, .14, 2.1, 0, -.02, -.1); const S = [0, N * HR + .04], G = [-N * A / 2 - .05, -.02], D = [N * A / 2 + .05, -.02];
  /* armature : les trois arêtes, deux jambes de force */
  for (const [a, b] of [[G, S], [D, S], [G, D]]) perche(k, '#2b2540', at(a[0], a[1] + .14, -.05), at(b[0], b[1] + .14, -.05), .045, .045, 'metal', 6); for (const v of [-1, 1]) perche(k, '#2b2540', at(0, S[1] + .1, -.06), [v * .9, .12, -1.05], .035, .035, 'metal', 5);
  k.add('lisse', geo([...at(G[0], .14, -.03), ...at(D[0], .14, -.03), ...at(0, S[1] + .14, -.03)]), '#16121f');
  /* pupitre des robots : deux platines, table de mélange, bandeau de voyants */
  k.boite('lisse', '#16121f', 1.7, .2, 1.0, 0, .12, .28); k.boite('lisse', '#16121f', 1.5, .62, .42, 0, .32, .62); k.boite('lumineux', '#ff2d4a', 1.5, .05, .02, 0, .82, .835); k.boite('lumineux', '#3a8bff', 1.5, .05, .02, 0, .5, .835);
  for (const v of [-1, 1]) { k.cyl('lisse', '#2b2540', .19, .19, .03, 20, v * .45, .94, .6); k.cyl('metal', '#d9dde8', .06, .06, .035, 10, v * .45, .94, .6); } k.boite('lisse', '#3a3454', .28, .04, .36, 0, .94, .6); for (let i = 0; i < 4; i++) k.cyl('lumineux', ['#ff2d4a', '#ffd23a', '#3a8bff', '#fbf7ee'][i], .016, .016, .02, 6, -.09 + i * .06, .98, .6);
  for (const v of [-1, 1]) enceinte(k, .62, 1.0, .5, v * (N * A / 2 + .2), .12, .35, v * -.35, { c: '#16121f', hp: [[0, .3, .36], [0, .74, .2]] });
}
export function vie(k) {
  /* les triangles : pointe en haut ou en bas, un seul dessin tourné */
  const T = []; for (let j = 0; j < N; j++) { const n = 2 * (N - j) - 1, x0 = -(N - j) * A / 2; for (let i = 0; i < n; i++) T.push({ x: x0 + (i + 1) * A / 2, y: .14 + (j + .5) * HR, bas: i % 2, i, j, n }); }
  const g = geo([-.5, -.5, 0, .5, -.5, 0, 0, .5, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1]); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(9).fill(1), 3));
  const o = new THREE.InstancedMesh(g, mat('lumineux'), T.length), O = new THREE.Object3D(), c = new THREE.Color(), P = ['#ff2d4a', '#fff1d8', '#3a8bff', '#ffd23a', '#ff3ea5', '#35e0c8'].map(q => coul(q).multiplyScalar(1.5)), noir = coul('#2a1438'), k0 = k.M.at(-1).clone();
  T.forEach((t, i) => { O.position.set(...at(t.x, t.y)); O.rotation.set(-Math.atan(PENTE), 0, t.bas ? PI : 0); O.scale.set(A * .86, HR * .86, 1); O.updateMatrix(); o.setMatrixAt(i, O.matrix.premultiply(k0)); }); o.frustumCulled = false; o.userData.vif = true; o.name = 'pyramide';
  const robot = (x, cv, ph, bat) => musicien(k, x, .32, .2, x < 0 ? .12 : -.12, { s: 1.32, coiffe: 'robot', couvre: cv, haut: '#17131f', bas: '#17131f', chauss: '#17131f', manches: true, mains: { d: cv, g: cv }, md: [-.16, .47, .22], mg: [.15, .47, .22], ...(bat ? { md: [-.2, .84, .08] } : {}),
    tient: q => { q.boite('lisse', cv, .09, .012, .02, 0, .5, .088); q.boite('lisse', cv, .06, .012, .02, 0, .47, .088); } }, { danse: .09, vit: 4.2, ph, saut: .012, ...(bat ? { battre: { d: [4.2, .5, ph] } } : {}) });
  const L = [robot(-.36, '#f0b53a', 0, true), robot(.36, '#d6dbe8', PI, false)], G = tous(L); G.add(o);
  const maj = t => { const b = .5 + .5 * max(0, sin(t * 4.2)) ** 2, mode = Math.floor(t / 7) % 3; T.forEach((q, i) => { let v, f; if (mode === 0) { v = Math.floor(q.j + abs(q.i - (q.n - 1) / 2) * .5 - t * 2.1); f = 1; } else if (mode === 1) { v = Math.floor(q.x * 1.8 + t * 2.4); f = (q.j + Math.floor(t * 2.1)) % 2 ? 1 : .25; } else { v = q.j % 2 ? 0 : 2; f = sin(t * 4.2 + q.x * 3 + q.j) > 0 ? 1 : .18; } o.setColorAt(i, c.copy(noir).lerp(P[((v % 6) + 6) % 6], f * (.55 + .45 * b))); }); o.instanceColor.needsUpdate = true; }; maj(0);
  return { groupe: G, maj(t) { maj(t); for (const q of L) q.maj(t); } };
}
