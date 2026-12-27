/* Formes et matières propres aux pièces : blocs taillés, pavages, cornes, gemmes, toiles, lumières. */
import { memoire, oublier } from '../../socle/memoire.js';
import { THREE, U, hasard, borne, coul, mat, enrichir, BRUIT, hach, rocher, allege } from '../../socle/index.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z), melange = (a, b, k) => coul(a).clone().lerp(coul(b), borne(k));
/* --- polygones [[x,z], …], angles croissants --- */
export const cercle = (r, n = 24, f = () => 1, x = 0, z = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28319, q = r * f(a); return [x + Math.cos(a) * q, z + Math.sin(a) * q]; });
export const arc = (r0, r1, a0, a1, n = 3) => [...Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.cos(a) * r1, Math.sin(a) * r1]; }), ...Array.from({ length: n + 1 }, (_, i) => { const a = a1 + (a0 - a1) * i / n; return [Math.cos(a) * r0, Math.sin(a) * r0]; })];
export const adoucir = (p, q = .18) => allege() ? p : p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [[a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], [b[0] + (a[0] - b[0]) * q, b[1] + (a[1] - b[1]) * q]]; });
export const centre = p => { let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } return [x / p.length, z / p.length]; };
function couper(p, nx, nz, d) { const s = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], u = a[0] * nx + a[1] * nz - d, v = b[0] * nx + b[1] * nz - d; if (u <= 0) s.push(a); if (u * v < 0) { const k = u / (u - v); s.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } }); return s; }
/* Découpe un contour en n pierres irrégulières (Voronoï régularisé) */
export function pavage(graine, contour, n, joint = .03, tours = 2) {
  const r = hasard(graine * 17 + 3), R = Math.max(...contour.map(p => Math.hypot(...p))); let S = Array.from({ length: n }, () => { const a = r(0, 6.283), q = R * Math.sqrt(r()); return [Math.cos(a) * q, Math.sin(a) * q]; }), C;
  for (let t = 0; t <= tours; t++) { C = S.map((s, i) => { let p = contour; S.forEach((o, j) => { if (j === i || !p.length) return; const x = o[0] - s[0], z = o[1] - s[1], l = Math.hypot(x, z) || 1; p = couper(p, x / l, z / l, (x * (o[0] + s[0]) + z * (o[1] + s[1])) / 2 / l - joint / 2); }); return p; }); if (t < tours) S = S.map((s, i) => C[i].length > 2 ? centre(C[i]) : s); }
  return C.filter(p => p.length > 2);
}
/* Bloc de pierre : un polygone suivi le long d'un profil [[y, retrait, dx?, dz?], …] de bas en haut */
export function bloc(k, m, c, poly, prof, t, sansFond) {
  if (k.vide) return k.add(m); // déjà modelé (kit.js)
  const [cx, cz] = centre(poly), P = [], an = prof.map(([y, e, dx = 0, dz = 0]) => poly.map(([x, z]) => { const l = Math.hypot(x - cx, z - cz) || 1, q = Math.max(.02, 1 - e / l); return [cx + (x - cx) * q + dx, y, cz + (z - cz) * q + dz]; })), n = poly.length;
  for (let j = 0; j + 1 < an.length; j++) for (let i = 0; i < n; i++) { const a = an[j][i], b = an[j][(i + 1) % n], d = an[j + 1][i], e = an[j + 1][(i + 1) % n]; P.push(...a, ...d, ...e, ...a, ...e, ...b); }
  for (const [q, s] of sansFond ? [[an.length - 1, 1]] : [[an.length - 1, 1], [0, 0]]) { const p = prof[q], o = [cx + (p[2] || 0), p[0], cz + (p[3] || 0)]; for (let i = 0; i < n; i++) { const a = an[q][i], b = an[q][(i + 1) % n]; P.push(...o, ...(s ? b : a), ...(s ? a : b)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return k.add(m, g, c, t);
}
export const dalle = (k, m, c, poly, y0, y1, b = .02, t) => bloc(k, m, c, poly, [[y0, 0], [y1 - b, 0], [y1, b]], t, true);
/* Couronne de n claveaux entre deux rayons */
export function couronne(k, m, c, r0, r1, n, y0, y1, { joint = .02, dec = 0, b = .02, inegal = 0, ecart = 0, teintes = null } = {}) { const r = k.r, A = Array.from({ length: n + 1 }, (_, i) => dec + (i + (i && i < n ? r(-inegal, inegal) : 0)) / n * 6.28319), j = joint / (r0 + r1); for (let i = 0; i < n; i++) dalle(k, m, teintes ? teintes[i % teintes.length] : c, arc(r0 + joint / 2, r1 - joint / 2, A[i] + j, A[i + 1] - j, Math.max(1, Math.ceil((allege() ? 20 : 40) / n))), y0, y1 + r(-ecart, ecart), b); }
/* Tube effilé : branche, corne, mèche, membre. bouts=true arrondit les extrémités */
export function corne(k, m, c, pts, r0, r1, n = 10, rad = 8, { bouts = false, fin = 1, t } = {}) {
  if (k.vide) { k.add(m); if (bouts) k.add(m).add(m); return k; }
  if (allege()) { n = Math.max(2, Math.ceil(n * .6)); rad = Math.min(rad, 5); }
  const cu = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), g = new THREE.TubeGeometry(cu, n, 1, rad), p = g.attributes.position, o = V3();
  for (let i = 0; i <= n; i++) { cu.getPointAt(i / n, o); const q = r0 + (r1 - r0) * (i / n) ** fin; for (let j = 0; j <= rad; j++) { const a = i * (rad + 1) + j; p.setXYZ(a, o.x + (p.getX(a) - o.x) * q, o.y + (p.getY(a) - o.y) * q, o.z + (p.getZ(a) - o.z) * q); } }
  k.add(m, g, c, t); if (bouts) { k.boule(m, c, r0, ...pts[0], { n: 12 }); k.boule(m, c, r1, ...pts.at(-1), { n: 12 }); } return k;
}
/* Volume organique lisse : f(d) déplace chaque direction d de la sphère unité */
const ico = memoire({}); const sphere = n => ico[n] ||= (() => { const o = new THREE.IcosahedronGeometry(1, n); o.deleteAttribute('uv'); o.deleteAttribute('normal'); return mergeVertices(o, 1e-4); })();
export function galet(k, m, c, f, x = 0, y = 0, z = 0, n = 8, t = {}) { const g = sphere(n).clone(), p = g.attributes.position, d = V3(); for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); f(d); p.setXYZ(i, d.x, d.y, d.z); } g.computeVertexNormals(); return k.add(m, g, c, { ...t, x, y, z }); }
/* Caillou léger */ const rocs = memoire({}); export const caillou = (k, c, r, x, y, z, g = 1, t = {}) => k.add('roche', rocs[g % 7 + (r < .11 ? 'p' : '')] ||= rocher(g % 7, r < .11 ? 1 : 2), c, { ry: g, ...t, x, y, z, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? .8), sz: r * (t.sz ?? 1) });
/* Végétation basse */
const mousses = memoire([]); export function mousse(k, c, r, x, y, z, q = 0, t = {}) { const i = q % 4 + (r < .3 ? 4 : 0), g = mousses[i] ||= (() => { const g = sphere((i > 3 ? 2 : 3) - (allege() ? 1 : 0)).clone(), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const a = p.getX(j), b = p.getY(j), d = p.getZ(j), s = .84 + .2 * Math.sin(a * 5 + i * 2) * Math.cos(d * 6 + i) + .12 * Math.sin(d * 9 + i * 3) * Math.sin(b * 8 + a * 7); p.setXYZ(j, a * s, b * s, d * s); } g.computeVertexNormals(); return g; })(); return k.add('feuille', g, c, { x, y, z, ry: q * 1.9, sx: r, sy: r * .5, sz: r, ...t }); }
export function herbe(k, c, h, x, y, z, n = 6) { if (allege()) n = Math.ceil(n / 2); const P = [], N = [], r = k.r; for (let i = 0; i < n; i++) { const a = r(0, 6.283), co = Math.cos(a), s = Math.sin(a), w = h * .055, p = h * r(.25, .7), H = h * r(.65, 1.1), o = h * .12, q = (u, v) => [co * (o + p * v * v) - s * u, H * v, s * (o + p * v * v) + co * u]; P.push(...q(-w, 0), ...q(w, 0), ...q(w * .7, .55), ...q(-w, 0), ...q(w * .7, .55), ...q(-w * .7, .55), ...q(-w * .7, .55), ...q(w * .7, .55), ...q(0, 1)); for (let j = 0; j < 9; j++) N.push(co * .15, 1, s * .15); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return k.add('herbe', g, melange(c, '#2f4a1c', .32), { x, y, z }); }
const petale = new THREE.SphereGeometry(1, 6, 4); export function fleur(k, c, s, x, y, z) { const h = s * k.r(1.6, 2.6), dx = k.r(-.3, .3) * s, dz = k.r(-.1, .4) * s; corne(k, 'feuille', '#5c8a34', [[x, y, z], [x + dx * .3, y + h * .6, z + dz * .3], [x + dx, y + h, z + dz]], s * .09, s * .06, 3, 4); k.pousse(x + dx, y + h, z + dz, k.r(0, 6), 1, .45, 0); for (let i = 0; i < 5; i++) { const a = i * 1.2566; k.add('lisse', petale, c, { x: Math.cos(a) * s * .36, z: Math.sin(a) * s * .36, sx: s * .34, sy: s * .12, sz: s * .34 }); } k.add('lisse', petale, '#ffc93a', { y: s * .07, sx: s * .24, sy: s * .17, sz: s * .24 }); return k.tire(); }
/* --- gemmes : cristaux à facettes, éclairés de l'intérieur. Couleur par sommet ; force réglable --- */
export function matGemme(force = { value: 1 }) { return enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .16, metalness: 0 }), { cle: 'gemme', uniforms: { uA: force }, tete: 'uniform float uA;', couleur: 'float vg=vn3(vLoc*vec3(5.,2.4,5.)+vec3(0.,-uT*.25,0.));float fc=h31(floor(vLocN*5.3+.5));diffuseColor.rgb*=(.62+.5*vg)*(.62+.72*fc);', emission: '{float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.7);float e=smoothstep(.62,.9,vn3(vLoc*vec3(9.,3.,9.)+normal*2.));totalEmissiveRadiance+=diffuseColor.rgb*uA*(.16+.75*fr*(.5+fc)+.5*vg*vg)+vec3(1.)*e*.10*uA;}' }); }
let gem; oublier(() => { gem = undefined; }); export const gemmeCommune = () => gem ||= matGemme();
export function gemme(k, c, r, h, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, n = 6, double = false } = {}) { k.pousse(x, y, z, ry, 1, rx, rz); const p = cercle(r, n, a => .9 + .2 * hach(Math.round(a * n), r * 99, h)); bloc(k, 'gemme', c, p, double ? [[-h * .34, r * .98], [0, .04 * r], [h * .4, 0], [h * .68, r * .06], [h, r * .97]] : [[0, r * .22], [h * .2, 0], [h * .7, r * .04], [h, r * .96]]); return k.tire(); }
/* Brins d'herbe : éclairés comme le sol, sans ombre portée ni ombrage de contact (nom « gazon ») */
let brin; oublier(() => { brin = undefined; }); const matHerbe = () => brin ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), { cle: 'herbe-pieces', normale: 'normal=normalize(mix(normal*faceDirection,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,.8));' });
/* Ferme un Kit : remplace la matière « gemme » (et d'autres) par la bonne */
export function finir(k, { matieres = {}, ombre = true } = {}) { const g = k.groupe({ ombre }), M = { gemme: gemmeCommune(), herbe: matHerbe, ...matieres }; for (const o of g.children) if (o.name === 'herbe') { o.material = matHerbe(); o.castShadow = false; o.name = 'gazon'; } else if (M[o.name]) o.material = typeof M[o.name] === 'function' ? M[o.name]() : M[o.name]; return g; }
/* Étoile à n branches pour plaque() */
export const etoile = (R, r, n = 5, a0 = Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i * Math.PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
/* Toile souple recalculée à chaque image : pos(u, v, t, sortie) ; teinte(i, j) par carreau */
export function toile(nx, ny, teinte, pos, matiere = mat('tissu')) {
  const n = nx * ny * 6, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), g = new THREE.BufferGeometry(), G = Array.from({ length: (nx + 1) * (ny + 1) }, () => V3()), H = G.map(() => V3()), a = V3(), b = V3(), W = nx + 1;
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  const I = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * W + i, c = coul(teinte(i, j)); for (const w of [q, q + 1, q + W + 1, q, q + W + 1, q + W]) { C.set([c.r, c.g, c.b], I.length * 3); I.push(w); } }
  const maj = t => { for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pos(i / nx, j / ny, t, G[j * W + i]); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { a.subVectors(G[j * W + Math.min(nx, i + 1)], G[j * W + Math.max(0, i - 1)]); b.subVectors(G[Math.min(ny, j + 1) * W + i], G[Math.max(0, j - 1) * W + i]); const q = H[j * W + i].crossVectors(a, b); if (q.lengthSq() < 1e-14) q.set(0, 1, 0); q.normalize(); } I.forEach((q, i) => { G[q].toArray(P, i * 3); H[q].toArray(N, i * 3); }); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
  maj(0); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.3; const m = new THREE.Mesh(g, matiere); m.castShadow = m.receiveShadow = true; return { mesh: m, maj };
}
/* Voile de lumière montante (cylindre ouvert, additif) */
export function rayon(r, h, couleur, { force = 1, evase = 1, cotes = 32, stries = 14 } = {}, u = { value: 1 }) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: U.t, uA: u, c: { value: coul(couleur) }, f: { value: force }, s: { value: stries } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT,uA,f,s;uniform vec3 c;varying vec2 v;${BRUIT}void main(){float a=v.x*6.28318;vec3 q=vec3(cos(a),sin(a),0.)*s*.4;float n=vn3(q+vec3(0.,0.,v.y*1.6-uT*.9)),l=vn3(q*2.6+vec3(0.,0.,uT*.25));float k=pow(clamp(1.-v.y,0.,1.),2.2)*(.22+.55*n*n+.7*smoothstep(.55,.95,l))*smoothstep(0.,.04,v.y);gl_FragColor=vec4(c*k*f*uA,1.);}` });
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r * evase, r, h, cotes, 1, true).translate(0, h / 2, 0), m); o.renderOrder = 5; return o;
}
/* Étincelles en étoile. L = [[x,y,z], …] départs ; elles montent de `monte` */
export function scintilles(L, { couleur = '#9fe4ff', taille = .12, monte = 1, derive = .15, force = 1 } = {}, u = { value: 1 }) {
  const r = hasard(L.length + 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.flat(), 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(L.flatMap(() => [r(), r(.6, 1.3), r(.5, 1.4)]), 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.t, uA: u, c: { value: coul(couleur) }, z: { value: taille }, mo: { value: monte }, de: { value: derive }, f: { value: force } }, vertexShader: 'attribute vec3 aD;uniform float uT,z,mo,de;varying float a;void main(){float k=fract(uT*.16*aD.y+aD.x);vec3 p=position;p.y+=k*mo;p.x+=de*sin(uT*.8+aD.x*40.);p.z+=de*cos(uT*.7+aD.x*60.);a=sin(k*3.1416)*(.55+.45*sin(uT*3.+aD.x*90.));vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(90.,z*aD.z*projectionMatrix[1][1]*560./-q.z*length(modelMatrix[1].xyz));}', fragmentShader: ETOILE });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; return o;
}
export const ETOILE = 'uniform vec3 c;uniform float uA,f;varying float a;void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float d=length(q),s=max(0.,1.-d);float k=pow(s,3.)*1.3+s*s*.045/(q.x*q.y*9.+.035);gl_FragColor=vec4((c+vec3(.35)*s*s)*k*a*f*uA*1.6,1.);}';
