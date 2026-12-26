/* Pièces communes du continent « Astronomie et espace » : pierre claire, laiton, ardoise bleue. */
import { memoire, oublier } from '../../socle/memoire.js';
import { THREE, Kit as KitSocle, bruit, fbm, lisse, coul } from '../../socle/index.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const C = { pierre: '#b9a583', clair: '#d3c6aa', ombre: '#8f8375', laiton: '#ffc355', laitonF: '#c98a35', ardoise: '#3f6cc4', ardoiseF: '#2b4a94', nuit: '#14307e', lueur: '#ffbe62', bleu: '#6fcaff', bois: '#7d5234', fer: '#6f7688', haie: '#4c7d33', haie2: '#5f9440', rouge: '#d2492f' };
const PI = Math.PI;
/* Kit du socle, allégé : les pièces fines perdent leur biseau invisible, les petites boules leurs facettes inutiles */
const boites = memoire({});
export class Kit extends KitSocle {
  boite(m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { if (Math.min(l, h, p) > .11) return super.boite(m, c, l, h, p, x, y, z, ry, rx, rz); const q = [l, h, p].map(v => v.toFixed(3)).join(); return this.add(m, boites[q] ||= new THREE.BoxGeometry(l, h, p).toNonIndexed(), c, { x, y: y + h / 2, z, ry, rx, rz }); }
  boule(m, c, r, x = 0, y = 0, z = 0, t = {}) { return super.boule(m, c, r, x, y, z, { ...t, n: t.n ?? Math.min(28, Math.round(8 + r * 28)) }); }
}
/* Profil tourné à arêtes vives : chaque segment du profil a ses propres normales */
export function vif(k, m, c, pts, n = 32, x = 0, y = 0, z = 0, t = {}) {
  const P = [], N = []; for (let i = 0; i + 1 < pts.length; i++) { const [r, h] = pts[i], [R, H] = pts[i + 1], dr = R - r, dh = H - h, l = Math.hypot(dr, dh); if (l < 1e-6) continue; const nr = dh / l, ny = -dr / l;
    for (let j = 0; j < n; j++) { const a = j / n * PI * 2, b = (j + 1) / n * PI * 2, e = n <= 8 ? (a + b) / 2 : null, S = [Math.sin(a), Math.sin(b)], K = [Math.cos(a), Math.cos(b)], v = (q, u, w) => { P.push(S[q] * u, w, K[q] * u); const A = e ?? (q ? b : a); N.push(Math.sin(A) * nr, ny, Math.cos(A) * nr); }; if (r > 1e-4) { v(0, r, h); v(1, r, h); v(1, R, H); } if (R > 1e-4) { v(0, r, h); v(1, R, H); v(0, R, H); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return k.add(m, g, c, { ...t, x, y, z });
}
/* Tore léger (6 côtés) */
export const tore = (k, m, c, R, r, x = 0, y = 0, z = 0, t = {}) => k.add(m, new THREE.TorusGeometry(R, r, r / R > .06 ? 8 : 6, t.n || 28), c, { ...t, x, y, z });
/* Anneau plat épais */
export const anneau = (k, m, c, ri, re, h, x = 0, y = 0, z = 0, n = 48, t = {}) => vif(k, m, c, [[ri, 0], [re, 0], [re, h], [ri, h], [ri, 0]], n, x, y, z, t);
/* Faces plates quelconques : liste de triangles ou de quadrilatères [[x,y,z]…] tournés dans le sens direct */
export function faces(k, m, c, L) { const P = []; for (const f of L) for (let i = 1; i + 1 < f.length; i++) P.push(...f[0], ...f[i], ...f[i + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return k.add(m, g, c); }
/* Surface paramétrée : f(u,v) → [x,y,z], u et v de 0 à 1 */
export function nappe(f, nu, nv, inverse = false) { const P = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...f(i / nu, j / nv)); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; inverse ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
/* Pose f sur un mur rond de rayon R, à l'angle a (0 = face au joueur) */
export const surMur = (k, R, a, y, f, x = 0, z = 0) => k.dans(x + Math.sin(a) * R, y, z + Math.cos(a) * R, a, 1, f);
export const tourne = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * PI * 2, i); };
export function colonne(k, x, y, z, h, r = .13, { c = C.clair, or = false, n = 14 } = {}) {
  k.boite('lisse', c, r * 3, r * .6, r * 3, x, y, z); k.tour('lisse', c, [[r * 1.35, 0], [r * 1.4, r * .35], [r * 1.1, r * .7], [r, r], [r * .97, h * .4], [r * .82, h - r * 2.2], [r * 1.02, h - r * 2], [r * .9, h - r * 1.7], [r * 1.35, h - r * .9]], n, x, y + r * .5, z);
  k.boite('lisse', c, r * 3, r * .55, r * 3, x, y + h - r * .55, z); if (or) tore(k, 'metal', C.laiton, r * 1.02, r * .16, x, y + h - r * 1.75, z, { rx: PI / 2, n: 14 });
}
const arcPts = (l, h, n = 10) => { const r = l / 2, P = [[-r, 0], [r, 0]]; for (let i = 0; i <= n; i++) { const a = i / n * PI; P.push([Math.cos(a) * r, h - r + Math.sin(a) * r]); } return P; };
export const arche = arcPts;
/* Fenêtre cintrée éclairée, au plan z = 0, tournée vers +z */
export function fenetre(k, l = .4, h = .85, { c = C.clair, lueur = C.lueur, appui = true } = {}) {
  k.plaque('lisse', c, arcPts(l + .16, h + .1), .12, 0, -.02, .02, { trous: [arcPts(l, h).map(p => [p[0], p[1] + .02])] }); k.plaque('lumineux', lueur, arcPts(l, h), .02, 0, 0, .012);
  k.boite('metal', C.laitonF, .03, h, .035, 0, 0, .035); for (const y of [.36, .66]) k.boite('metal', C.laitonF, l, .028, .035, 0, h * y, .035); k.boite('lisse', c, .1, .15, .16, 0, h + .02, .04); if (appui) k.boite('lisse', c, l + .26, .07, .22, 0, -.08, .05);
}
/* Porte cintrée à deux battants, ferrée de laiton */
export function porte(k, l = .7, h = 1.1, { c = C.clair, bois = '#2f5297' } = {}) {
  k.plaque('lisse', c, arcPts(l + .24, h + .14), .2, 0, 0, .04, { trous: [arcPts(l, h).map(p => [p[0], p[1] + .001])] }); k.plaque('planches', bois, arcPts(l, h), .05, 0, 0, .02);
  k.boite('metal', C.laiton, .035, h - .02, .03, 0, 0, .055); for (const s of [-1, 1]) { for (const y of [.2, .62]) k.boite('metal', C.laiton, l * .34, .035, .025, s * l * .27, h * y, .055); k.boule('metal', C.laiton, .035, s * .08, h * .42, .075, { n: 8 }); } k.boite('lisse', c, .14, .2, .26, 0, h + .02, .06);
}
/* Balustrade en arc de cercle (a0→a1), ou droite (deux points) */
export function balustradeArc(k, R, a0, a1, y = 0, { h = .42, pas = .3, c = C.clair, plots = 5 } = {}) {
  const n = Math.max(2, Math.round(Math.abs(a1 - a0) * R / pas)); k.add('lisse', nappe((u, v) => { const a = a0 + (a1 - a0) * u, q = [[-.09, 0], [.09, 0], [.09, .09], [-.09, .09], [-.09, 0]][Math.round(v * 4)]; return [Math.sin(a) * (R + q[0]), y + h - .09 + q[1], Math.cos(a) * (R + q[0])]; }, n, 4, a1 < a0).toNonIndexed().deleteAttribute('normal'), c);
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, x = Math.sin(a) * R, z = Math.cos(a) * R; if (i % plots === 0 || i === n) { k.boite('lisse', c, .22, h + .06, .22, x, y, z, a); k.boule('lisse', c, .1, x, y + h + .13, z, { n: 10 }); } else k.tour('lisse', c, [[.06, 0], [.035, .05], [.07, .14], [.03, .25], [.05, h - .08]], 7, x, y, z); }
}
export function balustrade(k, x0, z0, x1, z1, y0 = 0, y1 = y0, { h = .42, pas = .28, c = C.clair } = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / pas)), a = Math.atan2(-(z1 - z0), x1 - x0), p = Math.atan2(y1 - y0, L); k.boite('lisse', c, Math.hypot(L, y1 - y0), .09, .18, (x0 + x1) / 2, (y0 + y1) / 2 + h - .09, (z0 + z1) / 2, a, 0, p);
  for (let i = 0; i <= n; i++) { const q = i / n, x = x0 + (x1 - x0) * q, z = z0 + (z1 - z0) * q, y = y0 + (y1 - y0) * q; if (i === 0 || i === n) k.boite('lisse', c, .22, h + .08, .22, x, y, z, a); else k.tour('lisse', c, [[.06, 0], [.035, .05], [.07, .14], [.03, .25], [.05, h - .06]], 7, x, y, z); }
}
/* Volée de marches : du haut (z = 0, y = h) vers le bas (z = p, y = 0). l0/l1 = largeurs haut et bas. bas = profondeur sous le sol */
export function marches(k, l0, l1, h, p, n, { m = 'pierre', c = C.pierre, bas = .4 } = {}) { for (let i = 0; i < n; i++) { const y = h * (n - i) / (n + 1), l = l0 + (l1 - l0) * i / (n - 1 || 1), e = p / n; k.boite(m, c, l, y + bas, e + .02, 0, -bas, (i + .5) * e); k.boite('lisse', C.clair, l + .05, .045, e + .05, 0, y - .015, (i + .5) * e + .02); } }
/* Haie taillée le long d'une ligne de points [x,z] ; sol(x,z) donne l'altitude */
export function haie(k, pts, h = .42, e = .3, sol = () => 0, c = C.haie, ferme = false) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), ferme, 'centripetal'), L = cv.getLength(), n = Math.max(3, L / .13 | 0), S = [[-1, 0], [-1.05, .35], [-1, .75], [-.8, .97], [-.3, 1.04], [.3, 1.04], [.8, .97], [1, .75], [1.05, .35], [1, 0]], P = cv.getSpacedPoints(n), T = P.map((_, i) => cv.getTangentAt(i / n));
  const f = (u, v) => { const i = Math.round(u * n), s = S[Math.round(v * 9)], p = P[i], t = T[i], bt = ferme ? 1 : Math.sqrt(Math.min(1, Math.min(u, 1 - u) * L / (e * .5) + .02)), b = 1 + .22 * (bruit(p.x * 6 + s[0] * 4, p.z * 6 + s[1] * 5) - .5), w = s[0] * e / 2 * b * bt, x = p.x - t.z * w, z = p.z + t.x * w; return [x, sol(p.x, p.z) - .06 + s[1] * h * (.94 + .12 * bruit(x * 5, z * 5)) * (.45 + .55 * bt), z]; };
  k.add('feuille', nappe(f, n, 9, true), c);
}
/* Toit à quatre pans, débord compris, faîtage et arêtiers de laiton */
export function croupe(k, l, p, h, y = 0, { c = C.ardoise, faite = null, or = C.laiton } = {}) {
  const X = l / 2, Z = p / 2, f = faite ?? Math.max(0, l - p) / 2, A = [-X, y, Z], B = [X, y, Z], D = [X, y, -Z], E = [-X, y, -Z], F = [-f, y + h, 0], G = [f, y + h, 0], e = .1, bas = q => [q[0], q[1] - e, q[2]];
  faces(k, 'tuile', c, f ? [[A, B, G, F], [D, E, F, G], [B, D, G], [E, A, F]] : [[A, B, G], [B, D, G], [D, E, G], [E, A, G]]); faces(k, 'lisse', C.clair, [[bas(A), bas(B), B, A], [bas(B), bas(D), D, B], [bas(D), bas(E), E, D], [bas(E), bas(A), A, E], [bas(E), bas(D), bas(B), bas(A)]]);
  for (const [a, b] of [[A, F], [B, G], [D, G], [E, F], ...(f ? [[F, G]] : [])]) k.tube('metal', C.ardoiseF, [a, a.map((v, i) => (v + b[i]) / 2), b], .035, 1, 6);
  for (const q of f ? [F, G] : [G]) epi(k, q[0], q[1] - .03, 0, .5, or);
}
/* Épi de faîtage : boule, pointe, étoile */
export function epi(k, x, y, z, s = .5, c = C.laiton) { k.tour('metal', c, [[.12 * s, 0], [.16 * s, .1 * s], [.05 * s, .2 * s], [.05 * s, .32 * s], [.17 * s, .5 * s], [.05 * s, .68 * s], [.025 * s, .75 * s], [.002, 1.35 * s]], 10, x, y, z); }
export const etoilePts = (R, r = R * .42, n = 5, a0 = PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i * PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
/* Fronton triangulaire (façade +z) */
export function fronton(k, l, h, p, y, z = 0, { emblème = true } = {}) { k.plaque('lisse', C.clair, [[-l / 2, 0], [l / 2, 0], [0, h]], p, 0, y, z); const e = .1, q = (l / 2 - .28), H = h * q / (l / 2); k.plaque('lisse', C.nuit, [[-q, e], [q, e], [0, H - .02]], .04, 0, y, z + p / 2); if (emblème) k.plaque('metal', C.laiton, etoilePts(h * .24, h * .1, 8), .05, 0, y + h * .38, z + p / 2 + .03); }
/* Pot de pierre avec boule de buis */
export function pot(k, x, y, z, s = 1, boule = true) { k.tour('lisse', C.clair, [[.14, 0], [.16, .05], [.1, .1], [.2, .3], [.23, .34], [.2, .36], [.02, .34]].map(p => [p[0] * s, p[1] * s]), 14, x, y, z); buis(k, x, y + .52 * s, z, .23 * s, boule); }
let gb; oublier(() => { gb = undefined; });
export function buis(k, x, y, z, r, boule = true) { gb ||= (() => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, d = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i); d.multiplyScalar(.95 + .1 * bruit(d.x * 6 + 9, d.y * 6 + d.z * 5)); p.setXYZ(i, d.x, d.y, d.z); } const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, d.x, d.y, d.z); } return g; })(); if (boule) k.add('feuille', gb, C.haie2, { x, y, z, sx: r, sy: r, sz: r }); else for (let i = 0; i < 3; i++) k.add('feuille', gb, C.haie2, { x, y: y + r * (i * 1.15), z, sx: r * (1 - i * .24), sy: r * (.8 - i * .1), sz: r * (1 - i * .24) }); }
/* Sphère faite de bandes [couleur, latitude de fin 0..1] du nord au sud : planètes rayées */
export function planete(k, m, r, bandes, x = 0, y = 0, z = 0, n = 28, t = {}) { let a = 0; for (const [c, b] of bandes) { k.add(m, new THREE.SphereGeometry(r, n, Math.max(1, Math.round((b - a) * 18)), 0, PI * 2, a * PI, (b - a) * PI), c, { x, y, z, ...t }); a = b; } }
/* Étoile filaire de laiton à n branches */
export const soleilPts = (R, n = 16) => etoilePts(R, R * .62, n);
/* Ajoute une forme en la peignant point par point : f(x,y,z) → couleur */
export function peint(k, m, geo, f, t) { const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position; k.add(m, g, '#fff', t); const c = k.lots[m].c, o = c.length - p.count * 3; for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i)); c[o + i * 3] = q.r; c[o + i * 3 + 1] = q.g; c[o + i * 3 + 2] = q.b; } return k; }
/* Globe terrestre : océans, terres (vraies places approchées par des taches), glaces */
const TERRES = [[48, 100, 30, 1.7], [55, 40, 20, 1.6], [47, 8, 13, 1.3], [25, 45, 13, 1.1], [22, 78, 12, .9], [15, 5, 21, 1.35], [-8, 24, 17, .9], [-25, 24, 10, .9], [-25, 134, 16, 1.25], [50, -102, 24, 1.35], [35, -98, 13, 1.2], [18, -98, 6, 1], [68, -150, 11, 1.8], [72, -40, 11, 1.4], [-8, -60, 17, 1], [-30, -65, 9, .7], [-44, -71, 5, .6], [62, 100, 14, 3]], cT = ['#1f6fc9', '#3c9ae6', '#4f9a45', '#b9a25a', '#f4f8ff'].map(coul), q0 = new THREE.Color();
export function terre(k, r, x = 0, y = 0, z = 0, n = 64, t = {}) { return peint(k, 'cristal', new THREE.SphereGeometry(r, n, n * .6 | 0), (X, Y, Z) => { const la = Math.asin(Y / r) * 57.3, lo = Math.atan2(X, Z) * 57.3, b = (fbm(X / r * 3 + 9, Y / r * 3 + Z / r * 2.3, 3) - .5) * 16; if (la > 76 + b * .4 || la < -70 + b * .4) return cT[4]; let m = -99; for (const [a, o, R, e] of TERRES) { let d = Math.abs(lo - o); d = Math.min(d, 360 - d) * Math.cos(la / 57.3); m = Math.max(m, R - Math.hypot(la - a, d / e)); } m += b * .7; return m > 1.2 ? q0.copy(cT[2]).lerp(cT[3], lisse(14, 24, 40 - Math.abs(Math.abs(la) - 24) * 2 + b)) : q0.copy(cT[0]).lerp(cT[1], lisse(-9, 1, m)); }, { x, y, z, ...t }); }
/* Lierre accroché à un mur rond (R, angle a, haut y, chute h) */
const boules = memoire({}), touffeLegere = (n, a) => boules[n + '|' + a] ||= (() => { let g = new THREE.IcosahedronGeometry(1, n); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); const p = g.attributes.position, d = new THREE.Vector3(), f = v => 1 - a / 2 + a * (.65 * bruit(v.x * 3.1 + 9, v.y * 3.1 + v.z * 2.7) + .5 * bruit(v.x * 7 + v.z * 3, v.y * 7 - v.z * 5)); for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); const r = f(d); p.setXYZ(i, d.x * r, d.y * r, d.z * r); } g.computeVertexNormals(); const m = g.attributes.normal; for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize().multiplyScalar(.6); d.x += m.getX(i); d.y += m.getY(i); d.z += m.getZ(i); d.normalize(); m.setXYZ(i, d.x, d.y, d.z); } return g; })();
const feuilleL = new THREE.OctahedronGeometry(1, 0);
export function lierre(k, R, a, y, h, l = .5) { const n = Math.round(50 + h * l * 230); for (let i = 0; i < n; i++) { const u = k.r() ** 1.5, m = (k.r(0, 4) | 0) - 1.5, b = a + (m * .5 + k.r(-.27, .27) * (1.25 - u)) * l / R + .035 * Math.sin(u * 8 + m * 2), r = k.r(.055, .1) * (1.15 - u * .45); k.dans(Math.sin(b) * (R + .02), y + .05 - u * h * (1.1 - .22 * Math.abs(m)), Math.cos(b) * (R + .02), b, 1, () => k.add('feuille', feuilleL, [C.haie, C.haie2, '#3f7034', '#76a04a'][i % 4], { rz: k.r(-.9, .9), rx: k.r(-.5, .1), sx: r * .85, sy: r * 1.15, sz: r * .5 })); } }
/* Modèles légers à semer : buisson, fleur, arbre à fleurs bleues */
export function buissonLeger(v) { const k = new Kit(v + 80), c = ['#567f32', '#74933a', '#47743a'][v % 3]; for (const [x, y, z, r] of [[0, .24, 0, .42], [.32, .17, .12, .32], [-.28, .17, .06, .31]]) k.add('feuille', touffeLegere(2, .5), c, { x, y, z, ry: x * 9 + v, sx: r, sy: r * .85, sz: r }); return k.groupe(); }
export function fleurLegere() { const P = [], N = 6; const k = new Kit(77); for (let i = 0; i < N; i++) { const a = i / N * 6.283, b = a + .42, c = a - .42; P.push([[0, .25, 0], [Math.sin(c) * .062, .272, Math.cos(c) * .062], [Math.sin(a) * .105, .262, Math.cos(a) * .105], [Math.sin(b) * .062, .272, Math.cos(b) * .062]]); } faces(k, 'tissu', '#ffffff', P); k.add('tissu', new THREE.OctahedronGeometry(.032), '#ffc93a', { y: .268 }); for (const r of [0, 1.57]) k.add('tissu', new THREE.PlaneGeometry(.022, .27), '#4f7a30', { y: .125, ry: r }); return k.groupe({ ombre: false }); }
export function arbreBleu(v) { const k = new Kit(v + 90); k.tube('bois', '#5d4640', [[0, -.2, 0], [.1, .55, 0], [-.04, 1.25, .08]], .12, 8, 7); for (const s of [-1, 1]) k.tube('bois', '#5d4640', [[.05, .7, 0], [s * .3, 1.15, s * .1], [s * .55, 1.5, s * .12]], .055, 5, 6); const c = [['#5f74bd', '#8497d6'], ['#8272bd', '#a294d6'], ['#4f86b4', '#78acd2']][v % 3]; for (const [x, y, z, r] of [[0, 2.05, 0, .7], [.62, 1.7, .15, .5], [-.6, 1.72, -.05, .48], [.1, 1.62, .58, .46], [-.15, 1.7, -.55, .46], [.34, 2.25, -.25, .4], [-.36, 2.2, .3, .38]]) k.add('feuille', touffeLegere(3, .55), c[k.r() > .55 ? 1 : 0], { x, y, z, ry: x * 9 + v, sx: r, sy: r * .78, sz: r }); return k.groupe(); }
/* If en colonne et sapin : un seul modèle chacun, pour ménager le nombre d'appels */
export function if_() { const k = new Kit(95); k.cyl('bois', '#5b3f2a', .06, .1, .5, 7, 0, -.15, 0); k.add('feuille', touffeLegere(3, .3), '#3d6b38', { y: 1.5, sx: .4, sy: 1.4, sz: .4 }); return k.groupe(); }
export { lisse };
