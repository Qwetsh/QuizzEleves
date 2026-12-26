/* LE VOLCAN OUVERT EN DEUX : socle de granite, chambre magmatique, cheminée, filon vers un petit cône parasite, empilement de coulées et de cendres. Une coulée déborde à droite et refroidit au pied.
   LES ORGUES : prismes de basalte nés du refroidissement d'une coulée horizontale, donc verticaux, serrés sans vide, à six côtés le plus souvent (quelques-uns à cinq ou sept). */
import { fbm, bruit, lisse, mix, hasard, fumee, etincelles } from '../../socle/index.js';
import { L, SOCLE, cone, CRATERE, profilVolcan } from './plan.js';
import { matVolcan, matLave, maille } from './matieres.js';
import { C, THREE, roc, allege, PI, sin, cos, hypot, max, min, abs } from './communs.js';
import { respire } from '../../socle/respire.js';
const [VX, VZ] = L.volcan, LAVE = 5.35, X0 = -4.35, X1 = 4.15, ARR = -11.6;
const avant = (X, y) => VZ + .22 * sin(X * .8 + 1) + .13 * (fbm(X * 1.4 + 5, y * 1.4, 3) - .5) + .06 * (bruit(X * 4, y * 4) - .5) - .04 * y + .16 * lisse(.6, -.2, y);
/* altitude du dessus en arrière de la coupe */
export function dessusVolcan(x, z) {
  const X = x - VX, d = avant(X, 2) - z; if (X < X0 || X > X1 || d < .02) return -9; const r = hypot(X, d * 1.02), bx = min(X - X0, X1 - X);
  const b = SOCLE * lisse(-.05, .5, bx) * (1 - lisse(3.4, 5.1, d + .5 * bruit(X, z))) * (1 - .16 * lisse(3.2, 4.4, abs(X))), cr = CRATERE(r), pa = hypot(X + 2.35, d - .1);
  return b + cone(r) * (1 + .07 * (fbm(Math.atan2(d, X) * 3 + 4, r * .5) - .5)) + .55 * Math.exp(-((pa / .42) ** 2)) - .55 * Math.exp(-((pa / .15) ** 2)) - cr + .12 * (fbm(x * 1.6, z * 1.6, 3) - .5) * lisse(.6, 1.6, r);
}
export function volcan(ile) {
  const al = allege(), pas = al ? .15 : .08, nx = Math.ceil((X1 - X0) / pas), ny = Math.ceil(7 / pas), nb = al ? 22 : 48, nl = ny + nb + 1, P = [], Q = [], I = [];
  for (let i = 0; i <= nx; i++) { const X = mix(X0, X1, i / nx), T0 = profilVolcan(X), g = min(lisse(X0, X0 + .3, X), lisse(X1, X1 - .3, X)), T = mix(.1, T0, g), ref = SOCLE + cone(abs(X));
    for (let j = 0; j < nl; j++) { let y, z, c = 1; if (j <= ny) { const t = j / ny; y = -.4 + (T + .4) * t; z = avant(X, y) - .1 * lisse(.97, 1, t); if (t > .985) c = .5; } else { const d = ((j - ny) / nb) ** 1.4 * 5.4; z = avant(X, T) - .1 - d; y = max(-.4, mix(T, dessusVolcan(VX + X, z), lisse(0, .35, d))); c = 0; } P.push(VX + X, y, z); Q.push(X, y, c, ref - y); if (i < nx && j < nl - 1) { const a = i * nl + j, b = a + nl; I.push(a, b, b + 1, a, b + 1, a + 1); } } }
  ile.groupe.add(maille(P, I, { aV: [Q, 4] }, matVolcan(), 'volcan'));
}
/* Ruban de lave bombé le long de [[x, y, z, demi-largeur, chaleur], …] */
async function coulee(ile, pts, nom) {
  await respire(); const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), n = allege() ? 26 : 60, m = allege() ? 8 : 14, P = [], A = [], I = [], at = (t, k) => { const f = t * (pts.length - 1), i = min(pts.length - 2, f | 0); return mix(pts[i][k], pts[i + 1][k], f - i); }, L0 = cu.getLength(), v = new THREE.Vector3();
  await respire(); for (let i = 0; i <= n; i++) { await respire(); const t = i / n, p = cu.getPoint(t), d = cu.getTangent(t), up = new THREE.Vector3(0, .55, .83); up.addScaledVector(d, -up.dot(d)).normalize(); const s = new THREE.Vector3().crossVectors(d, up).normalize(); const w = at(t, 3) * (1 + .25 * (bruit(t * 9, 2) - .5)), h = at(t, 4); for (let j = 0; j <= m; j++) { await respire(); const u = j / m * 2 - 1, e = sqrtp(1 - u * u) * .3 * Math.min(1, w * 1.7) * (1 + .3 * (fbm(t * 14, u * 2) - .5)) - .07; v.copy(p).addScaledVector(s, u * w).addScaledVector(up, e); P.push(v.x, v.y, v.z); A.push(u, t * L0, h); if (i < n && j < m) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } } }
  await respire(); const o = maille(P, I, { aL: [A, 3] }, matLave(), nom); o.material.side = THREE.DoubleSide; ile.groupe.add(o); return o;
}
const sqrtp = v => Math.sqrt(max(0, v));
export async function laves(ile) {
  await respire(); const y = (X, z) => dessusVolcan(VX + X, z), H = ile.hauteur, bord = 3.05, zf = avant(bord, 1.2);
  /* lac de lave au fond du cratère, tranché par la coupe */
  await respire(); { const P = [0, 0, 0], A = [0, 0, 1], I = [], n = 20; P[0] = VX; P[1] = LAVE; P[2] = VZ - .02; await respire(); for (let i = 0; i <= n; i++) { await respire(); const a = PI + i / n * PI; P.push(VX + cos(a) * .5, LAVE, VZ - .02 + sin(a) * .5); A.push(cos(a) * .7, sin(a) * .7, 1); if (i < n) I.push(0, i + 1, i + 2); } await respire(); const o = maille(P, I, { aL: [A, 3] }, matLave(), 'lac-de-lave'); ile.groupe.add(o); }
  await respire(); fumee(ile.groupe, VX - .05, 6.2, VZ - .35, { couleur: '#b9a6b8', taille: .95, monte: 3, n: 9, opacite: .2, vent: .5 }); await respire(); etincelles(ile.groupe, VX, 5.7, VZ - .3, { n: 14, couleur: '#ff9a3a', taille: .13, monte: 1.5, rayon: .3 });
  const pt = (X, z, w, h, dy = .03) => [VX + X, y(X, z) + dy, z, w, h];
  await respire(); await coulee(ile, [pt(.42, VZ - .45, .16, 1), pt(.8, VZ - .5, .2, 1), pt(1.3, VZ - .55, .24, .98), pt(1.9, VZ - .55, .28, .95), pt(2.5, VZ - .5, .32, .9), pt(2.9, VZ - .3, .36, .86), [VX + bord, SOCLE * .97 + .06, zf + .04, .38, .84], [VX + bord + .03, SOCLE * .62, zf + .2, .36, .8], [VX + bord + .02, .75, zf + .28, .4, .72], [VX + bord - .02, H(VX + bord, zf + .6) + .12, zf + .62, .5, .6], [VX + bord - .15, H(VX + bord, zf + 1.2) + .08, zf + 1.15, .58, .38], [VX + bord - .3, H(VX + bord, zf + 1.7) + .02, zf + 1.6, .4, .2]], 'coulee');
}
/* --- orgues basaltiques : cellules de Voronoï d'un réseau à peine irrégulier, chacune extrudée en prisme vertical --- */
export function orgues(ile, k) {
  const [ox, oz] = L.orgues, r = hasard(17), e = .46, S = [], H = ile.hauteur, N = 8; for (let j = -N; j <= N; j++) for (let i = -N; i <= N; i++) S.push([(i + (j & 1) * .5) * e + r(-.085, .085), j * e * .866 + r(-.085, .085), i, j]);
  const haut = (x, z) => { const X = ox + x, Z = oz + z; if (ile.dedans(X, Z) < .035 || ile.route.dist(X, Z) < 2.2) return 0; const d = Math.hypot(x / 2.35, (z + .1) / 1.75); if (d > 1) return 0; const rec = lisse(1.35, -.95, z + .35 * x * .4); return 3.9 * rec ** .8 * (1 - .55 * d ** 3) + .22; };
  let cotes = {}; for (const [x, z, i, j] of S) {
    let h = haut(x, z); if (h < .24) continue; if (h < 3) h = Math.round(h / .34) * .34 + r(-.04, .04); else h += r(-.12, .12);
    let P = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (const [u, v, i2, j2] of S) { if (abs(i2 - i) > 2 || abs(j2 - j) > 2) continue; const dx = u - x, dz = v - z, q = dx * dx + dz * dz; if (q < 1e-9 || q > 2) continue; const m = q / 2 - .012 * Math.sqrt(q), R = []; for (let a = 0; a < P.length; a++) { const p = P[a], o = P[(a + 1) % P.length], sp = p[0] * dx + p[1] * dz - m, so = o[0] * dx + o[1] * dz - m; if (sp <= 0) R.push(p); if (sp * so < 0) { const t = sp / (sp - so); R.push([p[0] + (o[0] - p[0]) * t, p[1] + (o[1] - p[1]) * t]); } } P = R; } if (P.length < 4) continue;
    P = P.filter((p, a) => { const o = P[(a + 1) % P.length]; return Math.hypot(p[0] - o[0], p[1] - o[1]) > .02; }); cotes[P.length] = (cotes[P.length] || 0) + 1;
    prismeV(k, P, ox + x, oz + z, H(ox + x, oz + z) - .5, H(ox + x, oz + z) + h, r);
  }
  /* entablement : la partie haute de la coulée, refroidie plus vite, en blocs serrés et confus */
  for (let i = 0; i < 9; i++) { const x = -1.6 + i * .4, z = -1.05 + .22 * sin(i * 2.4); if (haut(x, z) > 2.6) roc(k, i % 2 ? '#5c5561' : '#6a5f66', .46, ox + x, H(ox + x, oz + z) + haut(x, z) + .1, oz + z, i, { sy: .62, mousse: .95 }); }
  /* tronçons tombés au pied */
  for (const [x, z, h, a, q] of [[-1.9, 1.65, .9, .5, 0], [-.6, 1.95, .7, 2.2, 1], [1.5, 1.35, .6, 1.2, 2], [-2.45, .9, .55, 1.6, 3]]) { const X = ox + x, Z = oz + z; if (ile.dedans(X, Z) < .03 || ile.route.dist(X, Z) < 1.4) continue; k.cyl('platre', q % 2 ? '#6a6070' : '#5d5562', .2, .2, h, 6, X - sin(a) * h / 2, H(X, Z) + .15, Z - cos(a) * h / 2, { rx: PI / 2, ry: a }); }
  return cotes;
}
/* un prisme : pans plats, articulations horizontales tous les 0,5 environ, dessus un peu creusé et plus clair */
function prismeV(k, F, x, z, bas, haut, r) {
  const P = [], N = [], K = [], n = F.length, id = r(.7, 1.22), li = r(), Y = [haut]; while (Y.at(-1) - .3 > bas) Y.push(max(bas, Y.at(-1) - r(.42, .74))); const c = new THREE.Color(C.basalte), c2 = new THREE.Color(li < .3 ? '#74754a' : li < .4 ? '#8f7350' : '#867d8a'), bz = .028;
  const tri = (a, b, d, l, h) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; let q = Math.hypot(nx, ny, nz) || 1; if (h ? ny < 0 : nx * ((a[0] + b[0] + d[0]) / 3 - x) + nz * ((a[2] + b[2] + d[2]) / 3 - z) < 0) { q = -q; [b, d] = [d, b]; } for (const p of [a, b, d]) { P.push(...p); N.push(nx / q, ny / q, nz / q); const m = h ? c2 : c; K.push(m.r * l, m.g * l, m.b * l); } };
  for (let i = 0; i < n; i++) { const p = F[i], q = F[(i + 1) % n], A = (f, y, o) => [x + o[0] * f, y, z + o[1] * f]; for (let s = 0; s + 1 < Y.length; s++) { const y0 = Y[s], y1 = Y[s + 1], l = id * (1 - .05 * (s % 2)); tri(A(1, y1 + bz, p), A(1, y0 - bz, p), A(1, y0 - bz, q), l); tri(A(1, y1 + bz, p), A(1, y0 - bz, q), A(1, y1 + bz, q), l); if (s) { tri(A(1, y0 + bz, p), A(1, y0 - bz, q), A(1, y0 - bz, p), l * .4); tri(A(1, y0 + bz, p), A(1, y0 + bz, q), A(1, y0 - bz, q), l * .4); } } tri(A(1, haut - bz, p), A(.88, haut, p), A(.88, haut, q), id * 1.1, 1); tri(A(1, haut - bz, p), A(.88, haut, q), A(1, haut - bz, q), id * 1.1, 1); tri(A(.88, haut, p), [x, haut - .02, z], A(.88, haut, q), id, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); poserGeo(k, 'platre', g);
}
export function poserGeo(k, m, g) { const d = k.lots[m]?.c.length || 0, va = k.varie; k.varie = 0; k.add(m, g, '#ffffff'); k.varie = va; const L = k.lots[m].c, A = g.attributes.color.array; for (let i = 0; i < A.length; i++) L[d + i] *= A[i]; }
