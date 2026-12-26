/* Pièces communes de l'île « Écologie et environnement » : bois clair, blanc, verts tendres, bleu d'eau, touches de jaune.
   Convention : une façade se dessine dans le plan z = 0 de son repère, +z vers le dehors ; y = 0 est le bas.
   SUD : orientation de TOUS les panneaux solaires de l'île. VENT : d'où vient le vent (éoliennes, girouette, manche à air). */
import { THREE, Kit as KitSocle, enrichir, seg, allege, hasard, mix } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
const { PI, sin, cos, hypot, atan2, max, min, round } = Math;
export const SUD = -.2, VENT = -.5, TAU = PI * 2;
export const C = { bois: '#dcae70', boisC: '#edc98f', boisF: '#9c6a3c', boisG: '#b9a487', blanc: '#f6f3e8', creme: '#efe3c4', jaune: '#ffcb3a', bleu: '#3b9bd4', bleuF: '#22609c', eau: '#5cc4e6', vert: '#6cb84a', vertF: '#3d7f3f', vertC: '#a4d060', menthe: '#57d6a6', gris: '#98a2a8', grisF: '#4d5963', alu: '#cfd8dc', pierre: '#cdbf9f', pierreF: '#a8987c', beton: '#e2dccb', pv: '#1d4596', pvL: '#a9c8f2', vitre: '#7fc6e2', lueur: '#ffc766', terre: '#6d4a2f', terreC: '#8f6640', orange: '#f08a3c', rouge: '#d9483b', noir: '#2a2c30' };
const G = memoire({}); export const une = (cle, f) => G[cle] ||= f();
const lisseBoule = g => { g.setAttribute('normal', g.attributes.position.clone()); return g; };
/* Kit allégé : les pièces fines perdent leur biseau invisible, les petites boules leurs facettes inutiles */
export class Kit extends KitSocle {
  fondre(o) { this.table = o; return this; }                 // objets mobiles : fondre des matières voisines en une seule
  add(m, ...a) { return super.add(this.table?.[m] ?? m, ...a); }
  boite(m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { if (min(l, h, p) > .13) return super.boite(m, c, l, h, p, x, y, z, ry, rx, rz); return this.add(m, une('cube', () => new THREE.BoxGeometry(1, 1, 1).toNonIndexed()), c, { x, y: y + h / 2, z, ry, rx, rz, sx: l, sy: h, sz: p }); }
  /* carreau vu du dessus seulement : deux triangles */
  carreau(m, c, l, p, x, y, z) { return this.add(m, une('carreau', () => new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2).toNonIndexed()), c, { x, y, z, sx: l, sz: p }); }
  boule(m, c, r, x = 0, y = 0, z = 0, t = {}) { if (r < .062) return this.add(m, une(r < .036 ? 'bille' : 'balle', () => lisseBoule(new THREE.IcosahedronGeometry(1, r < .036 ? 0 : 1))), c, { ...t, x, y, z, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? 1), sz: r * (t.sz ?? 1) }); return super.boule(m, c, r, x, y, z, { ...t, n: t.n ?? min(24, round(7 + r * 26)) }); }
  tore(m, c, R, r, x = 0, y = 0, z = 0, t = {}) { if (r > .028) return super.tore(m, c, R, r, x, y, z, t); const n = seg(t.n ?? 24), arc = t.arc || TAU, q = (r / R).toFixed(2); return this.add(m, une(`anneau${q}|${n}|${arc.toFixed(2)}`, () => new THREE.TorusGeometry(1, +q, 4, n, arc)), c, { ...t, x, y, z, sx: R, sy: R, sz: R }); }
}
export const geo = (P, N) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); return g; };
/* Corps d'animal : profil arrondi par une courbe, éclairage continu */
function corps(pts, n) { const cv = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'catmullrom', .5), q = seg(pts.length * 3); return new THREE.LatheGeometry(cv.getPoints(q).map(p => new THREE.Vector2(max(0, p.x), p.y)), n); }
/* Profil tourné à arêtes vives : pts = [[rayon, y], …] de bas en haut ; a0..a1 = secteur (0 = face au joueur) */
export function rev(k, m, c, pts, n = 20, x = 0, y = 0, z = 0, { a0 = 0, a1 = TAU, plat = false, doux = false, ...t } = {}) {
  if (doux) return k.add(m, corps(pts, seg(n)), c, { ...t, x, y, z });
  n = seg(n); const P = [], N = [], v = (r, y, a) => P.push(sin(a) * r, y, cos(a) * r);
  for (let i = 0; i + 1 < pts.length; i++) { const [r0, y0] = pts[i], [r1, y1] = pts[i + 1], l = hypot(r1 - r0, y1 - y0); if (l < 1e-6) continue; const nr = (y1 - y0) / l, ny = (r0 - r1) / l, w = a => N.push(sin(a) * nr, ny, cos(a) * nr);
    for (let j = 0; j < n; j++) { const a = a0 + (a1 - a0) * j / n, b = a0 + (a1 - a0) * (j + 1) / n, q = (a + b) / 2, na = plat ? q : a, nb = plat ? q : b; if (r0 > 1e-4) { v(r0, y0, a); v(r0, y0, b); v(r1, y1, b); w(na); w(nb); w(nb); } if (r1 > 1e-4) { v(r0, y0, a); v(r1, y1, b); v(r1, y1, a); w(na); w(nb); w(na); } } }
  return k.add(m, geo(P, N), c, { ...t, x, y, z });
}
/* Surface paramétrée f(u,v) → [x,y,z] ; faces plates quelconques */
export function nappe(f, nu, nv, inverse = false) { const P = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...f(i / nu, j / nv)); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; inverse ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
export function faces(k, m, c, L) { const P = []; for (const f of L) for (let i = 1; i + 1 < f.length; i++) P.push(...f[0], ...f[i], ...f[i + 1]); return k.add(m, geo(P), c); }
/* Barre droite entre deux points de l'espace */
export const barre = (k, m, c, a, b, w = .06, h = w) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = hypot(dx, dz); return k.boite(m, c, hypot(q, dy), h, w, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h / 2, (a[2] + b[2]) / 2, atan2(-dz, dx), 0, atan2(dy, q)); };
export const tourne = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * TAU, i); };
export const disque = (R, n = 20, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + cos(i / n * TAU) * R, y + sin(i / n * TAU) * R]);
/* Tige conique lisse le long de points (pattes, cous, tuyaux) */
export function tige(k, m, c, pts, r0, r1 = r0, n = 6, cotes = 7) {
  if (allege()) { n = max(2, round(n * .6)); cotes = min(cotes, 5); }
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), P = [], I = [], u = new THREE.Vector3(), w = new THREE.Vector3(), ref = new THREE.Vector3(); let av = null;
  for (let i = 0; i <= n; i++) { const f = i / n, p = cv.getPoint(f), t = cv.getTangent(f); if (!av) { ref.set(0, 0, 1); if (Math.abs(t.z) > .8) ref.set(1, 0, 0); u.crossVectors(t, ref).normalize(); } else u.copy(av).addScaledVector(t, -av.dot(t)).normalize(); av = u.clone(); w.crossVectors(t, u); const r = Array.isArray(r0) ? (q => { const a = Math.min(r0.length - 2, q | 0); return mix(r0[a], r0[a + 1], q - a); })(f * (r0.length - 1)) : mix(r0, r1, f); for (let j = 0; j < cotes; j++) { const a = j / cotes * TAU; P.push(p.x + (u.x * cos(a) + w.x * sin(a)) * r, p.y + (u.y * cos(a) + w.y * sin(a)) * r, p.z + (u.z * cos(a) + w.z * sin(a)) * r); if (i < n) { const A = i * cotes + j, B = i * cotes + (j + 1) % cotes; I.push(A, A + cotes, B, B, A + cotes, B + cotes); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return k.add(m, g, c);
}
/* ---------- Eau vive : bassins, déversoirs, rigoles. f(u,v) → [x,y,z] dans le repère du kit ; v = sens du courant ---------- */
export class EauVive {
  constructor() { this.P = []; this.Q = []; this.I = []; }
  pose(k, f, nu, nv, { vite = .5, ecume = 0, long = 1, large = 1 } = {}) { const M = k.M.at(-1), v = new THREE.Vector3(), b = this.P.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { v.set(...f(i / nu, j / nv)).applyMatrix4(M); this.P.push(v.x, v.y, v.z); this.Q.push(i / nu * large, j / nv * long, vite, typeof ecume === 'function' ? ecume(i / nu, j / nv) : ecume); if (i < nu && j < nv) { const a = b + i * (nv + 1) + j, c = a + nv + 1; this.I.push(a, a + 1, c, a + 1, c + 1, c); } } return this; }
  /* bassin rectangulaire l × p centré */
  plat(k, l, p, x, y, z, o) { return this.pose(k, (u, v) => [x + (u - .5) * l, y, z + (v - .5) * p], 2, 2, { long: p, large: l, ...o }); }
  maillage() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(this.Q, 4)); g.setIndex(this.I); g.computeVertexNormals(); const o = new THREE.Mesh(g, une('eauvive', () => enrichir(new THREE.MeshStandardMaterial({ roughness: .1, side: THREE.DoubleSide }), { cle: 'eco-eauvive', teteV: 'attribute vec4 aQ;varying vec4 vQ;', sommet: 'vQ=aQ;', tete: 'varying vec4 vQ;',
    couleur: `{vec2 q=vec2(vQ.x*5.,vQ.y*3.2-uT*vQ.z*2.2);float a=fb3(vec3(q,uT*.2)),b=fb3(vec3(q*vec2(2.6,1.3)+a,uT*.35+4.)),e=smoothstep(.62-.42*vQ.w,.82-.42*vQ.w,.5*a+.55*b);gH=.8*a+.5*b;diffuseColor.rgb=mix(mix(vec3(.035,.27,.46),vec3(.12,.56,.74),a+.15),vec3(.86,.96,1.),e*(.25+.75*min(1.,vQ.w*1.6)));gR=.4*e;}`, normale: 'normal=bosse(-vViewPosition,normal,gH,.03,faceDirection);', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.09;' }))); o.receiveShadow = true; o.name = 'eauvive'; return o; }
}
/* ---------- Panneau solaire : à plat dans (x,z), à incliner par le repère. l = largeur, p = longueur de pente, nx × nz modules ---------- */
export function panneau(k, l, p, nx = 3, nz = 2, y = 0) {
  k.boite('metal', C.alu, l + .05, .035, p + .05, 0, y, 0); const a = l / nx, b = p / nz, fin = allege() ? 0 : 1;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = (i + .5) * a - l / 2, z = (j + .5) * b - p / 2; k.carreau('galet', C.pv, a - .035, b - .035, x, y + .04, z); if (fin) { for (let q = 1; q < 3; q++) k.carreau('lisse', C.pvL, .008, b - .04, x + (q / 3 - .5) * (a - .035), y + .045, z); for (let q = 1; q < 4; q++) k.carreau('lisse', C.pvL, a - .04, .008, x, y + .045, z + (q / 4 - .5) * (b - .035)); } }
}
/* Table solaire sur pieds, posée au sol : l'inclinaison regarde +z (le sud quand ry = SUD) */
export function table(k, l = 1.9, p = 1.05, { nx = 4, nz = 2, inc = .52, pied = .3 } = {}) {
  const h = pied + sin(inc) * p / 2; k.pousse(0, h, 0, 0, 1, inc); panneau(k, l, p, nx, nz); k.boite('metal', C.gris, l * .96, .04, .05, 0, -.045, -p * .28); k.boite('metal', C.gris, l * .96, .04, .05, 0, -.045, p * .28); k.tire();
  for (const s of [-1, 1]) { const x = s * l * .34, a = h + sin(inc) * p * .28 - .04, b = h - sin(inc) * p * .28 - .04; k.boite('metal', C.gris, .05, a + .15, .05, x, -.15, -cos(inc) * p * .28); k.boite('metal', C.gris, .05, b + .15, .05, x, -.15, cos(inc) * p * .28); }
}
/* Bouquet de feuilles pliées, rayon 1 : plants du potager */
export const feuilles = (k, c, r, x, y, z, g = 0, sy = 1) => k.add('feuille', une('bouquet', () => { const P = [], v = (a, d, h, w) => [cos(a) * d - sin(a) * w, h, sin(a) * d + cos(a) * w]; for (let i = 0; i < 9; i++) { const a = i * 2.4, e = .15 + (i % 3) * .42, d = cos(e), h = sin(e), A = v(a, .08, 0, 0), B = v(a, .62 * d, .62 * h + .1, .3), D = v(a, .62 * d, .62 * h + .1, -.3), M = v(a, .6 * d, .6 * h, 0), E = v(a, d, h - .12, 0); for (const t of [[A, B, M], [A, M, D], [B, E, M], [M, E, D]]) P.push(...t.flat()); } return geo(P); }), c, { x, y, z, ry: g, sx: r, sy: r * sy, sz: r });
/* Coussin d'orpin : une boule sans son dessous, toujours caché */
const coussin = () => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, P = []; for (let i = 0; i < p.count; i += 3) if (max(p.getY(i), p.getY(i + 1), p.getY(i + 2)) > .1) for (let j = i; j < i + 3; j++) P.push(p.getX(j), p.getY(j), p.getZ(j)); return geo(P, P); };
/* ---------- Toit végétalisé plat, posé à y : bac en bois, terre, orpins, herbes et fleurs ---------- */
export function tapisVert(k, l, p, y = 0, { n = null, fleurs = [C.jaune, '#f3a0b8', '#ffffff'], graine = 1, plan = null } = {}) {
  const r = hasard(graine * 31 + 7), N = n ?? round(l * p * (allege() ? 6 : 15)), h = plan || (() => 0);
  for (let i = 0; i < N; i++) { const x = r(-.47, .47) * l, z = r(-.47, .47) * p, Y = y + h(x, z), t = r(); if (t < .55) { k.add('feuille', une('orpin', coussin), r.de(['#7fb544', '#9cc552', '#62a03c', '#b6cc5a', '#8bbf4c']), { x, y: Y, z, ry: r(0, 6), sx: r(.07, .16), sy: r(.05, .1), sz: r(.07, .16) }); } else if (t < .85) for (let j = 0; j < 3; j++) k.cone('feuille', r.de(['#8dbd48', '#a9cb58']), .016, r(.12, .24), 3, x + r(-.05, .05), Y - .01, z + r(-.05, .05), { rx: r(-.3, .3), rz: r(-.3, .3), ouvert: true }); else { k.cyl('feuille', '#7aa83e', .007, .009, .12, 3, x, Y, z, { ouvert: true }); k.add('lisse', une('fleurette', () => new THREE.IcosahedronGeometry(1, 0)), r.de(fleurs), { x, y: Y + .13, z, sx: .038, sy: .026, sz: .038 }); } }
}
export function toitVert(k, l, p, y, { x = 0, z = 0, bord = C.boisF, graine = 1, e = .16, deb = .16, fleurs } = {}) {
  k.dans(x, y, z, 0, 1, () => { const L = l + 2 * deb, P = p + 2 * deb; k.boite('bois', C.boisC, L - .04, .06, P - .04, 0, 0, 0); for (const s of [-1, 1]) { k.boite('bois', bord, L, e, .06, 0, .02, s * (P / 2 - .03)); k.boite('bois', bord, .06, e, P - .12, s * (L / 2 - .03), .02, 0); } k.boite('mousse', '#7fae45', L - .12, e - .03, P - .12, 0, .04, 0); tapisVert(k, L - .2, P - .2, e + .01, { graine, fleurs }); });
}
/* ---------- Fenêtre, porte, gouttière et cuve ---------- */
export function fenetre(k, x, y, w, h, { z = 0, cadre = C.blanc, allume = true, nx = 2, ny = 1, fleurs = null, volet = null, e = .045 } = {}) {
  k.pousse(x, y, z); k.boite('lisse', cadre, w + 2 * e, h + 2 * e, .05, 0, -e, .015); k.boite(allume ? 'lumineux' : 'galet', allume ? C.lueur : C.vitre, w, h, .02, 0, 0, .037); for (let i = 1; i < nx; i++) k.boite('lisse', cadre, .025, h, .03, (i / nx - .5) * w, 0, .045); for (let i = 1; i < ny; i++) k.boite('lisse', cadre, w, .022, .03, 0, h * i / ny - .011, .045); k.boite('lisse', cadre, w + 4 * e, .035, .12, 0, -e - .03, .05);
  if (volet) for (const s of [-1, 1]) k.boite('planches', volet, w * .5, h + e, .035, s * (w * .76 + e), -e / 2, .035); if (fleurs) { k.boite('bois', C.boisF, w + .08, .09, .12, 0, -.13, .11); const n = max(3, round(w / .08)); for (let i = 0; i < n; i++) { const X = (i / (n - 1) - .5) * w; k.boule('feuille', C.vert, .05, X, -.03, .11, { n: 6 }); k.boule('lisse', Array.isArray(fleurs) ? fleurs[i % fleurs.length] : fleurs, .034, X + .01, .015, .13 + (i % 2 ? .02 : -.02), { n: 5 }); } } k.tire();
}
export function porte(k, x = 0, w = .5, h = .85, { z = 0, c = C.vertF, cadre = C.blanc, vitre = true, y = 0 } = {}) { k.pousse(x, y, z); k.boite('lisse', cadre, w + .12, h + .06, .05, 0, 0, .015); k.boite('planches', c, w, h, .03, 0, 0, .04); if (vitre) k.boite('lumineux', C.lueur, w * .55, h * .36, .02, 0, h * .52, .05); k.boule('metal', C.jaune, .025, w * .36, h * .45, .07, { n: 7 }); k.boite('pierre', C.pierre, w + .24, .07, .26, 0, -.03, .14); k.tire(); }
/* Cuve à eau de pluie : cerclée, avec sa descente venue de (gx, gy, gz) et son robinet */
export function cuve(k, x, z, { r = .3, h = .8, c = C.bleu, g = null, bois = true } = {}) {
  k.dans(x, 0, z, 0, 1, () => { k.boite('pierre', C.pierre, r * 2.2, .16, r * 2.2, 0, -.08, 0); rev(k, bois ? 'planches' : 'lisse', bois ? C.bois : c, [[r * .92, .08], [r, h * .5], [r * .92, h]], 16); for (const y of [.2, .55, .85]) k.tore('metal', bois ? C.grisF : C.blanc, r * (.955 + .03 * (y === .55)), .014, 0, h * y + .02, 0, { rx: PI / 2, n: 16 }); rev(k, 'lisse', c, [[r * .98, h], [r * .98, h + .05], [r * .3, h + .13], [0, h + .13]], 16); k.boite('metal', C.jaune, .03, .03, .1, 0, .2, r + .03); if (g) tige(k, 'metal', C.alu, [[g[0] - x, g[1], g[2] - z], [g[0] - x, mix(g[1], h, .35), g[2] - z], [0, h + .28, 0], [0, h + .1, 0]], .032, .032, 8, 6); });
}
/* ---------- Clôture légère de ganivelle, le long de points [x,z] ---------- */
export function cloture(k, H, pts, { h = .42, pas = .5, c = C.boisC, lattes = true } = {}) {
  for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [c2, d] = pts[i + 1], L = hypot(c2 - a, d - b), n = max(1, round(L / pas)), ry = atan2(-(d - b), c2 - a); for (let j = 0; j <= n; j++) { const q = j / n, x = mix(a, c2, q), z = mix(b, d, q), y = H(x, z); k.boite('bois', C.boisF, .055, h + .16, .055, x, y - .1, z, ry); if (j < n) { const X = mix(a, c2, (j + 1) / n), Z = mix(b, d, (j + 1) / n), Y = H(X, Z); for (const v of [.42, .86]) barre(k, 'bois', c, [x, y + h * v, z], [X, Y + h * v, Z], .022, .04); if (lattes && !allege()) for (let u = 1; u < 4; u++) k.boite('bois', c, .045, h * .92, .016, mix(x, X, u / 4), mix(y, Y, u / 4) + .02, mix(z, Z, u / 4), ry); } } }
}
/* ---------- Habitants (1,05 de haut). mains : [gauche, droite] dans son repère ; tete : inclinaison ---------- */
const PEAUX = ['#f2c6a0', '#c98a5a', '#8a5636', '#f6d3b4', '#a86c44', '#5f3b28'], CHEV = ['#3a2a22', '#7a4a28', '#d8a84a', '#1f1c20', '#a8a29c', '#b5522c'];
export function habitant(k, x, y, z, ry = 0, { s = 1, p = 0, ch = 0, coif = 'court', haut = C.vert, bas = '#46587a', mains = null, assis = false, jambes = true, chapeau = null, robe = false, bottes = '#4a3a30', penche = 0, sac = null } = {}) {
  const pe = PEAUX[p % 6], cv = CHEV[ch % 6]; k.dans(x, y, z, ry, s * 1.28, () => {
    const a = assis ? -.15 : 0, B = .32 + a; if (jambes) { if (assis) for (const v of [-1, 1]) { barre(k, 'tissu', bas, [v * .055, .2, 0], [v * .06, .2, .2], .085); barre(k, 'tissu', bas, [v * .06, .2, .2], [v * .06, .05, .22], .075); k.boite('lisse', bottes, .07, .045, .12, v * .06, .01, .25); } else for (const v of [-1, 1]) { k.cyl('tissu', bas, .052, .042, .3, 7, v * .054, .05, 0); k.boite('lisse', bottes, .075, .06, .135, v * .055, 0, .02); } }
    if (penche) k.pousse(0, B, 0, 0, 1, penche).pousse(0, -B, 0); if (robe) rev(k, 'tissu', haut, [[.15, B - .2], [.12, B - .06], [.09, B + .06]], 9);
    rev(k, 'tissu', haut, [[.082, B - .03], [.092, B + .06], [.108, B + .19], [.08, B + .245], [.03, B + .27]], 9, 0, 0, 0, { sz: .8 }); const Y = B + .21; if (sac) { k.boite('tissu', sac, .15, .19, .08, 0, B + .05, -.12); }
    (mains || [[-.14, Y - .22, .05], [.14, Y - .22, .05]]).forEach((m, i) => { const v = i ? 1 : -1, E = [v * .095, Y, 0], q = [(E[0] + m[0]) / 2 + v * .035, (E[1] + m[1]) / 2 - .03, (E[2] + m[2]) / 2 - .02]; barre(k, 'tissu', haut, E, q, .05); barre(k, 'tissu', haut, q, m, .045); k.boule('lisse', pe, .032, ...m, { n: 6 }); });
    k.cyl('lisse', pe, .03, .034, .06, 6, 0, B + .25, 0); const T = B + .375; k.boule('lisse', pe, .098, 0, T, 0, { n: 11, sy: 1.06 }); for (const v of [-1, 1]) k.boule('lisse', '#241a1a', .0125, v * .036, T + .008, .091, { n: 5 }); k.boule('lisse', cv, chapeau ? .1 : .104, 0, T + (chapeau ? .012 : .028), -.022, { n: 10 }); if (chapeau && coif !== 'long') coif = 'court';
    if (coif === 'long') k.boite('lisse', cv, .17, .17, .07, 0, T - .12, -.07); if (coif === 'chignon') k.boule('lisse', cv, .055, 0, T + .11, -.06, { n: 7 }); if (coif === 'afro') k.boule('lisse', cv, .135, 0, T + .055, -.04, { n: 10 }); if (coif === 'couettes') for (const v of [-1, 1]) k.boule('lisse', cv, .045, v * .11, T, -.03, { n: 6, sy: 1.5 });
    if (chapeau === 'paille') { rev(k, 'chaume', '#f0cf7a', [[.075, T + .05], [.2, T + .045], [.2, T + .06], [.1, T + .075], [.085, T + .14], [0, T + .155]], 12); k.tore('tissu', C.vertF, .098, .012, 0, T + .08, 0, { rx: PI / 2, n: 12 }); } else if (chapeau === 'casque') { k.dome('lisse', C.jaune, .118, 0, T + .02, -.008, { n: 12, sz: 1.2, sy: .95 }); k.boite('lisse', '#fff6d8', .035, .02, .1, 0, T + .122, -.01); } else if (chapeau) { k.dome('tissu', chapeau, .118, 0, T + .02, -.012, { n: 12 }); k.boite('tissu', chapeau, .13, .015, .1, 0, T + .035, .12); }
    if (penche) k.tire().tire(); });
}
/* ---------- Mobilier : banc, lampadaire solaire ---------- */
export const banc = () => { const k = new Kit(81).fondre({ metal: 'bois' }); for (const s of [-1, 1]) { k.boite('metal', C.grisF, .05, .24, .3, s * .38, -.02, 0); k.boite('metal', C.grisF, .05, .3, .04, s * .38, .22, -.15, 0, -.18); } for (let i = 0; i < 3; i++) k.boite('bois', C.bois, 1, .035, .085, 0, .22, -.1 + i * .1); for (let i = 0; i < 2; i++) k.boite('bois', C.bois, 1, .085, .03, 0, .32 + i * .11, -.165 - i * .02, 0, -.18); return k.groupe(); };
export const lampadaire = () => { const k = new Kit(82).fondre({ metal: 'lisse', bois: 'lisse', galet: 'lisse' }); k.eclat = 1.7; k.cyl('metal', C.grisF, .055, .075, .12, 8, 0, 0, 0); k.cyl('bois', C.bois, .032, .042, 1.35, 8, 0, .08, 0); barre(k, 'metal', C.grisF, [0, 1.34, 0], [.24, 1.4, 0], .03); k.boite('lisse', C.blanc, .2, .04, .1, .3, 1.385, 0); k.boite('lumineux', '#fff0c4', .17, .02, .075, .3, 1.37, 0); k.pousse(0, 1.5, 0, SUD, 1, .5); k.boite('metal', C.alu, .34, .025, .26, 0, 0, 0); k.boite('galet', C.pv, .31, .012, .23, 0, .022, 0); k.boite('lisse', C.pvL, .008, .004, .23, 0, .034, 0); k.boite('lisse', C.pvL, .31, .004, .008, 0, .034, 0); k.tire(); return k.groupe(); };
/* Bac, pot, caisse */
export const caisse = (k, x, y, z, { l = .4, h = .22, p = .3, ry = 0, c = C.boisC, plein = null } = {}) => k.dans(x, y, z, ry, 1, () => { for (const s of [-1, 1]) { for (let i = 0; i < 2; i++) { k.boite('bois', c, l, h * .4, .02, 0, h * (.04 + .5 * i), s * p / 2); k.boite('bois', c, .02, h * .4, p, s * l / 2, h * (.04 + .5 * i), 0); } } k.boite('bois', c, l, .02, p, 0, .01, 0); if (plein) for (let i = 0; i < 10; i++) k.boule('lisse', Array.isArray(plein) ? plein[i % plein.length] : plein, .055, ((i % 4) / 3 - .5) * l * .7, h * .82 + (i % 3) * .015, ((i / 4 | 0) / 2 - .5) * p * .62, { n: 6 }); });
/* Le long d'un tracé lissé : point et direction à la distance d */
export function ruban(T) { const L = [0]; for (let i = 1; i < T.length; i++) L.push(L[i - 1] + hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1])); const long = L.at(-1); return { long, en(d) { d = max(0, min(long, d)); let a = 0, b = L.length - 1; while (b - a > 1) { const m = a + b >> 1; L[m] <= d ? a = m : b = m; } const q = (d - L[a]) / (L[b] - L[a] || 1), p = T[a], r = T[b], l = hypot(r[0] - p[0], r[1] - p[1]) || 1; return { x: mix(p[0], r[0], q), z: mix(p[1], r[1], q), dx: (r[0] - p[0]) / l, dz: (r[1] - p[1]) / l }; } }; }
export { PI, sin, cos, hypot, atan2, max, min, round };
