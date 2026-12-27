/* KIT DE MODELAGE. On empile des formes colorées, il fusionne tout en un maillage par matière.
   const k = new Kit(graine); k.boite('pierre', 0xc9c1b1, 2, 3, 2, 0, 0, 0); ile.groupe.add(k.groupe());
   y est TOUJOURS le bas de la forme (sauf boule, tore, tube, roc : le centre). ry tourne autour de la verticale. */
import { memoire } from './memoire.js';
import { THREE, coul, hasard, hach, seg, allege, MODE } from './outils.js';
import { mat } from './matieres.js';
const formes = memoire({}), forme = (cle, f) => formes[cle] ||= (g => { const o = g.index ? g.toNonIndexed() : g; return o; })(f());
const v = new THREE.Vector3(), nm = new THREE.Matrix3(), o3 = new THREE.Object3D(), tmp = new THREE.Color();
/* Volumes déjà modelés en arrière-plan (page/ouvrier.js) : noter(f) rend ce que f() modèle, un relevé par groupe() ; reprendre(relevé, f) rejoue f()
   sans rien modeler. Le kit est alors `vide` : il ne garde de chaque forme que son tirage au hasard. f ne doit pas relire ses volumes, ni garder un groupe d'un appel à l'autre. */
let lus = null, notes = null;
export const reprendre = (releve, f) => { lus = releve.slice(); try { return f(); } finally { lus = null; } };
export const noter = f => { notes = []; try { f(); return notes; } finally { notes = null; } };
export class Kit {
  constructor(graine = 1) { this.vide = !!lus; this.r = hasard(graine); this.lots = {}; this.M = [new THREE.Matrix4()]; this.varie = .05; this.eclat = 2.5; }
  /* Repère local : k.pousse(x,y,z,ry,echelle) … k.tire() ; ou k.dans(x,y,z,ry,s, () => {…}) */
  pousse(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { o3.position.set(x, y, z); o3.rotation.set(rx, ry, rz, 'YXZ'); o3.scale.setScalar(s); o3.updateMatrix(); this.M.push(this.M.at(-1).clone().multiply(o3.matrix)); return this; }
  tire() { this.M.pop(); return this; }
  dans(x, y, z, ry, s, f) { this.pousse(x, y, z, ry, s); f(this); return this.tire(); }
  /* Ajoute n'importe quelle géométrie three. t : { x,y,z,rx,ry,rz,sx,sy,sz } */
  add(matiere, geo, c, t = {}) {
    if (this.vide) { this.r(); return this; }
    if (geo.index) geo = geo.toNonIndexed();
    if (!geo.attributes.normal) geo.computeVertexNormals();
    o3.position.set(t.x || 0, t.y || 0, t.z || 0); o3.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0, 'YXZ'); o3.scale.set(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1); o3.updateMatrix();
    const M = this.M.at(-1).clone().multiply(o3.matrix), L = this.lots[matiere] ||= { p: [], n: [], c: [] }, P = geo.attributes.position, N = geo.attributes.normal, inv = M.determinant() < 0; nm.getNormalMatrix(M);
    tmp.copy(coul(c)); const d = 1 + (this.r() - .5) * 2 * this.varie, e = matiere === 'lumineux' ? this.eclat : 1, R = tmp.r * d * e, G = tmp.g * d * e, B = tmp.b * d * e;
    if (!P.isInterleavedBufferAttribute && !N.isInterleavedBufferAttribute && !P.normalized && !N.normalized) { // mêmes opérations que applyMatrix4, applyMatrix3 et normalize, sans les appels
      const p = P.array, n = N.array, e = M.elements, f = nm.elements, Lp = L.p, Ln = L.n, Lc = L.c;
      for (let i = 0; i < P.count; i++) { const j = 3 * (inv ? i - i % 3 + (2 - i % 3) : i), x = p[j], y = p[j + 1], z = p[j + 2], w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]); Lp.push((e[0] * x + e[4] * y + e[8] * z + e[12]) * w, (e[1] * x + e[5] * y + e[9] * z + e[13]) * w, (e[2] * x + e[6] * y + e[10] * z + e[14]) * w); const a = n[j], b = n[j + 1], c = n[j + 2], X = f[0] * a + f[3] * b + f[6] * c, Y = f[1] * a + f[4] * b + f[7] * c, Z = f[2] * a + f[5] * b + f[8] * c, l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1); Ln.push(X * l, Y * l, Z * l); Lc.push(R, G, B); }
    } else for (let i = 0; i < P.count; i++) { const j = inv ? i - i % 3 + (2 - i % 3) : i; v.fromBufferAttribute(P, j).applyMatrix4(M); L.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, j).applyMatrix3(nm).normalize(); L.n.push(v.x, v.y, v.z); L.c.push(R, G, B); }
    return this;
  }
  /* Boîte aux arêtes adoucies (elles accrochent la lumière). l = largeur x, h = hauteur, p = profondeur z */
  boite(m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { const q = Math.min(l, h, p), b = Math.min(.06, .12 * q); return this.add(m, allege() && q < .7 ? pave(l, h, p) : chanfrein(l, h, p, b), c, { x, y: y + h / 2, z, ry, rx, rz }); }
  /* Cylindre ou cône tronqué : rh = rayon du haut, rb = rayon du bas */
  cyl(m, c, rh, rb, h, n = 16, x = 0, y = 0, z = 0, t = {}) { n = seg(n); return this.add(m, forme(`c${rh.toFixed(3)}|${rb.toFixed(3)}|${n}|${t.ouvert ? 1 : 0}`, () => new THREE.CylinderGeometry(rh, rb, 1, n, 1, !!t.ouvert)), c, { ...t, x, y: y + h / 2, z, sy: h }); }
  cone(m, c, r, h, n = 16, x = 0, y = 0, z = 0, t = {}) { return this.cyl(m, c, .0001, r, h, n, x, y, z, t); }
  boule(m, c, r, x = 0, y = 0, z = 0, t = {}) { const n = seg(t.n || 18); return this.add(m, forme('b' + n, () => new THREE.SphereGeometry(1, n, Math.max(6, n * .7 | 0))), c, { ...t, x, y, z, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? 1), sz: r * (t.sz ?? 1) }); }
  dome(m, c, r, x = 0, y = 0, z = 0, t = {}) { const n = seg(t.n || 28); return this.add(m, forme('d' + n, () => new THREE.SphereGeometry(1, n, n / 3 | 0, 0, 6.2832, 0, 1.5708)), c, { ...t, x, y, z, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? 1), sz: r * (t.sz ?? 1) }); }
  tore(m, c, R, r, x = 0, y = 0, z = 0, t = {}) { return this.add(m, forme(`t${(r / R).toFixed(3)}|${(t.arc || 6.2832).toFixed(2)}${allege() ? 'a' : ''}`, () => new THREE.TorusGeometry(1, r / R, allege() ? 5 : 10, seg(t.n || 32), t.arc || 6.2832)), c, { ...t, x, y, z, sx: R, sy: R, sz: R }); }
  /* Toit à deux pans : l = largeur (x), h = hauteur du faîte, p = longueur (z) */
  prisme(m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0) { return this.add(m, forme('pr', () => { const s = new THREE.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(0, 1); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5); }), c, { x, y, z, ry, sx: l, sy: h, sz: p }); }
  /* Profil tourné autour de y : pts = [[rayon, y], …] de bas en haut */
  tour(m, c, pts, n = 24, x = 0, y = 0, z = 0, t = {}) { return this.add(m, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg(n)), c, { ...t, x, y, z }); }
  /* Forme plate extrudée : pts = [[x,y], …], e = épaisseur en z ; trous = [[[x,y],…]] */
  plaque(m, c, pts, e, x = 0, y = 0, z = 0, t = {}) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); for (const q of t.trous || []) s.holes.push(new THREE.Path(q.map(p => new THREE.Vector2(p[0], p[1])))); return this.add(m, new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: !!t.bord, bevelSize: t.bord || 0, bevelThickness: t.bord || 0, bevelSegments: allege() ? 1 : 2, curveSegments: 12 }).translate(0, 0, -e / 2), c, { ...t, x, y, z }); }
  /* Tube le long de points [[x,y,z], …] */
  tube(m, c, pts, r, n = 24, rad = 8, ferme = false) { return this.add(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), ferme), seg(n), r, allege() ? Math.min(rad, 5) : rad, ferme), c); }
  /* Rocher taillé */
  roc(m, c, r, x = 0, y = 0, z = 0, g = 1, t = {}) { const q = (g | 0) % 9; return this.add(m, forme('r' + q + (allege() ? 'a' : ''), () => rocher(q)), c, { ...t, x, y, z, ry: t.ry ?? g, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? .8), sz: r * (t.sz ?? 1) }); }
  /* Rend un groupe prêt à poser. ombre=false pour les petits riens. */
  groupe({ ombre = true } = {}) {
    const g = new THREE.Group(), L = this.vide ? lus.shift() : Object.entries(this.lots).map(([n, l]) => [n, new Float32Array(l.p), new Float32Array(l.n), new Float32Array(l.c)]); notes?.push(L);
    for (const [n, P, N, C] of L) { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.BufferAttribute(N, 3)); b.setAttribute('color', new THREE.BufferAttribute(C, 3)); const o = new THREE.Mesh(b, mat(n)); o.castShadow = ombre && n !== 'lumineux' && n !== 'verre'; o.receiveShadow = n !== 'lumineux'; o.name = n; g.add(o); }
    if (MODE.monde) this.lots = {}; // brouillon rendu : sans cela, 700 Mo restent en mémoire
    return g;
  }
}
const chanf = memoire({}), paves = memoire({}), pave = (l, h, p) => paves[[l, h, p].map(q => q.toFixed(3)).join()] ||= new THREE.BoxGeometry(l, h, p).toNonIndexed(); // mode allégé : boîte simple
function chanfrein(l, h, p, b) { // boîte à arêtes biseautées, 1 unité = vraie taille (motifs non étirés)
  const cle = [l, h, p].map(q => q.toFixed(3)).join(); if (chanf[cle]) return chanf[cle];
  const X = l / 2, Y = h / 2, Z = p / 2, P = [], N = [], tri = (a, c, d) => { const u = new THREE.Vector3().subVectors(c, a), w = new THREE.Vector3().subVectors(d, a), n = u.cross(w).normalize(), m = new THREE.Vector3().addVectors(a, c).add(d); if (n.dot(m) < 0) { n.negate();[c, d] = [d, c]; } for (const q of [a, c, d]) { P.push(q.x, q.y, q.z); N.push(n.x, n.y, n.z); } }, quad = (a, c, d, e) => { tri(a, c, d); tri(a, d, e); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  for (const s of [-1, 1]) { quad(V(s * X, -Y + b, -Z + b), V(s * X, Y - b, -Z + b), V(s * X, Y - b, Z - b), V(s * X, -Y + b, Z - b)); quad(V(-X + b, s * Y, -Z + b), V(X - b, s * Y, -Z + b), V(X - b, s * Y, Z - b), V(-X + b, s * Y, Z - b)); quad(V(-X + b, -Y + b, s * Z), V(X - b, -Y + b, s * Z), V(X - b, Y - b, s * Z), V(-X + b, Y - b, s * Z)); }
  for (const s of [-1, 1]) for (const t of [-1, 1]) { quad(V(s * X, t * (Y - b), -Z + b), V(s * (X - b), t * Y, -Z + b), V(s * (X - b), t * Y, Z - b), V(s * X, t * (Y - b), Z - b)); quad(V(-X + b, s * Y, t * (Z - b)), V(-X + b, s * (Y - b), t * Z), V(X - b, s * (Y - b), t * Z), V(X - b, s * Y, t * (Z - b))); quad(V(s * X, -Y + b, t * (Z - b)), V(s * (X - b), -Y + b, t * Z), V(s * (X - b), Y - b, t * Z), V(s * X, Y - b, t * (Z - b))); for (const w of [-1, 1]) tri(V(s * X, t * (Y - b), w * (Z - b)), V(s * (X - b), t * Y, w * (Z - b)), V(s * (X - b), t * (Y - b), w * Z)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return chanf[cle] = g;
}
export function rocher(q = 1, detail = 5) { // boule taillée par des plans de cassure, normales calculées sur la forme
  if (allege()) detail = detail > 3 ? 2 : 1; const o = new THREE.IcosahedronGeometry(1, detail), p = o.attributes.position, n = o.attributes.normal, B = Array.from({ length: 12 }, (_, k) => [new THREE.Vector3(hach(k, q + 1) - .5, hach(k, q + 20) - .4, hach(k, q + 40) - .5).normalize(), .62 + .28 * hach(k, q + 60)]);
  const f = d => { let r = 1.05; for (const [b, h] of B) { const t = d.dot(b); if (t > .05) r = Math.min(r, h / t); } return r + .03 * Math.sin(d.x * 9 + q) * Math.sin(d.y * 11) * Math.sin(d.z * 10); }, d = new THREE.Vector3(), t = new THREE.Vector3(), w = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); t.set(-d.z, 0, d.x); if (t.lengthSq() < .02) t.set(0, -d.z, d.y); t.normalize(); w.crossVectors(d, t); const r = f(d); a.copy(d).addScaledVector(t, .05).normalize(); a.multiplyScalar(f(a)).addScaledVector(d, -r); b.copy(d).addScaledVector(w, .05).normalize(); b.multiplyScalar(f(b)).addScaledVector(d, -r); a.cross(b).normalize(); if (a.dot(d) < 0) a.negate(); p.setXYZ(i, d.x * r, d.y * r, d.z * r); n.setXYZ(i, a.x, a.y, a.z); } return o;
}
