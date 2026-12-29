/* Outils de l'île « Architecture et design » : ceux de « Pays et capitales » (formes, lots mobiles, ombres simples), la palette de l'agence et quelques formes de chantier. */
export * from '../pays_capitales/base.js';
import { THREE, PI, TAU, sin, cos, abs, max, min, hypot, allege, coul, une, geo, garde, rev, perche, barre, tore, ancre, lisse, mix } from '../pays_capitales/base.js';
/* Maquette blanche, bois clair, béton rosé, calque ; rouge, jaune et bleu francs */
export const A = { blanc: '#fbf6ef', blanc2: '#e8dfd8', gris: '#b9b0b6', beton: '#dcb2a6', beton2: '#c08f86', beton3: '#f1d5ca', bois: '#dcaa6a', bois2: '#b87d45', boisF: '#7a4f31', rouge: '#e0352b', jaune: '#ffc41f', bleu: '#1f5fcf', bleuF: '#173f94', ciel: '#7cc6ee', noir: '#2b2632', calque: '#f5ecd4', encre: '#2c3a6b', vert: '#5f9d52', verre: '#bfe6ee', acier: '#9aa4b4', acierF: '#5b6474', or: '#f0b63e', orF: '#b98022', brique: '#c65a40', brique2: '#a54433', paille: '#e8c35e', paille2: '#c99a3a', zinc: '#8494aa', chair: '#f0c4a0', nuit: '#2a3350' };
export const fonce = (c, q = .75) => coul(c).clone().multiplyScalar(q);
/* Silhouette simple d'un mobile : elle porte l'ombre mais ne se voit jamais (elle n'écrit ni couleur ni profondeur) */
const NOIR = () => new THREE.MeshBasicMaterial({ color: '#40302a', colorWrite: false, depthWrite: false });
export function ombre(g, forme, t = {}) { // plusieurs silhouettes d'un même mobile ne font qu'un maillage
  const f = forme.index ? forme.toNonIndexed() : forme, o = new THREE.Object3D(); o.position.set(t.x || 0, t.y || 0, t.z || 0); o.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0); o.scale.set(t.sx || 1, t.sy || 1, t.sz || 1); o.updateMatrix(); f.applyMatrix4(o.matrix); const P = [...f.attributes.position.array], vu = g.children.find(e => e.name === 'ombre');
  if (vu) { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute([...vu.geometry.attributes.position.array, ...P], 3)); G.computeVertexNormals(); vu.geometry = G; return vu; }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.computeVertexNormals(); const m = new THREE.Mesh(G, NOIR()); m.castShadow = true; m.name = 'ombre'; g.add(m); return m;
}
/* La scène se dessine à l'endroit du plan ; o.maj éventuel est gardé par l'appelant */
export const vif = (g, maj) => { g.userData.vif = true; maj(0); return { groupe: g, maj }; };
/* Rang régulier de n choses entre a et b */
export const rang = (n, a, b, f) => { for (let i = 0; i < n; i++) f(n > 1 ? mix(a, b, i / (n - 1)) : (a + b) / 2, i); };
/* Polyligne fermée ou non, en barres */
export const trait = (k, m, c, L, w = .03, h = w) => { for (let i = 0; i + 1 < L.length; i++) barre(k, m, c, L[i], L[i + 1], w, h); };
/* Étoiles qui tournent autour d'une bosse, notes, bulles : petits signes en relief */
export const eclair = (k, m, c, s, x, y, z, t = {}) => k.plaque(m, c, [[.1, 1], [.55, 1], [.25, .55], [.6, .55], [-.15, -.4], [.08, .3], [-.25, .3]].map(p => [p[0] * s, p[1] * s]), .04, x, y, z, t);
/* Bulle de pensée ou de parole : contour clair, contenu dessiné par f, face à +z */
export function bulle(k, x, y, z, l, h, f, { ry = 0, pointe = -1, c = '#ffffff' } = {}) { k.dans(x, y, z, ry, 1, () => { const P = [], r = min(l, h) * .32; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, 1.5 * PI]]) for (let i = 0; i <= 4; i++) { const a = a0 + i / 4 * PI / 2; P.push([sx * (l / 2 - r) + cos(a) * r, sy * (h / 2 - r) + sin(a) * r]); } k.plaque('lisse', '#4a4356', P.map(p => [p[0] * 1.07, p[1] * 1.09]), .03, 0, 0, -.012); k.plaque('lisse', c, P, .04, 0, 0, 0); k.boule('lisse', c, .055, pointe * l * .3, -h / 2 - .06, 0, { n: 7, sz: .5 }); k.boule('lisse', c, .032, pointe * l * .38, -h / 2 - .16, 0, { n: 6, sz: .5 }); f(k); }); }
/* Fût cannelé de colonne dorique : arêtes vives, galbe léger, sans base ; chapiteau en coussin et tailloir carré */
export const futG = (n = 16) => une('ad-fut' + n, () => { const N = allege() ? n / 2 : n, P = [], H = [0, .35, .7, 1], R = [1, .97, .88, .78], p = (i, j) => { const a = i / (N * 2) * TAU, r = R[j] * (i % 2 ? .84 : 1); return [sin(a) * r, H[j], cos(a) * r]; }; for (let j = 0; j < 3; j++) for (let i = 0; i < N * 2; i++) P.push(...p(i, j), ...p(i + 1, j), ...p(i + 1, j + 1), ...p(i, j), ...p(i + 1, j + 1), ...p(i, j + 1)); return geo(P); });
export function dorique(k, m, c, x, y, z, h, r) { k.add(m, futG(10), c, { x, y, z, sx: r, sy: h * .88, sz: r }); rev(k, m, c, [[r * .8, 0], [r * 1.28, h * .06], [r * 1.28, h * .07]], 12, x, y + h * .87, z); k.boite(m, c, r * 2.75, h * .06, r * 2.75, x, y + h * .94, z); }
/* Ionique : base moulurée, fût, deux volutes de face */
export function ionique(k, m, c, x, y, z, h, r) { rev(k, m, c, [[r * 1.45, 0], [r * 1.45, h * .03], [r * 1.15, h * .045], [r * 1.3, h * .065], [r, h * .08]], 12, x, y, z); k.add(m, futG(10), c, { x, y: y + h * .08, z, sx: r, sy: h * .8, sz: r }); for (const v of [-1, 1]) k.cyl(m, c, r * .62, r * .62, r * 2.1, 10, x + v * r * 1.02, y + h * .9 - r * 1.05, z, { rx: PI / 2 }); k.boite(m, c, r * 2.9, h * .045, r * 2.2, x, y + h * .91, z); k.boite(m, c, r * 2.5, h * .045, r * 2.5, x, y + h * .955, z); }
/* Corinthien : base, fût, corbeille évasée à deux rangs de feuilles, abaque */
export function corinthien(k, m, c, x, y, z, h, r) { rev(k, m, c, [[r * 1.45, 0], [r * 1.45, h * .03], [r * 1.15, h * .045], [r * 1.3, h * .065], [r, h * .08]], 12, x, y, z); k.add(m, futG(10), c, { x, y: y + h * .08, z, sx: r, sy: h * .74, sz: r }); rev(k, m, c, [[r * .8, 0], [r * .86, h * .08], [r * 1.3, h * .14]], 10, x, y + h * .82, z); for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) { const a = (i + j * .5) / 8 * TAU, R = r * (1.0 + j * .18); k.boule(m, c, r * .3, x + sin(a) * R, y + h * (.855 + j * .055), z + cos(a) * R, { n: 6, sy: 1.5, sz: .6, ry: a }); } k.boite(m, c, r * 3, h * .035, r * 3, x, y + h * .965, z); }
/* Poutre en treillis entre deux points, dans un plan vertical : membrures, montants et diagonales */
export function treillis(k, m, c, a, b, h, n, r = .035, ep = 0) { const at = (t, v, w) => [mix(a[0], b[0], t), mix(a[1], b[1], t) + v * h, mix(a[2], b[2], t) + w]; for (const w of ep ? [-ep / 2, ep / 2] : [0]) { perche(k, c, at(0, 0, w), at(1, 0, w), r, r, m, 5); perche(k, c, at(0, 1, w), at(1, 1, w), r, r, m, 5); for (let i = 0; i < n; i++) { perche(k, c, at(i / n, 0, w), at((i + .5) / n, 1, w), r * .7, r * .7, m, 4); perche(k, c, at((i + .5) / n, 1, w), at((i + 1) / n, 0, w), r * .7, r * .7, m, 4); } } }
/* Vis, clé et outils géants */
export const vis = (k, c, r, l, x, y, z, t = {}) => { k.pousse(x, y, z, t.ry || 0, 1, t.rx || 0, t.rz || 0); k.cyl('metal', c, r * .5, r * .5, l, 8, 0, 0, 0); for (let i = 0; i < 5; i++) tore(k, 'metal', c, r * .52, r * .09, 0, l * (.12 + i * .15), 0, { rx: PI / 2 + .12, n: 10 }); k.cone('metal', c, r * .5, r * .8, 8, 0, -r * .8, 0, { rx: PI }); k.cyl('metal', c, r, r * .7, r * .6, 12, 0, l, 0); k.boite('lisse', A.noir, r * 1.4, r * .1, r * .24, 0, l + r * .55, 0); k.boite('lisse', A.noir, r * .24, r * .1, r * 1.4, 0, l + r * .55, 0); k.tire(); };
/* Arc plein (brise = 1) ou brisé (brise > 1) fait de claveaux, dans le plan z = 0, posé à la hauteur hs : l = portée, e = épaisseur, p = profondeur, n = nombre de claveaux (impair : une clé), sauf = numéros omis (0 = la clé, ± = côtés) */
export function claveaux(k, m, cs, { l = 2, hs = .6, e = .32, p = .5, n = 9, brise = 1, joint = .02, sauf = [], saillie = .07 }, x = 0, y = 0, z = 0) {
  const R = l / 2 * brise, dx = R - l / 2, am = Math.acos(dx / R), ae = Math.acos(dx / (R + e)), N = n / 2, g = joint / R, nb = Math.ceil(N);
  for (const s of [-1, 1]) for (let i = 0; i < nb; i++) { const cle = n % 2 && i === nb - 1; if (cle && s < 0) continue; if (sauf.includes(cle ? 0 : s * (i + 1))) continue; const a0 = am * i / N + g, a1 = cle ? PI - am * i / N - g : am * (i + 1) / N - (i === nb - 1 ? 0 : g), b1 = !cle && i === nb - 1 ? ae : a1, E = R + e + (cle ? saillie : 0), P = (a, r) => [s * (-dx + cos(a) * r), hs + sin(a) * r], q = [0, .5, 1];
    k.plaque(m, cs[cle ? 0 : 1 + i % (cs.length - 1)], [...q.map(u => P(mix(a0, a1, u), R - (cle ? saillie * .5 : 0))), ...q.map(u => P(mix(b1, a0, u), E))], p * (cle ? 1.12 : 1), x, y, z); }
}
/* Corps à plan rectangulaire arrondi (demi-côtés a × b, rayon r) monté sur un profil [[écart, y], …] */
export function loft(k, m, c, a, b, r, prof, x = 0, y = 0, z = 0, t = {}) {
  const n = allege() ? 3 : 6, K = [], P = [], N = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, 1.5 * PI]]) for (let i = 0; i <= n; i++) { const w = a0 + i / n * PI / 2; K.push([sx * (a - r), sz * (b - r), cos(w), sin(w)]); }
  const at = (q, d) => [q[0] + q[2] * (r + d), q[1] + q[3] * (r + d)]; for (let j = 0; j + 1 < prof.length; j++) { const [d0, y0] = prof[j], [d1, y1] = prof[j + 1], l = hypot(d1 - d0, y1 - y0) || 1, h = (y1 - y0) / l, v = (d0 - d1) / l; for (let i = 0; i < K.length; i++) { const A0 = K[i], B0 = K[(i + 1) % K.length], p = at(A0, d0), q = at(B0, d0), u = at(B0, d1), s = at(A0, d1); P.push(p[0], y0, p[1], u[0], y1, u[1], q[0], y0, q[1], p[0], y0, p[1], s[0], y1, s[1], u[0], y1, u[1]); for (const w of [A0, B0, B0, A0, A0, B0]) N.push(w[2] * h, v, w[3] * h); } }
  const [dd, yy] = prof.at(-1); if (t.dessus) for (let i = 0; i < K.length; i++) { const p = at(K[i], dd), q = at(K[(i + 1) % K.length], dd); P.push(0, yy, 0, q[0], yy, q[1], p[0], yy, p[1]); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0); }
  return k.add(m, geo(P, N), c, { ...t, x, y, z });
}
/* Les quatre faces d'un bloc W × D : f(i, demi-largeur) dessine dans le plan z = 0, +z dehors. i : 0 devant, 1 droite, 2 dos, 3 gauche */
export const faces = (k, W, D, f, L = [0, 1, 2, 3]) => { for (const i of L) { k.pousse([0, W, 0, -W][i], 0, [D, 0, -D, 0][i], i * PI / 2); f(i, i % 2 ? D : W); k.tire(); } };
/* Nuage de petites poussières */
export const poussieres = (k, c, n, R, y = 0, r = .09) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; k.boule('lisse', c, r * (.7 + .5 * abs(sin(i * 2.3))), sin(a) * R, y + .06 * cos(i * 1.7), cos(a) * R, { n: 6 }); } };
void [THREE, hypot, max, ancre, lisse, garde];
