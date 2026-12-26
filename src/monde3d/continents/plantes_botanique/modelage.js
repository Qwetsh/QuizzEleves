/* Modelage propre au continent botanique : barres fines, tiges effilées, pétales, houppes de feuilles, eau vive, étiquettes. */
import { memoire } from '../../socle/memoire.js';
import { THREE, hasard, hach, coul, mix, borne, lisse, enrichir, matUnique, mat, Kit } from '../../socle/index.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), boite0 = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), gaine = new THREE.CylinderGeometry(.7071, .7071, 1, 4, 1, true).rotateY(Math.PI / 4).toNonIndexed(), grain = new THREE.SphereGeometry(1, 5, 4).toNonIndexed(), HAUT = V(0, 1, 0), Q = new THREE.Quaternion();
export const lerpC = (a, b) => { a = coul(a); b = coul(b); return g => a.clone().lerp(b, borne(g)); };
gaine.computeVertexNormals(); // arêtes vives, sans bouts : 8 triangles au lieu de 12
/* Petite bille à 30 triangles : fleurs, boutons, perles */
export const bille = (k, m, c, r, x, y, z, sy = 1) => k.add(m, grain, c, { x, y, z, sx: r, sy: r * sy, sz: r });
/* Barre droite entre deux points (12 triangles) : ossatures, cordes, tiges */
export function barre(k, m, c, a, b, e = .05, e2 = e) { const A = V(...a), d = V(...b).sub(A), l = d.length(); if (l < 1e-4) return; if (k.fil && e < .04 && m !== 'metal' && m !== 'lumineux') m = 'fil'; return k.add(m, (e < .06 ? gaine : boite0).clone().scale(e, l + e * .4, e2).applyQuaternion(Q.setFromUnitVectors(HAUT, d.clone().normalize())).translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2), c); }
export const ligne = (k, m, c, pts, e, ferme = false) => { for (let i = 0; i + 1 < pts.length + (ferme ? 1 : 0); i++) barre(k, m, c, pts[i], pts[(i + 1) % pts.length], e); };
/* Corde qui pend entre deux points */
export const corde = (a, b, creux = .3, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n; return [mix(a[0], b[0], q), mix(a[1], b[1], q) - creux * 4 * q * (1 - q), mix(a[2], b[2], q)]; });
/* Grille (u, v) → position ; aG = valeur 0..1 qui sert au dégradé */
export function nappe(f, nu, nv, g = u => u) { const P = [], G = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...f(i / nu, j / nv)); G.push(g(i / nu, j / nv)); if (i < nu && j < nv) { const k = i * (nv + 1) + j; I.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1); } } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('aG', new THREE.Float32BufferAttribute(G, 1)); o.setIndex(I); o.computeVertexNormals(); return o; }
/* Tige, branche, racine : points + rayon variable r(u), f(u, angle) déforme la section */
export function fuseau(pts, r, { n = 12, rad = 7, f = null, g = u => u } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), F = c.computeFrenetFrames(n, false), P = c.getSpacedPoints(n), R = typeof r === 'function' ? r : u => mix(r[0], r[1], u);
  const o = nappe((u, v) => { const i = Math.round(u * n), a = v * 6.28318, q = R(u) * (f ? f(u, a) : 1), x = -Math.cos(a), y = Math.sin(a), p = P[i], N = F.normals[i], B = F.binormals[i]; return [p.x + q * (x * N.x + y * B.x), p.y + q * (x * N.y + y * B.y), p.z + q * (x * N.z + y * B.z)]; }, n, rad, g);
  const N = o.attributes.normal; { const I = o.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } o.computeVertexNormals(); } for (let i = 0; i <= n; i++) { const a = i * (rad + 1), b = a + rad, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  // le sens des faces dépend du repère : on vérifie que les normales sortent
  const p0 = o.attributes.position, m = Math.floor(n / 2), i0 = m * (rad + 1), s = V(p0.getX(i0), p0.getY(i0), p0.getZ(i0)).sub(P[m]); if (s.dot(V(N.getX(i0), N.getY(i0), N.getZ(i0))) < 0) { const I = o.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } for (let i = 0; i < N.array.length; i++) N.array[i] *= -1; } return o;
}
/* Pétale ou feuille le long de +x. profil(u) → [x, y] ; larg(u) → 0..1 ; creux : bords relevés */
export function petale(l, w, { n = 6, m = 4, profil = u => [u * l, 0], larg = u => Math.sin(Math.PI * Math.min(1, u * .92 + .06)) ** .7, creux = 0, onde = 0, g = u => u } = {}) { return nappe((u, v) => { const [x, y] = profil(u), q = (v - .5) * 2, W = w * Math.max(.03, larg(u)); return [x, y + creux * q * q * W + onde * Math.sin(u * 9 + q * 7) * u * W, q * W]; }, n, m, (u, v) => g(u, v * 2 - 1)); }
/* Ajoute une géométrie avec un dégradé : f(aG) rend une couleur, ou un nombre qui multiplie c */
export function degrade(k, m, geo, f, t = {}, c = '#ffffff') { if (geo.index) geo = geo.toNonIndexed(); const d = k.lots[m]?.c.length || 0; k.add(m, geo, c, t); const L = k.lots[m].c, A = geo.attributes.aG; for (let i = 0; i < A.count; i++) { const q = f(A.getX(i)), r = q.r ?? q, v = q.g ?? q, b = q.b ?? q; L[d + 3 * i] *= r; L[d + 3 * i + 1] *= v; L[d + 3 * i + 2] *= b; } return k; }
/* n copies autour de l'axe y ; rz = inclinaison vers le haut */
export function corolle(k, m, geo, f, n, { y = 0, rz = 0, d = 0, a = 0, c = '#ffffff', jeu = 0, s = 1 } = {}) { if (geo.index) geo = geo.toNonIndexed(); for (let i = 0; i < n; i++) { const an = a + i / n * 6.28318 + jeu * k.r(-.3, .3), e = s * (1 + jeu * k.r(-.12, .12)); degrade(k, m, geo, f, { x: Math.cos(an) * d, y, z: -Math.sin(an) * d, ry: an, rz: rz + jeu * k.r(-.12, .12), sx: e, sy: e, sz: e }, c); } }
/* Houppe : boule bosselée, plus claire en haut, couverte de petites feuilles qui cassent la silhouette */
const HO = memoire({});
function houppeGeo(q, n, t, d) {
  return HO[[q, n, t, d]] ||= (() => {
    const r = hasard(q * 31 + n), v = V(), forme = v => .88 + .15 * Math.sin(v.x * 4.6 + q * 2) * Math.cos(v.y * 5.2 + q) + .1 * Math.sin(v.z * 8 + q * 3) * Math.sin(v.x * 7 + q);
    let o = new THREE.IcosahedronGeometry(1, d); o.deleteAttribute('uv'); o.deleteAttribute('normal'); o = mergeVertices(o, 1e-4); const p = o.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); v.multiplyScalar(forme(v)); p.setXYZ(i, v.x, v.y, v.z); } o.computeVertexNormals(); o = o.toNonIndexed();
    const P = [...o.attributes.position.array], N = [...o.attributes.normal.array], G = []; for (let i = 0; i < P.length; i += 3) { const y = P[i + 1]; G.push(.62 + .3 * lisse(-.9, .7, y) + .1 * hach(Math.round(P[i] * 5), Math.round(P[i + 2] * 5), q)); }
    const a = V(), b = V(), h = V(); for (let i = 0; i < n; i++) { v.set(r(-1, 1), r(-.55, 1), r(-1, 1)).normalize(); const e = forme(v) * r(.95, 1.06), T = t * r(.7, 1.3); a.set(r(-1, 1), r(-1, 1), r(-1, 1)).cross(v).normalize(); b.crossVectors(v, a); a.addScaledVector(v, r(.05, .75)).normalize(); const B = v.clone().multiplyScalar(e), M = B.clone().addScaledVector(a, T * .5), E = B.clone().addScaledVector(a, T).addScaledVector(v, -T * .12); const L = M.clone().addScaledVector(b, T * .32), R = M.clone().addScaledVector(b, -T * .32); h.crossVectors(R.clone().sub(B), L.clone().sub(B)); const S = h.dot(v) > 0 ? [B, R, E, B, E, L] : [B, E, R, B, L, E], cl = r(.72, 1.4) * (.72 + .32 * lisse(-.6, .8, v.y)); h.normalize().multiplyScalar(h.dot(v) > 0 ? .75 : -.75).addScaledVector(v, .6).normalize(); for (const s of S) { P.push(s.x, s.y, s.z); N.push(h.x, h.y, h.z); G.push(cl); } }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); f.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); f.setAttribute('aG', new THREE.Float32BufferAttribute(G, 1)); return f;
  })();
}
export const houppe = (k, c, r, x, y, z, q = 0, { n = 90, t = .3, d = 3, sx = 1, sy = .85, sz = 1, m = 'feuille' } = {}) => degrade(k, m, houppeGeo(q % 4, n, t, d), g => g, { x, y, z, ry: q * 1.7, sx: r * sx, sy: r * sy, sz: r * sz }, c);
/* Matière qui luit de sa propre couleur (champignons, lampions) tout en gardant son modelé */
const ML = memoire({}); export const matLueur = (force = .8, o = {}) => ML[force] ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: THREE.DoubleSide, ...o }), { cle: 'lueur' + force, couleur: 'diffuseColor.rgb*=.85+.3*vn3(vLoc*4.);', emission: `totalEmissiveRadiance+=diffuseColor.rgb*${force.toFixed(2)};` });
/* Kit à fils : ses barres très fines (cordes, poils, petits bois) forment un lot à part, sans ombre ni ombrage de contact */
export const kitFin = g => Object.assign(new Kit(g), { fil: true });
/* Ordre mêlé : en qualité réduite, le rendu ne garde que le début des listes d'herbes ; les rangs restent ainsi complets */
export const meler = L => L.map((p, i) => [hach(i, 77), p]).sort((a, b) => a[0] - b[0]).map(e => e[1]);
/* Finition d'un groupe sorti de kit : lots « lueur » et « petale » (double face, un peu translucides) ; les menus tissus ne portent pas d'ombre */
export const finir = (g, f = 1.15) => { g.traverse(o => { if (o.name === 'lueur') o.material = matLueur(f); else if (o.name === 'petale') o.material = matLueur(.13); else if (o.name === 'tissu') o.castShadow = false; else if (o.name === 'fil') { o.material = mat('lisse'); o.castShadow = false; o.name = 'gazon'; } }); return g; };
/* n petites fleurs à cinq pétales posées sur le haut d'une boule de rayon R */
const ET = (() => { const P = [], G = []; for (let i = 0; i < 5; i++) { const f = (r, d, y) => [Math.cos(i * 1.2566 + d) * r, y, -Math.sin(i * 1.2566 + d) * r], a = f(.8, -.5, .16), b = f(1, 0, .2), c = f(.8, .5, .16); P.push(0, 0, 0, ...a, ...b, 0, 0, 0, ...b, ...c); G.push(0, .8, 1, 0, 1, .8); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('aG', new THREE.Float32BufferAttribute(G, 1)); o.computeVertexNormals(); return o; })();
export const etoile = (k, m, c, r, x, y, z, a = 0, t = 0) => { k.pousse(x, y, z, -a, 1, 0, -t); degrade(k, m, ET, g => .55 + .55 * g, { sx: r, sy: r, sz: r, ry: a * 3 }, c); return k.tire(); };
export function fleurir(k, m, C, r, x, y, z, R, n, { sy = .85, bas = 1.05 } = {}) { for (let i = 0; i < n; i++) { const t = Math.acos(1 - bas * (i + .5) / n), a = i * 2.39996 + x * 7; etoile(k, m, C[i % C.length], r * k.r(.8, 1.2), x + Math.sin(t) * Math.cos(a) * R, y + Math.cos(t) * R * sy, z + Math.sin(t) * Math.sin(a) * R, a, t * .9); } }
/* EAU VIVE : cascades (chute = 1), vasques et bassins (chute = 0). On empile des nappes puis on rend un seul maillage. */
export class EauVive {
  constructor() { this.P = []; this.E = []; this.I = []; }
  pose(f, nu, nv, chute, longueur = 1) { const d = this.P.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { this.P.push(...f(i / nu, j / nv)); this.E.push(j / nv * 2 - 1, i / nu * longueur, chute, i / nu); if (i < nu && j < nv) { const k = d + i * (nv + 1) + j; this.I.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1); } } return this; }
  disque(x, y, z, r, rz = r) { return this.pose((u, v) => [x + Math.cos(v * 6.2832) * r * u, y, z + Math.sin(v * 6.2832) * rz * u], 5, 32, 0, r); }
  /* rideau rond qui tombe d'une vasque */
  cloche(x, y, z, r0, r1, h) { return this.pose((u, v) => { const r = mix(r0, r1, Math.sqrt(u)); return [x + Math.cos(v * 6.2832) * r, y - h * u * u + .05 * h * Math.sin(u * 3.14), z + Math.sin(v * 6.2832) * r]; }, 8, 40, 2, h); }
  maillage() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(this.E, 4)); g.setIndex(this.I); g.computeVertexNormals();
    const o = new THREE.Mesh(g, enrichir(new THREE.MeshStandardMaterial({ roughness: .14, transparent: true, forceSinglePass: true, side: THREE.DoubleSide, depthWrite: false }), { cle: 'eau-vive', teteV: 'attribute vec4 aE;varying vec4 vE;', sommet: 'vE=aE;', tete: 'varying vec4 vE;',
      couleur: `{float ch=step(.5,vE.z),ro=step(1.5,vE.z);vec2 q=mix(vLoc.xz*2.2+vec2(uT*.1,uT*.16),vec2(vE.x*mix(3.2,16.,ro),vE.y*1.1-uT*2.6),ch);float a=fb3(vec3(q*vec2(1.5,mix(1.5,.6,ch)),uT*.2)),b=fb3(vec3(q*vec2(5.,mix(5.,1.1,ch)),uT*.35));gH=a+.5*b;float e=smoothstep(mix(.66,.42,ch),mix(.82,.66,ch),a*.5+b*.5+.14*ch*vE.w);
diffuseColor.rgb=mix(mix(vec3(.05,.26,.42),vec3(.18,.56,.72),a+.25*ch),vec3(.93,.99,1.),e*mix(.55,.95,ch));float bd=1.-smoothstep(.72,1.,abs(vE.x)+.3*(b-.5));diffuseColor.a=mix(.9,mix(.5,.95,e)*mix(bd,.75,ro),ch);gR=.4*e;}`, normale: 'normal=bosse(-vViewPosition,normal,gH,.05,faceDirection);', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*(.07+.2*step(.5,vE.z));' })); o.receiveShadow = true; o.renderOrder = 2; o.name = 'eau vive'; return o;
  }
}
/* ÉTIQUETTES ET DESSINS : une seule texture dessinée par le code, découpée en cases */
export class Planche {
  constructor() { const c = this.c = document.createElement('canvas'); c.width = c.height = 2048; this.x = c.getContext('2d'); this.n = 0; this.P = []; this.N = []; this.UV = []; this.I = []; }
  /* étiquette de jardin : nom français + nom latin ; rend sa case [u0, v0, u1, v1] en pixels */
  etiquette(nom, latin, { fond = '#f3ead2', encre = '#2f3a22', filet = '#5c8a34' } = {}) { const i = this.n++, l = 512, h = 176, X = i % 4 * l, Y = (i / 4 | 0) * h, x = this.x; x.fillStyle = fond; x.fillRect(X, Y, l, h); x.strokeStyle = filet; x.lineWidth = 9; x.strokeRect(X + 13, Y + 13, l - 26, h - 26); x.fillStyle = encre; x.textAlign = 'center'; const ecris = (t, f, y, max) => { let s = f; do x.font = (max ? 'italic ' : 'bold ') + s + 'px Georgia, serif'; while (x.measureText(t).width > l - 56 && s-- > 12); x.fillText(t, X + l / 2, Y + y); }; ecris(nom, latin ? 62 : 54, latin ? 88 : 106); if (latin) ecris(latin, 38, 140, true); return [X, Y, X + l, Y + h]; }
  /* pose un rectangle (ou un disque) tourné vers +z dans le repère courant du kit k */
  pose(k, z, l, h, t = {}) { const g = t.disque ? new THREE.CircleGeometry(.5, 48) : new THREE.PlaneGeometry(1, 1), o = new THREE.Object3D(); o.position.set(t.x || 0, t.y || 0, t.z || 0); o.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0, 'YXZ'); o.scale.set(l, h, 1); o.updateMatrix(); g.applyMatrix4(k.M.at(-1).clone().multiply(o.matrix)); const d = this.P.length / 3, uv = g.attributes.uv; this.P.push(...g.attributes.position.array); this.N.push(...g.attributes.normal.array); for (let i = 0; i < uv.count; i++) this.UV.push(mix(z[0], z[2], uv.getX(i)) / 2048, 1 - mix(z[3], z[1], uv.getY(i)) / 2048); for (const i of g.index.array) this.I.push(d + i); }
  maillage() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.UV, 2)); g.setIndex(this.I); const t = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); o.receiveShadow = true; o.name = 'étiquettes'; return o; }
}
/* Pancarte sur piquet, inclinée vers le joueur */
export function pancarte(k, pl, zone, x, y, z, { ry = 0, l = .84, h = .29, haut = .42, s = 1, incl = -.45 } = {}) { k.dans(x, y, z, ry, s, () => { barre(k, 'bois', '#6b4a2c', [0, -.15, -.04], [0, haut, -.04], .055); k.pousse(0, haut, 0, 0, 1, incl); k.boite('planches', '#7d5834', l + .08, h + .07, .045, 0, -h / 2 - .035, -.03); pl.pose(k, zone, l, h, { z: -.002 }); k.tire(); }); }
export { V, hach, mix, borne, lisse, coul, hasard, matUnique, enrichir };
