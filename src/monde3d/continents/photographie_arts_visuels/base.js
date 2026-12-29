/* Outils de l'île « Photographie et arts visuels » : ceux de « Villes et monuments » et de la sculpture, plus la palette du labo, le filtre (sépia, négatif), les tirages, les diaphragmes et le petit matériel. */
export * from '../villes_monuments/communs.js';
export { sculpter, ell, seg3, chaine, boule as bille, libre, poser, contour as lissee } from '../corps_humain_sante/sculpt.js';
import { THREE, Kit, une, allege, coul, PI, TAU, sin, cos, max, min, round, sqrt, mix, lisse, barre, perche } from '../villes_monuments/communs.js';
import { mat } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
const S = memoire({}); export const garde = (cle, f) => S[cle + (allege() ? 'a' : '')] ||= f();
export const T = { noir: '#35303f', noir2: '#4a4457', noirF: '#201c28', chrome: '#d3d8e2', chrome2: '#949bab', cuir: '#b0603a', cuir2: '#7a3c28', creme: '#fbf1dc', papier: '#fbf6ec', rouge: '#e0362e', labo: '#ff4a30', laiton: '#e6b04a', laiton2: '#a87a30', bois: '#8f5c38', boisC: '#c08a55', boisF: '#54352a', pierre: '#cfc4bd', pierre2: '#a59aa0', rose: '#ff7a9a', menthe: '#7fd3c4', bleu: '#3f8fd0', gris: '#9a97a6', ardoise: '#5a566a', craie: '#e9e4e0' };
/* Le spectre, du moins dévié au plus dévié par un prisme */
export const SPECTRE = ['#ff2a20', '#ff8a1a', '#ffe02c', '#2fd44e', '#22b8ff', '#3b4bff', '#9a30ea'];
export const ici = (k, [x, z, y, ry = 0], f, s = 1) => k.dans(x, y, z, ry, s, () => f(k));
export const tore = (k, m, c, G, r, x = 0, y = 0, z = 0, t = {}) => { const n = max(6, round((t.n || 14) * (allege() ? .7 : 1))), q = (r / G).toFixed(2), a = (t.arc || TAU).toFixed(2); return k.add(m, une(`pt${q}|${n}|${a}|${t.f || 5}`, () => new THREE.TorusGeometry(1, +q, t.f || 5, n, +a)), c, { ...t, x, y, z, sx: G * (t.sx || 1), sy: G * (t.sy || 1), sz: G }); };
/* Petites boules à peu d'étages */
const alleger = q => { const B = q.boule; q.boule = (m, c, r, x = 0, y = 0, z = 0, t = {}) => { const n = t.n ?? min(22, round(6 + r * 24)); if (n > 12) return B.call(q, m, c, r, x, y, z, t); const w = allege() ? max(4, round(n * .75)) : n, h = max(4, round(w * .52)); return q.add(m, une(`pb${w}`, () => new THREE.SphereGeometry(1, w, h)), c, { ...t, x, y, z, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? 1), sz: r * (t.sz ?? 1) }); }; return q; };
/* Le lot « sans ombre » : même repère, moitié moins cher. Habitants et petits riens s'y dessinent. */
export function sansOmbre(k) {
  const q = alleger(new Kit(18)), V = { lumineux: 1, verre: 1 }, M = Object.fromEntries(['os', 'ecorce', 'chaume', 'platre', 'bois', 'planches', 'pierre', 'roche', 'metal'].map(m => [m, 'lisse'])), P = Kit.prototype; q.M = k.M; q.eclat = k.eclat;
  q.add = (m, ...a) => { if (V[m]) { const e = k.eclat; k.eclat = q.eclat; k.add(m, ...a); k.eclat = e; return q; } return P.add.call(q, M[m] || m, ...a); };
  q.peindre = (m, ...a) => { V[m] ? k.peindre(m, ...a) : P.peindre.call(q, M[m] || m, ...a); return q; }; return k.fins = q;
}
/* Objet qui bouge : un petit Kit d'une seule matière, rendu en groupe */
export function mobile(f, { ombre = false, graine = 3, garder = null } = {}) {
  const q = new Kit(graine).fondre(Object.fromEntries(['platre', 'pierre', 'roche', 'bois', 'planches', 'tuile', 'chaume', 'tissu', 'terre', 'neige', 'os', 'ecorce', 'ardoise', 'marbre', 'galet', 'brique', 'metal'].filter(m => !(garder || []).includes(m)).map(m => [m, 'lisse']))); q.varie = .03; q.eclat = 1.35; alleger(q); f(q); const g = q.groupe({ ombre }); g.userData.vif = true; return g;
}
export const ombre = (g, geo, t = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#40302a' })); m.position.set(t.x || 0, t.y || 0, t.z || 0); m.scale.set(t.sx || 1, t.sy || 1, t.sz || 1); m.castShadow = true; m.name = 'ombre'; g.add(m); return m; };
/* Filtre : tout ce que f dessine (dans les deux lots) voit sa couleur passer par fn(r, v, b) → [r, v, b] */
export function filtrer(k, fn, f) {
  const Q = [k, k.fins].filter(Boolean), d = Q.map(q => Object.fromEntries(Object.entries(q.lots).map(([m, l]) => [m, l.c.length]))); f(k);
  Q.forEach((q, i) => { for (const [m, l] of Object.entries(q.lots)) for (let j = d[i][m] || 0; j < l.c.length; j += 3) { const [r, v, b] = fn(l.c[j], l.c[j + 1], l.c[j + 2]); l.c[j] = r; l.c[j + 1] = v; l.c[j + 2] = b; } }); return k;
}
const lum = (r, v, b) => .24 * r + .66 * v + .1 * b;
export const SEPIA = (r, v, b) => { const l = lum(r, v, b) ** .9; return [l * 1.12 + .035, l * .8 + .018, l * .5 + .008]; }, GRIS = (r, v, b) => { const l = lum(r, v, b); return [l, l * .98, l * 1.02]; }, NEGATIF = (r, v, b) => { const n = x => max(.01, (1 - min(1, x) ** .4545) ** 2.2); return [n(r) * .95, n(v), n(b) * 1.15]; };
/* Voile de lumière : ce que f verse dans « lumineux » devient transparent (une seule matière pour toute l'île) */
export function voile(f, op = .5, { double = true } = {}) { const q = new Kit(3); q.varie = 0; q.eclat = 1; f(q); const g = q.groupe({ ombre: false }), m = garde('voile' + op.toFixed(2) + double, () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: op, depthWrite: false, side: double ? THREE.DoubleSide : THREE.FrontSide })); g.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; o.renderOrder = 3; } }); return g; }
/* --- Dessins à plat, face vers +z --- */
export const poly = (k, c, P, z = 0, m = 'lisse', t = {}) => k.add(m, new THREE.ShapeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(p[0], p[1])))), c, { z, ...t });
export const pave = (k, c, x0, y0, x1, y1, z = 0, m = 'lisse') => k.add(m, une('plan1', () => new THREE.PlaneGeometry(1, 1)), c, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z, sx: x1 - x0, sy: y1 - y0 });
export const pastille = (k, c, r, x, y, z = 0, { sx = 1, sy = 1, n = 16, m = 'lisse' } = {}) => k.add(m, une('disq' + n, () => new THREE.CircleGeometry(1, n)), c, { x, y, z, sx: r * sx, sy: r * sy });
/* Le paysage de l'île (trois collines, un arbre, une maison, le lac) dans un carré −0,5..0,5 : c'est lui que l'on photographie partout */
export function paysage(k, m = 'lisse', e = .01) {
  const h = (a, b, w) => Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1; return [a + u * w, -.14 + b * cos(u * PI / 2) ** 1.3]; }).reverse(), cl = P => P.map(([x, y]) => [max(-.5, min(.5, x)), y]);
  pave(k, '#7fc9ee', -.5, .16, .5, .5, 0, m); pave(k, '#ffd9b0', -.5, -.16, .5, .16, 0, m); pastille(k, '#fff3b8', .075, .27, .33, e, { m }); poly(k, '#e3a03c', cl(h(.33, .32, .3)), e, m); poly(k, '#6d9a3c', cl(h(-.3, .28, .3)), e * 2, m); poly(k, '#9fb646', cl(h(.03, .42, .26)), e * 3, m); pave(k, '#3f9fd0', -.5, -.5, .5, -.13, e * 4, m); for (const [x, y, w] of [[-.2, -.24, .2], [.15, -.33, .26], [-.05, -.42, .18]]) pave(k, '#bfe8f5', x - w / 2, y, x + w / 2, y + .022, e * 5, m);
  pave(k, '#fff3e0', .27, .1, .39, .2, e * 4, m); poly(k, '#e0362e', [[.24, .2], [.42, .2], [.33, .29]], e * 5, m); pave(k, '#7a4a2a', -.335, .1, -.3, .24, e * 4, m); pastille(k, '#2f7a3f', .09, -.317, .29, e * 5, { m, n: 10 });
}
/* Tirage : feuille blanche et image. dessin(k) se fait dans un carré −0,5..0,5 */
export function tirage(k, l, h, dessin, { bord = .07, ep = .02, m = 'lisse', c = T.papier } = {}) { k.boite('lisse', c, l, h, ep, 0, -h / 2, 0); k.dans(0, 0, ep / 2 + .006, 0, 1, () => k.etire(l - bord * 2, h - bord * 2, 1, q => dessin(q, m))); }
/* Cadre mouluré vide, l × h (dehors), barre w */
export function cadre(k, m, c, l, h, w = .1, e = .1, x = 0, y = 0, z = 0) { for (const v of [-1, 1]) { k.boite(m, c, l, w, e, x, y + (v > 0 ? h / 2 - w : -h / 2), z); k.boite(m, c, w, h - 2 * w, e, x + v * (l / 2 - w / 2), y - h / 2 + w, z); } }
/* --- Diaphragme : n lames qui tournent vraiment autour du trou. Les bords des lames prolongent ceux du polygone jusqu'à la bague. --- */
export function lames(R, r, n = 8, rel = .05, m = allege() ? 3 : 5) { // positions des triangles ; r = rayon inscrit de l'ouverture ; rendu dans le plan z = 0
  const P = [], N = [], phi = .9 * (1 - r / R), rr = max(.0005, r), t = Math.tan(PI / n) * rr, bout = sqrt(max(0, R * R - rr * rr)), pt = (a, u, v) => [cos(a) * u - sin(a) * v, sin(a) * u + cos(a) * v];
  for (let i = 0; i < n; i++) { const a = phi + i / n * TAU, b = a + TAU / n, A = pt(a, rr, -t), B = pt(a, rr, t), Q = pt(a, rr, bout), Q2 = pt(b, rr, bout), a0 = Math.atan2(Q[1], Q[0]); let a1 = Math.atan2(Q2[1], Q2[0]); while (a1 < a0) a1 += TAU; void A;
    const C = [B, Q]; for (let j = 1; j <= m; j++) { const w = mix(a0, a1, j / m); C.push([cos(w) * R, sin(w) * R]); } const q = pt(b, rr, t); C.push(q); const nn = [cos(a) * .35, sin(a) * .35, .87]; for (let j = 1; j + 1 < C.length; j++) for (const [p, h] of [[C[0], 0], [C[j], j === 1 ? 0 : rel * (j - 1) / m], [C[j + 1], j + 1 === C.length - 1 ? rel : rel * j / m]]) { P.push(p[0], p[1], h); N.push(...nn); } }
  return { P, N };
}
export function iris(R, { n = 8, c = '#6b6478', c2 = '#4a4456', rel = .05 } = {}) { // rendu : { groupe, ouvre(r) }
  const g = new THREE.BufferGeometry(), fin = allege() ? 3 : 5 /* fixé ici : la qualité relue pendant l'animation n'est plus celle de la fabrication */, pose = r => { const { P, N } = lames(R, r, n, rel, fin); if (!g.attributes.position) { const C = [], a = coul(c), b = coul(c2), m = P.length / 9 / n; for (let i = 0; i < n; i++) for (let j = 0; j < m * 3; j++) { const q = i % 2 ? b : a; C.push(q.r, q.g, q.b); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); } else { g.attributes.position.array.set(P); g.attributes.normal.array.set(N); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; } };
  pose(R * .6); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R * 1.1); const q = mobile(() => {}), o = new THREE.Mesh(g, mat('lisse')); o.receiveShadow = true; q.add(o); q.userData.vif = true; let der = -1; return { groupe: q, ouvre(r) { if (Math.abs(r - der) > .002) pose(der = r); } };
}
/* Chiffres d'un trait, avec le point décimal */
const CH = { 0: [[0, 0, 2, 0, 2, 4, 0, 4, 0, 0]], 1: [[.3, 3.2, 1.2, 4, 1.2, 0]], 2: [[0, 3.2, .4, 4, 1.7, 4, 2, 3, 0, 0, 2, 0]], 3: [[0, 3.6, .5, 4, 1.6, 4, 2, 3.1, 1, 2.2, 2, 1.2, 1.6, 0, .5, 0, 0, .5]], 4: [[1.5, 0, 1.5, 4, 0, 1.3, 2, 1.3]], 5: [[2, 4, .2, 4, .1, 2.3, 1.5, 2.3, 2, 1.4, 1.6, 0, 0, .2]], 6: [[1.8, 4, .5, 3, 0, 1.2, .5, 0, 1.6, 0, 2, 1.1, 1.4, 2, .3, 1.8]], 7: [[0, 4, 2, 4, .7, 0]], 8: [[1, 2.1, 0, 3.2, .5, 4, 1.5, 4, 2, 3.2, 0, 1, .5, 0, 1.5, 0, 2, 1, 1, 2.1]], 9: [[.3, 0, 1.6, 1.2, 2, 2.8, 1.6, 4, .4, 4, 0, 2.9, .7, 2, 1.8, 2.3]], '/': [[0, 0, 1.6, 4]], '?': [[0, 3.1, .5, 4, 1.6, 4, 2, 3.1, 1, 2, 1, 1.1], [1, .3, 1, 0]], '!': [[1, 4, 1, 1.3], [1, .4, 1, 0]] };
export function nombre(k, m, c, n, h, x = 0, y = 0, z = 0, e = .02, w = .17) { const s = h / 4, L = String(n).split(''), large = d => d === '.' ? 1 : 2.7; let X = x - (L.reduce((a, d) => a + large(d), 0) - .7) * s / 2; for (const d of L) { if (d === '.') k.boite(m, c, h * w * 1.2, h * w * 1.2, e, X + .15 * s, y, z); else for (const l of CH[d]) for (let i = 0; i + 3 < l.length; i += 2) barre(k, m, c, [X + l[i] * s, y + l[i + 1] * s, z], [X + l[i + 2] * s, y + l[i + 3] * s, z], e, h * w); X += large(d) * s; } }
export const etoile = (k, m, c, R, x, y, z, e = .04, t = {}) => k.plaque(m, c, Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5, r = i % 2 ? R * .42 : R; return [sin(a) * r, cos(a) * r]; }), e, x, y, z, t);
export const corde = (k, a, b, creux = .1, c = '#e8d3a8', r = .012, m = 'lisse', n = 8) => k.tube(m, c, [0, .25, .5, .75, 1].map(t => [mix(a[0], b[0], t), mix(a[1], b[1], t) - creux * 4 * t * (1 - t), mix(a[2], b[2], t)]), r, n, 4);
/* --- Horloges : fraction de boucle, et fenêtre douce entre a et b --- */
export const tour = (t, d, ph = 0) => { const u = t / d + ph; return u - Math.floor(u); };
export const fen = (u, a, b, m = .02) => lisse(a, a + m, u) * (1 - lisse(b - m, b, u));
/* --- Matériel de photographe --- */
export function trepied(k, h, c = T.boisC, ec = .34, m = 'bois', a0 = .5) { for (let i = 0; i < 3; i++) { const a = a0 + i * TAU / 3, X = sin(a) * ec, Z = cos(a) * ec; perche(k, c, [X * .12, h, Z * .12], [X, 0, Z], .028, .02, m, 5); k.boule('lisse', T.noir, .028, X, .02, Z, { n: 5 }); } k.cyl('metal', T.chrome2, .07, .07, .05, 8, 0, h - .02, 0); tore(k, 'metal', T.chrome2, ec * .52, .012, 0, h * .5, 0, { rx: PI / 2, n: 9, f: 4 }); }
/* Reflex à deux mains : tout part de la paume ou du pied (0,0,0), l'objectif vers +z. l = longueur d'objectif */
export function reflex(k, s = 1, l = .09, c = T.noir, blanc = false) { k.dans(0, 0, 0, 0, s, () => { k.boite('lisse', c, .17, .1, .06, 0, 0, 0); k.boite('lisse', T.chrome2, .172, .022, .062, 0, .085, 0); k.prisme('lisse', c, .09, .04, .06, 0, .105, 0); k.cyl('lisse', T.chrome, .012, .012, .02, 6, -.06, .105, 0); const r = blanc ? '#efeae2' : '#3a3444'; k.cyl('lisse', r, .042, .04, l, 10, 0, .05 - l / 2, .03 + l / 2, { rx: PI / 2 }); if (l > .16) k.cyl('lisse', r, .062, .045, l * .4, 11, 0, .05 - l * .2, .03 + l, { rx: PI / 2 }); const q = l > .16 ? .055 : .035, z = .034 + (l > .16 ? l * 1.2 : l); k.cyl('lisse', T.noirF, q, q, .006, 10, 0, .047, z, { rx: PI / 2 }); k.boule('lisse', '#8fb8ff', q * .7, 0, .05, z, { n: 8, sz: .3 }); k.boule('lisse', '#ffffff', q * .22, -q * .3, .05 + q * .35, z + q * .2, { n: 5 }); }); }
/* Chambre à soufflet sur pied : objectif vers +z, centre en (0, 0, 0) */
export function chambre(k, s = 1, c = T.bois) { k.dans(0, 0, 0, 0, s, () => { k.boite('bois', c, .42, .42, .12, 0, -.21, -.24); k.boite('lisse', T.boisF, .34, .34, .02, 0, -.17, -.31); for (let i = 0; i < 7; i++) { const u = i / 6, q = mix(.36, .2, u) * (i % 2 ? .92 : 1.06); k.boite('lisse', i % 2 ? '#5a2430' : '#8a3440', q, q, .048, 0, -q / 2, -.16 + i * .046); } k.boite('bois', c, .28, .3, .05, 0, -.15, .17); k.cyl('metal', T.laiton, .075, .085, .13, 12, 0, -.065, .25, { rx: PI / 2 }); k.boule('lisse', '#8fb8ff', .06, 0, 0, .315, { n: 9, sz: .3 }); k.boite('bois', T.boisF, .1, .03, .52, 0, -.25, -.02); }); }
export const fonce = (c, q = .75) => coul(c).clone().multiplyScalar(q);
