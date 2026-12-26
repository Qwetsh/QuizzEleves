/* REPTILES : outils partagés par dragon, dragonnet et lezard. Tête sculptée d'un seul tenant (volumes fondus), regard, bouche, crêtes, mains et pieds griffus, sangles, sacs. */
import { THREE, V3, corne, galet, melange, borne, pli } from './communs.js';
const couleur = c => melange(c, c, 0);
/* Repeint, sommet par sommet, ce que faire() vient de modeler : teinte(x, y, z, o) modifie la couleur o */
export function peindre(k, m, faire, teinte) { const a = k.lots[m]?.p.length || 0, o = couleur('#ffffff'); faire(); const { p, c } = k.lots[m]; for (let q = a; q < p.length; q += 3) { o.setRGB(c[q], c[q + 1], c[q + 2]); teinte(p[q], p[q + 1], p[q + 2], o); c[q] = o.r; c[q + 1] = o.g; c[q + 2] = o.b; } }
/* --- tête --- formes = [[x, y, z, rx, ry, rz, fondu], …] : ellipsoïdes fondus ensemble (x > 0 : des deux côtés). teinte : voir peindre.
   Rend de quoi poser les détails sur la peau : face(x, y) vu de devant, flanc(angle, y) autour de l'axe, vers(dx, dy, dz) depuis le centre → { p, n } */
export function tete(k, c, { centre = [0, .85, .02], formes, n = 22, biais = .3, teinte = null, m = 'lisse' }) {
  const E = formes.flatMap(([x, y, z, a, b, d, f = .05]) => (x ? [x, -x] : [0]).map(X => [X, y, z, 1 / a, 1 / b, 1 / d, f])), [cx, cy, cz] = centre;
  const F = (x, y, z) => { let r = 1; for (const [X, Y, Z, a, b, d, f] of E) { const u = (x - X) * a, v = (y - Y) * b, w = (z - Z) * d, k0 = Math.sqrt(u * u + v * v + w * w), k1 = Math.sqrt(u * u * a * a + v * v * b * b + w * w * d * d), e = k1 ? k0 * (k0 - 1) / k1 : -.05, h = Math.max(f - Math.abs(r - e), 0) / f; r = Math.min(r, e) - h * h * f * .25; } return r; };
  const rayon = (ox, oy, oz, x, y, z, max = .42) => { let a = 0, b = max, fa = -1, fb = 1; for (let i = 0; i < 9; i++) { const t = i < 5 ? (a + b) / 2 : a + (b - a) * borne(fa / (fa - fb), .02, .98), v = F(ox + x * t, oy + y * t, oz + z * t); if (v < 0) { a = t; fa = v; } else { b = t; fb = v; } if (i > 4 && Math.abs(v) < 2e-5) return t; } return a + (b - a) * fa / (fa - fb); }; // dichotomie, puis fausse position
  const point = (ox, oy, oz, x, y, z) => { const t = rayon(ox, oy, oz, x, y, z), p = [ox + x * t, oy + y * t, oz + z * t], e = .002, f = F(...p); return { p, n: V3(F(p[0] + e, p[1], p[2]) - f, F(p[0], p[1] + e, p[2]) - f, F(p[0], p[1], p[2] + e) - f).normalize() }; };
  const vers = (x, y, z) => { const d = V3(x, y, z).normalize(); return point(cx, cy, cz, d.x, d.y, d.z); };
  const faire = () => galet(k, m, c, d => { d.z += biais; d.normalize(); d.multiplyScalar(rayon(cx, cy, cz, d.x, d.y, d.z)); }, cx, cy, cz, n);
  if (teinte) peindre(k, m, faire, teinte); else faire();
  return { F, vers, face: (x, y) => point(x, y, cz, 0, 0, 1), flanc: (a, y, z = cz) => point(0, y, z, Math.sin(a), 0, Math.cos(a)) };
}
/* Repère posé sur la peau : +z sort de la peau, +y monte. devant = part d'orientation vers l'avant ; e = écart */
export function poser(k, { p, n }, f, { e = 0, devant = 0, rz = 0 } = {}) { const q = n.clone().lerp(V3(0, 0, 1), devant).normalize(); k.pousse(p[0] + q.x * e, p[1] + q.y * e, p[2] + q.z * e, Math.atan2(q.x, q.z), 1, -Math.asin(borne(q.y, -1, 1)), rz); f(); k.tire(); }
/* Deux grands yeux brillants (même allure que oeil() des outils communs, en plus profond), avec bourrelet et paupière du haut.
   haut = hauteur de la paupière (fraction du rayon ; null = aucune), arc = bord arrondi, penche > 0 = air décidé ; fente = pupille verticale */
export function regard(k, T, { x, y, r = .042, devant = .35, e = 0, c, bord = c, iris, pupille = '#120c18', fente = false, blanc = '#ffffff', sx = .88, haut = .8, arc = .4, penche = .1, regardX = .06, pup = .6 }) {
  const cl = couleur(melange(iris, '#ffffff', .42)), fo = couleur(melange(iris, '#0a0618', .45));
  for (const s of [-1, 1]) { const q = T.face(s * x, y), i = -s * r * regardX; poser(k, q, () => {
    galet(k, 'lisse', bord, d => { d.set(d.x * r * 1.36 * sx, d.y * r * 1.34, d.z * r * .24); }, 0, 0, -.003, 4);
    k.boule('lisse', blanc, r * 1.14, 0, 0, -.002, { n: 18, sx, sz: .32 });
    peindre(k, 'cristal', () => k.boule('cristal', iris, r, i, -r * .02, .002, { n: 18, sx: sx * .92, sz: .37 }), (_x, h, _z, o) => { const v = (h - q.p[1]) / r; o.lerp(v < 0 ? cl : fo, Math.min(1, Math.abs(v)) * .85); });
    k.boule('cristal', pupille, r * pup, i, -r * .02, r * .335, { n: 18, sx: fente ? .46 : sx * 1.02, sy: fente ? 1.3 : 1.04, sz: .2 });
    const v = k.eclat; k.eclat = 1; k.boule('lumineux', '#ffffff', r * .25, i + r * .22, r * .36, r * .42, { n: 8, sz: .4 }); k.boule('lumineux', '#ffffff', r * .12, i - r * .26, -r * .36, r * .41, { n: 6, sz: .4 }); k.eclat = v;
    if (haut !== null) galet(k, 'lisse', c, d => { const X = d.x * r * 1.3 * sx; d.set(X, Math.max(d.y * r * 1.4, (haut - arc * d.x * d.x) * r), d.z * r * .62); }, 0, 0, -.003, 5, { rz: s * penche }); }, { devant, e }); }
}
/* Bouche : trait souple qui suit le museau. y(a) = hauteur à l'angle a ; A = angle des commissures */
export function bouche(k, T, { c = '#4a2136', y, A = 1, r = .0052, N = 26 }) { corne(k, 'lisse', c, Array.from({ length: N + 1 }, (_, i) => { const a = (i / N * 2 - 1) * A, q = T.flanc(a, y(a)); return q.p.map((v, j) => v + q.n.getComponent(j) * .0008); }), r, r, N * 2, 6, { bouts: true }); }
export function narines(k, T, { x, y, r = .011, c = '#2e1638', rz = .5 }) { for (const s of [-1, 1]) poser(k, T.face(s * x, y), () => k.boule('lisse', c, r, 0, 0, 0, { n: 12, sx: .72, sz: .35, rz: -s * rz })); }
/* Écailles en relief posées sur la peau : L = [[repère, rayon], …] */
export function ecailles(k, c, L, plat = .38) { for (const [q, r] of L) poser(k, q, () => k.boule('lisse', c, r, 0, 0, 0, { n: 9, sz: plat })); }
/* Lame de crête, épine ou corne : base en 0, monte en +y, se couche vers −z. l longueur, w demi-largeur (z), e demi-épaisseur (x) */
export function lame(k, c, x, y, z, { l, w, e = w * .5, courbe = .35, rx = 0, ry = 0, rz = 0, n = 5, pointe = 1.4, effile = .5 }) { galet(k, 'lisse', c, d => { const u = Math.max(0, d.y), q = 1 - effile * u ** pointe; d.set(d.x * e * q, d.y > 0 ? d.y * l : d.y * l * .14, d.z * w * q - courbe * l * u * u); }, x, y, z, n, { rx, ry, rz }); }
/* Griffe pointée vers +z, un peu tombante */
export const griffe = (k, c, x, y, z, l, r, { rx = 0, ry = 0, tombe = .25 } = {}) => galet(k, 'lisse', c, d => { const u = .5 + .5 * d.z, q = 1 - .72 * u ** 2; d.set(d.x * r * q, d.y * r * q - tombe * l * u * u, (u - .25) * l); }, x, y, z, 2, { rx, ry });
/* Coussin : boîte toute ronde (sacs, poches). y = centre */
export const coussin = (k, m, c, l, h, p, x = 0, y = 0, z = 0, t = {}, q = 4.5, n = Math.max(l, h) < .09 ? 3 : 4) => galet(k, m, c, d => { const s = ((Math.abs(d.x) ** q + Math.abs(d.y) ** q + Math.abs(d.z) ** q)) ** (-1 / q); d.set(d.x * s * l / 2, d.y * s * h / 2, d.z * s * p / 2); }, x, y, z, n, t);
/* Anneau léger (liseré, jonc). rx = 0 : dressé face à +z ; π/2 : à plat */
export const anneau = (k, m, c, R, r, x = 0, y = 0, z = 0, t = {}, n = 22) => k.add(m, new THREE.TorusGeometry(R, r, 6, n), c, { rx: Math.PI / 2, ...t, x, y, z });
/* Épaulière à deux lames bombées, bordées d'un jonc, à poser dans un repère dont +y sort de l'épaule. r = rayon, h = hauteur (plus grande que le rayon du bras) */
export function epauliere(k, m, [c1, c2], bord, r, h, mb = m) { for (const [y, q, e, c] of [[-.012, r, h, c1], [h * .36, r * .86, h * .76, c2]]) { galet(k, m, c, d => { d.set(d.x * q, d.y > 0 ? d.y * e : d.y * .008, d.z * q); }, 0, y, 0, 4); anneau(k, mb, bord, q, .0062, 0, y - .002); } }
/* Sangle plate posée sur le corps : la face large regarde toujours à l'opposé de `axe` */
export function sangle(k, c, pts, l, e, { axe = [0, .5, 0], n = 26, m = 'lisse', ferme = false, axeLibre = null } = {}) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), ferme), R = 10, P = [], I = [], a = V3(...axe);
  for (let i = 0; i <= n; i++) { const o = cu.getPointAt(i / n), t = cu.getTangentAt(i / n), N = axeLibre ? V3(...axeLibre(o)) : o.clone().sub(a); N.addScaledVector(t, -N.dot(t)).normalize(); const B = t.clone().cross(N); for (let j = 0; j < R; j++) { const q = j / R * 6.28319, u = Math.cos(q), v = Math.sin(q), s = (Math.abs(u) ** 4 + Math.abs(v) ** 4) ** -.25; const p = o.clone().addScaledVector(B, u * s * l / 2).addScaledVector(N, v * s * e / 2); P.push(p.x, p.y, p.z); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < R; j++) { const p = i * R + j, q = i * R + (j + 1) % R; I.push(p, q, p + R, q, q + R, p + R); }
  for (const i of [0, n]) { const o = cu.getPointAt(i / n), q = P.length / 3; P.push(o.x, o.y, o.z); for (let j = 0; j < R; j++) { const a = i * R + j, b = i * R + (j + 1) % R; I.push(...(i ? [q, a, b] : [q, b, a])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); k.add(m, g, c);
}
/* Membre : tube dont le rayon change à chaque point (R = un rayon par point) ; bouts arrondis */
export function membre(k, c, pts, R, n = 18, rad = 16, m = 'lisse') {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), N = pts.length - 1, g = new THREE.TubeGeometry(cu, n, 1, rad), p = g.attributes.position, o = V3(), C = new THREE.CatmullRomCurve3(R.map((r, i) => V3(i, r, 0)));
  for (let i = 0; i <= n; i++) { const t = cu.getUtoTmapping(i / n), q = C.getPoint(t).y; cu.getPoint(t, o); for (let j = 0; j <= rad; j++) { const a = i * (rad + 1) + j; p.setXYZ(a, o.x + (p.getX(a) - o.x) * q, o.y + (p.getY(a) - o.y) * q, o.z + (p.getZ(a) - o.z) * q); } }
  k.add(m, g, c); k.boule(m, c, R[0], ...pts[0], { n: 12 }); k.boule(m, c, R[N], ...pts[N], { n: 12 });
}
/* Doigt : gélule de a à b */
const doigt = (k, c, a, b, r) => { const A = V3(...a), D = V3(...b).sub(A), l = D.length() / 2, q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), D.clone().normalize()), O = A.addScaledVector(D, .5); galet(k, 'lisse', c, d => { d.set(d.x * r, d.y * r + Math.sign(d.y) * l * Math.min(1, Math.abs(d.y) * 3), d.z * r).applyQuaternion(q); }, O.x, O.y, O.z, 3); };
/* --- bras --- R = rayons de l'épaule à la main ; trois doigts et un pouce, griffes facultatives. ecarte = éloigne le bras d'un corps large ; tourne = paume vers l'arrière */
export function brasReptile({ k, sur }, { manche, main, griffes = null, R = [.066, .066, .058, .056, .046], taille = 1, ecarte = 0, tourne = .6, dessus = null, doigts = 1 }) {
  for (const [s, L] of [[1, 'G'], [-1, 'D']]) { const x = v => s * (v + ecarte);
    sur(pli('bras' + L, 'main' + L, .5, .045), () => { membre(k, manche, [[s * .1, .6, 0], [x(.156), .567, -.003], [x(.189), .5, -.004], [x(.205), .44, .018], [x(.213), .383, .045]], R); dessus?.(s, x); });
    sur('main' + L, () => { k.pousse(x(.213), .383, .046, -s * tourne, taille, -.25, s * .08); galet(k, 'lisse', main, d => { d.set(d.x * .036, d.y * .046, d.z * .048); }, 0, -.034, .002, 4);
      for (let i = -1; i < 2; i++) { const l = doigts * (i ? .9 : 1); doigt(k, main, [0, -.055, i * .028], [-s * .012, -.055 - .042 * l, i * .033 + .008], .0195); if (griffes) griffe(k, griffes, -s * .014, -.062 - .046 * l, i * .034 + .012, .042, .0135, { rx: 1.2 }); }
      doigt(k, main, [-s * .012, -.02, .036], [-s * .026, -.058, .06], .0185); if (griffes) griffe(k, griffes, -s * .028, -.068, .064, .036, .0125, { rx: 1.2 }); k.tire(); }); }
}
/* Pied nu à trois orteils griffus. x = centre du pied */
export function piedGriffu(k, c, griffes, x, s, { l = .066, L = .098, h = .06 } = {}) { galet(k, 'lisse', c, d => { d.set(d.x * l * (1 + .16 * d.z), d.y > 0 ? d.y * (h - .02 * d.z) : d.y * .044, d.z * L); }, x, .045, .025, 5); for (let j = -1; j < 2; j++) { const X = x + j * l * .66, Z = .025 + L * (j ? .82 : .95); galet(k, 'lisse', c, d => { d.set(d.x * l * .39, d.y * .034, d.z * .036); }, X, .036, Z, 3); griffe(k, griffes, X, .03, Z + .032, .05, .0165, { ry: j * .14, tombe: .2 }); } }
/* Points d'une queue lissés : place(u) → { p, t } pour poser les épines (u de 0 à 1) */
export function lelong(pts) { const cu = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))); const va = u => ({ p: cu.getPointAt(u), t: cu.getTangentAt(u) }), S = Array.from({ length: 25 }, (_, i) => va(i / 24)); va.C = S.map(q => q.p); va.T = S.map(q => q.t); return va; }
/* Queue : r0 → r1, ventre plus clair, épines sur le dessus [[u, l, w], …] */
export function queue(k, pts, { c, ventre, r0, r1 = .016, fin = .9, epines = [], ce, n = 34 }) {
  const va = lelong(pts), V = couleur(ventre); peindre(k, 'lisse', () => corne(k, 'lisse', c, pts, r0, r1, n, 16, { bouts: true, fin }), (x, y, z, o) => { let m = 1e9, b = 0; for (let i = 0; i <= 24; i++) { const q = va.C[i], d = (x - q.x) ** 2 + (y - q.y) ** 2 + (z - q.z) ** 2; if (d < m) { m = d; b = i; } } const q = va.C[b], t = va.T[b], u = [x - q.x, y - q.y, z - q.z], h = Math.hypot(t.x, t.z), w = (u[1] * h - t.y * (u[0] * t.x + u[2] * t.z) / (h || 1)) / Math.sqrt(m || 1); o.lerp(V, borne((-.45 - w) * 5) * borne((21 - b) / 4)); });
  for (const [u, l, w] of epines) { const { p, t } = va(u), r = r0 + (r1 - r0) * u ** fin, h = Math.hypot(t.x, t.z), N = V3(-t.y * t.x / h, h, -t.y * t.z / h); lame(k, ce, p.x + N.x * r * .85, p.y + N.y * r * .85, p.z + N.z * r * .85, { l, w, e: w * .55, courbe: .3, ry: Math.atan2(-t.x, -t.z), rx: Math.atan2(t.y, h), n: 3 }); }
}
