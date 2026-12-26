/* Outils communs de l'île du Sport : tracés au sol, nappes, barres, fanions qui ondulent, eau de piscine, palette. */
import { THREE, enrichir, coul } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
export const { sin, cos, PI, hypot, atan2, round, max, min, abs, sqrt } = Math, TAU = 2 * PI;
export const BLANC = '#e6e4de', BLANC2 = '#cfcdca', GRIS = '#8f93a0', NUIT = '#2b3350', BETON = '#c4bfb6', BRIQUE = '#c4482e', BLEU = '#1f8fd6', CYAN = '#22b9d8', JAUNE = '#ffc928', ORANGE = '#ff7d26', VERT = '#8fd13a', ROUGE = '#e2393c', ROSE = '#ef4f8c', VIOLET = '#7a55d6', PELOUSE = '#4f9a33', PELOUSE2 = '#66b43c';
export const VIVES = [ROUGE, ORANGE, JAUNE, VERT, CYAN, BLEU, VIOLET, ROSE];
/* Les pièces minces se passent d'arêtes adoucies : quatre fois moins de triangles */
const F = memoire({}), cube = () => F.cube ||= new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
export const alleger = k => { const b = k.boite; k.boite = (m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) => min(l, h, p) < .12 ? k.add(m, cube(), c, { x, y: y + h / 2, z, ry, rx, rz, sx: l, sy: h, sz: p }) : b.call(k, m, c, l, h, p, x, y, z, ry, rx, rz); return k; };
const geo = (P, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (I) g.setIndex(I); return g; };
/* Nappe : rangs = [[[x,y,z],…],…] de même longueur. vers(x,y,z) ou [x,y,z] : côté visible. doux : normales lissées */
export function nappe(k, m, c, rangs, vers = [0, 1, 0], doux = false) {
  const P = rangs.flat(2), n = rangs[0].length, I = []; for (let i = 0; i + 1 < rangs.length; i++) for (let j = 0; j + 1 < n; j++) { const a = i * n + j, b = a + n; I.push(a, a + 1, b, a + 1, b + 1, b); }
  let g = geo(P, I); if (!doux) g = g.toNonIndexed(); g.computeVertexNormals(); const N = g.attributes.normal, Q = g.attributes.position; let s = 0; for (let i = 0; i < N.count; i++) { const v = typeof vers === 'function' ? vers(Q.getX(i), Q.getY(i), Q.getZ(i)) : vers; s += N.getX(i) * v[0] + N.getY(i) * v[1] + N.getZ(i) * v[2]; }
  if (doux) g = g.toNonIndexed(); if (s < 0) { for (const a of [g.attributes.position, g.attributes.normal]) for (let i = 0; i < a.count; i += 3) { const t = [a.getX(i), a.getY(i), a.getZ(i)]; a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)); a.setXYZ(i + 1, ...t); } const M = g.attributes.normal; for (let i = 0; i < M.count; i++) M.setXYZ(i, -M.getX(i), -M.getY(i), -M.getZ(i)); }
  return k.add(m, g, c);
}
/* Tracés posés à plat à la hauteur y */
export const trait = (k, c, x1, z1, x2, z2, w = .035, y = .02, m = 'lisse') => { const d = hypot(x2 - x1, z2 - z1) || 1, u = -(z2 - z1) / d * w / 2, v = (x2 - x1) / d * w / 2; return nappe(k, m, c, [[[x1 + u, y, z1 + v], [x2 + u, y, z2 + v]], [[x1 - u, y, z1 - v], [x2 - u, y, z2 - v]]]); };
export const rect = (k, m, c, x, z, l, p, y = .01) => nappe(k, m, c, [[[x - l / 2, y, z - p / 2], [x + l / 2, y, z - p / 2]], [[x - l / 2, y, z + p / 2], [x + l / 2, y, z + p / 2]]]);
export const cadre = (k, c, x, z, l, p, w = .035, y = .02) => { for (const s of [-1, 1]) { trait(k, c, x - l / 2 - w / 2, z + s * p / 2, x + l / 2 + w / 2, z + s * p / 2, w, y); trait(k, c, x + s * l / 2, z - p / 2, x + s * l / 2, z + p / 2, w, y); } };
/* Anneau ou secteur entre r1 et r2, de l'angle a0 à a1 (x = cos, z = sin) */
export const secteur = (k, m, c, x, z, r1, r2, a0 = 0, a1 = TAU, y = .015, n = 0) => { n ||= max(3, round(abs(a1 - a0) * 6 + r2 * 2)); const L = r => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + cos(a) * r, y, z + sin(a) * r]; }); return nappe(k, m, c, [L(r1), L(r2)]); };
export const arcSol = (k, c, x, z, r, a0 = 0, a1 = TAU, w = .035, y = .02, n = 0) => secteur(k, 'lisse', c, x, z, r - w / 2, r + w / 2, a0, a1, y, n);
/* Ovale à deux droites : demi-droite L, rayon r ; suite de points [x, z, nx, nz] dans le sens des aiguilles inverse (vu du dessus, z vers le bas) */
export function ovale(L, r, n = 16) { const T = []; for (let i = 0; i <= n; i++) { const a = PI / 2 - i / n * PI; T.push([L + cos(a) * r, sin(a) * r, cos(a), sin(a)]); } for (let i = 0; i <= n; i++) { const a = -PI / 2 - i / n * PI; T.push([-L + cos(a) * r, sin(a) * r, cos(a), sin(a)]); } T.push(T[0]); return T; }
export const bandeOvale = (k, m, c, L, r1, r2, y = .015, n = 16) => nappe(k, m, c, [ovale(L, r1, n).map(p => [p[0], y, p[1]]), ovale(L, r2, n).map(p => [p[0], y, p[1]])]);
/* Point qui court sur l'ovale, sens inverse des aiguilles : d = distance parcourue. Rend [x, z, cap] (cap : ry d'un personnage tourné vers +z) */
export function courir(L, r, d) { const D = 2 * L, C = PI * r, T = 2 * D + 2 * C; d = ((d % T) + T) % T; if (d < D) return [-L + d, r, PI / 2]; d -= D; if (d < C) { const a = PI / 2 - d / r; return [L + cos(a) * r, sin(a) * r, PI / 2 + d / r]; } d -= C; if (d < D) return [L - d, -r, -PI / 2]; d -= D; const a = -PI / 2 - d / r; return [-L + cos(a) * r, sin(a) * r, -PI / 2 + d / r]; }
const q = new THREE.Quaternion(), e = new THREE.Euler(), A = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
/* Tige ronde entre deux points, r0 au départ, r1 à l'arrivée */
export function tige(k, m, c, a, b, r0 = .03, r1 = r0, n = 6, ouvert = true) { A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = A.length(); if (l < 1e-5) return k; e.setFromQuaternion(q.setFromUnitVectors(Y, A.divideScalar(l)), 'YXZ'); return k.cyl(m, c, r1, r0, l, n, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - l / 2, (a[2] + b[2]) / 2, { rx: e.x, ry: e.y, rz: e.z, ouvert }); }
export const pli = (k, m, c, L, r = .03, n = 6) => { for (let i = 0; i + 1 < L.length; i++) tige(k, m, c, L[i], L[i + 1], r, r, n); return k; };
/* Profil tourné à arêtes vives : pts = [[rayon, y], …] de bas en haut */
export function revolution(k, m, c, pts, n = 24, x = 0, y = 0, z = 0) { for (let i = 0; i + 1 < pts.length; i++) { const L = [pts[i], pts[i + 1]].map(([r, h]) => Array.from({ length: n + 1 }, (_, j) => { const a = j / n * TAU; return [x + cos(a) * r, y + h, z + sin(a) * r]; })), u = pts[i], v = pts[i + 1], pl = abs(u[1] - v[1]) < 1e-5; nappe(k, m, c, L, pl ? [0, v[0] < u[0] ? 1 : -1, 0] : (X, H, Z) => { const d = hypot(X - x, Z - z) || 1, a = v[1] - u[1], b = u[0] - v[0]; return [(X - x) / d * a, b, (Z - z) / d * a]; }, !pl); } return k; }
/* --- Fanions : un seul maillage qui ondule dans la carte graphique --- */
export class Fanions {
  constructor() { this.P = []; this.N = []; this.C = []; this.V = []; this.n = 0; }
  /* forme : 'droit' | 'voile' (oriflamme verticale tenue à gauche) | 'pointe' (guirlande, accrochée par le haut). motif(u,w) → 0..2, choix de couleur */
  poser(k, x, y, z, ry, L, H, C, { forme = 'droit', motif = (u, w) => w < .5 ? 0 : 1, vif = 1 } = {}) {
    k.pousse(x, y, z, ry); const M = k.M.at(-1), nn = new THREE.Vector3(0, 0, 1).transformDirection(M), v = new THREE.Vector3(), K = C.map(coul), pt = forme === 'pointe', nu = pt ? 1 : 9, nv = pt ? 2 : 6, ph = this.n++ * 1.7;
    const pos = (u, w) => forme === 'voile' ? [u * L * (w < .8 ? 1 : 1 - ((w - .8) / .2) ** 2), w * H] : pt ? [(u - .5) * L * (1 - w), -w * H] : [u * L, (w - .5) * H];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const c = K[motif((i + .5) / nu, (j + .5) / nv) % K.length]; for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) { const u = a / nu, w = b / nv, [X, Yy] = pos(u, w); v.set(X, Yy, 0).applyMatrix4(M); this.P.push(v.x, v.y, v.z); this.N.push(nn.x, nn.y, nn.z); this.C.push(c.r, c.g, c.b); this.V.push(pt ? w : u, ph, (pt ? .25 * H : .14 * L) * vif); } } k.tire();
  }
  /* Mât métallique et drapeau imaginaire */
  mat(k, x, y, z, h, L, H, C, o = {}) { k.cyl('metal', '#d9dce4', .018, .028, h, 7, x, y, z); k.boule('metal', JAUNE, .045, x, y + h + .02, z, { n: 7 }); this.poser(k, x + .02, y + h - H * .55, z, o.ry ?? .3, L, H, C, o); }
  /* Oriflamme : mât courbe et voile verticale */
  voile(k, x, y, z, h, C, ry = .25) { k.cyl('metal', '#d9dce4', .012, .022, h, 6, x, y, z); k.cyl('lisse', NUIT, .09, .11, .05, 10, x, y, z); this.poser(k, x, y + h * .22, z, ry, h * .27, h * .77, C, { forme: 'voile', motif: (u, w) => (w * 5 + u * .8 | 0) % C.length, vif: .7 }); }
  /* Guirlande de petits triangles entre deux points */
  guirlande(k, a, b, C, { creux = .25, pas = .17, t = .13 } = {}) { const l = hypot(b[0] - a[0], b[2] - a[2]), n = max(3, round(l / pas)), at = s => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s - 4 * creux * s * (1 - s), a[2] + (b[2] - a[2]) * s], ry = atan2(-(b[2] - a[2]), b[0] - a[0]); const L = Array.from({ length: 9 }, (_, i) => at(i / 8)); for (let i = 0; i < 8; i++) tige(k, 'lisse', BLANC, L[i], L[i + 1], .007, .007, 3); for (let i = 0; i < n; i++) { const p = at((i + .5) / n); this.poser(k, p[0], p[1], p[2], ry, t, t * 1.25, [C[i % C.length]], { forme: 'pointe', motif: () => 0 }); } }
  maille() { const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', this.P, 3], ['normal', this.N, 3], ['color', this.C, 3], ['aV', this.V, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    const m = enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide }), { cle: 'sport-fanion', teteV: 'attribute vec3 aV;varying float vO;', tete: 'varying float vO;', sommet: '{float o=uT*4.6-aV.x*6.+aV.y;transformed+=normal*sin(o)*aV.z*aV.x;transformed.y-=aV.x*aV.x*.02;vO=cos(o)*min(1.,aV.x*3.);}', couleur: 'diffuseColor.rgb*=.96+.2*vO;' }), o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.name = 'fanions'; o.frustumCulled = false; return o; }
}
/* Eau de bassin : fond carrelé qui danse, reflets. (u : lignes noires au fond le long de x, tous les « pas » en z) */
export function bassin(parent, L, { pas = .3, z0 = 0 } = {}) { const P = [], I = []; for (const [x, y, z, l, p] of L) { const b = P.length / 3; P.push(x - l / 2, y, z - p / 2, x + l / 2, y, z - p / 2, x + l / 2, y, z + p / 2, x - l / 2, y, z + p / 2); I.push(b, b + 2, b + 1, b, b + 3, b + 2); } const g = geo(P, I); g.computeVertexNormals();
  const m = enrichir(new THREE.MeshStandardMaterial({ roughness: .08 }), { cle: 'sport-bassin', tete: 'uniform float uP,uZ;', uniforms: { uP: { value: pas }, uZ: { value: z0 } }, couleur: `{vec3 p=vLoc;float px=length(fwidth(p.xz));vec2 d=vec2(vn3(vec3(p.xz*2.3,uT*.5)),vn3(vec3(p.zx*2.3+7.,uT*.45)))-.5,q=p.xz+d*.11;vec2 e=abs(fract(q*7.)-.5);float jo=smoothstep(.40,.47,max(e.x,e.y))*(1.-smoothstep(.01,.05,px));vec3 c=mix(vec3(.05,.50,.72),vec3(.16,.74,.86),.5+.5*vn3(p*1.4));c=mix(c,vec3(.55,.93,.97),jo*.35);
float a=vn3(vec3(p.xz*3.1+d*2.,uT*.55)),b=vn3(vec3(p.xz*5.3-d*2.,uT*.7+4.)),ca=pow(1.-abs(a+b-1.),9.);c+=vec3(.5,.62,.55)*ca*.55;gH=a+.6*b;diffuseColor.rgb=c;}`, normale: 'normal=bosse(-vViewPosition,normal,gH,.035,faceDirection);', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.16;' });
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.name = 'bassin'; parent.add(o); return o; }
