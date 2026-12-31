/* GARNITURES FINES : plumes à barbes, feuilles nervurées, fleurs, rinceaux d'or, coutures, cordelière, perlage, sertissure.
   Plumes, feuilles et fleurs sont des maillages à part : leur attribut aPl (coordonnées propres à la plume ou à la feuille) sert à leur
   matière (plumeFine, plumeOr, feuilleFine, petale dans matieres.js) pour dessiner barbes, rachis, franges, nervures. Le reste se pose au kit.
   plumeGeo(L, W, s, { base, bout, bord, creux, tombe })   une plume couchée sur x (le calamus à l'origine), vexille en y, bombée en z
   feuilleGeo(forme, L, { base, bord, pli, courbe, onde, coupe })   'lierre' | 'laurier' | 'fleur' ; le pétiole (ou le cœur) à l'origine, la pointe vers +y
   repere(q, n, rz, incl, d)   matrice qui pose une plume ou une feuille sur une surface (+z suit la normale n)
   fusion([geo, …])            un seul maillage par matière
   cadre(k, q, t, n, d)        repère du kit : x suit t, z suit n (pour les points de couture)
   couture / cordeliere / perlage / rinceau / dessiner / serti : voir chacune */
import { THREE } from '../socle/index.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { vers, mele, pas01 } from '../menus/inventaire/sculpture.js';

const TAU = Math.PI * 2;

// grille (n+1) × (m+1) : f(i/n, j/m) → [position, couleur, aPl]
function grille(n, m, f) {
  const P = [], C = [], A = [], I = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [p, c, a] = f(i / n, j / m); P.push(p[0], p[1], p[2]); C.push(c[0], c[1], c[2]); A.push(a[0], a[1], a[2], a[3]); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aPl', new THREE.Float32BufferAttribute(A, 4));
  g.setIndex(I); g.computeVertexNormals(); return g;
}

/* PLUME : rachis qui se courbe, vexille du haut plus large que celle du bas, bout arrondi. aPl = (t le long, v en travers -1…1, distance le long, distance en travers).
   base → bout : dégradé du calamus à la pointe ; bord : teinte des barbes au bord de la vexille. creux < 0 : les bords se rabattent vers -z. */
const courbe = (t, W) => W * .7 * t * t, largeur = t => Math.sqrt(Math.max(0, Math.sin(Math.PI * (.06 + .94 * t)))) * (.5 + .5 * t);
export function plumeGeo(L, W, s = 1, { base, bout, bord = null, creux = -.5, tombe = .06, bas = .55, grain = 1 } = {}) {   // grain > 1 : maillage plus lâche (le dessin des barbes, lui, reste au pixel)
  return grille(Math.round(30 / grain), Math.round(18 / grain), (t, u) => {
    const v = u * 2 - 1, w = (v >= 0 ? W : W * bas) * largeur(t), x = t * L, y = s * (courbe(t, W) + v * w), z = creux * w * v * v + tombe * L * t * t;
    let c = mele(base, bout, Math.pow(t, 1.3)); if (bord) c = mele(c, bord, .7 * pas01(.45, 1, Math.abs(v)) * pas01(.1, .4, t));
    return [[x, y, z], c, [t, s * v, x, s * v * w]];
  });
}

/* FEUILLES et FLEURS : maillage polaire autour du pétiole (ou du cœur de la fleur). R(a) : rayon du bord dans la direction a (0 = vers la pointe).
   aPl = (x, y, r, a) dans l'unité de la feuille : r = 0 au pétiole, 1 au bord. */
const LOBES = {
  // lierre : lobe de tête pointu, deux lobes de côté, deux petits lobes de base, échancrure derrière le pétiole
  lierre: a => { const x = Math.abs(a), e = (c, h, w) => h * Math.exp(-Math.abs(x - c) / w); return .36 + e(0, .64, .3) + e(1.05, .3, .24) + e(1.95, .12, .25) - .3 * Math.exp(-(((x - Math.PI) / .4) ** 2)); },
  // laurier : ellipse étroite dont le pétiole est le bout du bas, pointe un peu effilée
  laurier: a => { const c = Math.cos(a), s = Math.sin(a); return c <= 0 ? 0 : Math.pow(4 * c / (s * s / .07 + 4 * c * c), 1.15); },
  // fleur à cinq pétales arrondis
  fleur: a => .28 + .72 * Math.pow(Math.abs(Math.cos(a * 2.5)), .55),
};
export function feuilleGeo(forme, L, { base, bord, pli = .22, courbe: cb = .3, onde = .03, coupe = 0, grain = 1 } = {}) {
  const R = LOBES[forme];
  return grille(Math.max(4, Math.round(7 / grain)), Math.round(96 / grain), (r, u) => {
    const a = (u * 2 - 1) * Math.PI, rr = r * R(a), X = Math.sin(a) * rr, Y = Math.cos(a) * rr;
    const z = pli * Math.abs(X) - cb * Y * Y + onde * Math.sin(a * 9) * r * r + coupe * r * r;
    return [[X * L, Y * L, z * L], mele(base, bord, .7 * r * r), [X, Y, r, a]];
  });
}

/* Matrice de pose : +z le long de la normale n (posé à d au-dessus de q), tourné de rz autour d'elle, puis penché de incl (la pointe +y se relève). */
export function repere(q, n, rz = 0, incl = 0, d = 0, s = 1) {
  const v = vers(n), m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(v.rx, v.ry, 0, 'YXZ'));
  m.multiply(new THREE.Matrix4().makeRotationZ(rz)).multiply(new THREE.Matrix4().makeRotationX(incl));
  if (s !== 1) m.scale(new THREE.Vector3(s, s, s));
  return m.setPosition(q[0] + n[0] * d, q[1] + n[1] * d, q[2] + n[2] * d);
}
export const fusion = geos => geos.length === 1 ? geos[0] : mergeGeometries(geos);

/* Repère du kit dont l'axe x suit la tangente t et l'axe z la normale n, à d au-dessus de q. À refermer par k.tire(). */
export function cadre(k, q, t, n, d = 0) {
  const z = new THREE.Vector3(n[0], n[1], n[2]).normalize(), x = new THREE.Vector3(t[0], t[1], t[2]);
  x.addScaledVector(z, -x.dot(z)); if (x.lengthSq() < 1e-12) x.set(1, 0, 0); x.normalize();
  const y = new THREE.Vector3().crossVectors(z, x), e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z), 'YXZ');
  return k.pousse(q[0] + z.x * d, q[1] + z.y * d, q[2] + z.z * d, e.y, 1, e.x, e.z);
}

// rééchantillonne une suite de points posés [[q, n], …] tous les `pas` le long de la courbe : f(q, tangente, n, rang)
function lePas(pts, pas, f, debut = pas * .5) {
  const L = [0]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1][0], b = pts[i][0]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
  let i = 0, rang = 0;
  for (let s = debut; s < L.at(-1); s += pas, rang++) {
    while (i < L.length - 2 && L[i + 1] < s) i++;
    const t = (s - L[i]) / (L[i + 1] - L[i] || 1), [a, na] = pts[i], [b, nb] = pts[i + 1], lin = (p, r) => p.map((x, j) => x + (r[j] - x) * t);
    f(lin(a, b), [b[0] - a[0], b[1] - a[1], b[2] - a[2]], lin(na, nb), rang);
  }
}

/* COUTURE : points de fil réguliers le long d'une ligne posée [[q, n], …], comme une piqûre sellier. */
export function couture(k, pts, fil, { pas = .017, r = .0042, d = .0008, matiere = 'drap' } = {}) {
  lePas(pts, pas, (q, t, n) => { cadre(k, q, t, n, d); k.boule(matiere, fil, r, 0, 0, 0, { sx: pas * .34 / r, sz: .55, n: 8 }); k.tire(); });
}

/* CORDELIÈRE : deux ou trois brins torsadés autour d'un anneau ; ou(θ) → [q, n] pour θ de 0 à 1 (anneau fermé). rc : rayon du cordon. */
export function cordeliere(k, matiere, c, ou, rc, { brins = 3, tours = 30 } = {}) {
  const M = tours * 9, P = []; for (let i = 0; i <= M; i++) P.push(ou(i / M));
  for (let b = 0; b < brins; b++) {
    const pts = [];
    for (let i = 0; i < M; i++) {
      const [q, n] = P[i], [q2] = P[i + 1], t = new THREE.Vector3(q2[0] - q[0], q2[1] - q[1], q2[2] - q[2]).normalize(), N = new THREE.Vector3(...n), U = new THREE.Vector3().crossVectors(t, N).normalize();
      const f = i / M * tours * TAU + b * TAU / brins, o = N.clone().multiplyScalar(rc * (1 + .62 * Math.cos(f))).addScaledVector(U, rc * .62 * Math.sin(f));
      pts.push([q[0] + o.x, q[1] + o.y, q[2] + o.z]);
    }
    k.tube(matiere, c, pts, rc * .52, M, 6, true);
  }
}

/* PERLAGE : rang de perles d'or le long d'un anneau ou(θ) (ou d'une ligne, ferme = false). */
export function perlage(k, matiere, c, ou, r, n, { ferme = true } = {}) {
  for (let i = 0; i < n; i++) { const [q, nn] = ou(ferme ? i / n : i / Math.max(1, n - 1)); k.boule(matiere, c, r, q[0] + nn[0] * r * .55, q[1] + nn[1] * r * .55, q[2] + nn[2] * r * .55, { n: 10 }); }
}

/* RINCEAU : motif d'enluminure en 2D (u en travers, v vers le haut, unités de l'objet) : une tige ondulée qui monte et, à chaque vague,
   une volute qui part vers l'extérieur et s'enroule, une perle au bout ; trois gouttes de l'autre côté. Renvoie { traits, perles } ([u, v, taille]). */
export function rinceau(H, W, { vagues = 2 } = {}) {
  const lam = H / vagues, tige = [], traits = [tige], perles = [];
  for (let i = 0; i <= 48; i++) { const v = H * i / 48; tige.push([W * .17 * Math.sin(v / lam * TAU), v]); }
  for (let k = 0; k < vagues * 2; k++) {
    const v0 = lam * (.25 + k * .5), sg = k % 2 ? -1 : 1, u0 = W * .17 * sg, c = [u0 + sg * W * .11, v0 + lam * .2];
    const a0 = Math.atan2(v0 - c[1], u0 - c[0]), r0 = Math.hypot(v0 - c[1], u0 - c[0]), sp = [];
    for (let i = 0; i <= 34; i++) { const t = i / 34, a = a0 + sg * t * 1.3 * TAU, r = r0 * (1 - .78 * t); sp.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    traits.push(sp); perles.push([...sp.at(-1), 1.5]);
    for (let j = 1; j <= 3; j++) perles.push([u0 - sg * W * (.05 + .07 * j), v0 + lam * (.02 + .06 * j), 1.25 - .25 * j]);
  }
  perles.push([0, H + W * .05, 1.6]);
  return { traits, perles };
}
/* Pose un motif { traits, perles } sur une surface : place(u, v) → [q, n]. r : rayon du fil d'or. */
export function dessiner(k, matiere, c, motif, place, r = .0042) {
  for (const tr of motif.traits) { const pts = tr.map(([u, v]) => { const [q, n] = place(u, v); return [q[0] + n[0] * r * .45, q[1] + n[1] * r * .45, q[2] + n[2] * r * .45]; }); k.tube(matiere, c, pts, r, Math.max(12, tr.length * 2), 6); }
  for (const [u, v, s] of motif.perles) { const [q, n] = place(u, v), rr = r * s; k.boule(matiere, c, rr, q[0] + n[0] * rr * .5, q[1] + n[1] * rr * .5, q[2] + n[2] * rr * .5, { n: 10 }); }
}

/* SERTI : gemme taillée en brillant (table, couronne à facettes) dans un chaton d'or à griffes. Dans le repère courant : la gemme regarde +z. */
export function serti(k, gemme, or, r, { griffes = 6, perles = false } = {}) {
  k.cyl('or', or, r * 1.16, r * 1.22, r * .16, 24, 0, -r * .08, 0, { rx: Math.PI / 2 });                   // platine
  k.tore('or', or, r * 1.06, r * .13, 0, 0, r * .12, { n: 28 });                                            // chaton
  k.cyl('gemme', gemme, r * .56, r, r * .36, 8, 0, -r * .18, r * .3, { rx: Math.PI / 2 });                 // couronne : 8 facettes, table au sommet
  k.cyl('gemme', gemme, r, r * .2, r * .3, 8, 0, -r * .15, r * .03, { rx: Math.PI / 2 });                  // culasse
  for (let i = 0; i < griffes; i++) { const a = TAU * (i + .5) / griffes; k.boule('or', or, r * .14, Math.cos(a) * r * .86, Math.sin(a) * r * .86, r * .27, { n: 8, sz: .75 }); }
  if (perles) for (let i = 0; i < 16; i++) { const a = TAU * i / 16; k.boule('or', or, r * .11, Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3, r * .04, { n: 8 }); }
}
