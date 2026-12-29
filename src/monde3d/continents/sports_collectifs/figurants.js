/* LES FIGURANTS : entraîneurs, élèves, bénévoles… Une personne à une place (deux poses qui alternent), sur un parcours fermé (elle marche, court ou patine), ou dans une ronde de passes. */
import { mat } from '../../socle/index.js';
import { PEAUX, POILS, pose, melange, articuler, repereCorps } from './effectif.js';
import { GESTES, POSTURES, TENUES, allure, gester, tenir } from './gestes.js';
import { peau } from './ballons.js';
import { THREE, Kit, C, sin, cos, PI, TAU, atan2, hypot, min, max, floor, abs } from './communs.js';
const HAUTS = [C.orange, C.bleu, C.or, C.creme, C.sarcelle, C.rouge, C.violet, C.vert, C.rose, C.ciel], BASF = ['#2d3556', '#4a4652', '#3b5a8a', '#6a5a48', '#26232e'];
const V = [0, 0, 0], M4 = new THREE.Matrix4(), P0 = new THREE.Vector3(), Q0 = new THREE.Quaternion(), S0 = new THREE.Vector3(), H = new THREE.Vector3(), D = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
export class Figurants {
  constructor(E) { this.E = E; this.L = []; this.B = []; this.X = []; this.O = []; }
  corps(o, i = this.E.L.length) { return this.E.ajouter({ s: .56, maillot: HAUTS[i * 7 % 10], short: BASF[i * 3 % 5], pantalon: i % 3 !== 0, bas: '#f7f3e8', peau: PEAUX[i * 5 % 8], poil: POILS[i * 3 % 8], ch: ['#f7f3e8', '#2b2733', '#e8503a'][i % 3], ...o }); }
  /* Immobile à sa place : pose a, qui glisse vers b et revient (v : allure en radians par seconde) */
  poser(k, x, y, z, ry, o = {}, a = 'debout', b = null, v = 1.4) { const p = this.corps(o), M = k.M.at(-1), q = new THREE.Vector3(x, y, z).applyMatrix4(M), r = typeof a === 'string' ? POSTURES[a] : pose(a); p.x = q.x; p.y = q.y; p.z = q.z; p.ry = ry + atan2(M.elements[8], M.elements[0]); const B = b ? (typeof b === 'string' ? POSTURES[b] : pose(b)) : null, ph = p.n * 1.7; this.L.push(t => { if (B) { const u = .5 + .5 * sin(t * v + ph); melange(p.P, r, B, u * u * (3 - 2 * u)); } else p.P.set(r); const s = sin(t * 1.9 + ph); p.P[12] += 1.2 * s; p.P[19] += 5 * sin(t * .6 + ph); }); return p; }
  /* Parcours fermé : pts dans le repère du kit ; v en unités par seconde ; plus(p, t, d) : ce qu'on ajoute à la pose */
  courir(k, pts, v, o = {}, { d0 = 0, course = 1, patin = false, plus = null, y = 0 } = {}) {
    const p = this.corps(o), M = k.M.at(-1).clone(), c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, y, z)), true), n = 160, T = c.getSpacedPoints(n).map(q => q.applyMatrix4(M)), L = c.getLength();
    this.L.push(t => { let u = ((t * v + d0) / L % 1 + 1) % 1 * n; const i = floor(u), f = u - i, a = T[i % n], b = T[(i + 1) % n], e = T[(i + 3) % n]; p.x = a.x + (b.x - a.x) * f; p.y = a.y; p.z = a.z + (b.z - a.z) * f; const c1 = atan2(b.x - a.x, b.z - a.z); let c2 = atan2(e.x - b.x, e.z - b.z) - c1; c2 = atan2(sin(c2), cos(c2)); p.ry = c1 + c2 * f * .5; allure(p.P, POSTURES.debout, (t * v + d0) / (patin ? .62 : .26 * p.s / .5) * PI * .5 + p.n, 6 * course, 0, t, p.n); if (patin) { for (const j of [0, 3]) p.P[j] = p.P[j] * .55 + 16; p.P[1] += 9 * max(0, sin(t * 3 + p.n)); p.P[4] += 9 * max(0, -sin(t * 3 + p.n)); p.P[2] = min(p.P[2], 40) + 12; p.P[5] = min(p.P[5], 40) + 12; p.P[12] += 16; } p.P[15] += -c2 * 22 * course; plus?.(p, t); p.reste = (t * v + d0) % L / L; }); return p;
  }
  /* Une balle conduite au pied ou tenue : suit quelqu'un */
  balle(p, nom = 'foot', mode = 'pied', r = .05) { this.B.push({ p, nom, mode, r }); return this; }
  /* Ronde de passes entre personnes à leur place. suite = [[de, vers, geste], …], une étape toutes les dt secondes. vers = −1 : tir dans cibles[0] ([x, y, z] du monde) ; de = −1 : la balle retombe du panier, rebondit et revient à « vers » */
  ronde(L, suite, dt, nom, { h = .16, r = .05, cibles = [], tir = .75 } = {}) {
    const B = { nom, r, x: L[0].x, y: 0, z: L[0].z, tour: 0 }, n = suite.length, T = n * dt, main = Z => { articuler(Z); repereCorps(0, V); return [V[0], V[1], V[2]]; }; this.B.push(B);
    const vol = (a, b, v, H) => { B.x = a[0] + (b[0] - a[0]) * v; B.z = a[2] + (b[2] - a[2]) * v; B.y = a[1] + (b[1] - a[1]) * v + 4 * H * v * (1 - v); };
    this.L.push(t => {
      const u = ((t % T) + T) % T, i = floor(u / dt), d = u - i * dt, [a, b, g = 'passeM'] = suite[i], A = L[a], Z = L[b], c = b < 0 ? cibles[-b - 1] : null, tv = c ? tir : .55, lache = dt - tv;
      for (let j = 0; j < L.length; j++) { const p = L[j], vx = B.x - p.x, vz = B.z - p.z; let e = atan2(vx, vz) - p.ry; e = atan2(sin(e), cos(e)); if (hypot(vx, vz) > .25) p.ry += e * .14; if (p.base) p.P.set(POSTURES[p.base]); else allure(p.P, POSTURES.pret, 0, 0, 0, t, j * 2); }
      const S = suite[(i + n - 1) % n], P = L[S[0]]; if (P && P !== A) gester(P.P, GESTES[S[2] || 'passeM'], d + (S[1] < 0 ? tir : .55)); // fin du geste précédent
      if (A) { if (d < lache) { tenir(A.P, TENUES.mains, min(1, (lache - d) / .14)); gester(A.P, GESTES.recoit, d); } gester(A.P, GESTES[g], d - lache); if (c) { let e = atan2(c[0] - A.x, c[2] - A.z) - A.ry; e = atan2(sin(e), cos(e)); A.ry += e * .2; } }
      if (Z) gester(Z.P, GESTES.recoit, d - dt);
      if (A && d < lache) { [B.x, B.y, B.z] = main(A); B.tour = 0; } else if (A) { const v = (d - lache) / tv; vol(main(A), c || main(Z), v, c ? h * 2.4 : h); B.tour = v * 6; }
      else { const o = cibles[-a - 1], q = .42; if (d < q) { B.x = o[0]; B.z = o[2]; B.y = o[1] + (Z.y + r - o[1]) * (d / q) ** 2; } else vol([o[0], Z.y + r, o[2]], main(Z), min(1, (d - q) / (dt - q)), .3); B.tour = d * 8; }
    }); return this;
  }
  /* Objet tenu (crosse, perche) : tige de la main vers un point devant ; f(p, V) rend [de, vers] */
  tenu(p, geo, f, e = 1) { this.X.push({ p, geo, f, e }); return this; }
  /* Objet rigide qui suit quelqu'un (fauteuil roulant) : groupe posé à ses pieds, tourné comme lui */
  suit(p, o, dy = 0) { this.L.push(() => { o.position.set(p.x, p.y + dy, p.z); o.rotation.y = p.ry; }); this.O.push(o); return this; }
  fabriquer(parent) { if (this.O.length) parent.add(...this.O); // balles puis objets tenus, instanciés par sorte
    this.G = {}; for (const b of this.B) (this.G[b.nom] ||= []).push(b); for (const [nom, L] of Object.entries(this.G)) { const q = new Kit(2); q.varie = 0; peau[nom](q, 1); const g = q.groupe().children[0], o = new THREE.InstancedMesh(g.geometry, g.material, L.length); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.name = 'balles-' + nom; o.userData.vif = true; parent.add(o); L.o = o; }
    this.K = new Map(); for (const x of this.X) { if (!this.K.has(x.geo)) this.K.set(x.geo, []); this.K.get(x.geo).push(x); } for (const [g, L] of this.K) { const o = new THREE.InstancedMesh(g, mat('lisse'), L.length); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.name = 'tenus'; o.userData.vif = true; parent.add(o); L.o = o; } return this;
  }
  maj(t) {
    for (const f of this.L) f(t);
    for (const L of Object.values(this.G)) { L.forEach((b, i) => { let x = b.x, y = b.y, z = b.z, a = b.tour || 0; if (b.p) { const p = b.p; if (b.mode === 'pied' || b.mode === 'glace') { const g = b.mode === 'glace', d = g ? .3 : .1 + .03 * sin(t * 7 + i); x = p.x + sin(p.ry) * d; z = p.z + cos(p.ry) * d; y = p.y + b.r; a = g ? 0 : t * 7; if (g) { x -= cos(p.ry) * .1; z += sin(p.ry) * .1; } } else { articuler(p); repereCorps(b.mode === 'mains' ? 0 : 2, V); x = V[0]; y = V[1]; z = V[2]; if (b.mode === 'dribble') y = p.y + b.r + (y - p.y - b.r) * abs(cos(t * 5.6 + i)); a = 0; } } P0.set(x, y, z); Q0.setFromAxisAngle(H.set(1, 0, 0), a); L.o.setMatrixAt(i, M4.compose(P0, Q0, S0.setScalar(b.r))); }); L.o.instanceMatrix.needsUpdate = true; }
    for (const L of this.K.values()) { L.forEach((x, i) => { articuler(x.p); repereCorps(0, V); const [a, b] = x.f(x.p, V, t); P0.set(...a); D.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = D.length(); Q0.setFromUnitVectors(Y, D.divideScalar(l)); H.set(0, 0, 1).applyQuaternion(Q0); L.o.setMatrixAt(i, M4.compose(P0, Q0, S0.set(x.e, l, x.e))); }); L.o.instanceMatrix.needsUpdate = true; }
  }
}
export { POSTURES };
