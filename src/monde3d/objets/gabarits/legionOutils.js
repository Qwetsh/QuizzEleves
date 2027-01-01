/* LÉGION : outils communs aux quatre pièces du légionnaire (casque, lorica, caligae, aigle). Ce n'est pas un gabarit.
   LEGION : la palette du set (acier, laiton, rouge, cuir fauve). tenir(k, q, n, d, rz) : se poser sur une surface, face à la normale.
   legionRosette / legionCharniere / legionBoucle : la quincaillerie de laiton (rivet à pétales, charnière lobée des cuirasses de Corbridge, boucle et sa sangle), face à +z.
   legionContour : contour fait d'arcs (le creux ou la bosse de chaque côté est donné) ; legionMeches : crins, une mèche = un fuseau facetté, fondues en un maillage.
   legionPiece / legionMonter : comme piece et monter (matieres.js), avec le crin et le laiton du set en plus. */
import { THREE, enrichir } from '../../socle/index.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { vers, rgb, mele, fois } from '../../menus/inventaire/sculpture.js';
import { matiere } from '../matieres.js';

export const LEGION = { acier: '#a9b4c0', acierSombre: '#525c68', laiton: '#c8912f', laitonClair: '#f2cd76', rouge: '#8e0e16', rougeSombre: '#40060a', rougeClair: '#cc2a22', cuir: '#6b3a17', cuirClair: '#a5682f', cuirSombre: '#2e170a' };
export const TAU = Math.PI * 2;

export const tenir = (k, q, n, d = 0, rz = 0) => { const v = vers(n); return k.pousse(q[0] + n[0] * d, q[1] + n[1] * d, q[2] + n[2] * d, v.ry, 1, v.rx, rz); };

/* rivet à pétales : disque festonné, bouton (ou goutte d'émail) au cœur */
export function legionRosette(k, c, clair, r, n = 8, email = null) {
  const P = []; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * TAU, q = r * (.82 + .18 * Math.abs(Math.cos(a * n / 2))); P.push([Math.cos(a) * q, Math.sin(a) * q]); }
  k.plaque('laiton', c, P, r * .2, 0, 0, 0, { bord: r * .08 });
  if (email) { k.tore('laiton', clair, r * .5, r * .11, 0, 0, r * .2, { n: 14 }); k.boule('email', email, r * .46, 0, 0, r * .14, { n: 12, sz: .6 }); } else k.boule('laiton', clair, r * .42, 0, 0, r * .16, { n: 9, sz: .75 });
}

/* charnière lobée : deux ailes à trois lobes, l'axe roulé au milieu (selon y), rivets */
export function legionCharniere(k, c, clair, w, h) {
  for (const s of [1, -1]) {
    const P = [[0, -h * .5], [w * .42, -h * .5]];
    for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + Math.PI * i / 8; P.push([w * .42 + Math.cos(a) * h * .26, -h * .24 + Math.sin(a) * h * .26]); }
    for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 10; P.push([w * .62 + Math.cos(a) * h * .2, Math.sin(a) * h * .2]); }
    for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + Math.PI * i / 8; P.push([w * .42 + Math.cos(a) * h * .26, h * .24 + Math.sin(a) * h * .26]); }
    P.push([0, h * .5]);
    k.plaque('laiton', c, P.map(([x, y]) => [x * s, y]), .008, 0, 0, 0, { bord: .0025 });
    for (const [x, y] of [[w * .46, h * .26], [w * .46, -h * .26], [w * .66, 0]]) k.boule('laiton', clair, h * .085, x * s, y, .007, { n: 8, sz: .7 });
  }
  for (const y of [-h * .5, -h * .16, h * .18]) k.cyl('laiton', clair, .0085, .0085, h * .31, 10, 0, y, .006);
}

/* sangle verticale (longueur l, largeur w) et sa boucle de laiton en haut */
export function legionBoucle(k, o, w, l) {
  k.boite('sangle', o.cuir, w, l, .012, 0, -l * .62, 0); k.boite('sangle', o.cuirClair, w * .16, l * .9, .014, 0, -l * .57, 0);
  const a = w * .86, P = [], T = []; for (let i = 0; i < 28; i++) { const t = i / 28 * TAU, c = Math.cos(t), s = Math.sin(t), e = .55, X = Math.sign(c) * Math.abs(c) ** e, Y = Math.sign(s) * Math.abs(s) ** e; P.push([X * a, Y * a * .82]); T.push([X * a * .66, Y * a * .5]); }
  k.plaque('laiton', o.laiton, P, .01, 0, 0, .01, { trous: [T], bord: .003 }); k.boite('laiton', o.laitonClair, .009, a * 1.5, .009, 0, -a * .75, .019);
}

/* contour fermé : points [x, y, bosse] ; bosse = flèche de l'arc jusqu'au point suivant (rapportée à sa longueur ; + vers la droite du trajet) */
export function legionContour(pts, n = 8) {
  const P = [];
  pts.forEach(([x, y, b = 0], i) => { const [X, Y] = pts[(i + 1) % pts.length], dx = X - x, dy = Y - y; for (let j = 0; j < (b ? n : 1); j++) { const t = j / n, h = 4 * b * t * (1 - t); P.push([x + dx * t + dy * h, y + dy * t - dx * h]); } });
  return P;
}

/* NAPPE : surface tendue sur une grille, f(u, v) → [point, couleur] ; us, vs : valeurs de u et de v (ou un nombre : pas égaux de 0 à 1). Une tôle ou une étoffe y coûte
   dix fois moins de triangles que sculptée, avec des bords nets. Face visible : du côté de du × dv (sens = -1 : l'autre). ferme : la nappe se referme en u. */
const pas = n => Array.isArray(n) ? n : Array.from({ length: n + 1 }, (_, i) => i / n);
export function legionNappe(us, vs, f, { ferme = false, sens = 1 } = {}) {
  const U = pas(us), W = pas(vs), n = ferme ? U.length - 1 : U.length, m = W.length, P = [], C = [], I = [];
  for (let i = 0; i < n; i++) for (const v of W) { const [p, c] = f(U[i], v); P.push(p[0], p[1], p[2]); C.push(c[0], c[1], c[2]); }
  for (let i = 0; i < (ferme ? n : n - 1); i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = (i + 1) % n * m + j; if (sens > 0) I.push(a, b, b + 1, a, b + 1, a + 1); else I.push(a, b + 1, b, a, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export const legionFondre = L => mergeGeometries(L);

/* mèches de crin : liste de { p: [[x,y,z], …] (4 points au moins), r0, r1, c0, c1, c2 } → un seul maillage (fuseaux à m côtés) */
export function legionMeches(L, { m = 5, n = 5 } = {}) {
  const P = [], C = [], I = [], T = new THREE.Vector3(), U = new THREE.Vector3(), W = new THREE.Vector3(), H = new THREE.Vector3();
  for (const q of L) {
    const cu = new THREE.CatmullRomCurve3(q.p.map(p => new THREE.Vector3(...p))), b0 = P.length / 3; H.set(...(q.cote || [0, 0, 1]));
    for (let i = 0; i <= n; i++) {
      const t = i / n, c = cu.getPoint(t); T.copy(cu.getTangent(t)); U.crossVectors(H, T).normalize(); W.crossVectors(T, U).normalize();
      const r = (q.r0 + (q.r1 - q.r0) * t) * (i === n ? .45 : 1), col = t < .55 ? mele(q.c0, q.c1, t / .55) : mele(q.c1, q.c2, (t - .55) / .45);
      for (let j = 0; j < m; j++) { const a = j / m * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r * .8; P.push(c.x + U.x * x + W.x * y, c.y + U.y * x + W.y * y, c.z + U.z * x + W.z * y); const o = .86 + .14 * Math.cos(a * 2); C.push(col[0] * o, col[1] * o, col[2] * o); }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = b0 + i * m + j, b = b0 + i * m + (j + 1) % m, c = a + m, d = b + m; I.push(a, b, d, a, d, c); }
    for (let j = 1; j < m - 1; j++) I.push(b0 + n * m, b0 + n * m + j, b0 + n * m + j + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/* matières propres au set, colorées par sommet comme les autres : crin teint (mat et sec), laiton (jamais noir sur une face plate), laine, sangle */
const MIENNES = {
  crin: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .66, sheen: .3, sheenRoughness: .5, sheenColor: new THREE.Color('#ff3a22') }),
  laiton: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .82, roughness: .3, clearcoat: .35, clearcoatRoughness: .22 }),
  laitonMince: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .82, roughness: .3, clearcoat: .35, clearcoatRoughness: .22, side: THREE.DoubleSide }),   // feuilles battues : vues des deux côtés
  // laine tissée : comme le drap commun, mais un duvet rouge sombre (le duvet blanc rosit l'étoffe)
  laine: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .95, sheen: .35, sheenRoughness: .6, sheenColor: new THREE.Color('#d8301c') }), { cle: 'o-legionLaine',
    couleur: '{vec3 p=vLoc,n=normalize(vLocN);float px=length(fwidth(p)),A=loinPx(px,230.);vec2 q=plan(p,n)*230.,c=floor(q),f=fract(q);float th=mod(c.x+c.y,2.)>.5?sin(f.x*3.1416):sin(f.y*3.1416);gH=.5*th*A+.4*vn3(p*60.);diffuseColor.rgb*=(.88+.15*th*A)*(.8+.3*fb3(p*6.));}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0014,faceDirection);' }),
  // cuir de sangle : gras et mat (sur une bande plate, le vernis des cuirs communs fait un reflet blanc)
  sangle: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .72, clearcoat: .08, clearcoatRoughness: .6 }), { cle: 'o-legionSangle',
    couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),pe=vn3(p*90.)*loinPx(px,90.),g=fb3(p*5.);gH=.4*pe+.1*g;diffuseColor.rgb*=.82+.26*g+.08*pe;}', normale: 'normal=bosse(-vViewPosition,normal,gH,.0014,faceDirection);' }),
};
const faites = {}, matiereLegion = nom => MIENNES[nom] ? faites[nom] ||= MIENNES[nom]() : matiere(nom);
export function legionPiece(nom, geo) { const m = new THREE.Mesh(geo, matiereLegion(nom)); m.name = nom; m.castShadow = m.receiveShadow = true; return m; }
export function legionMonter(k) { const g = k.groupe(); for (const m of g.children) { m.material = matiereLegion(m.name); m.castShadow = m.receiveShadow = m.name !== 'lumineux'; } return g; }
export const teintes = o => Object.fromEntries(Object.keys(LEGION).map(k => [k, rgb(o[k])]));
export { rgb, mele, fois };
