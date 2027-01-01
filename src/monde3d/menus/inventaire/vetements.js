/* COIFFES, ARMURES ET ACCESSOIRES DU CATALOGUE 3D, PORTÉS PAR LE HÉROS (les bottes ont leur module : bottes.js).
   piece3d(place, clé) → ce que la pièce fait au héros, ou null sans modèle : coiffe { cache (cache les cheveux), serre (les serre), libre (n'y touche pas) },
     armure { manches: false | 'courtes' | 'longues', long (descend sous les cuisses), rentrer(attribut de positions) → les jambes rentrées sous la jupe }. EN3D + clé : la clé d'une pièce du catalogue pour heros.porter.
   revetir(place, clé, squelette, { coiffe, coiffeY, oeil }) → groupe de maillages liés au squelette, à poser dans le héros (aventurière ou personnage greffé).
   enGrand(place, clé, réglages) → les mêmes maillages, à plat : [{ geo, mat, nom }] au repos du grand corps (os de heros.js), à ne pas modifier (pion-vetu.js les ramène sur le pion).
   Coiffe : posée d'un bloc sur l'os de la tête, son tour de tête (rayon .5 du catalogue) sur le front ; les lunettes, devant les yeux.
   Armure : le porteur invisible du catalogue (torse.js : taille y = .25, épaules y = .85) est redressé sur le torse du héros ; ses manches suivent les bras
   (épaule → coude → poignet) et chaque sommet est lié aux os du torse ou du bras, comme les tenues sculptées. Une capuche levée se porte rabattue.
   Chaque pièce est sculptée une fois par clé, plus lâche que son icône ; les armures sont partagées par tous les héros (geometry.userData.commune).
   accessoire(clé) → { ou, objet, lien } ou null : l'accessoire en un bloc, prêt à accrocher (objet : groupe rigide, son point d'attache à l'origine).
     ou : 'cou' (pend à la chaîne du cou ; lien : couleur de la chaîne, ou cordon), 'collier' (se passe au cou), 'poitrine' (épinglé), 'ceinture' (pend à la hanche).
   accroche(héros, 'poitrine' | 'ceinture' | 'devant', largeur) → { os, p, ry } : où l'épingler ou le pendre, au bord du corps (armure comprise), ou null si le corps manque là. */
import { THREE } from '../../socle/index.js';
import { GABARITS as GA, OBJETS as ARMURES } from '../../objets/familles/armures.js';
import { GABARITS as GC, OBJETS as CASQUES } from '../../objets/familles/coiffes-casques.js';
import { GABARITS as GK, OBJETS as COURONNES } from '../../objets/familles/coiffes-couronnes.js';
import { GABARITS as GB, OBJETS as BIJOUX } from '../../objets/familles/bijoux.js';
import { GABARITS as GO, OBJETS as DIVERS } from '../../objets/familles/objets.js';
import { deLaPlace, PORTS } from '../../objets/sets.js';
import { grossier, pas01 } from './sculpture.js';
import { C, SG, EG, PG, SD, ED, PD, NOMS, osTronc, osG, osD } from './heros.js'; // import croisé : ne s'en servir que dans les fonctions

export const EN3D = '3d:', de3d = cle => typeof cle === 'string' && cle.startsWith(EN3D) ? cle.slice(EN3D.length) : null;
const SH = deLaPlace('head'), SB = deLaPlace('body'), SF = deLaPlace('feet'); // pièces des sets à fichier unique (objets/sets.js)
const COIFFES3D = { ...CASQUES, ...COURONNES, ...SH.OBJETS }, GAB = { ...GA, ...GC, ...GK, ...GB, ...GO, ...SH.GABARITS, ...SB.GABARITS, ...SF.GABARITS }, CATALOGUE = { head: COIFFES3D, body: { ...ARMURES, ...SB.OBJETS }, feet: { ...BIJOUX, ...DIVERS, ...SF.OBJETS } }, GRAIN = { head: 1.5, body: 2, feet: 2 };
/* coiffes : échelle du catalogue, hauteur et recul du tour de tête au-dessus du centre du crâne, bascule vers l'arrière ; les lunettes se posent aux yeux */
const POSE = { casque: { s: .76, y: .12, z: -.02, rx: -.1 }, chapeau: { s: .76, y: .14, z: -.02, rx: -.12 }, etoffe: { s: .76, y: .13, z: -.02, rx: -.1 },
  couronne: { s: .74, y: .2, z: -.02, rx: -.12 }, diademe: { s: .74, y: .16, z: -.01, rx: -.12 }, feuillage: { s: .76, y: .18, z: -.02, rx: -.12 }, lunettes: { s: .7, oeil: true }, ...PORTS };
const K = .86, Y0 = 2.09 - .85 * K, KR = .95, OMBRE_NON = ['lumineux', 'spectre', 'verre'];

const drapeaux = { head: d => { const r = d.reglages || {}; return d.tete ? d.tete : d.gabarit === 'lunettes' ? { libre: true } : d.gabarit === 'casque' ? (r.forme === 'ferme' ? { cache: true } : r.forme === 'joues' || r.oreillettes ? { serre: true } : {}) : d.gabarit === 'etoffe' && r.forme === 'capuche' ? { cache: true } : {}; },
  body: (d, m) => ({ manches: !m.manches.length ? false : m.manches[0].L <= .46 ? 'courtes' : 'longues', long: Y0 + m.bas * K < 1 }) };
const entrees = {};
export function piece3d(place, k) {
  const d = k && place !== 'feet' && CATALOGUE[place]?.[k]; if (!d) return null;
  return entrees[place + k] ||= place === 'head' ? { d3: k, ...drapeaux.head(d) } : (() => { const m = maitre(place, k); return { d3: k, ...drapeaux.body(d, m), rentrer: a => (m.jupe ||= sousJupe(m.porte ||= enfiler(m)))(a) }; })();
}

/* --- la pièce sculptée une fois, à plat dans le repère du catalogue --- */
const maitres = {};
export function retourner(g) { // une pièce posée en miroir : les triangles changent de sens
  const I = g.index; if (I) { for (let i = 0; i < I.count; i += 3) { const a = I.getX(i + 1); I.setX(i + 1, I.getX(i + 2)); I.setX(i + 2, a); } return; }
  for (const A of Object.values(g.attributes)) for (let i = 0; i < A.count; i += 3) for (let c = 0; c < A.itemSize; c++) { const a = A.array[(i + 1) * A.itemSize + c]; A.array[(i + 1) * A.itemSize + c] = A.array[(i + 2) * A.itemSize + c]; A.array[(i + 2) * A.itemSize + c] = a; }
}
function maitre(place, k) {
  return maitres[place + k] ||= (() => {
    const d = CATALOGUE[place][k], r = { ...d.reglages, ...(place === 'feet' && PORT[d.gabarit]?.r) }; if (d.gabarit === 'cape' && (r.capuche ?? 'levee') === 'levee') r.capuche = 'rabattue';
    const g = grossier(GRAIN[place], () => GAB[d.gabarit](r)), L = []; g.updateMatrixWorld(true); let bas = 9;
    g.traverse(o => { if (!o.isMesh) return; const geo = o.geometry.clone().applyMatrix4(o.matrixWorld); if (o.matrixWorld.determinant() < 0) retourner(geo); geo.computeBoundingBox(); bas = Math.min(bas, geo.boundingBox.min.y); L.push({ geo, mat: o.material, nom: o.name }); });
    g.traverse(o => o.geometry?.dispose());
    return { d, L, manches: g.userData.manches || [], bas };
  })();
}
const lier = (geo, poids) => { const n = geo.attributes.position.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4); poids(I, W); geo.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); return geo; };

/* --- coiffe : d'un bloc sur l'os de la tête (personnage : grossie de coiffe autour du crâne, haussée de coiffeY comme les coiffes sculptées) --- */
function coiffer(m, { coiffe = 1, coiffeY = 0, oeil = null }) {
  const P = POSE[m.d.gabarit] || POSE.casque, M = new THREE.Matrix4(), T = new THREE.Matrix4(), tete = NOMS.indexOf('tete');
  if (P.oeil) { const o = oeil || { y: C[1] - .002, z: C[2] + .314 }; /* les yeux de l'aventurière */ M.makeTranslation(C[0], o.y, o.z + .03 - .5 * P.s * coiffe).multiply(T.makeScale(P.s * coiffe, P.s * coiffe, P.s * coiffe)); }
  else M.makeTranslation(C[0], C[1] + .06 + coiffeY, C[2]).multiply(T.makeScale(coiffe, coiffe, coiffe)).multiply(T.makeTranslation(0, P.y - .06, P.z)).multiply(T.makeRotationX(P.rx)).multiply(T.makeScale(P.s, P.s, P.s));
  return m.L.map(q => ({ ...q, geo: lier(q.geo.clone().applyMatrix4(M), (I, W) => { for (let i = 0; i < W.length; i += 4) { I[i] = tete; W[i] = 1; } }) }));
}

/* --- armure : redressée sur le torse, manches enfilées sur les bras --- */
const V = (...a) => new THREE.Vector3(...a);
function enfiler(m) {
  const bras = [[SG, EG, PG, osG], [SD, ED, PD, osD]].map(([A, B, P, os]) => { const a = V(...A), b = V(...B), d1 = b.clone().sub(a), d2 = V(...P).sub(b), l1 = d1.length(), l2 = d2.length(); return { a, b, d1: d1.normalize(), d2: d2.normalize(), l1, l2, os }; });
  const M = m.manches.map(q => { const s = q.P[0] > 0 ? bras[0] : bras[1], D = V(...q.D), cible = q.L <= .46 ? s.l1 * q.L / .42 : s.l1 + .72 * s.l2; return { ...s, P: q.P, D, L: q.L, r0: q.r0, r1: q.r1, ka: cible / q.L, q1: new THREE.Quaternion().setFromUnitVectors(D, s.d1), q2: new THREE.Quaternion().setFromUnitVectors(D, s.d2) }; });
  const r = V(), bA = V(), q = new THREE.Quaternion(); let qui = null;
  /* un point du porteur → le héros : sur le torse, ou le long d'un bras (arc de l'épaule au coude puis au poignet) ; rend la part qui suit le bras (qui : ce bras) */
  const vers = (x, y, z, o) => { let w = 0; qui = null;
    for (const s of M) { const t = (x - s.P[0]) * s.D.x + (y - s.P[1]) * s.D.y + (z - s.P[2]) * s.D.z; if (t < -.04 || t > s.L + .15) continue;
      r.set(x - s.P[0] - s.D.x * t, y - s.P[1] - s.D.y * t, z - s.P[2] - s.D.z * t); const rad = s.r0 + (s.r1 - s.r0) * Math.min(1, Math.max(0, t / s.L)), e = pas01(-.03, .1, t) * pas01(rad + .1, rad + .02, r.length()); if (e <= w) continue;
      const u = t * s.ka; q.copy(s.q1).slerp(s.q2, pas01(s.l1 - .07, s.l1 + .07, u)); r.applyQuaternion(q).multiplyScalar(KR);
      if (u < s.l1) bA.copy(s.a).addScaledVector(s.d1, u); else bA.copy(s.b).addScaledVector(s.d2, u - s.l1); bA.add(r); w = e; qui = s; }
    o.set(x * K, Y0 + y * K, z * K); if (w) o.lerp(bA, w); return w; };
  const p = V(), n = V(), c0 = V(), c1 = V(), c2 = V(), t0 = V(), e = .002, ix = Object.fromEntries(NOMS.map((n, i) => [n, i]));
  return m.L.map(Q => {
    const geo = Q.geo.clone(), P = geo.attributes.position, N = geo.attributes.normal, B = new Array(P.count), W = new Float32Array(P.count);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), w = vers(x, y, z, p), s = qui; W[i] = w; B[i] = s;
      if (w > 0 && N) { // normale : la déformation au voisinage du point
        vers(x + e, y, z, c0); vers(x - e, y, z, t0); c0.sub(t0); vers(x, y + e, z, c1); vers(x, y - e, z, t0); c1.sub(t0); vers(x, y, z + e, c2); vers(x, y, z - e, t0); c2.sub(t0);
        n.fromBufferAttribute(N, i); const nx = n.x, ny = n.y, nz = n.z; n.crossVectors(c1, c2).multiplyScalar(nx).add(t0.crossVectors(c2, c0).multiplyScalar(ny)).add(t0.crossVectors(c0, c1).multiplyScalar(nz)).normalize(); N.setXYZ(i, n.x, n.y, n.z);
      }
      P.setXYZ(i, p.x, p.y, p.z);
    }
    lier(geo, (I, Wt) => { for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), w = W[i], L = {}; const [a, b, k] = osTronc(x, y, z); L[a] = (L[a] || 0) + (1 - w) * (1 - k); L[b] = (L[b] || 0) + (1 - w) * k;
      if (w > 0) { const [c, d, j] = B[i].os(x, y, z); L[c] = (L[c] || 0) + w * (1 - j); L[d] = (L[d] || 0) + w * j; }
      const T = Object.entries(L).filter(([, v]) => v > 1e-4).sort((u, v) => v[1] - u[1]).slice(0, 4), S = T.reduce((s, [, v]) => s + v, 0); T.forEach(([o, v], j) => { I[i * 4 + j] = ix[o]; Wt[i * 4 + j] = v / S; }); } });
    geo.computeBoundingSphere(); geo.userData.commune = true; return { ...Q, geo };
  });
}

/* --- sous une jupe : ce qui dépasse de l'étoffe (jambes, poches de ceinture) y rentre. Le profil de l'armure est relevé par tranches (angle autour du corps × hauteur) :
   rayon le plus intérieur et bas de l'étoffe. Un point un peu au-delà est ramené vers l'axe du corps ; ce qui est loin dehors (les mains) ne bouge pas. --- */
function sousJupe(L) {
  const NA = 48, PY = .04, Y1 = 1.36, NY = Math.ceil(Y1 / PY), R = new Float32Array(NA * NY).fill(Infinity), bas = new Float32Array(NA).fill(Infinity), angle = (x, z) => ((Math.atan2(x, z) / (2 * Math.PI) + 1) * NA | 0) % NA;
  for (const q of L) { const P = q.geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = Math.hypot(x, z); if (y > Y1 || r > .75) continue; const a = angle(x, z), j = Math.max(0, y / PY | 0); if (y < bas[a]) bas[a] = y; if (r < R[a * NY + j]) R[a * NY + j] = r; } }
  const rayon = (a, j) => { let m = Infinity; for (let da = -1; da <= 1; da++) for (let dj = -1; dj <= 1; dj++) { const b = (a + da + NA) % NA, i = j + dj; if (i >= 0 && i < NY) m = Math.min(m, R[b * NY + i]); } return m; };
  const faits = new WeakMap();
  return A => { let B = faits.get(A); if (B) return B; B = A.clone(); faits.set(A, B);
    for (let i = 0; i < B.count; i++) { const x = B.getX(i), y = B.getY(i), z = B.getZ(i); if (y > Y1 || y < 0) continue; const a = angle(x, z), Rm = rayon(a, y / PY | 0) - .03, r = Math.hypot(x, z); if (!(r > Rm) || !Number.isFinite(Rm)) continue;
      const k = pas01(bas[a], bas[a] + .1, y) * pas01(Rm + .17, Rm + .1, r) * (1 - pas01(1.28, Y1, y)); if (k > 0) { const s = 1 + (Rm / r - 1) * k; B.setXYZ(i, x * s, y, z * s); } }
    return B; };
}

/* --- accessoires : où le héros le porte (ou, par défaut à la ceinture), tourné d'abord (rx, rz), sa plus grande dimension (T), ses réglages de port (r : sans sa chaîne, livre fermé) --- */
const PORT = { amulette: { ou: 'cou', r: { chaine: false } }, talisman: { ou: 'cou', r: { attache: 'aucune' } }, medaillon: { ou: 'cou', r: { attache: 'aucune' } }, anneau: { ou: 'cou', rz: Math.PI, rx: -.5, T: .24 }, // l'anneau, enfilé sur la chaîne
  medaille: { ou: 'poitrine', T: .34 }, broche: { ou: 'poitrine', T: .15, centre: true }, collier: { ou: 'collier', T: .44, propre: true },
  besace: { T: .4, r: { bandouliere: false } }, livre: { T: .34, r: { forme: 'ferme', ouverture: 0 } }, parchemin: { rz: Math.PI / 2, T: .36 }, loupe: { rz: Math.PI, T: .36 }, miroirMain: { rz: Math.PI, T: .36 }, compas: { T: .34 },
  boussole: { rx: Math.PI / 2, T: .26 }, sceau: { T: .32 }, cadenas: { T: .26 }, conque: { T: .32 }, corneAbondance: { T: .38 }, portebonheur: { T: .34 }, ...PORTS };
const LANIERE = new THREE.MeshStandardMaterial({ color: '#3b2414', roughness: .8 }), BOUCLE = new THREE.MeshStandardMaterial({ color: '#d9a84e', metalness: .9, roughness: .35 });
/* la chaîne du cou prend la couleur du métal du bijou ; un bijou sur cordon (médaillon, talisman) le garde */
const lienDe = (g, r) => g === 'medaillon' ? (r.attache === 'chaine' ? { couleur: r.couleur || '#d9a84e' } : { cordon: true, couleur: r.lien || '#7a4a26' })
  : g === 'talisman' && r.attache === 'cordon' ? { cordon: true, couleur: r.lien || '#7a1a1a' } : { couleur: r.couleur || r.cadre || '#d9a84e' };
const portes = {};
export function accessoire(k) {
  const d = k && CATALOGUE.feet[k]; if (!d) return null;
  return portes[k] ||= (() => {
    const P = PORT[d.gabarit] || {}, m = maitre('feet', k), objet = new THREE.Group(), t = new THREE.Group(), o = new THREE.Group(); objet.add(t); t.add(o);
    for (const q of m.L) { const x = new THREE.Mesh(q.geo, q.mat); x.name = q.nom; x.castShadow = x.receiveShadow = !OMBRE_NON.includes(q.nom); o.add(x); }
    o.rotation.set(P.rx || 0, 0, P.rz || 0); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), e = b.getSize(V()), s = (P.T || .42) / Math.max(e.x, e.y, e.z), ou = P.ou || 'ceinture';
    /* point d'attache : en haut au milieu, contre le corps (la broche : en son centre ; le collier : le bas de son U, devant) */
    if (!P.propre) o.position.set(-(b.min.x + b.max.x) / 2, -(P.centre ? (b.min.y + b.max.y) / 2 : b.max.y), -b.min.z); t.scale.setScalar(s);
    if (ou === 'ceinture') { // pendu à la ceinture par une lanière de cuir et un anneau
      const l = new THREE.Mesh(new THREE.BoxGeometry(.034, .15, .012), LANIERE), a = new THREE.Mesh(new THREE.TorusGeometry(.022, .006, 6, 16), BOUCLE); l.position.set(0, .06, .006); a.position.set(0, -.005, .014); l.castShadow = a.castShadow = true; objet.add(l, a); }
    return { ou, objet, lien: lienDe(d.gabarit, d.reglages || {}), l: e.x * s };
  })();
}
/* --- le bord du corps : saillie la plus forte du héros dans la direction a (0 = devant, + vers sa gauche), entre les hauteurs y0 et y1, à ± ouv près ;
   au repos, maillages visibles, sans les bras ni ce qui est accroché au corps (userData.horsCorps) --- */
function bord(h, a, y0, y1, ouv = .38) {
  const sx = Math.sin(a), cz = Math.cos(a), tg = Math.tan(ouv), bras = new Set([h.os.brasG, h.os.brasD]), iB = new Set(NOMS.flatMap((n, i) => /^(bras|avant|main)/.test(n) ? [i] : [])), M = new THREE.Matrix4(), I = new THREE.Matrix4(), p = V(); let r = -1;
  h.groupe.updateMatrixWorld(true); I.copy(h.groupe.matrixWorld).invert();
  const voir = o => { if (!o.visible || o.userData.horsCorps || bras.has(o)) return;
    if (o.isMesh && o.material?.blending !== THREE.AdditiveBlending) { const P = o.geometry.attributes.position, SI = o.isSkinnedMesh && o.geometry.attributes.skinIndex, SW = SI && o.geometry.attributes.skinWeight; if (!o.isSkinnedMesh) M.multiplyMatrices(I, o.matrixWorld);
      for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); if (!o.isSkinnedMesh) p.applyMatrix4(M); if (p.y < y0 || p.y > y1) continue; const d = p.x * sx + p.z * cz; if (d <= r || Math.abs(p.x * cz - p.z * sx) > d * tg) continue;
        if (SI) { let w = 0; for (let j = 0; j < 4; j++) if (iB.has(SI.getComponent(i, j))) w += SW.getComponent(i, j); if (w > .5) continue; } r = d; } }
    for (const c of o.children) voir(c); };
  voir(h.groupe); return r;
}
export const BORDS = { ceinture: { a: .78, y0: 1.14, y1: 1.47, y: 1.43, os: 'bassin', ry: .45 }, poitrine: { a: .42, y0: 1.88, y1: 1.99, y: 1.97, os: 'torse', ry: .28 }, devant: { a: 0, y0: 1.78, y1: 1.95, y: 1.865, os: 'torse', ry: 0 } }; // devant : là où pend la chaîne du cou
export function accroche(h, ou, l = 0) {
  const B = BORDS[ou], r = bord(h, B.a, B.y0, B.y1); if (!(r > .08)) return null;
  const o = V().setFromMatrixPosition(h.S.boneInverses[NOMS.indexOf(B.os)].clone().invert()), e = r + .015 + l / 2 * Math.sin(B.a - B.ry); // le bord intérieur, tourné vers le ventre, ne doit pas y entrer
  return { os: B.os, p: V(Math.sin(B.a) * e, B.y, Math.cos(B.a) * e).sub(o), ry: B.ry };
}

export const enGrand = (place, k, reglages = {}) => { const m = maitre(place, k); return place === 'body' ? (m.porte ||= enfiler(m)) : coiffer(m, reglages); };
export function revetir(place, k, S, reglages = {}) {
  const G = new THREE.Group(), L = enGrand(place, k, reglages);
  for (const q of L) { const o = new THREE.SkinnedMesh(q.geo, q.mat); o.bind(S, new THREE.Matrix4()); o.frustumCulled = false; o.name = q.nom; o.castShadow = o.receiveShadow = !OMBRE_NON.includes(q.nom); G.add(o); }
  return G;
}
