/* Outils de l'île « Pays et capitales » : ceux de « Villes et monuments », plus la palette de l'atelier, le lot sans ombre et quelques petites formes. */
export * from '../villes_monuments/communs.js';
export { sculpter, ell, seg3, chaine, boule as bille, libre, poser, contour as lissee, nappe as peau, tuyau, champ, projeter } from '../corps_humain_sante/sculpt.js';
import { THREE, Kit, une, allege, coul, PI, TAU, sin, cos, max, min, round, hypot, atan2, mix, lisse, borne, barre, perche } from '../villes_monuments/communs.js';
import { memoire } from '../../socle/memoire.js';
const S = memoire({}); export const garde = (cle, f) => S[cle + (allege() ? 'a' : '')] ||= f();
/* Parchemin, bleus d'atlas, laiton */
export const T = { parchemin: '#ecd7a6', parchemin2: '#d9b97c', encre: '#2b3358', atlas: '#2f7fc4', atlas2: '#1c4f92', laiton: '#e0ac48', laiton2: '#a87a30', bois: '#8a5a38', boisC: '#b98351', boisF: '#5a3726', pierre: '#d8c9b0', pierre2: '#b3a390', creme: '#fbf1dc', rouge: '#d8402f', noir: '#2a2532', cafe: '#54301a', gris: '#9a9aa6' };
/* La couleur de chaque continent : la même sur la carte, sur la tour et sur les horloges */
export const TEINTES = { europe: '#b673b8', asie: '#ecb63c', afrique: '#e2743c', nord: '#6fa84e', sud: '#2fa08c', oceanie: '#d2504a', antarctique: '#eef4ff' };
export const ici = (k, [x, z, y, ry = 0], f, s = 1) => k.dans(x, y, z, ry, s, () => f(k));
/* Anneau léger */
export const tore = (k, m, c, G, r, x = 0, y = 0, z = 0, t = {}) => { const n = max(6, round((t.n || 14) * (allege() ? .7 : 1))), q = (r / G).toFixed(2), a = (t.arc || TAU).toFixed(2); return k.add(m, une(`pt${q}|${n}|${a}|${t.f || 5}`, () => new THREE.TorusGeometry(1, +q, t.f || 5, n, +a)), c, { ...t, x, y, z, sx: G * (t.sx || 1), sy: G * (t.sy || 1), sz: G }); };
/* Petites boules à peu d'étages : deux cinquièmes de triangles en moins, invisible à cette taille */
const alleger = q => { const B = q.boule; q.boule = (m, c, r, x = 0, y = 0, z = 0, t = {}) => { const n = t.n ?? min(22, round(6 + r * 24)); if (n > 12) return B.call(q, m, c, r, x, y, z, t); const w = allege() ? max(4, round(n * .75)) : n, h = max(4, round(w * .52)); return q.add(m, une(`pb${w}`, () => new THREE.SphereGeometry(1, w, h)), c, { ...t, x, y, z, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? 1), sz: r * (t.sz ?? 1) }); }; return q; };
/* Le lot « sans ombre » : même repère, moitié moins cher à l'image. Les habitants et les petits riens s'y dessinent ; leur ombre vient d'une silhouette simple cachée dans le corps. */
export function sansOmbre(k) {
  const q = alleger(new Kit(18)), V = { lumineux: 1, verre: 1 }, M = { os: 'lisse', ecorce: 'lisse', chaume: 'lisse', platre: 'lisse', bois: 'lisse', planches: 'lisse', pierre: 'lisse', roche: 'lisse' }, P = Kit.prototype; q.M = k.M; q.eclat = k.eclat;
  q.add = (m, ...a) => { if (V[m]) { const e = k.eclat; k.eclat = q.eclat; k.add(m, ...a); k.eclat = e; return q; } return P.add.call(q, M[m] || m, ...a); };
  q.peindre = (m, ...a) => { V[m] ? k.peindre(m, ...a) : P.peindre.call(q, M[m] || m, ...a); return q; }; return k.fins = q;
}
/* Objet qui bouge : un petit Kit d'une seule matière, rendu en groupe. ombre = false quand il est petit ou en l'air */
export function mobile(f, { ombre = false, graine = 3, garder = null } = {}) {
  const q = new Kit(graine).fondre(Object.fromEntries(['platre', 'pierre', 'roche', 'bois', 'planches', 'tuile', 'chaume', 'tissu', 'terre', 'neige', 'os', 'ecorce', 'ardoise', 'marbre', 'galet', 'brique', 'metal'].filter(m => !(garder || []).includes(m)).map(m => [m, 'lisse']))); q.varie = .03; alleger(q); f(q); const g = q.groupe({ ombre }); g.userData.vif = true; return g;
}
/* Ombre simple d'un mobile : seule redessinée dans les cartes d'ombre, cachée dans la forme */
export const ombre = (g, geo, t = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#40302a' })); m.position.set(t.x || 0, t.y || 0, t.z || 0); m.scale.set(t.sx || 1, t.sy || 1, t.sz || 1); m.castShadow = true; m.name = 'ombre'; g.add(m); return m; };
/* Chiffres dessinés d'un trait (aucune police) : points sur une grille 2 × 4, tracés en barres */
const CH = { 0: [[0, 0, 2, 0, 2, 4, 0, 4, 0, 0]], 1: [[.3, 3.2, 1.2, 4, 1.2, 0]], 2: [[0, 3.2, .4, 4, 1.7, 4, 2, 3, 0, 0, 2, 0]], 3: [[0, 3.6, .5, 4, 1.6, 4, 2, 3.1, 1, 2.2, 2, 1.2, 1.6, 0, .5, 0, 0, .5]], 4: [[1.5, 0, 1.5, 4, 0, 1.3, 2, 1.3]], 5: [[2, 4, .2, 4, .1, 2.3, 1.5, 2.3, 2, 1.4, 1.6, 0, 0, .2]], 6: [[1.8, 4, .5, 3, 0, 1.2, .5, 0, 1.6, 0, 2, 1.1, 1.4, 2, .3, 1.8]], 7: [[0, 4, 2, 4, .7, 0]], 8: [[1, 2.1, 0, 3.2, .5, 4, 1.5, 4, 2, 3.2, 0, 1, .5, 0, 1.5, 0, 2, 1, 1, 2.1]], 9: [[.3, 0, 1.6, 1.2, 2, 2.8, 1.6, 4, .4, 4, 0, 2.9, .7, 2, 1.8, 2.3]], '?': [[0, 3.1, .5, 4, 1.6, 4, 2, 3.1, 1, 2, 1, 1.1], [1, .3, 1, 0]], '!': [[1, 4, 1, 1.3], [1, .4, 1, 0]], '+': [[0, 2, 2, 2], [1, 1, 1, 3]], '-': [[.2, 2, 1.8, 2]], x: [[0, .6, 2, 3.2], [2, .6, 0, 3.2]] };
export function chiffre(k, m, c, n, h, x, y, z, e = .02, w = .16) { const s = h / 4, S = String(n); let X = x - (S.length * 2.7 - .7) * s / 2; for (const d of S) { for (const L of CH[d]) for (let i = 0; i + 3 < L.length; i += 2) barre(k, m, c, [X + L[i] * s, y + L[i + 1] * s, z], [X + L[i + 2] * s, y + L[i + 3] * s, z], e, h * w); X += 2.7 * s; } }
/* Étoile à cinq branches (le signe des capitales sur les cartes) */
export const etoile = (k, m, c, R, x, y, z, e = .04, t = {}) => k.plaque(m, c, Array.from({ length: 10 }, (_, i) => { const a = i * PI / 5, r = i % 2 ? R * .42 : R; return [sin(a) * r, cos(a) * r]; }), e, x, y, z, t);
export const corde = (k, a, b, creux = .1, c = '#e8d3a8', r = .012, m = 'lisse', n = 8) => k.tube(m, c, [0, .25, .5, .75, 1].map(t => [mix(a[0], b[0], t), mix(a[1], b[1], t) - creux * 4 * t * (1 - t), mix(a[2], b[2], t)]), r, n, 4);
/* Horloge commune : t secondes → fraction de boucle, et fenêtre douce entre a et b */
export const tour = (t, d, ph = 0) => { const u = t / d + ph; return u - Math.floor(u); };
export const fen = (u, a, b, m = .02) => lisse(a, a + m, u) * (1 - lisse(b - m, b, u));
