/* Pièces communes de l'île « Géologie et minéraux » : bois de mine, fer rouillé, toile, lanternes, personnages casqués, et surtout les formes cristallines (faces planes, angles justes). */
import { THREE, Kit as KitSocle, coul, allege, seg, borne, rocher } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { respire } from '../../socle/respire.js';
export const { PI, sin, cos, hypot, atan2, max, min, abs, sqrt, floor, round, tan } = Math; export const TAU = PI * 2;
export { THREE, coul, allege, seg };
export const C = { bois: '#8a5f3b', boisF: '#5a3b28', boisC: '#b98a56', fer: '#565260', rouille: '#9a4d2c', acier: '#8f8c98', laiton: '#e0a93e', toile: '#e3c88f', toileF: '#c79a5a', pierre: '#b3a797', pierreF: '#7d7580', calcaire: '#e6d4a6', calcaireF: '#cbb27c', lueur: '#ffb95a', basalte: '#5d5562', basalteF: '#3b3643', mousse: '#7f8540', corde: '#c9a878', craie: '#efe8d8', violet: '#8a4be0', vert: '#35b57c', bleu: '#2f62d8', or: '#e8b93c', os: '#ecdcb8' };
const boites = memoire({});
/* Kit du socle allégé : pas de biseau sur les pièces fines, boules à la mesure de leur taille */
export class Kit extends KitSocle {
  boite(m, c, l, h, p, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { if (min(l, h, p) > .13) return super.boite(m, c, l, h, p, x, y, z, ry, rx, rz); return this.add(m, boites.u ||= new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), c, { x, y: y + h / 2, z, ry, rx, rz, sx: l, sy: h, sz: p }); }
  boule(m, c, r, x = 0, y = 0, z = 0, t = {}) { return super.boule(m, c, r, x, y, z, { ...t, n: t.n ?? min(26, round(8 + r * 26)) }); }
}
const H0 = new THREE.Vector3(0, 1, 0), Q0 = new THREE.Quaternion();
/* Barre droite entre deux points : n = 0 carrée, sinon ronde à n côtés */
export function barre(k, m, c, a, b, e = .05, n = 0) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(); if (l < 1e-5) return k; const g = (n ? new THREE.CylinderGeometry(e / 2, e / 2, l, n, 1) : new THREE.BoxGeometry(e, l, e)).applyQuaternion(Q0.setFromUnitVectors(H0, d.clone().normalize())).translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2); return k.add(m, g, c); }
export const tore = (k, m, c, R, r, x = 0, y = 0, z = 0, t = {}) => k.add(m, new THREE.TorusGeometry(R, r, r / R > .06 ? 8 : 5, seg(t.n || 26), t.arc || TAU), c, { ...t, x, y, z });
/* Teinte un lot selon la position locale des derniers sommets ajoutés : f(x, y, z) → multiplicateur, ou [r, g, b] */
export function nuancer(k, m, avant, f) { const L = k.lots[m], inv = k.M.at(-1).clone().invert(), v = new THREE.Vector3(); for (let i = avant; i < L.p.length; i += 3) { v.set(L.p[i], L.p[i + 1], L.p[i + 2]).applyMatrix4(inv); const q = f(v.x, v.y, v.z); if (Array.isArray(q)) for (let j = 0; j < 3; j++) L.c[i + j] *= q[j]; else for (let j = 0; j < 3; j++) L.c[i + j] *= q; } return k; }
export const taille = (k, m) => k.lots[m]?.p.length || 0;
/* Rocher mousseux */
export function roc(k, c, r, x, y, z, q = 1, { m = 'roche', sx = 1, sy = .8, sz = 1, mousse = .7, ry = q * 1.7 } = {}) { const fin = r > .5 ? 3 : 2, g = (rocs[(abs(q | 0) % 9) + '-' + fin + (allege() ? 'a' : '')] ||= rocher(abs(q | 0) % 9, fin)), a = taille(k, m); k.add(m, g, c, { x, y, z, ry, sx: r * sx, sy: r * sy, sz: r * sz }); if (mousse) { const L = k.lots[m], v = coul(C.mousse); for (let i = a; i < L.p.length; i += 3) { const f = mousse * borne((L.n[i + 1] - .62) * 3.4 + .5 * sin(L.p[i] * 7) * sin(L.p[i + 2] * 6)); L.c[i] += (v.r - L.c[i]) * f; L.c[i + 1] += (v.g - L.c[i + 1]) * f; L.c[i + 2] += (v.b - L.c[i + 2]) * f; } } return k; }
const rocs = memoire({});
/* ---- CRISTAUX : enveloppe convexe d'une liste de points, facettes planes. arete > 0 : arêtes qui accrochent la lumière ---- */
export function poly(k, m, c, pts, t = {}, { arete = 0, ca = '#ffffff', nuance = null, facette = .16 } = {}) {
  const g = new ConvexGeometry(pts.map(p => new THREE.Vector3(...p))), a = taille(k, m); k.pousse(t.x || 0, t.y || 0, t.z || 0, t.ry || 0, t.s ?? 1, t.rx || 0, t.rz || 0); const va = k.varie; k.varie = .02; k.add(m, g, c);
  { const L = k.lots[m]; for (let i = a; i < L.p.length; i += 9) { const q = 1 - facette + 2 * facette * (.5 + .5 * sin(L.n[i] * 9.1 + L.n[i + 1] * 5.3 + L.n[i + 2] * 13.7)); for (let j = 0; j < 9; j++) L.c[i + j] *= q; } }
  if (nuance) nuancer(k, m, a, nuance);
  if (arete) { const e = new THREE.EdgesGeometry(g, 8).attributes.position, ec = k.eclat; k.eclat = .95; for (let i = 0; i < e.count; i += 2) barre(k, 'lumineux', ca, [e.getX(i), e.getY(i), e.getZ(i)], [e.getX(i + 1), e.getY(i + 1), e.getZ(i + 1)], arete, 3); k.eclat = ec; }
  k.varie = va; k.tire(); return k;
}
const polygone = (n, r, y, a0 = 0) => Array.from({ length: n }, (_, i) => [cos(a0 + i / n * TAU) * r, y, sin(a0 + i / n * TAU) * r]);
export const FORME = {
  cube: a => [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x * a / 2, y * a / 2 + a / 2, z * a / 2]))), // posé sur une face
  octaedre: a => { const r = a / sqrt(2); return [[r, 0, 0], [-r, 0, 0], [0, 0, r], [0, 0, -r], [0, r, 0], [0, -r, 0]]; }, // a = longueur de l'arête
  octaedrePose: a => { const h = a * sqrt(2 / 3), R = a / sqrt(3); return [...polygone(3, R, 0, .3), ...polygone(3, R, h, .3 + PI)]; }, // couché sur une face, comme un vrai échantillon
  quartz: (r, h) => [...polygone(6, r, 0), ...polygone(6, r, h), [0, h + r * 1.27, 0]], // prisme à six faces, pointe à six faces (angle prisme-rhomboèdre 38°)
  hexagone: (r, h) => [...polygone(6, r, 0), ...polygone(6, r, h)],
  /* rhomboèdre de clivage de la calcite : angles plans de 78° et 102°, axe de symétrie vertical puis couché sur une face */
  rhomboedre: a => { const al = 101.9 * PI / 180, u = [1, 0, 0], v = [cos(al), 0, sin(al)], cx = cos(al), cz = (cos(al) - cos(al) * cos(al)) / sin(al), w = [cx, sqrt(max(0, 1 - cx * cx - cz * cz)), cz], P = []; for (const i of [0, 1]) for (const j of [0, 1]) for (const l of [0, 1]) P.push([0, 1, 2].map(q => a * ((i - .5) * u[q] + (j - .5) * v[q] + (l - .5) * w[q]) + (q === 1 ? a * w[1] / 2 : 0))); return P; },
  rhombique: (r, h, e) => { const b = [[r, 0], [0, r * .62], [-r, 0], [0, -r * .62]]; return [...b.map(([x, z]) => [x, 0, z]), ...b.map(([x, z]) => [x, h, z]), ...b.map(([x, z]) => [x * .3, h + e, z * .3])]; }, // topaze
  tonnelet: (r, h) => [...polygone(6, r * .62, 0), ...polygone(6, r, h * .42), ...polygone(6, r * .62, h)], // corindon
};
/* ---- Mobilier de mine et de camp ---- */
export async function lanterne(k, x, y, z, { h = 1.2, ry = 0, s = 1 } = {}) { await respire(); k.dans(x, y, z, ry, s, () => { for (let i = 0; i < 3; i++) k.boite('roche', C.pierreF, .17, .1, .15, cos(i * 2.1) * .09, -.03, sin(i * 2.1) * .09, i); k.boite('bois', C.boisF, .085, h, .085); barre(k, 'bois', C.boisC, [-.08, h - .07, 0], [.42, h + .0, 0], .07); barre(k, 'bois', C.boisF, [0, h - .38, 0], [.24, h - .05, 0], .05); lampe(k, .34, h - .56, 0, 1.75); }); }
export function lampe(k, x, y, z, s = 1) { k.dans(x, y, z, 0, s, () => { k.cyl('metal', C.fer, .012, .012, .1, 5, 0, .22, 0); k.cone('metal', C.fer, .085, .07, 8, 0, .17, 0); k.cyl('lumineux', C.lueur, .05, .055, .13, 8, 0, .04, 0); k.cyl('metal', C.fer, .07, .075, .035, 8, 0, .005, 0); for (let i = 0; i < 4; i++) k.cyl('metal', C.fer, .007, .007, .14, 4, cos(i * PI / 2 + .4) * .062, .035, sin(i * PI / 2 + .4) * .062); }); }
export function caisse(k, x, y, z, l = .42, h = .3, p = .34, ry = 0, c = C.bois) { k.dans(x, y, z, ry, 1, () => { k.boite('bois', c, l - .04, h - .03, p - .04, 0, .015, 0); for (const v of [0, h - .06]) for (const s of [-1, 1]) { k.boite('bois', C.boisC, l, .06, .03, 0, v, s * (p / 2 - .005)); k.boite('bois', C.boisC, .03, .06, p, s * (l / 2 - .005), v, 0); } for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('bois', C.boisF, .05, h, .05, a * (l / 2 - .015), 0, b * (p / 2 - .015)); }); }
/* Caisse ouverte remplie d'échantillons */
export function casier(k, x, y, z, ry, L, l = .6, p = .42) { k.dans(x, y, z, ry, 1, () => { k.boite('bois', C.boisF, l, .03, p); for (const s of [-1, 1]) { k.boite('bois', C.bois, l, .13, .035, 0, 0, s * p / 2); k.boite('bois', C.bois, .035, .13, p, s * l / 2, 0, 0); } L.forEach((c, i) => { const n = Math.ceil(L.length / 2), X = ((i % n) - (n - 1) / 2) * l / n * .9, Z = (i < n ? -1 : 1) * p * .22; roc(k, c, .075 + .012 * (i % 3), X, .09, Z, i + 2, { m: i % 3 === 1 ? 'cristal' : 'platre', mousse: 0 }); }); }); }
/* Clôture de corde sur piquets, le long de points [[x,z],…] */
export function corde(k, H, P, { h = .42, c = C.corde } = {}) { P.forEach(([x, z], i) => { const y = H(x, z); k.cyl('bois', C.boisF, .03, .038, h + .12, 6, x, y - .08, z); k.boule('bois', C.boisC, .042, x, y + h + .05, z, { n: 7 }); if (i) { const [u, w] = P[i - 1], v = H(u, w); k.tube('tissu', c, [[u, v + h - .02, w], [(u + x) / 2, (v + y) / 2 + h - .12, (w + z) / 2], [x, y + h - .02, z]], .014, 6, 4); } }); }
/* Personnage de 1,1 : bras = [gauche, droit] en radians, casque ou chapeau, sac */
export function perso(k, x, y, z, ry, { haut = '#d9772e', bas = '#5b5a68', peau = '#e0a57c', cheveux = '#4a2f22', casque = null, chapeau = null, bras = [.25, .25], accroupi = false, sac = null, s = 1, barbe = null, lampe: lp = false } = {}) {
  k.dans(x, y, z, ry, s, () => { const b = accroupi ? .2 : 0;
    for (const q of [-1, 1]) if (accroupi) { barre(k, 'lisse', bas, [q * .08, .3, -.04], [q * .1, .27, .18], .11, 7); barre(k, 'lisse', bas, [q * .1, .28, .17], [q * .1, .05, .04], .09, 7); k.boite('lisse', C.boisF, .09, .06, .17, q * .1, 0, .08); } else { barre(k, 'lisse', bas, [q * .075, .44, 0], [q * .085, .05, 0], .105, 7); k.boite('lisse', C.boisF, .1, .075, .17, q * .085, 0, .03); }
    k.pousse(0, -b, accroupi ? .02 : 0, 0, 1, accroupi ? .28 : 0); k.tour('tissu', haut, [[.001, .38], [.13, .38], [.128, .5], [.152, .7], [.12, .8], [.05, .84]], 12, 0, 0, 0, { sz: .8 }); k.cyl('lisse', C.boisF, .134, .134, .04, 12, 0, .41, 0, { sz: .8 }); if (sac) { k.boite('tissu', sac, .22, .27, .13, 0, .5, -.17); k.boite('tissu', C.toileF, .24, .07, .15, 0, .74, -.17); }
    k.cyl('lisse', peau, .042, .042, .08, 8, 0, .81, 0); k.boule('lisse', peau, .125, 0, .97, 0, { n: 14, sy: 1.06 }); k.dome('lisse', cheveux, .133, 0, .98, -.014, { n: 14, rx: -.3 }); if (barbe) k.boule('lisse', barbe, .08, 0, .9, .065, { n: 9, sy: .9 }); for (const q of [-1, 1]) k.boule('lisse', '#2a2024', .014, q * .045, .975, .118, { n: 6 });
    if (casque) { k.dome('lisse', casque, .152, 0, 1.0, 0, { n: 14, sy: .95 }); k.cyl('lisse', casque, .15, .168, .02, 14, 0, .995, .01); k.boite('lisse', casque, .03, .03, .26, 0, 1.135, 0); if (lp) { k.cyl('metal', C.fer, .035, .035, .04, 8, 0, 1.045, .145, { rx: PI / 2 }); k.boule('lumineux', '#ffe6b0', .028, 0, 1.065, .172, { n: 7 }); } }
    if (chapeau) { k.cyl('tissu', chapeau, .225, .235, .022, 16, 0, 1.03, 0); k.tour('tissu', chapeau, [[.135, 0], [.125, .08], [.085, .125], [.001, .13]], 12, 0, 1.045, 0); k.cyl('tissu', C.boisF, .137, .14, .03, 12, 0, 1.05, 0); }
    [-1, 1].forEach((q, i) => { const a = bras[i], c = [q * .19, .74 - .2 * cos(a), .19 * sin(a)], d = [c[0] - q * .015, c[1] - .19 * cos(a * 1.25), c[2] + .19 * sin(a * 1.25) + .015]; barre(k, 'tissu', haut, [q * .14, .75, 0], c, .08, 7); barre(k, 'lisse', peau, c, d, .06, 7); k.boule('lisse', peau, .044, ...d, { n: 7 }); }); k.tire(); });
}
/* Marteau de géologue : tête carrée d'un côté, biseau de l'autre */
export function marteau(k, x, y, z, ry = 0, s = 1, rz = 0) { k.pousse(x, y, z, ry, s, 0, rz); k.cyl('bois', C.boisC, .017, .02, .34, 6, 0, 0, 0); k.boite('metal', C.acier, .075, .055, .055, .035, .32, 0); k.plaque('metal', C.acier, [[0, -.025], [-.12, -.045], [-.125, -.03], [0, .03]], .05, 0, .347, 0); k.tire(); }
export function pioche(k, a, b) { barre(k, 'bois', C.boisC, a, b, .035, 6); const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), t = new THREE.Vector3(d.y, -d.x, 0).normalize().multiplyScalar(.2); k.tube('metal', C.fer, [[b[0] - t.x - d.x * .05, b[1] - t.y - d.y * .05, b[2]], b, [b[0] + t.x - d.x * .05, b[1] + t.y - d.y * .05, b[2]]], .018, 8, 5); }
export const PEUPLE = [{ haut: '#d9772e', bas: '#4c5570' }, { haut: '#4a7f9a', bas: '#6b5a48' }, { haut: '#c9a13a', bas: '#54465e' }, { haut: '#7a4fb0', bas: '#5b5a68' }, { haut: '#b5453a', bas: '#4c5570' }];
/* Chiffre dessiné en traits (aucune police) dans un carré de 1 de haut */
const TR = { 0: [[0, 0, 0, 1], [0, 1, .5, 1], [.5, 1, .5, 0], [.5, 0, 0, 0]], 1: [[.1, .75, .3, 1], [.3, 1, .3, 0]], 2: [[0, 1, .5, 1], [.5, 1, .5, .55], [.5, .55, 0, 0], [0, 0, .5, 0]], 3: [[0, 1, .5, 1], [.5, 1, .5, 0], [.5, 0, 0, 0], [.12, .52, .5, .52]], 4: [[.4, 0, .4, 1], [.4, 1, 0, .35], [0, .35, .55, .35]], 5: [[.5, 1, 0, 1], [0, 1, 0, .55], [0, .55, .5, .55], [.5, .55, .5, 0], [.5, 0, 0, 0]], 6: [[.5, 1, 0, .6], [0, .6, 0, 0], [0, 0, .5, 0], [.5, 0, .5, .5], [.5, .5, 0, .5]], 7: [[0, 1, .5, 1], [.5, 1, .15, 0]], 8: [[0, 0, 0, 1], [0, 1, .5, 1], [.5, 1, .5, 0], [.5, 0, 0, 0], [0, .52, .5, .52]], 9: [[.5, .5, 0, .5], [0, .5, 0, 1], [0, 1, .5, 1], [.5, 1, .5, .4], [.5, .4, .1, 0]] };
export function nombre(k, m, c, n, h, x, y, z, e = .12) { const S = String(n), l = .72 * h; [...S].forEach((d, i) => { const X = x + (i - (S.length - 1) / 2) * l - .25 * h; for (const [a, b, u, v] of TR[d]) barre(k, m, c, [X + a * h, y + b * h, z], [X + u * h, y + v * h, z], e * h, 5); }); }
