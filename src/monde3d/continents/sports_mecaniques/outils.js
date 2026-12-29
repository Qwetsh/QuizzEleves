/* Outils de l'île « Sports mécaniques » : carrosseries (profil de côté tiré en largeur, bords ronds), coques cousues d'anneaux, vitres posées, roues qui tournent, lots animés d'un seul maillage. */
export * from '../villes_monuments/communs.js';
import { THREE, Kit, PI, TAU, sin, cos, abs, max, min, hypot, atan2, mix, lisse, borne, coul, allege, geo, une, barre, perche } from '../villes_monuments/communs.js';
import { mat, matUnique } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
import { sculpter, ell, seg3, chaine, boule, libre, poser, champ, tuyau } from '../corps_humain_sante/sculpt.js';
export { sculpter, ell, seg3, chaine, boule, libre, poser, champ, tuyau, mat };
const S = memoire({}); export const garde = (cle, f) => S[cle + (allege() ? 'a' : '')] ||= f();
export const D2 = [-1, 1];
export const K = { asphalte: '#565b70', asphalte2: '#6d7288', rouge: '#e8352c', rougeF: '#a8262c', blanc: '#fbf7ee', noir: '#23212c', nuit: '#2c3150', gris: '#8d91a3', grisC: '#c3c7d4', grisF: '#565a6c', bleu: '#2f7fe0', cyan: '#2cc0de', jaune: '#ffc72e', orange: '#ff7d2a', vert: '#3fae58', vertF: '#2d7a4a', violet: '#8450d0', rose: '#ff6fa6', menthe: '#7fd8b8', creme: '#ffedcf', or: '#ffbe3a', argent: '#cfd5e2', bronze: '#cf8a4c', bois: '#b07b48', boisF: '#7a5130', boisC: '#d8a766', paille: '#e9c25c', sable: '#e2b36a', verre: '#31415f', verreC: '#6f9fc8', pneu: '#2b2a35', cuir: '#8a4f34', beton: '#d9d3cf', beton2: '#bfb8bb', peau: '#eab38b' };
export const ici = (k, [x, z, y = 0, ry = 0], f, s = 1) => k.dans(x, y, z, ry, s, () => f(k));
export const eclat = (k, e, f) => { const a = k.eclat; k.eclat = e; f(k); k.eclat = a; return k; };
/* Lot « sans ombre » k.fins, au même repère que k : habitants et petits objets (deux fois moins cher) */
export function sansOmbre(k) {
  const q = new Kit(18), T = { os: 'lisse', ecorce: 'lisse', chaume: 'lisse', platre: 'lisse', metal: 'lisse', bois: 'lisse', planches: 'lisse' }, V = { lumineux: 1, verre: 1 }, P = Kit.prototype; q.M = k.M; q.eclat = k.eclat;
  q.add = (m, ...a) => { if (!V[m]) return P.add.call(q, T[m] || m, ...a); const e = k.eclat; k.eclat = q.eclat; k.add(m, ...a); k.eclat = e; return q; }; return k.fins = q;
}
/* Peinture de carrosserie : la matière lisse du socle, plus brillante (même programme) */
export const laque = () => garde('laque', () => matUnique('lisse', { roughness: .24, metalness: .12 }));
const TOUT = { tissu: 'lisse', metal: 'lisse', bois: 'lisse', os: 'lisse', planches: 'lisse', platre: 'lisse', ecorce: 'lisse', chaume: 'lisse', pierre: 'lisse', neige: 'lisse', brique: 'lisse', roche: 'lisse' };
const kitMobile = (f, e, varie) => { const k = new Kit(5).fondre(TOUT); k.eclat = e; k.varie = varie; f(k); return k; };
/* Objet mobile : tout ce que dessine f tient dans un maillage (plus un s'il a des lueurs) */
export function mobile(f, { ombre = false, eclat: e = 1.35, vernis = false, varie = .02 } = {}) { const g = kitMobile(f, e, varie).groupe({ ombre }); g.userData.vif = true; g.traverse(m => { m.frustumCulled = false; if (vernis && m.name === 'lisse') m.material = laque(); }); return g; }
/* Le même dessin répété n fois, chacun sa teinte (la teinte multiplie les couleurs : peindre en blanc ce qui doit la prendre) */
export function lot(f, n, { ombre = false, eclat: e = 1.35, vernis = false, teintes = null, varie = .01 } = {}) {
  const g = kitMobile(f, e, varie).groupe({ ombre }), c = new THREE.Color(), L = g.children.map(w => { const I = new THREE.InstancedMesh(w.geometry, vernis && w.name === 'lisse' ? laque() : w.material, n); I.castShadow = ombre && w.castShadow; I.receiveShadow = w.receiveShadow; I.frustumCulled = false; I.userData.vif = true; for (let i = 0; i < n; i++) I.setColorAt(i, c.set(teintes ? teintes[i % teintes.length] : '#ffffff')); return I; }), o = new THREE.Group(); o.add(...L); o.userData.vif = true;
  return { groupe: o, n, met(i, M) { for (const I of L) I.setMatrixAt(i, M); }, fini() { for (const I of L) I.instanceMatrix.needsUpdate = true; } };
}
export const sous = (...p) => { const g = new THREE.Group(); if (p.length) g.position.set(...p); return g; };

/* ---------- Formes de carrosserie (avant = +x, dessus = +y, côté droit = +z) ---------- */
const sg = (v, p) => Math.sign(v) * abs(v) ** p;
/* Coque cousue d'anneaux : S = [[x, demi-largeur, demi-hauteur, centre y, carré 2..5, décalage z], …] d'arrière en avant */
export function coque(R, { n = 14, bouts = true } = {}) {
  if (allege()) n = max(7, Math.round(n * .65)); const P = [], I = [], L = R.length;
  for (const [x, w, h, y, e = 2.4, dz = 0] of R) for (let i = 0; i <= n; i++) { const a = i / n * TAU; P.push(x, y + sg(cos(a), 2 / e) * h, dz + sg(sin(a), 2 / e) * w); }
  for (let j = 0; j + 1 < L; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b + 1, a, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal;
  for (let j = 0; j < L; j++) { const a = j * (n + 1), b = a + n, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  const h = g.toNonIndexed(), p = [...h.attributes.position.array], q = [...h.attributes.normal.array]; if (bouts) for (const [j, s] of [[0, -1], [L - 1, 1]]) { const c = R[j], a = j * (n + 1) * 3; for (let i = 0; i < n; i++) { const u = P.slice(a + i * 3, a + i * 3 + 3), v = P.slice(a + i * 3 + 3, a + i * 3 + 6); s > 0 ? p.push(c[0], c[3], c[5] || 0, ...u, ...v) : p.push(c[0], c[3], c[5] || 0, ...v, ...u); for (let w = 0; w < 3; w++) q.push(s, 0, 0); } } return geo(p, q);
}
/* Caisse : contour de côté P = [[x, y], …] tourné dans le sens inverse des aiguilles, tiré de −w à +w, arêtes rondes de rayon r ; W(x, y) resserre la largeur */
export function caisse(P, { w = .4, r = .05, W = null, seuil = .75, nb = 3 } = {}) {
  if (allege()) nb = 1; const n = P.length, E = P.map((p, i) => { const q = P[(i + 1) % n], x = q[0] - p[0], y = q[1] - p[1], l = hypot(x, y) || 1; return [y / l, -x / l]; }), J = i => (i + n) % n, co = Math.cos(seuil);
  const M = P.map((p, i) => { const a = E[J(i - 1)], b = E[i], x = a[0] + b[0], y = a[1] + b[1], l = max(.55, x * x + y * y); return [2 * x / l, 2 * y / l]; }), doux = P.map((p, i) => { const a = E[J(i - 1)], b = E[i]; return a[0] * b[0] + a[1] * b[1] > co; }), nor = (i, e) => { if (!doux[i]) return e; const a = E[J(i - 1)], b = E[i], x = a[0] + b[0], y = a[1] + b[1], l = hypot(x, y) || 1; return [x / l, y / l]; };
  const R = []; for (let k = 0; k <= nb; k++) { const f = PI / 2 * (1 - k / nb); R.push([r * (1 - cos(f)), w - r + r * sin(f), sin(f), cos(f)]); } for (let k = nb; k >= 0; k--) { const [a, z, u, v] = R[k]; R.push([a, -z, -u, v]); }
  const A = [], B = [], pt = (i, [a, z]) => { const x = P[i][0] - M[i][0] * a, y = P[i][1] - M[i][1] * a; return [x, y, z * (W ? W(x, y) : 1)]; }, nm = (i, e, [, , u, v]) => { const q = nor(i, e); return [q[0] * v, q[1] * v, u]; };
  for (let k = 0; k + 1 < R.length; k++) { const h = R[k], b = R[k + 1]; for (let i = 0; i < n; i++) { const j = J(i + 1), e = E[i], Q = [[i, b], [j, b], [j, h], [i, h]].map(([i, r]) => [pt(i, r), nm(i, e, r)]); for (const t of [0, 1, 2, 0, 2, 3]) { A.push(...Q[t][0]); B.push(...Q[t][1]); } } }
  const C = P.map((_, i) => pt(i, R[0])), T = THREE.ShapeUtils.triangulateShape(C.map(p => new THREE.Vector2(p[0], p[1])), []); for (const [a, b, c] of T) { for (const i of [a, b, c]) { A.push(...C[i]); B.push(0, 0, 1); } for (const i of [a, c, b]) { A.push(C[i][0], C[i][1], -C[i][2]); B.push(0, 0, -1); } } return geo(A, B);
}
/* Points d'un passage de roue, à glisser dans le bas d'un contour (de l'arrière vers l'avant) */
export const arche = (x, y, r, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = PI - PI * i / n; return [x + cos(a) * r, y + sin(a) * r]; });
/* Panneaux posés sur les deux flancs : vitres, numéros, bandes. pts = contour de côté */
export function flancs(k, m, c, pts, w, { W = null, e = .004, cotes = D2 } = {}) { let V = pts.map(p => new THREE.Vector2(p[0], p[1])); if (THREE.ShapeUtils.isClockWise(V)) V = V.reverse(); const T = THREE.ShapeUtils.triangulateShape(V, []), A = []; for (const s of cotes) for (const t of T) for (const i of s > 0 ? t : [t[0], t[2], t[1]]) { const p = V[i]; A.push(p.x, p.y, s * (w * (W ? W(p.x, p.y) : 1) + e)); } k.add(m, geo(A), c); }
/* Vitre ou bande en travers, du point A au point B du contour (A en bas à l'avant, ou plus à droite), demi-largeurs za et zb */
export function travers(k, m, c, A, B, za, zb = za, e = .005) { const dx = B[0] - A[0], dy = B[1] - A[1], l = hypot(dx, dy) || 1, nx = dy / l * e, ny = -dx / l * e, a = [A[0] + nx, A[1] + ny], b = [B[0] + nx, B[1] + ny]; k.add(m, geo([...a, -za, ...b, -zb, ...b, zb, ...a, -za, ...b, zb, ...a, za]), c); }
/* Pastille ronde (numéro, phare) sur un flanc */
export const pastille = (k, c, r, x, y, z, s = 1, n = 14) => k.cyl('lisse', c, r, r, .008, n, x, y - .004, z + s * .002, { rx: PI / 2 });
/* Damier : panneau vertical ou horizontal de nx × ny cases, centré, dans le plan xy */
export function damier(k, l, h, nx, ny, x, y, z, t = {}, c1 = K.blanc, c2 = K.noir, m = 'lisse') { const A = [[], []]; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = -l / 2 + i * l / nx, b = -h / 2 + j * h / ny, u = l / nx, v = h / ny; A[(i + j) & 1].push(a, b, 0, a + u, b, 0, a + u, b + v, 0, a, b, 0, a + u, b + v, 0, a, b + v, 0); } k.add(m, geo(A[0]), c1, { x, y, z, ...t }); k.add(m, geo(A[1]), c2, { x, y, z, ...t }); }
/* Chiffres peints (traits), pour numéros de course et tableaux ; jamais de mots */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '' }, PLACE = { a: [0, 1, 0], d: [0, 0, 0], g: [0, .5, 0], b: [.5, .75, 1], c: [.5, .25, 1], e: [-.5, .25, 1], f: [-.5, .75, 1] };
export function chiffre(k, txt, x, y, z, h, c, { ry = 0, rx = 0, e = .17, m = 'lisse', p = .006 } = {}) { k.pousse(x, y, z, ry, 1, rx, 0); [...String(txt)].forEach((q, i, L) => { const X = (i - (L.length - 1) / 2) * h * .78; for (const s of SEG[q]) { const [a, b, v] = PLACE[s]; k.boite(m, c, v ? h * e : h * .56, v ? h * .56 : h * e, p, X + a * h * .48, b * h * .9 + (v ? -h * .28 : -h * e / 2) + h * .05, 0); } }); k.tire(); }

/* ---------- Roues : un seul lot par sorte de pneu, toute l'île confondue ---------- */
const jante = (q, r, w, c = '#ffffff', n = 5) => { for (const s of D2) { q.cyl('lisse', '#3a3c4a', r, r, .01, 10, 0, -.005, s * w * .36, { rx: PI / 2 }); for (let i = 0; i < n; i++) { const a = i / n * TAU; q.boite('lisse', c, r * .92, r * .24, w * .1, cos(a) * r * .48, sin(a) * r * .48 - r * .12, s * w * .42, 0, 0, a); } q.cyl('lisse', c, r * .22, r * .26, w * .12, 8, 0, -w * .06, s * w * .44, { rx: PI / 2 }); } };
const pneu = (q, r0, w, n = 16, c = K.pneu) => q.tour('lisse', c, [[r0, -w / 2], [.88, -w / 2], [.97, -w * .43], [1, -w * .3], [1, w * .3], [.97, w * .43], [.88, w / 2], [r0, w / 2]], n, 0, 0, 0, { rx: PI / 2 });
export const ROUES = {
  lisse(q) { pneu(q, .6, .82); jante(q, .6, .82); for (const s of D2) q.add('lisse', une('fl', () => new THREE.RingGeometry(.77, .83, 14)), '#ffffff', { z: s * .42, ry: s > 0 ? 0 : PI }); },
  route(q) { pneu(q, .7, .56); jante(q, .7, .56, '#ffffff', 6); },
  cross(q) { pneu(q, .56, .66, 14); jante(q, .56, .66, '#ffffff', 5); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; for (const s of D2) q.boite('lisse', '#34333f', .13, .17, .27, cos(a + s * .14) * 1.0, sin(a + s * .14) * 1.0 - .085, s * .17, 0, 0, a + s * .14); } },
  moto(q) { q.add('lisse', une('tm', () => new THREE.TorusGeometry(.8, .2, 7, 18)), K.pneu, { sz: 1.15 }); q.add('lisse', une('jm', () => new THREE.TorusGeometry(.62, .06, 4, 18)), '#ffffff'); for (let i = 0; i < 3; i++) q.boite('lisse', '#ffffff', 1.24, .1, .1, 0, -.05, 0, 0, 0, i * PI / 3); q.cyl('lisse', '#aab0c0', .34, .34, .12, 12, 0, -.06, 0, { rx: PI / 2 }); },
  chariot(q) { q.add('lisse', une('tc', () => new THREE.TorusGeometry(.9, .1, 5, 18)), K.pneu); for (let i = 0; i < 4; i++) q.boite('lisse', '#ffffff', 1.7, .05, .05, 0, -.025, 0, 0, 0, i * PI / 4); q.cyl('lisse', '#ffffff', .16, .16, .3, 8, 0, -.15, 0, { rx: PI / 2 }); }
};
/* Dessine une roue fixe dans un kit : r rayon, l largeur */
export const roue = (k, sorte, c, x, y, z, r, l = 1, braque = 0, tourne = .3) => { k.pousse(x, y, z, braque); k.pousse(0, 0, 0, 0, 1, 0, tourne); k.etire(r, r, r * l, () => { const f = ROUES[sorte], b = coul(c), add = k.add; k.add = (m, g, q, t) => add.call(k, m, g, q === '#ffffff' ? b : q, t); f(k); k.add = add; }); k.tire(); k.tire(); };
const Tm = new THREE.Matrix4(), Tr = new THREE.Matrix4(), Te = new THREE.Euler();
export class Roues {
  constructor() { this.L = {}; this.faits = null; }
  /* P : [[x, y, z, rayon, largeur, braque ?], …] ; rend les places à poser à chaque image */
  engin(sorte, P, c = K.argent) { const T = this.L[sorte] ||= []; return P.map(p => { T.push(c); return { sorte, i: T.length - 1, p }; }); }
  monter(parent) { this.faits = {}; for (const [s, T] of Object.entries(this.L)) { const l = lot(ROUES[s], T.length, { ombre: false, teintes: T }); this.faits[s] = l; parent.add(l.groupe); } return this; }
  /* M : matrice du véhicule ; d : distance parcourue ; b : angle de braquage */
  poser(R, M, d, b = 0, ech = 1) { for (const { sorte, i, p: [x, y, z, r, l = 1, av] } of R) { Te.set(0, av ? -b * av : 0, -d / (r * ech), 'YXZ'); Tr.makeRotationFromEuler(Te); Tm.copy(M).multiply(M2.makeTranslation(x, y, z)).multiply(Tr).multiply(M3.makeScale(r, r, r * l)); this.faits[sorte].met(i, Tm); } }
  fini() { for (const l of Object.values(this.faits)) l.fini(); }
}
const M2 = new THREE.Matrix4(), M3 = new THREE.Matrix4();

/* ---------- Corps des habitants : mêmes anneaux, mais debout ---------- */
export function fut(prof, { n = 12, e = 0, haut = true, bas = true } = {}) {
  if (allege()) n = max(7, Math.round(n * .7)); const P = [], I = [], L = prof.length, an = i => i / n * TAU;
  for (const [y, a, b, d = 0] of prof) for (let i = 0; i <= n; i++) P.push(sg(sin(an(i)), .88) * (a + e), y, sg(cos(an(i)), .92) * (b + e) + d);
  for (let j = 0; j + 1 < L; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal;
  for (let j = 0; j < L; j++) { const a = j * (n + 1), b = a + n, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  const h = g.toNonIndexed(); if (!haut && !bas) return h; const p = [...h.attributes.position.array], q = [...h.attributes.normal.array], bouche = (j, s) => { const c = prof[j], a = j * (n + 1) * 3; for (let i = 0; i < n; i++) { const u = P.slice(a + i * 3, a + i * 3 + 3), v = P.slice(a + i * 3 + 3, a + i * 3 + 6); s > 0 ? p.push(0, c[0], c[3] || 0, ...u, ...v) : p.push(0, c[0], c[3] || 0, ...v, ...u); for (let w = 0; w < 3; w++) q.push(0, s, 0); } }; if (bas) bouche(0, -1); if (haut) bouche(L - 1, 1); return geo(p, q);
}
/* Coude ou genou : deux os a et b, du point A vers C, plié du côté de « vers » ; rend [articulation, bout atteint] */
export function plier(A, C, a, b, vers) { const x = C[0] - A[0], y = C[1] - A[1], z = C[2] - A[2], l = hypot(x, y, z) || 1e-6, L = borne(l, abs(a - b) + .002, (a + b) * .995), u = [x / l, y / l, z / l], t = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(max(0, a * a - t * t)), q = vers[0] * u[0] + vers[1] * u[1] + vers[2] * u[2], n = [vers[0] - q * u[0], vers[1] - q * u[1], vers[2] - q * u[2]], m = hypot(...n) || 1; return [[0, 1, 2].map(i => A[i] + u[i] * t + n[i] / m * h), [0, 1, 2].map(i => A[i] + u[i] * L)]; }
/* Morceau de sphère : entre les angles a0..a1 autour de y (0 = face, +z) et les hauteurs h0..h1 (−90°..90° en radians) */
export function calotte(a0, a1, h0, h1, nu = 10, nv = 6) { if (allege()) { nu = max(3, Math.round(nu * .6)); nv = max(2, Math.round(nv * .6)); } const P = [], q = (i, j) => { const a = mix(a0, a1, i / nu), h = mix(h0, h1, j / nv); return [sin(a) * cos(h), sin(h), cos(a) * cos(h)]; }; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = q(i, j), b = q(i + 1, j), c = q(i + 1, j + 1), d = q(i, j + 1); P.push(...a, ...b, ...c, ...a, ...c, ...d); } return geo(P, P); }
/* Rubans posés sur une piste : de s0 à s1, entre les écarts a et b, à la hauteur h ; c = couleur ou f(i) → couleur (une par tronçon) */
export function ruban(k, m, piste, s0, s1, a, b, h, c, pas = .3) {
  const n = max(1, Math.round((s1 - s0) / (allege() ? pas * 1.7 : pas))), P = [], N = [], C = [], A = typeof a === 'function' ? a : () => a, B = typeof b === 'function' ? b : () => b, q = new THREE.Color(); let u = null;
  for (let i = 0; i <= n; i++) { const s = mix(s0, s1, i / n), v = [piste.pt(s, A(s), h), piste.pt(s, B(s), h)], p = piste.at(s), no = [-p.tz * sin(p.b), cos(p.b), p.tx * sin(p.b)]; if (u) { const [x, y] = u.v, [z, w] = v; P.push(...x, ...y, ...w, ...x, ...w, ...z); N.push(...u.no, ...u.no, ...no, ...u.no, ...no, ...no); q.copy(coul(typeof c === 'function' ? c(i - 1, s) : c)); for (let e = 0; e < 6; e++) C.push(q.r, q.g, q.b); } u = { v, no }; }
  const g = geo(P, N); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); poser(k, m, g); return k;
}
