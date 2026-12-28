/* Pièces communes de l'île « Gastronomie » : brique, terre cuite, crème, rouge tomate, paprika, vert basilic, cuivre.
   Convention : la façade d'un lieu regarde +z dans son repère ; y = 0 est son sol. */
import { THREE, Kit as KitSocle, enrichir, seg, allege, hasard, mix, lisse, borne, coul } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
const { PI, sin, cos, hypot, atan2, max, min, round, abs } = Math;
export const TAU = PI * 2;
export const C = { brique: '#b4553a', briqueF: '#8d3f2d', briqueC: '#cc7a55', terre: '#c9764a', creme: '#e8d2a8', cremeF: '#d8c199', blanc: '#e9e1d3', tomate: '#d63a26', tomateF: '#a32a20', paprika: '#c8501e', safran: '#eda52e', basilic: '#3f8f3c', basilicF: '#2b6635', basilicC: '#7fb84a', cuivre: '#e08244', cuivreF: '#a8562c', laiton: '#e6b64c', bois: '#a8703f', boisC: '#d6a268', boisF: '#6b4128', acier: '#b9bec4', acierF: '#5c5f69', noir: '#2b2628', lueur: '#ffb14e', sol: '#6a4630', olive: '#8f9a5c', bleu: '#3c7fa6' };
const G = memoire({}); export const une = (cle, f) => G[cle] ||= f();
const lisseBoule = g => { g.setAttribute('normal', g.attributes.position.clone()); return g; };
/* Kit allégé : les pièces fines perdent leur biseau, les petites boules leurs facettes inutiles */
export class Kit extends KitSocle {
  fondre(o) { this.table = o; return this; }                 // objets mobiles : fondre des matières voisines en une seule
  add(m, g, c, t) { return super.add(this.table?.[m] ?? m, g, m === 'pierre' && c === C.creme ? '#d6a769' : c, t); } // la pierre éclaircit : crème plus chaude
  roc(m, c, r, x = 0, y = 0, z = 0, g = 1, t = {}) { if (r > .24) return super.roc(m, c, r, x, y, z, g, t); const q = (g | 0) % 5; return this.add(m, une('caillou' + q, () => { const o = new THREE.IcosahedronGeometry(1, 1), P = o.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), d = P.getZ(i), e = 1 + .13 * sin(a * 3.1 + q * 2) * cos(d * 2.7 + q) + .08 * sin(b * 5 + q * 3); P.setXYZ(i, a * e, b * e, d * e); } o.computeVertexNormals(); return o; }), c, { ...t, x, y, z, ry: t.ry ?? g, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? .8), sz: r * (t.sz ?? 1) }); }
  boite(m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { if (min(l, h, p) > .13) return super.boite(m, c, l, h, p, x, y, z, ry, rx, rz); return this.add(m, une('cube', () => new THREE.BoxGeometry(1, 1, 1).toNonIndexed()), c, { x, y: y + h / 2, z, ry, rx, rz, sx: l, sy: h, sz: p }); }
  boule(m, c, r, x = 0, y = 0, z = 0, t = {}) { if (r < .1 && !t.n) { const d = r < .034 || allege() ? 0 : r < .062 ? 2 : 1; return this.add(m, une('bille' + d, () => lisseBoule(d > 1 ? new THREE.SphereGeometry(1, 8, 5) : new THREE.IcosahedronGeometry(1, d))), c, { ...t, x, y, z, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? 1), sz: r * (t.sz ?? 1) }); } return super.boule(m, c, r, x, y, z, { ...t, n: t.n ?? min(26, round(8 + r * 24)) }); }
  tore(m, c, R, r, x = 0, y = 0, z = 0, t = {}) { if (r > .03) return super.tore(m, c, R, r, x, y, z, t); const arc = t.arc || TAU, n = max(5, round(seg(t.n ?? 22) * (.25 + .75 * arc / TAU))), q = (r / R).toFixed(2); return this.add(m, une(`anneau${q}|${n}|${arc.toFixed(2)}`, () => new THREE.TorusGeometry(1, +q, 4, n, arc)), c, { ...t, x, y, z, sx: R, sy: R, sz: R }); }
}
export const geo = (P, N) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); return g; };
/* Profil tourné à arêtes vives : pts = [[rayon, y], …] de bas en haut ; a0..a1 = secteur (0 = face au joueur) ; doux : éclairage continu */
export function rev(k, m, c, pts, n = 20, x = 0, y = 0, z = 0, { a0 = 0, a1 = TAU, plat = false, doux = false, ...t } = {}) {
  if (doux) { const cv = new THREE.CatmullRomCurve3(pts.map(([r, h]) => new THREE.Vector3(r, h, 0)), false, 'catmullrom', .5); return k.add(m, new THREE.LatheGeometry(cv.getPoints(seg(pts.length * 3)).map(p => new THREE.Vector2(max(0, p.x), p.y)), seg(n)), c, { ...t, x, y, z }); }
  n = seg(n); const P = [], N = [], v = (r, h, a) => P.push(sin(a) * r, h, cos(a) * r);
  for (let i = 0; i + 1 < pts.length; i++) { const [r0, y0] = pts[i], [r1, y1] = pts[i + 1], l = hypot(r1 - r0, y1 - y0); if (l < 1e-6) continue; const nr = (y1 - y0) / l, ny = (r0 - r1) / l, w = a => N.push(sin(a) * nr, ny, cos(a) * nr);
    for (let j = 0; j < n; j++) { const a = a0 + (a1 - a0) * j / n, b = a0 + (a1 - a0) * (j + 1) / n, q = (a + b) / 2, na = plat ? q : a, nb = plat ? q : b; if (r0 > 1e-4) { v(r0, y0, a); v(r0, y0, b); v(r1, y1, b); w(na); w(nb); w(nb); } if (r1 > 1e-4) { v(r0, y0, a); v(r1, y1, b); v(r1, y1, a); w(na); w(nb); w(na); } } }
  return k.add(m, geo(P, N), c, { ...t, x, y, z });
}
/* Surface f(u,v) → [x,y,z], couleur c ou c(u,v) par sommet. ferme : u = 0 et u = 1 se rejoignent sans couture. */
export function surface(k, m, f, nu, nv, c, { ferme = false, inverse = false } = {}) {
  nu = seg(nu); nv = seg(nv); const P = [], K = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...f(i / nu, j / nv)); if (typeof c === 'function') K.push(coul(c(i / nu, j / nv)).clone()); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; inverse ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  if (ferme) { const N = g.attributes.normal, e = nu * (nv + 1); for (let j = 0; j <= nv; j++) { const s = [0, 1, 2].map(q => N.array[j * 3 + q] + N.array[(e + j) * 3 + q]), l = hypot(...s) || 1; N.setXYZ(j, ...s.map(q => q / l)); N.setXYZ(e + j, ...s.map(q => q / l)); } }
  if (!K.length) return k.add(m, g, c); const nom = k.table?.[m] ?? m, n0 = k.lots[nom]?.c.length || 0; k.add(m, g, '#ffffff'); const L = k.lots[nom].c; for (let q = 0; q < I.length; q++) { const o = K[I[q]], i = n0 + 3 * q; L[i] *= o.r; L[i + 1] *= o.g; L[i + 2] *= o.b; } return k;
}
/* Barre droite entre deux points */
export const barre = (k, m, c, a, b, w = .06, h = w) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = hypot(dx, dz); return k.boite(m, c, hypot(q, dy), h, w, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h / 2, (a[2] + b[2]) / 2, atan2(-dz, dx), 0, atan2(dy, q)); };
export const tourne = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * TAU, i); };
/* Tige conique lisse le long de points ; r0 peut être une liste de rayons */
export function tige(k, m, c, pts, r0, r1 = r0, n = 6, cotes = 7) {
  if (allege()) { n = max(2, round(n * .6)); cotes = min(cotes, 5); }
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), P = [], I = [], u = new THREE.Vector3(), w = new THREE.Vector3(), ref = new THREE.Vector3(); let av = null;
  for (let i = 0; i <= n; i++) { const f = i / n, p = cv.getPoint(f), t = cv.getTangent(f); if (!av) { ref.set(0, 0, 1); if (abs(t.z) > .8) ref.set(1, 0, 0); u.crossVectors(t, ref).normalize(); } else u.copy(av).addScaledVector(t, -av.dot(t)).normalize(); av = u.clone(); w.crossVectors(t, u); const r = Array.isArray(r0) ? (q => { const a = min(r0.length - 2, q | 0); return mix(r0[a], r0[a + 1], q - a); })(f * (r0.length - 1)) : mix(r0, r1, f); for (let j = 0; j < cotes; j++) { const a = j / cotes * TAU; P.push(p.x + (u.x * cos(a) + w.x * sin(a)) * r, p.y + (u.y * cos(a) + w.y * sin(a)) * r, p.z + (u.z * cos(a) + w.z * sin(a)) * r); if (i < n) { const A = i * cotes + j, B = i * cotes + (j + 1) % cotes; I.push(A, A + cotes, B, B, A + cotes, B + cotes); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return k.add(m, g, c);
}
/* Dalle ou podium au contour libre : pts = [[x, z], …], de y0 à y1 */
export const socle = (k, m, c, pts, y0, y1) => k.plaque(m, c, pts.map(([x, z]) => [x, -z]), y1 - y0, 0, (y0 + y1) / 2, 0, { rx: -PI / 2 });
/* ---------- Toiles rayées ---------- */
/* Pan de toile tendu : f(u,v), n bandes en u, lambrequin festonné au bord v = 1 (dy = hauteur des festons) */
export function toile(k, f, n, cs, { nv = 4, feston = .2, dehors = [0, 0, 0] } = {}) {
  for (let i = 0; i < n; i++) { const c = cs[i % cs.length], a = i / n, b = (i + 1) / n; surface(k, 'tissu', (u, v) => f(mix(a, b, u), v), 2, nv, c);
    if (feston) { const A = f(a, 1), B = f(b, 1), M = f((a + b) / 2, 1), m = allege() ? 3 : 5, P = []; for (let j = 0; j < m; j++) { const q = j / m, r = (j + 1) / m, bord = t => { const p = t < .5 ? A.map((x, d) => mix(x, M[d], t * 2)) : M.map((x, d) => mix(x, B[d], t * 2 - 1)), h = feston * (.35 + .65 * Math.sqrt(max(0, 1 - (2 * t - 1) ** 2))); return [p, [p[0] + dehors[0] * h, p[1] - h, p[2] + dehors[2] * h]]; }, [p0, q0] = bord(q), [p1, q1] = bord(r); P.push(...p0, ...q0, ...q1, ...p0, ...q1, ...p1); } k.add('tissu', geo(P), c); } }
}
/* Auvent droit : l de large, du mur (y = h1, z = 0) au bord (y = h0, z = p) */
export const auvent = (k, l, p, h1, h0, n, cs, o = {}) => toile(k, (u, v) => [(u - .5) * l, mix(h1, h0, v) - .1 * sin(PI * v) * p / 1.5, v * p], n, cs, { nv: 3, ...o });
/* Parasol : mât, toile à pans alternés, festons ; h = hauteur du sommet */
export function parasol(k, R, h, cs, { n = 12, mat = C.boisF } = {}) {
  k.cyl('bois', mat, .035, .045, h, 7, 0, 0, 0); k.boule('metal', C.laiton, .06, 0, h + .04, 0); const f = (u, v) => { const a = u * TAU, r = R * v * (1 - .05 * abs(sin(a * n / 2)) * v); return [sin(a) * r, h - .02 - R * .42 * v ** 1.35, cos(a) * r]; };
  toile(k, f, n, cs, { nv: 3, feston: .13 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; barre(k, 'bois', mat, [0, h - .5, 0], [sin(a) * R * .55, h - .2 - R * .13, cos(a) * R * .55], .018); }
}
/* ---------- Lanternes et guirlandes ---------- */
export function lanterne(k, x, y, z, s = 1, c = '#ff7a26') { k.dans(x, y, z, 0, s, () => { const e = k.eclat; k.eclat = 1.05; rev(k, 'lumineux', c, [[.07, -.17], [.125, -.12], [.15, 0], [.125, .12], [.07, .17]], 10); k.eclat = e; rev(k, 'bois', C.boisF, [[.075, .165], [.075, .2], [0, .205]], 8); rev(k, 'bois', C.boisF, [[0, -.2], [.075, -.2], [.075, -.165]], 8); for (let i = 0; i < 3; i++) { const r = [.139, .156, .139][i], y = (i - 1) * .09; rev(k, 'bois', C.boisF, [[r - .012, y - .012], [r, y], [r - .012, y + .012]], 10); } k.cyl('bois', C.boisF, .006, .006, .12, 3, 0, .19, 0, { ouvert: true }); }); }
export function guirlande(k, a, b, { n = 6, creux = .4, s = .8, cs = ['#ff7a26', '#ff4a22', '#ffae34'], fanions = 0 } = {}) {
  const at = q => [mix(a[0], b[0], q), mix(a[1], b[1], q) - creux * 4 * q * (1 - q), mix(a[2], b[2], q)]; k.tube('lisse', C.boisF, Array.from({ length: 9 }, (_, i) => at(i / 8)), .011, 14, 3);
  for (let i = 1; i <= n; i++) { const p = at(i / (n + 1)); lanterne(k, p[0], p[1] - .3 * s, p[2], s, cs[i % cs.length]); }
  if (fanions) { const m = fanions, L = hypot(b[0] - a[0], b[2] - a[2]), t = .32 * L / m; for (let i = 0; i < m; i++) { const p = at((i + .5) / m), dx = (b[0] - a[0]) / L * t, dz = (b[2] - a[2]) / L * t; k.add('tissu', geo([p[0] - dx, p[1], p[2] - dz, p[0], p[1] - .17, p[2], p[0] + dx, p[1], p[2] + dz]), [C.tomate, C.creme, C.basilic, C.safran][i % 4]); } }
}
/* ---------- Ouvertures : fenêtre en plein cintre et porte ---------- */
export function baie(k, x, y, w, h, z = 0, { cadre = C.creme, verre = true, volet = null, fleurs = false, plein = null } = {}) {
  const r = w / 2, arc = (R, H, n = 9) => [[-R, 0], [R, 0], [R, H], ...Array.from({ length: n - 1 }, (_, i) => { const a = (i + 1) / n * PI; return [cos(a) * R, H + sin(a) * R]; }), [-R, H]]; k.pousse(x, y, z);
  k.plaque('pierre', cadre, arc(r + .09, h - r), .1, 0, -.04, .02); if (plein) k.plaque('planches', plein, arc(r, h - r), .06, 0, 0, .06); else k.plaque(verre ? 'lumineux' : 'lisse', verre ? C.lueur : '#3a2a26', arc(r, h - r), .03, 0, 0, .075);
  if (!plein) { k.boite('bois', C.boisF, .03, h, .03, 0, 0, .1); k.boite('bois', C.boisF, w, .03, .03, 0, h - r, .1); if (h > w * 1.3) k.boite('bois', C.boisF, w, .025, .03, 0, (h - r) * .5, .1); } k.boite('pierre', cadre, w + .3, .07, .16, 0, -.09, .06);
  if (volet) for (const s of [-1, 1]) k.boite('planches', volet, w * .46, h - r * .4, .04, s * (w * .74 + .08), 0, .04); if (fleurs) jardiniere(k, 0, -.08, .17, w + .1); k.tire();
}
/* Bac d'herbes aromatiques (basilic, persil, thym en fleur) */
export function jardiniere(k, x, y, z, l = .8, { p = .18, h = .16, c = C.terre } = {}) { k.pousse(x, y, z); k.boite('lisse', c, l, h, p, 0, 0, 0); const n = max(2, round(l / .15)); for (let i = 0; i < n; i++) feuilles(k, ['#4f9f3c', '#79b548', '#3f8a3c'][i % 3], .12 + .02 * (i % 2), ((i + .5) / n - .5) * (l - .06), h - .01, 0, i * 1.7, 1.1); k.tire(); }
/* Bouquet de feuilles pliées, rayon 1 */
export const feuilles = (k, c, r, x, y, z, g = 0, sy = 1) => k.add('feuille', une('bouquet', () => { const P = [], v = (a, d, h, w) => [cos(a) * d - sin(a) * w, h, sin(a) * d + cos(a) * w]; for (let i = 0; i < 9; i++) { const a = i * 2.4, e = .15 + (i % 3) * .42, d = cos(e), h = sin(e), A = v(a, .08, 0, 0), B = v(a, .62 * d, .62 * h + .1, .3), D = v(a, .62 * d, .62 * h + .1, -.3), M = v(a, .6 * d, .6 * h, 0), E = v(a, d, h - .12, 0); for (const t of [[A, B, M], [A, M, D], [B, E, M], [M, E, D]]) P.push(...t.flat()); } return geo(P); }), c, { x, y, z, ry: g, sx: r, sy: r * sy, sz: r });
/* Pot de terre cuite, jarre, panier, caisse, sac */
export const pot = (k, x, y, z, s = 1, c = C.terre) => rev(k, 'lisse', c, [[.1 * s, 0], [.15 * s, .22 * s], [.17 * s, .22 * s], [.17 * s, .28 * s], [.14 * s, .28 * s], [.13 * s, .24 * s], [0, .24 * s]], 12, x, y, z);
export function jarre(k, x, y, z, s = 1, c = C.terre) { rev(k, 'lisse', c, [[.1 * s, 0], [.19 * s, .18 * s], [.21 * s, .34 * s], [.13 * s, .5 * s], [.09 * s, .55 * s], [.12 * s, .6 * s]], 14, x, y, z, { doux: true }); for (const v of [-1, 1]) tige(k, 'lisse', c, [[x + v * .1 * s, y + .54 * s, z], [x + v * .24 * s, y + .5 * s, z], [x + v * .19 * s, y + .38 * s, z]], .022 * s, .022 * s, 5, 5); }
export const panier = (k, x, y, z, r = .22, h = .16, c = '#c9964e') => { rev(k, 'chaume', c, [[r * .78, 0], [r, h], [r * 1.05, h], [r * 1.05, h + .03], [r * .92, h + .03], [r * .9, h * .6], [0, h * .6]], 14, x, y, z); };
export const caisse = (k, x, y, z, { l = .5, h = .2, p = .36, ry = 0, c = C.boisC, rx = 0 } = {}, dedans = null) => { k.pousse(x, y, z, ry, 1, rx); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { k.boite('bois', c, l, h * .42, .02, 0, h * (.04 + .5 * i), s * p / 2); k.boite('bois', c, .02, h * .42, p, s * l / 2, h * (.04 + .5 * i), 0); } k.boite('bois', C.bois, l, h * .5, p, 0, .01, 0); if (dedans) k.dans(0, h * .52, 0, 0, 1, () => dedans(l - .06, p - .06)); k.tire(); };
export const sac = (k, x, y, z, s = 1, c = '#d9bd8a', dessus = null) => { rev(k, 'tissu', c, [[.17 * s, 0], [.23 * s, .1 * s], [.22 * s, .28 * s], [.19 * s, .34 * s], [.23 * s, .37 * s], [.2 * s, .39 * s], [.16 * s, .35 * s]], 12, x, y, z, { doux: true }); if (dessus) k.cone('terre', dessus, .19 * s, .13 * s, 12, x, y + .34 * s, z); };
/* ---------- Bourgeois et cuisiniers (1,1 de haut). mains : [gauche, droite] ; chapeau : toque, paille, conique, ou une couleur (calot) ---------- */
const PEAUX = ['#f2c6a0', '#c98a5a', '#8a5636', '#f6d3b4', '#a86c44', '#5f3b28'], CHEV = ['#3a2a22', '#7a4a28', '#d8a84a', '#1f1c20', '#a8a29c', '#b5522c'];
export function habitant(k, x, y, z, ry = 0, { s = 1, p = 0, ch = 0, coif = 'court', haut = C.basilic, bas = '#5a4a5c', mains = null, assis = false, chapeau = null, robe = false, tablier = null, bottes = '#4a3228', penche = 0, foulard = null } = {}) {
  const pe = PEAUX[p % 6], cv = CHEV[ch % 6]; k.dans(x, y, z, ry, s * 1.28, () => {
    const a = assis ? -.15 : 0, B = .32 + a; if (assis) for (const v of [-1, 1]) { barre(k, 'tissu', bas, [v * .055, .2, 0], [v * .06, .2, .2], .085); barre(k, 'tissu', bas, [v * .06, .2, .2], [v * .06, .05, .22], .075); k.boite('lisse', bottes, .07, .045, .12, v * .06, .01, .25); } else for (const v of [-1, 1]) { k.cyl('tissu', bas, .052, .042, .3, 7, v * .054, .05, 0); k.boite('lisse', bottes, .075, .06, .135, v * .055, 0, .02); }
    if (penche) k.pousse(0, B, 0, 0, 1, penche).pousse(0, -B, 0); if (robe && !assis) rev(k, 'tissu', haut, [[.16, B - .2], [.12, B - .06], [.09, B + .06]], 10);
    rev(k, 'tissu', haut, [[.082, B - .03], [.092, B + .06], [.108, B + .19], [.08, B + .245], [.03, B + .27]], 10, 0, 0, 0, { sz: .8 }); const Y = B + .21;
    if (tablier) { rev(k, 'tissu', tablier, [[assis ? .1 : .118, B - (assis ? .02 : .17)], [.099, B - .01], [.101, B + .06], [.108, B + .15]], 7, 0, 0, .004, { a0: -.95, a1: .95, sz: .86 }); k.tore('tissu', tablier, .096, .009, 0, B + .02, 0, { rx: PI / 2, n: 12, sy: .8 }); }
    if (foulard) k.tore('tissu', foulard, .055, .022, 0, B + .26, .01, { rx: PI / 2 - .2, n: 9 });
    (mains || [[-.14, Y - .22, .05], [.14, Y - .22, .05]]).forEach((m, i) => { const v = i ? 1 : -1, E = [v * .095, Y, 0], q = [(E[0] + m[0]) / 2 + v * .035, (E[1] + m[1]) / 2 - .03, (E[2] + m[2]) / 2 - .02]; barre(k, 'tissu', haut, E, q, .05); barre(k, 'tissu', haut, q, m, .045); k.boule('lisse', pe, .032, ...m); });
    k.cyl('lisse', pe, .03, .034, .06, 6, 0, B + .25, 0); const T = B + .375; k.boule('lisse', pe, .098, 0, T, 0, { n: 10, sy: 1.06 }); for (const v of [-1, 1]) k.boule('lisse', '#241a1a', .0125, v * .036, T + .008, .091); k.boule('lisse', cv, chapeau ? .1 : .104, 0, T + (chapeau ? .012 : .028), -.022, { n: 9 }); if (chapeau && coif !== 'long') coif = 'court';
    if (coif === 'long') k.boite('lisse', cv, .17, .17, .07, 0, T - .12, -.07); if (coif === 'chignon') k.boule('lisse', cv, .055, 0, T + .11, -.06); if (coif === 'afro') k.boule('lisse', cv, .135, 0, T + .055, -.04, { n: 10 }); if (coif === 'couettes') for (const v of [-1, 1]) k.boule('lisse', cv, .045, v * .11, T, -.03, { sy: 1.5 });
    if (chapeau === 'toque') { rev(k, 'tissu', C.blanc, [[.093, T + .045], [.1, T + .16]], 12, 0, 0, -.008); k.boule('tissu', C.blanc, .135, 0, T + .205, -.01, { n: 11, sy: .62 }); for (let i = 0; i < 5; i++) { const q = i * 1.257 + .3; k.boule('tissu', C.blanc, .068, cos(q) * .078, T + .215, sin(q) * .078 - .01, { sy: .85 }); } }
    else if (chapeau === 'paille') { rev(k, 'chaume', '#f0cf7a', [[.075, T + .05], [.2, T + .045], [.2, T + .06], [.1, T + .075], [.085, T + .14], [0, T + .155]], 12); k.tore('tissu', C.tomate, .098, .012, 0, T + .08, 0, { rx: PI / 2, n: 12 }); } else if (chapeau === 'conique') rev(k, 'chaume', '#e8cf90', [[.05, T + .045], [.215, T + .02], [.215, T + .03], [0, T + .2]], 14);
    else if (chapeau) { k.dome('tissu', chapeau, .112, 0, T + .025, -.012, { n: 12, sy: .8 }); k.tore('tissu', chapeau, .106, .014, 0, T + .035, -.012, { rx: PI / 2, n: 12 }); }
    if (penche) k.tire().tire(); });
}
/* ---------- Liquides : eau des rizières, bouillon, chocolat. f(u,v) → [x,y,z] ; v = sens du courant ; vite = vitesse ; ecume > 0 : écume, < 0 : miroir calme ---------- */
export class Liquide {
  constructor() { this.P = []; this.Q = []; this.K = []; this.I = []; }
  pose(k, f, nu, nv, c, { vite = .3, ecume = 0, long = 1, large = 1 } = {}) { const M = k.M.at(-1), v = new THREE.Vector3(), b = this.P.length / 3, q = coul(c); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { v.set(...f(i / nu, j / nv)).applyMatrix4(M); this.P.push(v.x, v.y, v.z); this.K.push(q.r, q.g, q.b); this.Q.push(i / nu * large, j / nv * long, vite, typeof ecume === 'function' ? ecume(i / nu, j / nv) : ecume); if (i < nu && j < nv) { const a = b + i * (nv + 1) + j, d = a + nv + 1; this.I.push(a, a + 1, d, a + 1, d + 1, d); } } return this; }
  disque(k, R, x, y, z, c, o = {}) { return this.pose(k, (u, v) => [x + sin(u * TAU) * R * v, y, z + cos(u * TAU) * R * v], seg(28), 3, c, { long: R, large: R * 3, ...o }); }
  maillage() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.K, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(this.Q, 4)); g.setIndex(this.I); g.computeVertexNormals(); const o = new THREE.Mesh(g, une('liquide', () => enrichir(new THREE.MeshStandardMaterial({ roughness: .12, vertexColors: true, side: THREE.DoubleSide }), { cle: 'gastro-liquide', teteV: 'attribute vec4 aQ;varying vec4 vQ;', sommet: 'vQ=aQ;', tete: 'varying vec4 vQ;',
    couleur: `{vec2 q=vec2(vQ.x*4.,vQ.y*3.-uT*vQ.z*2.2);float a=fb3(vec3(q,uT*.2)),b=fb3(vec3(q*vec2(2.4,1.3)+a,uT*.3+4.)),f=max(vQ.w,0.),e=smoothstep(.62-.42*f,.82-.42*f,.5*a+.55*b)*step(.001,f);gH=(.7*a+.5*b)*(.12+min(1.,vQ.z));diffuseColor.rgb*=.78+.45*a;
float mi=max(-vQ.w,0.);if(mi>0.){float n=fb3(vec3(vLoc.xz*.42+vec2(uT*.03,0.),uT*.04)),l=smoothstep(.5,.72,n);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.05,.22,.34),vec3(.34,.56,.66),l),mi*(.55+.25*l));}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.95,1.),e*min(1.,f*1.6));gR=.35*e;}`, normale: 'normal=bosse(-vViewPosition,normal,gH,.03,faceDirection);', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.08;' }))); o.receiveShadow = true; o.name = 'liquide'; return o; }
}
/* Halos chauds posés au sol, au pied des lanternes : L = [[x, z, rayon, couleur, force], …] */
export function lueurs(ile, L) {
  const P = [], K = [], D = [], I = [], n = 22, m = 5; for (const [x, z, R, c, f] of L) { const q = coul(c), b = P.length / 3; for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) { const a = j / n * TAU, r = R * i / m, X = x + cos(a) * r, Z = z + sin(a) * r; P.push(X, ile.hauteur(X, Z) + .04, Z); K.push(q.r * f, q.g * f, q.b * f); D.push(i / m); if (i < m) { const A = b + i * n + j, B = b + i * n + (j + 1) % n; I.push(A, B, A + n, B, B + n, A + n); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(D, 1)); g.setIndex(I);
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute vec3 color;attribute float aD;varying vec3 c;varying float d;void main(){c=color;d=aD;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 c;varying float d;void main(){float a=1.-d;gl_FragColor=vec4(c*a*a*.5,1.);}' })); o.name = 'lueurs'; o.renderOrder = 1; return o;
}
export { THREE, seg, allege, hasard, mix, lisse, borne, coul, PI, sin, cos, hypot, atan2, max, min, round, abs };
