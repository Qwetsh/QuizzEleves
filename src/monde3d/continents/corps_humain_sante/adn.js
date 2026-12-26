/* LE BELVÉDÈRE DE L'ADN : double hélice DROITE (les brins de devant montent vers la droite), 10,5 paires de bases par tour, un grand et un petit sillon,
   et les proportions de la vraie molécule : un tour (3,4 nm) mesure 1,7 fois le diamètre (2 nm).
   Deux couples : adénine (corail) – thymine (jaune), tenues par 2 liaisons ; guanine (turquoise) – cytosine (violet), par 3. A et G, plus grosses, sont plus longues.
   Chaque paire est une marche ; en haut, un petit belvédère. */
import { Kit, C, vif, tore, colonne, balustradeArc, toitCone, tourne, marches, barre, bonhomme, pot, THREE, PI, sin, cos, eaux2 } from './communs.js';
import { tuyau, poser } from './sculpt.js';
const R = 1.02, N = 17, PAR = 10.5, H = 5.3, PETIT = 2.5, B = { A: '#e2574a', T: '#f2c044', G: '#2fa39c', C: '#8f7ad8' }, SUITE = 'ATGCCATTGACGTACGGATCA', PAIRE = { A: 'T', T: 'A', G: 'C', C: 'G' };
const ang = i => i / PAR * 2 * PI - .5, brin = (a, y, r = R) => [r * sin(a), y, r * cos(a)]; // sin, y, cos : hélice droite
export function belvedere(k, G, x, y, z) {
  const Y0 = .62, haut = i => Y0 + i / (N - 1) * H;
  k.dans(x, y, z, 0, 1, () => {
    vif(k, 'pierre', C.soub, [[2.35, -.7], [2.3, .2]], 48); vif(k, 'lisse', C.clair, [[2.3, .2], [2.38, .23], [2.38, .31], [2, .31]], 48); vif(k, 'lisse', C.clair, [[2.02, .31], [2.02, .5], [2.2, .5], [2.2, .31]], 48); vif(k, 'pierre', C.pierre, [[1.22, .1], [1.18, .6]], 32); vif(k, 'lisse', C.clair, [[1.18, .56], [1.26, .58], [1.26, .66], [0, .66]], 32);
    for (let i = 0; i < N; i++) { const a = ang(i), b = a + PETIT, h = haut(i), p = brin(a, h), q = brin(b, h), s = SUITE[i], c = PAIRE[s], long = 'AG'.includes(s) ? .56 : .44, d = [q[0] - p[0], 0, q[2] - p[2]], l = Math.hypot(d[0], d[2]), ry = Math.atan2(-d[2], d[0]), m = 1 - .1 / l;
      const mor = (u0, u1, col) => k.dans(p[0] + d[0] * (u0 + u1) / 2, h, p[2] + d[2] * (u0 + u1) / 2, ry, 1, () => { k.boite('lisse', col, l * (u1 - u0), .11, .34, 0, -.055, 0); }); mor(.03, long - .035, B[s]); mor(long + .035, .97, B[c]);
      const n = 'AT'.includes(s) ? 2 : 3; for (let j = 0; j < n; j++) k.dans(p[0] + d[0] * long, h, p[2] + d[2] * long, ry, 1, () => k.boite('lisse', '#fffaf0', l * .1, .05, .05, 0, -.03, (j - (n - 1) / 2) * .11));
      for (const [A, o] of [[a, 0], [b, 1]]) { k.boule('lisse', o ? '#f2c4ae' : '#f6ead2', .15, ...brin(A, h), { n: 9 }); } }
    for (const o of [0, 1]) { const pts = []; for (let i = -6; i <= (N - 1) * 4 + 2; i++) { const u = i / 4; pts.push(brin(ang(u) + o * PETIT, haut(u))); } poser(k, 'lisse', tuyau(pts, .1, { n: 120, rad: 7 }), {}, o ? '#eeb9a2' : '#f1e3c6');
      }
    // belvédère
    const Yb = haut(N - 1) + .28; vif(k, 'lisse', C.clair, [[0, Yb - .12], [1.36, Yb - .12], [1.5, Yb - .02], [1.55, Yb + .06], [1.55, Yb + .14], [0, Yb + .14]], 36); vif(k, 'lisse', C.corail, [[1.38, Yb - .1], [1.5, Yb - .03]], 36); balustradeArc(k, 1.42, -PI + .25, PI - .25, Yb + .14, { h: .38, plots: 4, pas: .28 });
    tourne(6, a => colonne(k, sin(a) * 1.12, Yb + .14, cos(a) * 1.12, 1.25, .06), PI / 6); vif(k, 'lisse', C.clair, [[1.02, Yb + 1.36], [1.24, Yb + 1.36], [1.28, Yb + 1.48], [0, Yb + 1.48]], 36); toitCone(k, 1.36, .85, 0, Yb + 1.48, 0, { n: 32 }); bonhomme(k, .45, Yb + .14, .75, .4, { haut: C.turqF, bras: [1.9, .3], cheveux: '#c98a3a' });
    k.dans(0, 0, 2.02, 0, 1, () => marches(k, 1.1, 1.4, .34, .5, 2)); k.boite('lisse', C.clair, .9, .08, 1.2, 0, .5, 1.5);
  });
  const e = new Kit(3); anneauEau(e, 1.0, 2.04, .4); const g = eaux2(e); g.position.set(x, y, z); G.add(g);
  const kl = new Kit(5); kl.eclat = 2.2; kl.boule('lumineux', '#fff0c0', .075, 0, 0, 0, { n: 8 }); const L = [0, 1, 2, 3].map(() => { const o = new THREE.Group(); return o; }); const m = kl.groupe({ ombre: false }).children[0]; L.forEach(o => { o.add(m.clone()); G.add(o); });
  return t => L.forEach((o, i) => { const u = (t * .07 + (i >> 1) / 2) % 1, p = brin(ang(u * (N - 1)) + (i % 2) * PETIT, haut(u * (N - 1)) + .12, R + .1); o.position.set(x + p[0], y + p[1], z + p[2]); });
}
export const anneauEau = (k, ri, re, y, c = C.turq) => k.add('bassin', new THREE.RingGeometry(ri, re, 40, 3).rotateX(-PI / 2), c, { y });
