/* TOUTES LES ÉTOFFES DE L'ÎLE dans un seul maillage : drapeaux, signaux, bannières, grande toile. Chaque point sait à quelle distance il est de son attache (s) : l'onde court le long de la toile, calculée par la carte graphique.
   pose(k, aplat, { h, x, y, z, ry, ph, amp, tombe }) : un drapeau à sa hampe, endroit vers +z.   pend(k, aplat, { l, … }) : une bannière suspendue (son dessin est décrit de haut en bas : x = descente, y = largeur). */
import { THREE, enrichir } from '../../socle/index.js';
import { coul, garde, allege } from './base.js';
import { DRAPEAUX, SIGNAUX, aplat } from './pavillons.js';
export const drapeau = nom => garde('ds-d-' + nom, () => aplat(DRAPEAUX[nom](), allege() ? 9 : 14));
export const signal = l => garde('ds-s-' + l, () => aplat(SIGNAUX[l](), allege() ? 4 : 7));
const matiere = () => enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, side: THREE.DoubleSide }), { cle: 'ds-etoffe', teteV: 'attribute vec3 aT;attribute vec4 aF;',
  sommet: '{float s=aF.x,a=aF.z,q=s*4.6-uT*3.4+aF.y,r=s*8.3-uT*5.1+aF.y*1.7,m=1.-exp(-2.6*s),dm=2.6*exp(-2.6*s);float w=sin(q)+.3*sin(r),z=a*m*w,dz=a*(dm*w+m*(4.6*cos(q)+2.49*cos(r)));transformed+=normal*z;transformed.y-=aF.w*s*s;vNormal=normalize(normalMatrix*normalize(normal-aT*dz));}', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.1;' });
export class Etoffes {
  constructor() { this.P = []; this.N = []; this.C = []; this.T = []; this.F = []; this.I = []; this.O = []; this.debuts = []; }
  /* f(x, y) → point du repère courant ; s(x) = distance à l'attache ; U = sens de la toile, W = endroit */
  #verse(k, a, f, U, W, s, { ph = 0, amp = .06, tombe = 0, penche = .4 }) {
    const M = k.M.at(-1), v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(M), u = new THREE.Vector3(...U).transformDirection(M), w = new THREE.Vector3(...W).applyMatrix3(nm).normalize(), e = Math.cbrt(Math.abs(M.determinant())), cs = {};
    const p = (x, y, c) => { v.set(...f(x, y)).applyMatrix4(M); this.P.push(v.x, v.y, v.z); this.N.push(w.x, w.y, w.z); this.T.push(u.x, u.y, u.z); this.C.push(c.r, c.g, c.b); this.F.push(s(x) * e, ph + penche * y, amp, tombe); };
    for (const [x0, x1, a0, b0, a1, b1, h] of a.T) { const c = cs[h] ||= coul(h), d = this.P.length / 3; p(x0, a0, c); p(x1, a1, c); p(x1, b1, c); p(x0, b0, c); this.I.push(d, d + 1, d + 2, d, d + 2, d + 3); }
  }
  pose(k, a, { h = .8, x = 0, y = 0, z = 0, ombre = true, ...o } = {}) { this.#verse(k, a, (u, v) => [x + u * h, y + v * h, z], [1, 0, 0], [0, 0, 1], u => u * h, o); if (ombre) this.#carre(k, [[x, y, z], [x + a.L * h * .96, y, z], [x + a.L * h * .96, y + h, z], [x, y + h, z]]); return this; }
  pend(k, a, { l = .6, x = 0, y = 0, z = 0, ombre = false, ...o } = {}) { this.#verse(k, a, (u, v) => [x + (v - .5) * l, y - u * l, z], [0, -1, 0], [0, 0, 1], u => u * l, { amp: .022, penche: .8, ...o }); if (ombre) this.#carre(k, [[x - l / 2, y - a.L * l, z], [x + l / 2, y - a.L * l, z], [x + l / 2, y, z], [x - l / 2, y, z]]); return this; }
  /* Toile quelconque : f(u, v) → point ; elle suit une courbe, l'onde est faible et partout la même */
  suit(k, a, f, { amp = .05, ph = 0 } = {}) { const M = k.M.at(-1), v = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), O = new THREE.Vector3(), cs = {}, e = .01; const p = (x, y, c) => { O.set(...f(x, y)); A.set(...f(x + e, y)).sub(O); B.set(...f(x, y + e)).sub(O); const n = v.crossVectors(A, B).transformDirection(M).toArray(), t = A.transformDirection(M).toArray(); O.applyMatrix4(M); this.P.push(O.x, O.y, O.z); this.N.push(...n); this.T.push(...t); this.C.push(c.r, c.g, c.b); this.F.push(x + 1.2, ph + .5 * y, amp, 0); };
    for (const [x0, x1, a0, b0, a1, b1, h] of a.T) { const c = cs[h] ||= coul(h), d = this.P.length / 3; p(x0, a0, c); p(x1, a1, c); p(x1, b1, c); p(x0, b0, c); this.I.push(d, d + 1, d + 2, d, d + 2, d + 3); } return this; }
  #carre(k, L) { const v = new THREE.Vector3(), q = L.map(p => v.set(...p).applyMatrix4(k.M.at(-1)).toArray()); this.O.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]); }
  marque() { this.debuts.push(this.I.length); }
  maille() { const g = new THREE.BufferGeometry(), f = (n, A, t) => g.setAttribute(n, new THREE.Float32BufferAttribute(A, t)); f('position', this.P, 3); f('normal', this.N, 3); f('color', this.C, 3); f('aT', this.T, 3); f('aF', this.F, 4); g.setIndex(this.I); const o = new THREE.Mesh(g, matiere()); o.name = 'etoffes'; o.castShadow = false; o.receiveShadow = false; o.userData.vif = true; return o; }
  /* Ombre portée : des rectangles simples, invisibles à l'écran */
  ombres() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.O, 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); o.name = 'ombre'; o.castShadow = true; o.userData.vif = true; return o; }
}
