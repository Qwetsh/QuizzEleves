/* Outils de bâtisseur du Moyen Âge : toits à rangs de tuiles, colombages, baies, murailles, drapeaux.
   Convention : une façade se dessine dans le plan z = 0 de son repère, +z vers l'extérieur. */
import { memoire } from '../../socle/memoire.js';
import { THREE, enrichir, coul, rocher } from '../../socle/index.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const { sin, cos, PI, hypot, atan2, round, max, min } = Math;
export const BOIS = '#5b3a24', BOIS2 = '#7a5232', PIERRE = '#dcc9a2', SOUB = '#ab9a84', ARDOISE = '#3f62ad', TUILE = '#c0552f', OR = '#f2b63c', FER = '#5a5560';
export const fumees = []; // cheminées relevées pendant la construction : [x, y, z, taille]
/* Les pièces minces se passent d'arêtes adoucies : quatre fois moins de triangles */
const cube = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
export const alleger = k => { const b = k.boite; k.boite = (m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) => min(l, h, p) < .1 ? k.add(m, cube, c, { x, y: y + h / 2, z, ry, rx, rz, sx: l, sy: h, sz: p }) : b.call(k, m, c, l, h, p, x, y, z, ry, rx, rz); return k; };
/* Feuillage et cailloux légers (trois fois moins de triangles que ceux du socle), pour les petites choses */
const TF = memoire({}), CL = memoire({}), touffeLegere = q => { let o = new THREE.IcosahedronGeometry(1, 3); o.deleteAttribute('uv'); o.deleteAttribute('normal'); o = mergeVertices(o, 1e-4); const p = o.attributes.position, d = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); d.multiplyScalar(.88 + .16 * sin(d.x * 5 + q * 2) * cos(d.y * 6 + q) + .11 * sin(d.z * 9 + q * 3) * sin(d.x * 8)); p.setXYZ(i, d.x, d.y, d.z); } o.computeVertexNormals(); return o; };
export const touffe = (k, c, r, x, y, z, q = 0, t = {}) => k.add('feuille', TF[q % 4] ||= touffeLegere(q % 4), c, { x, y, z, ry: q * 1.7, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? .85), sz: r * (t.sz ?? 1) });
export const caillou = (k, c, r, x, y, z, q = 0, sy = .8) => k.add('roche', CL[q % 6] ||= rocher(q % 6, 3), c, { x, y, z, ry: q * 1.3, sx: r, sy: r * sy, sz: r });
const P0 = new THREE.Vector3();
export const monde = (k, x, y, z) => P0.set(x, y, z).applyMatrix4(k.M.at(-1)).toArray();
const geo = (P, N) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g; };
/* Profil tourné à arêtes vives (de bas en haut, extérieur à droite). a0..a1 : secteur ; plat : facettes */
export function revolution(pts, n = 24, { a0 = 0, a1 = 2 * PI, plat = false } = {}) {
  const P = [], N = [], v = (r, y, a) => P.push(sin(a) * r, y, cos(a) * r);
  for (let i = 0; i + 1 < pts.length; i++) { const [r0, y0] = pts[i], [r1, y1] = pts[i + 1], l = hypot(r1 - r0, y1 - y0) || 1, nr = (y1 - y0) / l, ny = (r0 - r1) / l, w = a => N.push(sin(a) * nr, ny, cos(a) * nr);
    for (let j = 0; j < n; j++) { const a = a0 + (a1 - a0) * j / n, b = a0 + (a1 - a0) * (j + 1) / n, m = (a + b) / 2, na = plat ? m : a, nb = plat ? m : b; if (r0 > 1e-4) { v(r0, y0, a); v(r0, y0, b); v(r1, y1, b); w(na); w(nb); w(nb); } if (r1 > 1e-4) { v(r0, y0, a); v(r1, y1, b); v(r1, y1, a); w(na); w(nb); w(na); } } }
  return geo(P, N);
}
/* Même idée sur plan rectangulaire : anneaux [demi-largeur x, demi-profondeur z, y] */
export function gradins(L) {
  const P = [], N = [], A = new THREE.Vector3(), B = A.clone(), C = A.clone(), D = A.clone(), u = A.clone(), w = A.clone(), coins = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  for (let i = 0; i + 1 < L.length; i++) for (let f = 0; f < 4; f++) { const p = coins[f], q = coins[(f + 1) % 4], [a, b, y] = L[i], [c, d, z] = L[i + 1]; A.set(p[0] * a, y, p[1] * b); B.set(q[0] * a, y, q[1] * b); C.set(q[0] * c, z, q[1] * d); D.set(p[0] * c, z, p[1] * d);
    u.subVectors(B, A).lengthSq() > 1e-8 ? 0 : u.subVectors(C, D); w.addVectors(C, D).sub(A).sub(B); u.cross(w).normalize(); for (const q of [A, B, C, A, C, D]) { P.push(q.x, q.y, q.z); N.push(u.x, u.y, u.z); } }
  return geo(P, N);
}
/* Hauteurs (0..1) des rangs de tuiles, calées sur le motif du matériau « tuile » (4,6 rangs par unité) */
function rangs(k, y, H, pas = 1 / 4.6) { const Y = k.M.at(-1).elements[13] + y, L = [0]; let q = (Math.floor(Y / pas + .4) + 1) * pas - Y; while (q < H - .4 * pas) { L.push(q / H); q += pas; } L.push(1); return L; }
/* Toit conique évasé, rangs en relief, épi doré */
export function toitCone(k, c, r, H, x, y, z, { n = 28, q = .3, epi = 1, m = 'tuile', e = .035, plat = false } = {}) {
  const S = rangs(k, y, H), R = s => r * (1 - s) * (1 - q * s), p = [[r * .5, 0], [r + e, -.02]];
  for (let i = 0; i + 1 < S.length; i++) p.push([R(S[i]) + e, S[i] * H], [R(S[i + 1]) + e * .15, S[i + 1] * H]);
  k.add(m, revolution(p, n, { plat }), c, { x, y, z }); if (epi) { k.cyl('metal', OR, .012, .03, .5 * epi, 6, x, y + H - .06, z); k.boule('metal', OR, .065 * epi, x, y + H + .06, z, { n: 10 }); }
}
/* Toit à quatre pans ; f = demi-faîtage (le long de x) */
export function toitPavillon(k, c, l, p, H, x, y, z, { f = 0, q = .22, e = .035, m = 'tuile' } = {}) {
  const S = rangs(k, y, H), a = s => f + (l / 2 - f) * (1 - s) * (1 - q * s), b = s => p / 2 * (1 - s) * (1 - q * s), L = [[l * .3, p * .3, 0], [l / 2 + e, p / 2 + e, -.02]];
  for (let i = 0; i + 1 < S.length; i++) L.push([a(S[i]) + e, b(S[i]) + e, S[i] * H], [a(S[i + 1]) + e * .1, b(S[i + 1]) + e * .1, S[i + 1] * H]);
  k.add(m, gradins(L), c, { x, y, z }); if (f) faitiere(k, c, 2 * f + .1, x, y + H, z, PI / 2);
}
const faitiere = (k, c, L, x, y, z, ry) => k.dans(x, y, z, ry, 1, () => { const n = max(2, round(L / .24)); for (let i = 0; i < n; i++) k.cyl('lisse', coul(c).clone().multiplyScalar(.78), .05, .062, L / n + .02, 8, 0, -(L / n) / 2, (i + .5) * L / n - L / 2, { rx: PI / 2 }); });
/* Toit à deux pans, faîtage le long de z (tourner avec ry). W, D : murs dessous ; deb : débord. Rend h(x), le dessous du toit.
   mur : { m, c } remplit les pignons. y = haut des murs. */
export function toit(k, { m = 'tuile', c = TUILE, W, D, H, deb = .24, debp = .22, x = 0, y = 0, z = 0, ry = 0, ep = .1, q = .16, mur = null, bois = BOIS, chevrons = true }) {
  const ch = m === 'chaume'; if (ch) { ep = .2; q = .1; }
  const l2 = W / 2 + deb, Hh = H * l2 / (W / 2), n = hypot(Hh, l2), nx = -Hh / n, ny = l2 / n, haut = s => Hh * (s * (1 - q) + q * s * s), base = ep / ny - haut(deb / l2), S = rangs(k, y + base, Hh, ch ? .42 : undefined).map(v => (q - 1 + Math.sqrt((1 - q) ** 2 + 4 * q * v)) / (2 * q)), pt = (s, e) => [-l2 * (1 - s) + nx * e, base + haut(s) + ny * e], g = [], e = ch ? .05 : .035;
  for (let i = 0; i + 1 < S.length; i++) g.push(pt(S[i], e), pt(S[i + 1], e * .1)); g[g.length - 1][0] = -.001;
  const inn = (d, s1 = 0) => [0, .33, .66, 1].map(v => { const p = pt(s1 + (1 - s1) * v, -d); if (v === 1) { p[0] = 0; p[1] = base + Hh - d / ny; } return p; }), mir = L => L.map(p => [-p[0], p[1]]).reverse(), dessous = X => { const s = 1 - min(1, Math.abs(X) / l2); return base + haut(s) - ep / ny; };
  k.dans(x, y, z, ry, 1, () => {
    const i1 = inn(ep); k.plaque(m, c, [...g, ...mir(g), ...i1.map(p => [-p[0], p[1]]), ...i1.slice(0, 3).reverse()], D + 2 * debp);
    if (ch) { k.cyl('chaume', coul(c).clone().multiplyScalar(.85), .13, .13, D + 2 * debp + .06, 10, 0, base + Hh - .03 - (D / 2 + debp + .03), 0, { rx: PI / 2 }); for (let i = 0, N = round(D / .34); i <= N; i++) for (const s of [-1, 1]) k.boite('bois', BOIS2, .025, .34, .025, s * .12, base + Hh - .16, (i / N - .5) * (D + .2), 0, .5, s * .9); }
    else faitiere(k, c, D + 2 * debp + .04, 0, base + Hh + .015, 0, 0);
    const a = inn(ep * .7), b = inn(ep + .1); for (const s of [-1, 1]) k.plaque('bois', bois, [...a, ...mir(a).slice(1), ...b.map(p => [-p[0], p[1]]), ...b.slice(0, 3).reverse()], .06, 0, 0, s * (D / 2 + debp - .05));
    if (chevrons && !ch) for (let i = 0, N = round(D / .3); i <= N; i++) for (const s of [-1, 1]) k.boite('bois', bois, .3, .055, .055, s * (l2 - .19), base + haut(.19 / l2) - ep - .07, (i / N - .5) * (D - .1), 0, 0, -s * atan2(Hh * (1 - q), l2));
    if (mur) { const X = [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1].map(v => v * (W / 2 - .01)); k.plaque(mur.m || 'platre', mur.c, [[X[0], -.02], [X[8], -.02], ...X.slice().reverse().map(v => [v, max(-.01, dessous(v) + .03)])], D - .02); }
  });
  return dessous;
}
/* Poutre à plat sur une façade, de (x1,y1) à (x2,y2) */
export const poutre = (k, c, x1, y1, x2, y2, w = .085, e = .08, z = 0, m = 'bois') => { const dx = x2 - x1, dy = y2 - y1, L = hypot(dx, dy); k.boite(m, c, w, L, e, (x1 + x2) / 2, (y1 + y2) / 2 - L / 2, z, 0, 0, atan2(-dx, dy)); };
/* Barre entre deux points de l'espace */
export const barre = (k, m, c, a, b, w = .06, h = w) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = hypot(dx, dz); k.boite(m, c, hypot(q, dy), h, w, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h / 2, (a[2] + b[2]) / 2, atan2(-dz, dx), 0, atan2(dy, q)); };
/* Arc : plein cintre ou brisé, base en y = 0 */
export function arc(w, h, brise = false, n = 7) { const p = [[-w / 2, 0], [w / 2, 0]], r = w / 2, L = []; if (brise) { const y = h - w * .866; for (let i = 0; i <= n; i++) { const a = i / n * PI / 3; L.push([-r + w * cos(a), y + w * sin(a)]); } p.push(...L, ...L.slice(0, n).reverse().map(q => [-q[0], q[1]])); } else for (let i = 0; i <= 2 * n; i++) { const a = i / (2 * n) * PI; p.push([r * cos(a), h - r + r * sin(a)]); } return p; }
const grandi = (p, w, h, e) => p.map(([x, y]) => [x * (w + 2 * e) / w, y <= 0 ? y - e * .4 : y * (h + e) / h]);
/* Baie de pierre éclairée ; meneau : montant central */
export function baie(k, x, y, w, h, { c = '#ffa53c', cadre = '#eadbb9', brise = true, meneau = w > .26, e = .07, z = 0, noir = false } = {}) {
  const A = arc(w, h, brise); k.plaque(noir ? 'lisse' : 'lumineux', noir ? '#1c1626' : c, A, .03, x, y, z + .012); k.plaque('platre', cadre, grandi(A, w, h, e), .1, x, y, z + .02, { trous: [A.slice().reverse()] });
  k.boite('platre', cadre, w + 3.2 * e, .05, .16, x, y - .07, z + .03); if (meneau) k.boite('platre', cadre, .032, h - .02, .05, x, y, z + .03); if (!noir && h > .5) k.boite('platre', cadre, w, .028, .045, x, y + h * .48, z + .03);
}
/* Fenêtre de maison : petits bois, volets, jardinière */
export function fenetre(k, x, y, w, h, { volets = null, fleurs = null, allume = true, bois = BOIS, c = '#ff9a2c' } = {}) {
  allume ? k.boite('lumineux', c, w, h, .02, x, y, .015) : k.boite('lisse', '#33405e', w, h, .02, x, y, .015);
  for (const s of [-1, 1]) { k.boite('bois', bois, .06, h + .1, .12, x + s * (w / 2 + .02), y - .05, .02); k.boite('bois', bois, w + .1, .06, .12, x, s < 0 ? y - .05 : y + h - .01, .02); }
  k.boite('bois', bois, .025, h, .04, x, y, .025); for (let i = 1, n = max(2, round(h / .16)); i < n; i++) k.boite('bois', bois, w, .02, .04, x, y + h * i / n - .01, .025); k.boite('bois', BOIS2, w + .2, .045, .17, x, y - .08, .05);
  if (volets) for (const s of [-1, 1]) { k.dans(x + s * (w / 2 + .055), y - .01, .06, s * .28, 1, () => { k.boite('planches', volets, w * .52, h + .02, .03, s * w * .27, 0, 0); for (const v of [.15, .78]) k.boite('bois', coul(volets).clone().multiplyScalar(.7), w * .48, .035, .02, s * w * .27, h * v, .02); }); }
  if (fleurs) { k.boite('planches', BOIS2, w + .12, .1, .13, x, y - .16, .13); for (let i = 0, n = round(w / .055) + 1; i < n; i++) { const X = x + (i / (n - 1) - .5) * (w + .04); k.boule('feuille', '#5f9a36', .05, X, y - .05, .13 + .03 * (i % 2), { n: 7 }); k.boule('lisse', fleurs, .036, X + .01, y - .005, .16 - .04 * (i % 2), { n: 6 }); } }
}
export function porte(k, x, w = .48, h = .85, { c = '#7c4a28', cadre = BOIS, pierre = false, marches = 1, arrondi = false } = {}) {
  if (arrondi || pierre) { const A = arc(w, h, false); k.plaque('planches', c, A, .06, x, 0, .02); k.plaque('platre', pierre ? '#d9cdb6' : cadre, grandi(A, w, h, .09), .14, x, 0, .03, { trous: [A.slice().reverse()] }); }
  else { k.boite('planches', c, w, h, .06, x, 0, .02); for (const s of [-1, 1]) k.boite('bois', cadre, .09, h + .06, .15, x + s * (w / 2 + .04), 0, .03); k.boite('bois', cadre, w + .3, .1, .19, x, h, .04); }
  for (const v of [.18, .68]) k.boite('metal', '#4a4550', w * .8, .035, .02, x - w * .06, h * v, .055); k.tore('metal', OR, .035, .01, x + w * .32, h * .48, .07, { n: 12 }); for (let i = 0; i < marches; i++) k.boite('pierre', SOUB, w + .26 + i * .16, .1, .22, x, -.1 * (i + 1), .14 + i * .16);
}
/* Remplissage à colombages d'une façade de largeur W, hauteur H. ouv : [{ t:'f'|'p', x, w, y, h, … }] */
export function facade(k, W, H, { bois = BOIS, ouv = [], style = 'echarpe' } = {}) {
  const b = W / 2 - .05; poutre(k, bois, -b - .05, .05, b + .05, .05, .1); poutre(k, bois, -b - .05, H - .05, b + .05, H - .05, .1); const X = [[-b, 0], [b, 0]]; for (const o of ouv) X.push([o.x - o.w / 2 - .05, 0], [o.x + o.w / 2 + .05, 1]); X.sort((p, q) => p[0] - q[0]);
  const L = []; for (let i = 0; i + 1 < X.length; i++) { const a = X[i][0], z = X[i + 1][0], o = ouv.find(o => o.x > a && o.x < z); if (o) L.push([a, z, o]); else { const n = max(1, round((z - a) / .55)); for (let j = 0; j < n; j++) L.push([a + (z - a) * j / n, a + (z - a) * (j + 1) / n, null]); } }
  poutre(k, bois, -b, 0, -b, H, .11, .1);
  L.forEach(([a, z, o], i) => { poutre(k, bois, z, 0, z, H, i === L.length - 1 ? .11 : .075, i === L.length - 1 ? .1 : .08); const d = z - a;
    if (o) { const y = o.y ?? 0, h = o.h; poutre(k, bois, a, y + h + .05, z, y + h + .05, .07); if (o.t === 'f') { poutre(k, bois, a, y - .06, z, y - .06, .07); if (y > .4) { poutre(k, bois, a, .08, z, y - .08, .055, .06); poutre(k, bois, z, .08, a, y - .08, .055, .06); } } if (H - y - h > .34) poutre(k, bois, (a + z) / 2, y + h + .06, (a + z) / 2, H - .06, .06); return; }
    if (d < .22) return; const m = H * .5; if (style === 'croix') { poutre(k, bois, a, .08, z, H - .08, .06, .065); poutre(k, bois, z, .08, a, H - .08, .06, .06); } else if (style === 'grille') { poutre(k, bois, a, m, z, m, .07); if (i % 2) poutre(k, bois, a, .08, z, m, .06, .06); else poutre(k, bois, z, m, a, H - .08, .06, .06); } else if (style === 'losange') { const c = (a + z) / 2; poutre(k, bois, a, m, c, .08, .055, .06); poutre(k, bois, c, .08, z, m, .055, .06); poutre(k, bois, z, m, c, H - .08, .055, .06); poutre(k, bois, c, H - .08, a, m, .055, .06); } else i % 2 ? poutre(k, bois, a, .08, z, H - .08, .065, .065) : poutre(k, bois, z, .08, a, H - .08, .065, .065); });
  for (const o of ouv) o.t === 'f' ? fenetre(k, o.x, o.y, o.w, o.h, { bois, ...o }) : porte(k, o.x, o.w, o.h, o);
}
export function cheminee(k, x, y, z, h, { l = .36, c = '#b3a08c', taille = 1, fume = true, brique = false } = {}) {
  const C = brique ? '#a85a40' : c; k.boite('pierre', C, l, h, l, x, y, z); k.boite('pierre', coul(C).clone().multiplyScalar(.85), l + .1, .09, l + .1, x, y + h - .12, z); k.boite('platre', '#d8c9b2', l + .04, .05, l + .04, x, y + h - .01, z); for (const s of l > .4 ? [-1, 1] : [0]) k.cyl('lisse', '#b0593a', .06, .08, .18, 10, x + s * l * .22, y + h + .03, z);
  if (fume) { const p = monde(k, x, y + h + .25, z); fumees.push([...p, taille]); }
}
/* Maison à colombages. murs : [{ h, av:[…], d:[…], g:[…], ar:[…] , pierre }] du bas vers le haut ; fait : 'x' ou 'z' */
export function maison(k, { l, p, murs, c = '#efdfbd', bois = BOIS, style = 'echarpe', sail = .11, fait = 'x', H = 1.2, toitC = TUILE, toitM = 'tuile', soub = .22, soubC = SOUB, lucarnes = [], pignonFen = null, deb }) {
  k.boite('pierre', soubC, l + .12, soub + .7, p + .12, 0, -.7, 0); let y = soub, L = l, P = p;
  murs.forEach((n, i) => { if (i && !n.droit) { L += 2 * sail; P += 2 * sail; for (const [W, D, r] of [[L, P, 0], [P, L, PI / 2], [L, P, PI], [P, L, -PI / 2]]) k.dans(0, y, 0, r, 1, () => { for (let j = 0, q = round(W / .32); j <= q; j++) k.boite('bois', bois, .075, .1, .2, (j / q - .5) * (W - .1), -.1, D / 2 - .08); }); }
    k.boite(n.pierre ? 'pierre' : 'platre', n.pierre ? n.pierre : n.c || c, L, n.h, P, 0, y, 0); for (const [q, W, D, r] of [['av', L, P, 0], ['d', P, L, PI / 2], ['ar', L, P, PI], ['g', P, L, -PI / 2]]) k.dans(sin(r) * D / 2, y, cos(r) * D / 2, r, 1, () => { if (!n.pierre) facade(k, W, n.h, { bois, style: n.style || style, ouv: n[q] || [] }); else for (const o of n[q] || []) o.t === 'f' ? fenetre(k, o.x, o.y, o.w, o.h, { bois, ...o }) : porte(k, o.x, o.w, o.h, o); }); y += n.h; });
  const X = fait === 'x', W = X ? P : L, D = X ? L : P, d = toit(k, { m: toitM, c: toitC, W, D, H, y, ry: X ? PI / 2 : 0, mur: { c }, bois, ...(deb ? { deb } : {}) });
  for (const s of [0, PI]) k.dans(0, y, 0, (X ? PI / 2 : 0) + s, 1, () => k.dans(0, 0, D / 2, 0, 1, () => { const t = d(0); poutre(k, bois, 0, 0, 0, t, .08); poutre(k, bois, -W * .27, t * .42, W * .27, t * .42, .075); for (const v of [-1, 1]) { poutre(k, bois, v * W * .27, 0, v * W * .27, d(W * .27), .07); poutre(k, bois, v * W * .25, t * .44, 0, t * .82, .06, .06); poutre(k, bois, v * W * .46, .04, v * W * .28, t * .3, .06, .06); } if (pignonFen && (!X || pignonFen.tous) && !(s && !pignonFen.tous)) fenetre(k, 0, t * .12, .3, t * .3, { bois, ...pignonFen }); }));
  for (const u of lucarnes) lucarne(k, u.x, y, W / 2, H, c, toitC, bois, u, X);
  return { y, h: y + H, L, P, d };
}
/* Lucarne posée sur le pan avant d'un toit à faîtage x */
export function lucarne(k, x, y, demi, H, c, toitC, bois = BOIS, { w = .5, h = .42, volets = null, mat = 'platre', b = '#ff9a2c' } = {}) { const z = demi * .7; k.dans(x, y + H * .3 + .04, z, 0, 1, () => { k.boite(mat, c, w, h + .15, .7, 0, -.15, -.35); k.dans(0, 0, 0, 0, 1, () => { for (const s of [-1, 1]) poutre(k, bois, s * w / 2, 0, s * w / 2, h, .06); fenetre(k, 0, .1, w * .5, h - .17, { bois, volets, c: b }); }); toit(k, { c: toitC, W: w, D: .85, H: .34, deb: .09, debp: .08, y: h, z: -.36, ep: .06, mur: { m: mat, c }, bois, chevrons: false }); }); }
/* --- Fortifications --- */
export function creneaux(k, c, L, z = 0, y = 0, { l = .23, h = .27, e = .15, pas = .42 } = {}) { const n = max(2, round((L - l) / pas)); for (let i = 0; i <= n; i++) { const x = (i / n - .5) * (L - l); k.boite('pierre', c, l, h, e, x, y, z); k.boite('platre', '#e3d8c4', l + .04, .045, e + .05, x, y + h - .01, z); } }
export const meurtriere = (k, x, y, h = .42, z = .01) => { k.boite('lisse', '#1d1826', .055, h, .03, x, y, z); k.boite('lisse', '#1d1826', .17, .055, .03, x, y + h * .55, z); k.boite('platre', '#e0d4be', .2, .04, .06, x, y - .05, z); };
/* Corbeau arrondi : console de pierre de saillie s, dessus à y */
const corbeau = (k, c, x, y, z, s) => k.plaque('platre', c, [[0, 0], [s, 0], [s, -.09], [s * .8, -.17], [s * .45, -.24], [0, -.38]], .11, x, y, z, { ry: -PI / 2 });
/* Parapet sur corbeaux (mâchicoulis) le long de x, face vers +z */
export function machicoulis(k, c, L, y, z = 0, s = .2) { const n = max(2, round(L / .27)); for (let i = 0; i <= n; i++) { const x = (i / n - .5) * (L - .1); corbeau(k, c, x, y, z - .02, s); } k.boite('pierre', c, L, .3, .15, 0, y, z + s - .06); }
export function courtine(k, a, b, h, { c = PIERRE, ep = .5, fentes = true, bas = 1.6 } = {}) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = hypot(dx, dz); k.dans((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, atan2(-dz, dx), 1, () => {
    k.boite('pierre', c, L, h + bas, ep, 0, -bas, 0); k.boite('pierre', SOUB, L, bas + .35, ep + .26, 0, -bas, 0); k.boite('platre', '#ddd0b8', L, .06, ep + .32, 0, .34, 0); k.boite('platre', '#ddd0b8', L, .05, ep + .07, 0, h * .62, 0);
    machicoulis(k, c, L, h - .02, ep / 2); creneaux(k, c, L, ep / 2 + .14, h + .28); k.boite('planches', '#8a6a48', L, .06, .5, 0, h - .06, -.1); k.boite('pierre', c, L, .22, .1, 0, h, -ep / 2 + .05);
    if (fentes) for (let i = 0, n = max(1, round(L / 1.25)); i < n; i++) meurtriere(k, ((i + .5) / n - .5) * L, h * .34 + .1, .42, ep / 2 + .012); });
}
/* Tour ronde. o.toit = hauteur du cône (0 : terrasse), o.baies = [[angle, y, w, h]] */
export function tourRonde(k, x, z, r, h, { toit: H = 2, c = PIERRE, tc = ARDOISE, baies = [], fentes = [], bas = 1.8, tambour = .5, n = 30, cren = true, evase = 1.17 } = {}) {
  k.dans(x, 0, z, 0, 1, () => {
    k.add('pierre', revolution([[r * 1.3, -bas], [r * evase, .15]], n), SOUB); k.add('platre', revolution([[r * evase, .15], [r * evase + .04, .17], [r * evase + .04, .24], [r + .02, .32]], n), '#ddd0b8'); k.add('pierre', revolution([[r, .3], [r, h]], n), c);
    k.add('platre', revolution([[r, h * .55], [r + .05, h * .55 + .03], [r + .05, h * .55 + .08], [r, h * .55 + .1]], n), '#ddd0b8'); const m = round(2 * PI * r / .28), R = r + .17;
    if (cren) { for (let i = 0; i < m; i++) { const a = i / m * 2 * PI; k.dans(sin(a) * r, h, cos(a) * r, a, 1, () => { corbeau(k, c, 0, 0, -.03, .24); }); }
      k.add('pierre', revolution([[r - .05, h], [R + .05, h], [R + .05, h + .3], [R - .1, h + .3], [R - .1, h + .06], [0, h + .06]], n), c); const q = max(6, round(2 * PI * R / .44)); for (let i = 0; i < q; i++) { const a = (i + .5) / q * 2 * PI; k.dans(sin(a) * (R - .025), h + .29, cos(a) * (R - .025), a, 1, () => { k.boite('pierre', c, .24, .25, .15); k.boite('platre', '#e3d8c4', .28, .045, .2, 0, .24, 0); }); } }
    if (H) { const t = cren ? tambour + .22 : 0, y = h + t; if (cren) { k.add('platre', revolution([[r * .84, h], [r * .84, y + .05]], n), '#e6d9bf'); const q = max(5, round(r * 7)); for (let i = 0; i < q; i++) { const a = (i + .5) / q * 2 * PI; k.dans(sin(a) * r * .84, h, cos(a) * r * .84, a, 1, () => { poutre(k, BOIS, .16, 0, .16, t, .06); if (i % 2) k.boite('lumineux', '#ffb850', .14, .2, .03, 0, t - .27, 0); }); } }
      toitCone(k, tc, cren ? r * 1.2 : r * 1.22 + .05, H, 0, y, 0, { n }); }
    for (const [a, y, w = .24, u = .5] of baies) k.dans(sin(a) * (r - .015), y, cos(a) * (r - .015), a, 1, () => baie(k, 0, 0, w, u, { meneau: false })); for (const [a, y] of fentes) k.dans(sin(a) * r, y, cos(a) * r, a, 1, () => meurtriere(k, 0, 0, .38, 0)); });
}
/* --- Drapeaux et bannières : un seul maillage qui ondule dans la carte graphique --- */
export class Drapeaux {
  constructor() { this.P = []; this.N = []; this.C = []; this.V = []; this.n = 0; }
  /* Tissu dans le plan xy du repère courant. pend : bannière accrochée par le haut ; forme : 'flamme' | 'queue' | 'droit' */
  poser(k, x, y, z, ry, L, H, c1, c2, { pend = false, forme = pend ? 'pointe' : 'queue', motif = 'bord' } = {}) {
    k.pousse(x, y, z, ry); const M = k.M.at(-1), nn = new THREE.Vector3(0, 0, 1).transformDirection(M), v = new THREE.Vector3(), A = coul(c1), B = coul(c2), nu = 14, nv = pend ? 28 : 8, ph = this.n++ * 1.7;
    const pos = (u, w) => { let X = u * L, Y = (w - .5) * H; if (pend) { X = (u - .5) * L; Y = -w * H; if (forme === 'pointe' && w > .78) Y -= -(Math.abs(u - .5) * 2) * (w - .78) * H * .9; } else if (forme === 'flamme') Y *= 1 - .92 * u; else if (forme === 'queue') { X -= u ** 3 * (1 - Math.abs(w - .5) * 2) * L * .3; Y *= 1 - .25 * u; } return [X, Y]; };
    const col = (u, w) => { const a = pend ? u : w, b = pend ? w : u; if (motif === 'croix') return Math.abs(a - .5) < .13 || Math.abs(b - .4) < .1 ? B : A; if (motif === 'parti') return a < .5 ? A : B; if (motif === 'raies') return (b * 5 | 0) % 2 ? B : A; if (motif === 'quart') return (a < .5) === (b < .45) ? A : B; return a < .13 || a > .87 || (pend ? Math.abs(a - .5) * L + Math.abs(b - .42) * H * .7 < L * .24 : hypot((b - .32) * L, (a - .5) * H) < H * .2) ? B : A; };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const c = col((i + .5) / nu, (j + .5) / nv), q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]; for (const [a, b] of q) { const u = a / nu, w = b / nv, [X, Y] = pos(u, w); v.set(X, Y, 0).applyMatrix4(M); this.P.push(v.x, v.y, v.z); this.N.push(nn.x, nn.y, nn.z); this.C.push(c.r, c.g, c.b); this.V.push(pend ? w : u, ph, pend ? .05 : .13 * L, pend ? 1.6 : 5); } }
    k.tire();
  }
  /* Mât + drapeau */
  mat(k, x, y, z, h, L, H, c1, c2, o = {}) { k.cyl('bois', BOIS2, .02, .03, h, 7, x, y, z); k.boule('metal', OR, .05, x, y + h + .02, z, { n: 8 }); this.poser(k, x + .02, y + h - H * .55, z, o.ry ?? .35, L, H, c1, c2, o); }
  maille() { const g = geo(this.P, this.N); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('aV', new THREE.Float32BufferAttribute(this.V, 4));
    const m = enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }), { cle: 'ma-drapeau', teteV: 'attribute vec4 aV;varying float vO;', tete: 'varying float vO;', sommet: '{float o=uT*aV.w-aV.x*6.5+aV.y;transformed+=normal*sin(o)*aV.z*(.15*step(4.,aV.w)+aV.x);transformed.y-=step(4.,aV.w)*aV.x*aV.x*.12;vO=cos(o)*min(1.,aV.x*3.);}', couleur: 'diffuseColor.rgb*=.95+.3*vO+.12*fb3(vLoc*9.);' }), o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; o.name = 'drapeaux'; o.frustumCulled = false; return o; }
}
/* Tige à rayon variable (pattes, cous, troncs) : pts = [[x,y,z,r], …] */
export function tige(k, m, c, pts, n = 12, rad = 9) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), g = new THREE.TubeGeometry(cu, n, 1, rad), P = g.attributes.position, ce = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { cu.getPointAt(i / n, ce); const t = cu.getUtoTmapping(i / n) * (pts.length - 1), a = min(pts.length - 2, t | 0), f = t - a, r = pts[a][3] + (pts[a + 1][3] - pts[a][3]) * f * f * (3 - 2 * f); for (let j = 0; j <= rad; j++) { const q = i * (rad + 1) + j; v.fromBufferAttribute(P, q).sub(ce).multiplyScalar(r).add(ce); P.setXYZ(q, v.x, v.y, v.z); } }
  k.add(m, g, c); for (const p of [pts[0], pts.at(-1)]) k.boule(m, c, p[3], p[0], p[1], p[2], { n: rad });
}
export const tonneau = (k, x, y, z, s = 1, c = '#96643a') => k.dans(x, y, z, k.r(0, 6), s, () => { k.add('planches', revolution([[0, 0], [.13, 0], [.17, .12], [.175, .2], [.17, .28], [.13, .4], [.115, .4], [.115, .37], [0, .37]], 14), c); for (const [r, v] of [[.155, .06], [.177, .15], [.177, .23], [.155, .32]]) k.cyl('metal', '#6a625f', r, r, .03, 14, 0, v, 0, { ouvert: true }); });
export const caisse = (k, x, y, z, s = 1, c = '#a87a48', ry = 0) => k.dans(x, y, z, ry, s, () => { k.boite('planches', c, .32, .26, .32); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('bois', BOIS2, .04, .28, .04, a * .15, 0, b * .15); });
export const sac = (k, x, y, z, s = 1, c = '#d8bd8c') => { k.boule('tissu', c, .14 * s, x, y + .12 * s, z, { n: 10, sy: 1.05 }); k.cone('tissu', c, .07 * s, .1 * s, 8, x, y + .22 * s, z, { rx: PI }); };
export function lanterne(k, x, y, z, s = 1) { k.dans(x, y, z, 0, s, () => { k.boite('lumineux', '#ffc05a', .09, .13, .09, 0, 0, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('metal', '#3c3742', .018, .15, .018, a * .055, -.01, b * .055); k.boite('metal', '#3c3742', .14, .02, .14, 0, -.02, 0); k.cone('metal', '#3c3742', .11, .09, 4, 0, .14, 0, { ry: PI / 4 }); }); }
export const roue = (k, x, y, z, r, ry = 0, rz = 0) => { k.pousse(x, y, z, ry, 1, 0, rz); k.tore('bois', BOIS2, r, r * .1, 0, 0, 0, { n: 20 }); for (let i = 0; i < 4; i++) k.boite('bois', '#8c5f38', r * .11, r * 1.9, r * .1, 0, -r * .95, 0, 0, 0, i * PI / 4); k.cyl('bois', BOIS, r * .2, r * .2, r * .34, 10, 0, -r * .17, 0, { rx: PI / 2 }); k.tire(); };
export { sin, cos, PI, hypot, atan2, round, max };
