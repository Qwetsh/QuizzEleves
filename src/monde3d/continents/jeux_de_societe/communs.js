/* Outils communs de l'île « Jeux de société » : chiffres au trait, dés, cartes, pions, cubes, haies taillées, matériel de jeu.
   Les outils de modelage généraux viennent de l'île Villes et monuments. y = bas des objets. */
import { THREE, Kit as KitVille, une, geo, rev, revG, barre, perche, tourne, nappe, PI, TAU, sin, cos, hypot, atan2, max, min, round, abs, sqrt, allege, hasard, mix } from '../villes_monuments/communs.js';
export * from '../villes_monuments/communs.js';
export const J = { // couleurs du matériel
  rouge: '#d8322e', bleu: '#2467c9', jaune: '#f6bd27', vert: '#2f9e4a', blanc: '#f6efe0', violet: '#8a45b8', orange: '#ef7d2a', noir: '#2b2733', turq: '#23b0b4', rose: '#ec7fa4',
  carton: '#f1dfb8', tranche: '#cfa97a', acajou: '#8a3f22', acajou2: '#6b2d1b', miel: '#c98a45', noyer: '#6a4128', chene: '#b9854d', or: '#ffc548', laiton: '#d9a441', argent: '#d3d8e2', bronze: '#dd8a4c', feutre: '#2f7d4a', ivoire: '#fbf1dc'
};
export class Kit extends KitVille {
  /* Repère posé sur une boule : p = point, n = direction du haut (unitaire), a = tour sur soi */
  surBoule(p, n, a, f, s = 1) { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a)), m = new THREE.Matrix4().compose(p, q, new THREE.Vector3(s, s, s)); this.M.push(this.M.at(-1).clone().multiply(m)); f(this); return this.tire(); }
}
/* ---------- Chiffres et signes tracés au trait (aucune police). Case de 0,6 × 1. ---------- */
const arc = (cx, cy, r, a, b, n = 9, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * PI / 180; return [cx + cos(t) * r, cy + sin(t) * ry]; });
const TRAITS = { 0: [arc(.3, .5, .22, 90, 450, 14, .42)], 1: [[[.1, .74], [.34, .92], [.34, .07]]], 2: [[...arc(.3, .69, .23, 165, -35, 8), [.07, .08], [.56, .08]]], 3: [[...arc(.28, .71, .21, 150, -75, 8)], [...arc(.28, .29, .23, 80, -150, 9)]], 4: [[[.43, .05], [.43, .92], [.05, .32], [.58, .32]]], 5: [[[.51, .92], [.15, .92], [.12, .54], ...arc(.29, .32, .24, 118, -145, 9)]], 6: [[[.47, .92], [.24, .72], [.1, .47]], arc(.3, .3, .22, 150, 510, 13)], 7: [[[.06, .92], [.55, .92], [.22, .06]]], 8: [arc(.3, .72, .185, 0, 360, 11), arc(.3, .29, .225, 0, 360, 12)], 9: [[[.13, .08], [.36, .28], [.5, .53]], arc(.3, .7, .22, -30, 330, 13)], '-': [[[.12, .5], [.5, .5]]], '+': [[[.06, .5], [.56, .5]], [[.31, .25], [.31, .75]]], ':': [[[.3, .27], [.3, .3]], [[.3, .66], [.3, .69]]] };
export function trait(L, w, P) { // ruban d'épaisseur w le long de L, face à +z
  const n = L.length, ferme = hypot(L[0][0] - L[n - 1][0], L[0][1] - L[n - 1][1]) < 1e-4, B = [];
  for (let i = 0; i < n; i++) { const a = L[i ? i - 1 : ferme ? n - 2 : 0], b = L[i], c = L[i < n - 1 ? i + 1 : ferme ? 1 : n - 1], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], lu = hypot(...u), lv = hypot(...v), U = lu ? [u[0] / lu, u[1] / lu] : [v[0] / lv, v[1] / lv], V = lv ? [v[0] / lv, v[1] / lv] : U, nx = -(U[1] + V[1]), ny = U[0] + V[0], l = hypot(nx, ny) || 1, k = w / 2 / max(.5, (nx * -U[1] + ny * U[0]) / l), e = ferme || (i && i < n - 1) ? 0 : (i ? 1 : -1) * w * .35; B.push([b[0] + nx / l * k + U[0] * e, b[1] + ny / l * k + U[1] * e, b[0] - nx / l * k + U[0] * e, b[1] - ny / l * k + U[1] * e]); }
  for (let i = 0; i + 1 < n; i++) { const [a, b, c, d] = B[i], [e, f, g, h] = B[i + 1]; P.push(c, d, 0, g, h, 0, e, f, 0, c, d, 0, e, f, 0, a, b, 0); } return P;
}
const nombreG = (txt, gras) => une('nb' + txt + gras, () => { const P = []; let x = 0; for (const s of String(txt)) { const L = TRAITS[s] || [], q = []; for (const l of L) trait(l, gras, q); for (let i = 0; i < q.length; i += 3) P.push(q[i] + x, q[i + 1] - .5, 0); x += s === ':' || s === '1' ? .56 : .72; } const l = x - .12; for (let i = 0; i < P.length; i += 3) P[i] -= l / 2; return geo(P); });
/* Nombre centré sur (x, y, z), face à +z ; à plat sur le sol : aPlat */
export const nombre = (k, c, txt, h, x, y, z, { gras = .17, m = 'lisse', ...t } = {}) => k.add(m, nombreG(txt, gras), c, { ...t, x, y, z, sx: h, sy: h, sz: h });
export const aPlat = (k, c, txt, h, x, y, z, ry = 0, o = {}) => nombre(k, c, txt, h, x, y, z, { rx: -PI / 2, ry, ...o });
/* ---------- Formes plates ---------- */
export const formeG = (cle, pts, trous) => une('fo' + cle, () => { const s = new THREE.Shape(pts().map(p => new THREE.Vector2(...p))); for (const t of trous || []) s.holes.push(new THREE.Path(t.map(p => new THREE.Vector2(...p)))); return new THREE.ShapeGeometry(s, 8).toNonIndexed(); });
export const plaqueG = (cle, pts, e, bord = 0, seg = 1) => une('pl' + cle + e + bord, () => new THREE.ExtrudeGeometry(new THREE.Shape(pts().map(p => new THREE.Vector2(...p))), { depth: e - 2 * bord, bevelEnabled: bord > 0, bevelSize: bord, bevelOffset: -bord, bevelThickness: bord, bevelSegments: allege() ? 1 : seg }).translate(0, 0, -(e - 2 * bord) / 2));
const doux = (L, n = 4) => { const c = new THREE.CatmullRomCurve3(L.map(p => new THREE.Vector3(p[0], p[1], 0)), true, 'catmullrom', .5); return c.getPoints(L.length * (allege() ? 2 : n)).slice(0, -1).map(p => [p.x, p.y]); };
export const etoile = (n = 5, R = .5, r = .21) => Array.from({ length: n * 2 }, (_, i) => { const a = PI / 2 + i * PI / n, d = i % 2 ? r : R; return [cos(a) * d, sin(a) * d]; });
export const rondi = (l, h, r, n = 4) => { const P = []; for (const [sx, sy, a] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= n; i++) { const t = (a + 90 * i / n) * PI / 180; P.push([sx * (l / 2 - r) + cos(t) * r, sy * (h / 2 - r) + sin(t) * r]); } return P; };
export const ENSEIGNES = { // un symbole de 1 de haut, centré
  coeur: () => doux([[0, -.5], [.24, -.24], [.44, .04], [.45, .3], [.27, .46], [.09, .4], [0, .24], [-.09, .4], [-.27, .46], [-.45, .3], [-.44, .04], [-.24, -.24]], 3), carreau: () => [[0, -.52], [.38, 0], [0, .52], [-.38, 0]],
  pique: () => doux([[0, .52], [.17, .24], [.4, 0], [.42, -.22], [.22, -.33], [.07, -.22], [.16, -.5], [-.16, -.5], [-.07, -.22], [-.22, -.33], [-.42, -.22], [-.4, 0], [-.17, .24]], 3),
  trefle: () => { const P = [], c = (x, y, r, a, b) => P.push(...arc(x, y, r, a, b, 7)); c(.24, -.1, .215, -140, 85); c(0, .28, .215, -40, 220); c(-.24, -.1, .215, 95, 320); P.push([-.05, -.2], [-.15, -.5], [.15, -.5], [.05, -.2]); return P; }
};
export const symbole = (k, c, nom, h, x, y, z, t = {}) => k.add('lisse', formeG(nom, ENSEIGNES[nom]), c, { ...t, x, y, z, sx: h * (t.inv ? -1 : 1), sy: h * (t.inv ? -1 : 1), sz: h });
/* ---------- Carte à jouer : 0,7 × 1, face à +z, posée sur son bord bas ---------- */
const X3 = [-.19, 0, .19], POINTS = { 1: [[1, 0]], 2: [[1, 1], [1, -1]], 3: [[1, 1], [1, 0], [1, -1]], 4: [[0, 1], [2, 1], [0, -1], [2, -1]], 5: [[0, 1], [2, 1], [1, 0], [0, -1], [2, -1]], 6: [[0, 1], [2, 1], [0, 0], [2, 0], [0, -1], [2, -1]], 7: [[0, 1], [2, 1], [1, .5], [0, 0], [2, 0], [0, -1], [2, -1]], 8: [[0, 1], [2, 1], [1, .5], [0, 0], [2, 0], [1, -.5], [0, -1], [2, -1]], 9: [[0, 1], [2, 1], [0, .34], [2, .34], [1, 0], [0, -.34], [2, -.34], [0, -1], [2, -1]], 10: [[0, 1], [2, 1], [1, .67], [0, .34], [2, .34], [0, -.34], [2, -.34], [1, -.67], [0, -1], [2, -1]] };
export function carte(k, v, nom, x, y, z, { s = 1, ry = 0, rx = 0, rz = 0, dos = J.rouge, e = .035, centre = false } = {}) {
  const c = nom === 'coeur' || nom === 'carreau' ? '#cf2b2b' : '#262230'; k.pousse(x, y, z, ry, s, rx, rz); if (!centre) k.pousse(0, .5, 0);
  k.add('lisse', plaqueG('carte', () => rondi(.7, 1, .07), e), J.ivoire); const f = e / 2 + .004;
  for (const [i, h] of POINTS[v]) symbole(k, c, nom, v === 1 ? .42 : .165, X3[i], h * .33, f, h < 0 ? { inv: true } : {});
  for (const q of [1, -1]) { k.add('lisse', nombreG(v, .2), c, { x: -.275 * q, y: .4 * q, z: f, sx: .1 * q, sy: .1 * q, sz: .1 }); symbole(k, c, nom, .075, -.275 * q, .3 * q, f, q < 0 ? { inv: true } : {}); }
  k.add('lisse', plaqueG('dos', () => rondi(.6, .9, .05), .004), dos, { z: -e / 2 - .002 }); k.add('lisse', formeG('lozd', () => [[0, -.3], [.18, 0], [0, .3], [-.18, 0]]), J.jaune, { z: -e / 2 - .006, ry: PI }); if (!centre) k.tire(); k.tire();
}
/* ---------- Dé de côté s posé en (x, y, z), faces opposées de somme 7, sens usuel ; dessus et face avant au choix ---------- */
const cubeRond = () => une('cubeR', () => { const n = allege() ? 3 : 6, r = .17, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), p = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const a of ['x', 'y', 'z']) { const u = v[a] * 2, m = .5 - r; v[a] = abs(u) > .999 ? .5 * Math.sign(u) : abs(u) < 2 * m ? v[a] : v[a]; } c.set(min(.5 - r, max(r - .5, v.x)), min(.5 - r, max(r - .5, v.y)), min(.5 - r, max(r - .5, v.z))); v.sub(c); const l = v.length(); if (l > 1e-6) v.divideScalar(l); N.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r); } return g; });
const FACES = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] }, vaut = n => +Object.keys(FACES).find(f => FACES[f].every((v, i) => v === n[i])), croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]].map(v => v + 0);
export const facesDe = (dessus, avant) => { const d = vaut(croix(FACES[dessus], FACES[avant])); return { dessus, avant, droite: d, dessous: 7 - dessus, arriere: 7 - avant, gauche: 7 - d }; };
const PTS = { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, 1], [1, 1], [-1, -1], [1, -1]], 5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]], 6: [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]] };
export function de(k, x, y, z, s, { c = J.ivoire, p = '#2b2733', dessus = 1, avant = 2, ry = 0, rx = 0, rz = 0, centre = false } = {}) {
  const F = facesDe(dessus, avant); k.pousse(x, centre ? y : y + s / 2, z, ry, s, rx, rz); k.add('lisse', cubeRond(), c); const disc = une('pt', () => new THREE.CircleGeometry(.092, allege() ? 7 : 12).toNonIndexed());
  for (const [q, t] of [[F.avant, { z: .503 }], [F.arriere, { z: -.503, ry: PI }], [F.droite, { x: .503, ry: PI / 2 }], [F.gauche, { x: -.503, ry: -PI / 2 }], [F.dessus, { y: .503, rx: -PI / 2 }], [F.dessous, { y: -.503, rx: PI / 2 }]]) for (const [u, v] of PTS[q]) { const a = u * .235, b = v * .235, ry = t.ry || 0, rx = t.rx || 0; k.add('lisse', disc, p, { x: (t.x || 0) + a * cos(ry), y: (t.y || 0) + (rx ? 0 : b), z: (t.z || 0) - a * sin(ry) - (rx ? b * Math.sign(-rx) : 0), rx, ry }); }
  k.tire();
}
/* ---------- Pions ---------- */
export const BONHOMME = () => { const D = [[.075, .765], [.13, .7], [.33, .64], [.5, .56], [.545, .47], [.49, .385], [.33, .37], [.25, .33], [.3, .2], [.41, .07], [.4, .005], [.26, 0], [.13, .01], [.075, .1]], T = arc(0, .885, .15, -52, 232, 9), G = D.map(([x, y]) => [-x, y]); return [...D.slice().reverse(), ...T, ...G, [0, .2]]; }; // tête ronde, bras ouverts, jambes écartées : notre dessin
const bonhommeG = (e = .3) => une('bh' + e, () => { const L = doux(BONHOMME(), 2); return new THREE.ExtrudeGeometry(new THREE.Shape(L.map(p => new THREE.Vector2(...p))), { depth: e - .06, bevelEnabled: true, bevelSize: .03, bevelOffset: -.03, bevelThickness: .03, bevelSegments: allege() ? 1 : 2 }).translate(0, 0, -(e - .06) / 2); });
export const bonhomme = (k, c, x, y, z, s = .5, t = {}) => k.add('lisse', bonhommeG(), c, { ...t, x, y, z, sx: s, sy: s, sz: s });
/* Pion classique tourné : socle, corps, tête */
export const pion = (k, c, x, y, z, h = .5, m = 'lisse') => k.add(m, une('pion', () => revG([[.0, 0], [.27, 0], [.29, .04], [.29, .1], [.24, .15], [.17, .22], [.11, .45], [.09, .6], [.17, .645], [.17, .68], [.09, .71], [.14, .75], [.175, .83], [.155, .92], [.09, .985], [0, 1]], 18)), c, { x, y, z, sx: h, sy: h, sz: h });
export const cube = (k, c, s, x, y, z, ry = 0, m = 'lisse') => k.add(m, une('cubeC', () => { const g = new Kit(1); g.boite('lisse', '#fff', 1, 1, 1); const L = g.lots.lisse; return geo(L.p, L.n); }), c, { x, y, z, ry, sx: s, sy: s, sz: s });
/* Jeton rond posé à plat (tranche + dessus d'une autre couleur) */
export const jeton = (k, c, r, e, x, y, z, c2 = null, n = 20) => { k.cyl('lisse', c, r, r, e, n, x, y, z); if (c2) k.cyl('lisse', c2, r * .74, r * .74, .012, n, x, y + e, z); };
/* Tuile de carton hexagonale (pointe vers z) : tranche crème, dessus coloré */
export const hexa = (k, r, e, x, y, z, dessus, tranche = J.tranche, m = 'lisse', t = {}) => { k.add('lisse', une('hx', () => new THREE.CylinderGeometry(1, 1, 1, 6).toNonIndexed()), tranche, { ...t, x, y: y + e / 2, z, sx: r, sy: e, sz: r }); k.add(m, une('hx', () => 0), dessus, { ...t, x, y: y + e + .008, z, sx: r * .95, sy: .02, sz: r * .95 }); };
/* Tuile de carton carrée */
export const carre = (k, l, p, e, x, y, z, dessus, m = 'lisse', t = J.tranche) => { k.boite('lisse', t, l, e, p, x, y, z); if (dessus) k.boite(m, dessus, l * .985, .016, p * .985, x, y + e - .004, z); };
/* ---------- Haie taillée : une forme pleine couverte de petites feuilles qui dépassent ---------- */
export function haie(k, g, c, n = 900, s = .1, t = {}, graine = 5) {
  if (g.index) g = g.toNonIndexed(); if (allege()) { n *= .4; s *= 1.4; } k.add('mousse', g, new THREE.Color(c).multiplyScalar(.78), t); const p = g.attributes.position, r = hasard(graine), A = [], a = new THREE.Vector3(), b = a.clone(), d = a.clone(), u = a.clone(), w = a.clone(), N = a.clone(), S = [t.sx ?? 1, t.sy ?? 1, t.sz ?? 1]; let tot = 0; const lit = i => { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); d.fromBufferAttribute(p, i + 2); for (const v of [a, b, d]) v.set(v.x * S[0], v.y * S[1], v.z * S[2]); u.subVectors(b, a); w.subVectors(d, a); N.crossVectors(u, w); return N.length() / 2; };
  for (let i = 0; i < p.count; i += 3) { tot += lit(i); A.push(tot); } const P = [], C = [], base = new THREE.Color(c), q = new THREE.Color(), e = new THREE.Vector3(), f = new THREE.Vector3(), o = new THREE.Vector3();
  for (let j = 0, i = 0; j < n; j++) { const v = (j + r()) / n * tot; while (i < A.length - 1 && A[i] < v) i++; lit(i * 3); N.normalize(); let x = r(), y = r(); if (x + y > 1) { x = 1 - x; y = 1 - y; } o.copy(a).addScaledVector(u, x).addScaledVector(w, y); e.set(r(-1, 1), r(-.6, 1), r(-1, 1)).addScaledVector(N, .5).normalize(); f.crossVectors(e, N); if (f.lengthSq() < .01) continue; f.normalize(); const l = s * r(.6, 1.25); const A1 = o.clone().addScaledVector(f, l * .42).addScaledVector(e, l * .45).addScaledVector(N, l * .1), B1 = o.clone().addScaledVector(f, -l * .42).addScaledVector(e, l * .45).addScaledVector(N, l * .1), C1 = o.clone().addScaledVector(e, l).addScaledVector(N, l * .32); o.addScaledVector(N, -.01); P.push(...o, ...A1, ...C1, ...o, ...C1, ...B1); q.copy(base).offsetHSL(r(-.025, .02), 0, r(-.05, .1)); C.push(q.clone()); }
  const G = geo(P); let i = 0; k.peindre('feuille', G, () => C[Math.floor(i++ / 6)], { x: t.x, y: t.y, z: t.z, ry: t.ry, rx: t.rx, rz: t.rz });
}
/* Petits arbres de jeu : cône ou boule sur un tronc */
export const arbrisseau = (k, x, y, z, h = .3, c = '#2f8a45', cone = true) => { k.cyl('lisse', J.noyer, h * .07, h * .09, h * .3, 5, x, y, z); if (cone) { k.cone('feuille', c, h * .32, h * .6, 6, x, y + h * .2, z); k.cone('feuille', c, h * .24, h * .5, 6, x, y + h * .5, z); } else k.boule('feuille', c, h * .32, x, y + h * .55, z, { n: 7 }); };
/* Poutre ou moulure de bois verni posée le long d'une ligne fermée de points [x, z] : section rectangulaire l × h */
export function cadreBois(k, L, l, h, y, c = J.acajou, m = 'bois') { const n = L.length; for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n], d = hypot(b[0] - a[0], b[1] - a[1]); k.boite(m, c, d + l * .55, h, l, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, atan2(-(b[1] - a[1]), b[0] - a[0])); } }
export { mix };
