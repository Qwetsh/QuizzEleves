/* PARIS : la tour Eiffel (1889), en vraie dentelle de fer, et son esplanade d'arbres taillés. 330 m → 11 unités : 1 m = 0,0333.
   Tous les fers sont une seule poutre répétée (InstancedMesh). */
import { mat } from '../../socle/index.js';
import { THREE, Kit, C, allege, coul, PI, TAU, sin, cos, hypot, max, min, mix, lisse, hach, feuillage, tronc, gens, banc, reverbere, rev, gradins, memoire0, ancre } from './outils.js';
export const HT = 11, Y1 = 1.93, Y2 = 3.86, Y3 = 9.2; // étages à 17,5 %, 35 % et 84 % de la hauteur
const EXT = [[0, 2.08], [.5, 1.77], [1, 1.5], [1.5, 1.27], [1.93, 1.1], [2.6, .885], [3.3, .715], [3.86, .61], [4.6, .5], [5.4, .4], [6.4, .312], [7.8, .234], [9.2, .17]], INT = [[0, 1.26], [1, .9], [1.93, .61], [3.86, .27], [4.6, .13], [5.4, 0], [9.3, 0]];
const val = (T, y) => { for (let i = 0; i + 1 < T.length; i++) if (y <= T[i + 1][0]) return mix(T[i][1], T[i + 1][1], (y - T[i][0]) / (T[i + 1][0] - T[i][0])); return T.at(-1)[1]; };
export const ext = y => val(EXT, y), int = y => val(INT, y);
/* Liste de poutres : [ax, ay, az, bx, by, bz, épaisseur] */
class Fers {
  constructor() { this.L = []; }
  b(a, b, w) { this.L.push([...a, ...b, w]); }
  /* treillis entre deux montants P(t) et Q(t), t de 0 à 1, en n panneaux : croix et traverses */
  treillis(P, Q, n, w, { croix = true, trav = true, fin = false } = {}) { for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, p0 = P(a), p1 = P(b), q0 = Q(a), q1 = Q(b); if (croix) { this.b(p0, q1, w); this.b(q0, p1, w); } if (trav) this.b(p1, q1, w * 1.1); if (fin && !allege()) { const m = (u, v) => u.map((c, j) => (c + v[j]) / 2), h = m(p0, p1), g = m(q0, q1), bas = m(p0, q0), haut = m(p1, q1); for (const [u, v] of [[h, bas], [bas, g], [g, haut], [haut, h]]) this.b(u, v, w * .62); } } }
  maille() {
    const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const o = new THREE.InstancedMesh(g, mat('lisse'), this.L.length), A = new THREE.Vector3(), B = new THREE.Vector3(), q = new THREE.Quaternion(), M = new THREE.Matrix4(), Z = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), c = new THREE.Color(), c0 = coul('#a46d47'), c1 = coul('#d9a87c');
    this.L.forEach((l, i) => { A.set(l[0], l[1], l[2]); B.set(l[3], l[4], l[5]); const n = A.distanceTo(B), y = (l[1] + l[4]) / 2; S.set(l[6], n + l[6] * .6, l[6]); B.sub(A); q.setFromUnitVectors(Z, B.normalize()); A.addScaledVector(B, n / 2); o.setMatrixAt(i, M.compose(A, q, S)); o.setColorAt(i, c.copy(c0).lerp(c1, min(1, y / 9)).multiplyScalar(.88 + .24 * hach(i, 3))); });
    o.castShadow = o.receiveShadow = true; o.name = 'fers'; o.frustumCulled = false; return o;
  }
}
/* La charpente : rend le maillage instancié, à poser au centre de la tour */
export function charpente() {
  const F = new Fers(), montant = (sx, sz, i, j) => y => [sx * (i ? ext(y) : int(y)), y, sz * (j ? ext(y) : int(y))], entre = (f, a, b) => t => f(mix(a, b, t));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { // quatre piliers, chacun à quatre arbalétriers
    const A = [[1, 1], [1, 0], [0, 0], [0, 1]].map(([i, j]) => montant(sx, sz, i, j));
    for (const [y0, y1, n, wc, wt, fin] of [[.16, 1.72, 5, .072, .03, true], [2.0, 3.7, 6, .056, .024, true], [3.98, 5.4, 6, .046, .02, false]]) { for (const f of A) for (let i = 0; i < n; i++) F.b(f(mix(y0, y1, i / n)), f(mix(y0, y1, (i + 1) / n)), wc); for (let q = 0; q < 4; q++) F.treillis(entre(A[q], y0, y1), entre(A[(q + 1) % 4], y0, y1), n, wt, { fin }); }
  }
  /* le fût : quatre arêtes, un montant au milieu de chaque face, panneaux de plus en plus courts */
  const Y = [5.4]; while (Y.at(-1) < 8.95) Y.push(Y.at(-1) + mix(.3, .2, (Y.at(-1) - 5.4) / 3.6)); Y[Y.length - 1] = 9.1;
  for (let i = 0; i + 1 < Y.length; i++) for (let f = 0; f < 4; f++) { const a = f * PI / 2, p = (y, u) => { const w = ext(y), x = u * w, z = w; return [x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a)]; }, y0 = Y[i], y1 = Y[i + 1], w = mix(.026, .017, (y0 - 5.4) / 3.6); F.b(p(y0, 1), p(y1, 1), mix(.046, .03, (y0 - 5.4) / 3.6)); F.b(p(y0, 0), p(y1, 0), w * 1.2); F.b(p(y1, -1), p(y1, 1), w * 1.1); for (const s of [-1, 1]) { F.b(p(y0, 0), p(y1, s), w * .85); F.b(p(y0, s), p(y1, 0), w * .85); } }
  /* les quatre grands arcs sous le premier étage, dans le plan incliné de chaque face */
  const NA = allege() ? 18 : 30, R = 1.2, yc = .42;
  for (let f = 0; f < 4; f++) { const a = f * PI / 2, p = (x, y) => { const z = ext(y) + .012; return [x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a)]; }, arc = (r, t) => p(cos(t) * r, yc + sin(t) * r * .985); for (let i = 0; i < NA; i++) { const t0 = PI * mix(.035, .965, i / NA), t1 = PI * mix(.035, .965, (i + 1) / NA); F.b(arc(R, t0), arc(R, t1), .05); F.b(arc(R + .15, t0), arc(R + .15, t1), .034); F.b(arc(R, t0), arc(R + .15, t1), .016); F.b(arc(R + .15, t0), arc(R, t1), .016); F.b(arc(R, t1), arc(R + .15, t1), .02);
      const x = cos(t1) * (R + .15), y = yc + sin(t1) * (R + .15) * .985; if (i % 2 && y < 1.68 && y > 1.0 && Math.abs(x) < int(y) + .15) F.b(p(x, y), p(x, 1.72), .018); }
    /* poutres-treillis des étages */
    for (const [y0, y1, w, n, e] of [[1.7, 1.9, 1.13, 22, .03], [3.7, 3.83, .625, 14, .022]]) { const q = (u, y) => { const x = u * w, z = w; return [x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a)]; }; F.b(q(-1, y0), q(1, y0), e * 1.5); for (let i = 0; i < n; i++) { const u0 = i / n * 2 - 1, u1 = (i + 1) / n * 2 - 1; F.b(q(u0, y0), q(u1, y1), e * .6); F.b(q(u1, y0), q(u0, y1), e * .6); F.b(q(u1, y0), q(u1, y1), e * .7); } } }
  return F.maille();
}
/* Socles de pierre, planchers, galeries, sommet */
export function tour(k) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.dans(sx * 1.67, 0, sz * 1.67, 0, 1, () => { gradins(k, 'pierre', C.blond, [[.62, .62, -.3], [.62, .62, .1], [.56, .56, .13]]); k.boite('lisse', C.blond2, 1.12, .012, 1.12, 0, .125, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) { gradins(k, 'pierre', C.portland, [[.15, .15, 0], [.11, .11, .14], [.115, .115, .16], [0, 0, .16]], a * .41, .1, b * .41); k.boule('lisse', C.fer2, .07, a * .4, .26, b * .4, { n: 7 }); } });
  const plancher = (w, y, v, e, c = '#c08a60') => { for (let f = 0; f < 4; f++) k.dans(0, y, 0, f * PI / 2, 1, () => { k.boite('lisse', c, 2 * w, e, w - v, 0, 0, (w + v) / 2); k.boite('lisse', '#dcae84', 2 * w + .03, e * .5, .03, 0, e * .6, w); }); }, galerie = (w, y, h, n) => { for (let f = 0; f < 4; f++) k.dans(0, y, 0, f * PI / 2, 1, () => { for (let i = 0; i < n; i++) k.boite('lisse', '#a46d47', .012, h, .012, (i / (n - 1) * 2 - 1) * w, 0, w); k.boite('lisse', '#d3a076', 2 * w, .02, .024, 0, h, w); k.boite('lisse', '#d3a076', 2 * w, .012, .016, 0, h * .5, w); }); };
  plancher(1.2, 1.89, .5, .07); galerie(1.19, 1.96, .15, allege() ? 14 : 28); plancher(.68, 3.82, .2, .055); galerie(.67, 3.875, .11, allege() ? 9 : 18);
  for (let f = 0; f < 4; f++) k.dans(0, 1.96, 0, f * PI / 2, 1, () => { k.boite('lisse', '#ab7650', 1.1, .2, .2, 0, 0, .8); k.boite('lumineux', '#ffc978', 1.0, .09, .012, 0, .06, .905); for (let i = 0; i < 9; i++) k.boite('lisse', '#8a5a3a', .02, .1, .02, -.5 + i * .125, .055, .91); k.boite('lisse', '#d3a076', 1.16, .025, .26, 0, .2, .8); }); // pavillons du premier étage
  for (let f = 0; f < 4; f++) k.dans(0, 3.875, 0, f * PI / 2, 1, () => { k.boite('lisse', '#ab7650', .56, .13, .14, 0, 0, .4); k.boite('lumineux', '#ffc978', .46, .05, .012, 0, .045, .475); });
  plancher(.35, 6.5, .1, .03);
  gradins(k, 'lisse', '#c08a60', [[.17, .17, 9.0], [.3, .3, 9.18], [.315, .315, 9.2], [.315, .315, 9.23], [0, 0, 9.23]]); k.boite('lisse', '#ab7650', .5, .17, .5, 0, 9.23, 0); for (let f = 0; f < 4; f++) k.dans(0, 9.27, 0, f * PI / 2, 1, () => { k.boite('lumineux', '#ffcf86', .42, .07, .012, 0, 0, .251); for (let i = 0; i < 6; i++) k.boite('lisse', '#8a5a3a', .012, .08, .014, -.2 + i * .08, -.005, .254); });
  k.boite('lisse', '#d3a076', .6, .025, .6, 0, 9.4, 0); galerie(.28, 9.42, .12, 7); k.boite('lisse', '#ab7650', .3, .13, .3, 0, 9.42, 0); k.boite('lisse', '#d3a076', .46, .02, .46, 0, 9.56, 0);
  for (let f = 0; f < 4; f++) k.dans(0, 0, 0, f * PI / 2 + PI / 4, 1, () => k.tube('lisse', '#c08a60', [[0, 9.57, .24], [0, 9.7, .225], [0, 9.82, .14], [0, 9.88, .05]], .014, 8, 5)); // les quatre arcs du campanile
  k.cyl('lisse', '#ab7650', .05, .06, .3, 8, 0, 9.57, 0); rev(k, 'lisse', '#d3a076', [[.075, 9.85], [.09, 9.88], [.06, 9.94], [.03, 9.98], [.03, 10.3], [.022, 10.32], [.022, 10.65], [.012, 10.67], [.008, 11]], 8); for (const [y, r] of [[10.05, .05], [10.2, .045], [10.42, .036], [10.55, .032]]) k.cyl('lisse', '#a46d47', r, r, .035, 8, 0, y, 0); k.boule('lumineux', '#ffe2a8', .05, 0, 9.78, 0, { n: 8 });
  /* lampes dorées, posées aux nœuds des piliers et du fût */
  const e0 = k.eclat; k.eclat = 1.5; for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [.5, 1.0, 1.45, 2.3, 2.8, 3.3, 4.3, 4.75, 5.2, 5.8, 6.3, 6.9, 7.4, 7.9, 8.4, 8.8]) { const w = ext(y) + .012; k.boule('lumineux', '#ffd27a', y > 5 ? .015 : .021, sx * w, y, sz * w, { n: 4 }); } k.eclat = e0;
}
/* Trois ascenseurs : deux montent dans les piliers, un dans le fût */
export function ascenseurs(k) {
  const G = ancre(k), cab = (s, c) => { const q = new Kit(3).fondre({ metal: 'lisse', verre: 'lisse' }); q.boite('lisse', c, .2 * s, .16 * s, .2 * s, 0, -.08 * s, 0); q.boite('lisse', '#fff0c8', .206 * s, .06 * s, .206 * s, 0, 0, 0); q.boite('lisse', '#8a5a3a', .23 * s, .02 * s, .23 * s, 0, .08 * s, 0); const g = q.groupe(); g.userData.vif = true; G.add(g); return g; }, a = cab(1, '#f2b134'), b = cab(1, '#e0532e'), c = cab(.72, '#f2b134'), va = (t, d) => { const u = (t / d) % 1; return lisse(.04, .46, u) - lisse(.54, .96, u); };
  G.userData.vif = true; const maj = t => { for (const [g, sx, sz, p] of [[a, -1, 1, 0], [b, 1, 1, 13]]) { const y = mix(.34, 3.55, va(t + p, 26)), m = (ext(y) + int(y)) / 2; g.position.set(sx * m, y, sz * m); } const y = mix(4.1, 8.85, va(t + 6, 30)); c.position.set(0, y, 0); }; maj(0); return { groupe: G, maj };
}
/* Platane taillé en rideau : un tronc clair, un houppier en pavé */
export const plataneTaille = () => memoire0('platane', () => { const k = new Kit(5); tronc(k, '#b9a888', [[0, -.2, 0], [.01, .5, 0], [0, 1.1, 0]], .075, .055, { n: 4, cotes: 7, pied: .4 }); for (const [x, z, y, q] of [[-.14, -.2, 1.42, 0], [.18, .02, 1.5, 1], [-.12, .2, 1.46, 2]]) feuillage(k, ['#5f9440', '#6da048', '#578a3a'][q % 3], .45, x, y, z, q, { sy: .8, leger: true }); return k.groupe(); });
export const PLATANES = []; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) PLATANES.push([s * 2.1, -2.15 - i * .95]); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) PLATANES.push([s * 3.05, -7.2 - i * 1.6]);
/* Esplanade : tapis vert bordé de buis, parterres, bancs, kiosque et promeneurs */
export function esplanade(k) {
  for (const s of [-1, 1]) { k.boite('pierre', C.blond, .08, .16, 3.75, s * .78, -.04, 4.4); k.boite('feuille', '#4f8a3c', .16, .2, 3.6, s * .64, .02, 4.4); for (let i = 0; i < 5; i++) k.boite('feuille', '#5a9644', .22, .3, .22, s * .64, .02, 2.66 + i * .87); }
  for (const z of [2.52, 6.28]) k.boite('pierre', C.blond, 1.64, .16, .08, 0, -.04, z);
  k.dans(0, .1, 4.4, 0, 1, () => { for (let a = 0; a < 26; a++) { const t = a * 2.4, r = .06 + .055 * Math.sqrt(a) * 1.1; k.boule('lisse', ['#ff5a4a', '#ffd23f', '#fff2e0', '#ff9a3a'][a % 4], .05, cos(t) * r, .05, sin(t) * r, { n: 5 }); } for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const t = i / 16 * TAU; k.boule('lisse', i % 2 ? '#ff7a9a' : '#fff2e0', .042, cos(t) * .28, .04, s * 1.15 + sin(t) * .42, { n: 5 }); } });
  for (const [x, z, r] of [[-1.25, 3.4, PI / 2], [1.25, 5.2, -PI / 2], [1.25, 3.4, -PI / 2], [-1.25, 5.2, PI / 2]]) banc(k, x, 0, z, r);
  gens(k, -1.28, .18, 5.2, PI / 2, { p: 0, ch: 1, assis: true, chapeau: 'paille', c: '#fbf3e2' }); gens(k, -.95, 0, 1.75, PI - .3, { p: 2, ch: 3, d: 'photo', g: 'photo', tient: 'appareil', sac: '#1fa3c4', c: '#ffb52e' }); gens(k, .55, 0, 2.05, PI + .4, { p: 1, ch: 4, d: 'montre', c: '#e8503a', bas: '#3d5a8a' }); gens(k, .95, 0, 2.2, PI + .2, { p: 1, ch: 4, enfant: true, d: 'leve', tient: 'ballon', c: '#1fa3c4', c2: '#ff5a4a' }); gens(k, 1.12, 0, 4.4, .2, { p: 4, ch: 2, robe: true, c: '#e58fae', d: 'montre', tient: 'ombrelle', c2: '#fbf3e2' }); gens(k, -1.1, 0, 6.6, 2.6, { p: 3, ch: 3, sac: '#e8503a', c: '#f3ead9', d: 'leve' }); gens(k, 1.7, 0, 6.8, -2.4, { p: 5, ch: 0, d: 'photo', g: 'photo', tient: 'appareil' });
  for (const [x, z] of [[-1.55, 6.9], [1.55, 6.9], [-1.55, 1.7 + .5], [1.55, 1.7 + .5]]) reverbere(k, x, 0, z, 1.35);
}
