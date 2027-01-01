/* OUTILS DES INGRÉDIENTS « FLORE ET LIQUIDES » (famille ingredients-flore) : pièces et matières partagées par les gabarits ing*.js de la famille.
   Ce n'est pas un gabarit (rien à déclarer dans GABARITS) : seulement des briques.
   camera(vue)                     repère de la photo (droite, haut, vers l'objectif) et direction de la lampe principale, pour peindre reflets et caustiques
   brin(pts, l, { face, pli, n, couleur(t, v) })     ruban effilé qui suit une courbe : brin d'herbe, sépale, pétale étroit ; dégradé par sommet
   feuille(L, { forme, base, bord, pli, courbe, onde, coupe })   feuille polaire (pétiole à l'origine, pointe vers +y, face +z) avec aPl : matière matFeuille
   repere(o, y, z) / poserSur(geo, o, y, z)   repère (et pose) d'une géométrie dont +y est la pointe et +z la face ; versY(d) : angles du kit pour coucher +y sur d
   croissant(r, e)                contour plat d'un croissant de lune
   goutte(R, { bas, couleur, clair, fonce, vue, matrice })      goutte posée (calotte de sphère), couleurs de verre peintes : bord sombre, caustique claire
   motte(R, H, { terre, mousse, part })    motte de terre bosselée, coiffée de mousse (sculptée)
   etincelle(k, c, s, [x, y, z], vue)      étoile à quatre branches lumineuse tournée vers l'objectif
   Matières locales (MeshPhysicalMaterial, une instance par réglage) : matVeg, matFeuille, matLueur(f), matVerreGoutte(op), matLuisant, matMat, matCire, matMiel ;
   reflet(m, k) : atténue le reflet blanc de la pièce virtuelle de la vitrine (couleurs franches sur les surfaces lisses). */
import { THREE, enrichir } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { mele, rgb, pas01, sculpte, oeuf, bruit3, finesse } from '../../menus/inventaire/sculpture.js';

export const TAU = Math.PI * 2, rad = THREE.MathUtils.degToRad;
const cache = {}, une = (cle, f) => cache[cle] ||= f();

/* Repère de la photo pour une vue { az, el } (degrés, comme la vitrine) : vecteurs unitaires du monde. lampe : d'où vient la lumière chaude. */
export function camera({ az = 20, el = 24 } = {}) {
  const a = rad(az), e = rad(el), vers = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
  const droite = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), haut = new THREE.Vector3().crossVectors(vers, droite).normalize();
  const lampe = new THREE.Vector3().addScaledVector(droite, -1.1).addScaledVector(haut, 1.5).addScaledVector(vers, .9).normalize();
  return { vers, droite, haut, lampe, ry: a, rx: -e };
}

// ---------- matières ----------
/* La vitrine éclaire aussi par une pièce virtuelle (scene.environment) dont l'intensité écrase celle des matières : sur une surface lisse,
   son reflet blanc délave la couleur (pastel). reflet(m, k) multiplie ce reflet de la pièce par k (la lampe garde son point de lumière net). */
export function reflet(m, k = .5) {
  const f = m.onBeforeCompile, c = m.customProgramCacheKey(), K = k.toFixed(3);
  m.onBeforeCompile = (s, r) => { f.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\nradiance*=${K};\n#ifdef USE_CLEARCOAT\nclearcoatRadiance*=${K};\n#endif`); };
  m.customProgramCacheKey = () => `${c}|reflet${K}`; return m;
}
const physique = (o, cle, emission = '', extra = {}) => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, ...o }), { cle, emission, ...extra });
// végétal (brins) : cire légère, un peu de jour qui traverse (émission de sa propre couleur), double face
export const matVeg = () => une('veg', () => reflet(physique({ roughness: .55, clearcoat: .15, clearcoatRoughness: .2, side: THREE.DoubleSide }, 'ingf-veg', 'totalEmissiveRadiance+=diffuseColor.rgb*.06;'), .5));
// qui luit de sa couleur (champignons, filaments, sépales) ; f : part de la couleur rendue en lumière propre
export const matLueur = (f = .3, { dbl = false, cc = .4, rug = .25, k = .45 } = {}) => une(`lueur${f}|${dbl}|${cc}|${rug}|${k}`, () => reflet(physique({ roughness: rug, clearcoat: cc, clearcoatRoughness: .1, side: dbl ? THREE.DoubleSide : THREE.FrontSide }, `ingf-lueur${f}`, `totalEmissiveRadiance+=diffuseColor.rgb*${f.toFixed(3)};`), k));
// liquide de goutte : très lisse, vernis net (point de lumière de la lampe), un peu de lumière propre ; op < 1 : coque de verre transparente
export const matVerreGoutte = (op = 1, f = .18, k = .35) => une(`goutte${op}|${f}|${k}`, () => reflet(physique({ roughness: .06, clearcoat: 1, clearcoatRoughness: .02, transparent: op < 1, opacity: op, depthWrite: op >= 1 }, `ingf-goutte${f}`, `totalEmissiveRadiance+=diffuseColor.rgb*${f.toFixed(3)};`), k));
// lisse et luisant, sans lumière propre (baies, mûre, bulles)
export const matLuisant = (k = .45, o = {}) => une(`luisant${k}${JSON.stringify(o)}`, () => reflet(physique({ roughness: .15, clearcoat: 1, clearcoatRoughness: .04, ...o }, 'ingf-luisant'), k));
// mat : terre, mousse, sable (aucun vernis)
export const matMat = (r = .95) => une('mat' + r, () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: 0 }));
// cire d'abeille : satinée, un peu de lumière qui la traverse
export const matCire = () => une('cire', () => reflet(physique({ roughness: .5, clearcoat: .2, clearcoatRoughness: .25 }, 'ingf-cire', 'totalEmissiveRadiance+=diffuseColor.rgb*.08;'), .45));
// miel : nappé épais et brillant, la lumière s'y attarde (ambre qui luit un peu)
export const matMiel = () => une('miel', () => reflet(physique({ roughness: .1, clearcoat: 1, clearcoatRoughness: .03 }, 'ingf-miel', 'totalEmissiveRadiance+=diffuseColor.rgb*.22;'), .35));
/* feuille nervurée : nervure centrale claire, nervures secondaires en chevrons, bord plus sombre (il lui faut aPl, que donne feuille()) */
export const matFeuille = () => une('feuille', () => reflet(physique({ roughness: .5, clearcoat: .3, clearcoatRoughness: .15, side: THREE.DoubleSide }, 'ingf-feuille', 'totalEmissiveRadiance+=diffuseColor.rgb*.07;', {
  teteV: 'attribute vec4 aPl;varying vec4 vPl;', sommet: 'vPl=aPl;', tete: 'varying vec4 vPl;',
  couleur: '{vec4 q=vPl;float px=length(fwidth(q.xy)),w=.016*(1.-.6*q.y)+px*.8,mv=1.-smoothstep(w*.4,w,abs(q.x));float s=abs(fract((q.y-abs(q.x)*1.1)*6.)-.5),sv=(1.-smoothstep(.03,.07+px*6.,s))*step(.02,abs(q.x))*smoothstep(.0,.15,q.y)*(1.-smoothstep(.75,.95,q.z));vec3 c=diffuseColor.rgb;c=mix(c,c*vec3(1.35,1.3,.85)+vec3(.03,.04,0.),max(mv,sv*.55));c*=mix(1.,.78,smoothstep(.85,1.,q.z));diffuseColor.rgb=c;}' }), .5));
export { matiere } from '../matieres.js';

export const maille = (m, geo, ombre = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = ombre; o.receiveShadow = true; return o; };

// ---------- géométries ----------
// grille (n+1) × (m+1) : f(i/n, j/m) → [position, couleur, aPl?] ; indexée, normales calculées
export function grille(n, m, f) {
  n = finesse(n); m = finesse(m); // plus lâche dans grossier() : au laboratoire, l'ingrédient est vu de plus loin que son icône
  const P = [], C = [], A = [], I = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [p, c, a] = f(i / n, j / m); P.push(p[0], p[1], p[2]); C.push(c[0], c[1], c[2]); A.push(...(a || [0, 0, 0, 0])); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aPl', new THREE.Float32BufferAttribute(A, 4));
  g.setIndex(I); g.computeVertexNormals(); return g;
}

/* Ruban effilé le long de pts : largeur l au pied, pointe fine ; face : direction vers laquelle regarde le plat du ruban ;
   pli : creux en V (fraction de la largeur) ; couleur(t, v) → [r, g, b] (t le long, v en travers -1…1) ; forme(t) : profil de largeur 0…1 */
export function brin(pts, l, { face = [0, 0, 1], pli = .25, n = 20, couleur = () => [1, 1, 1], forme = t => Math.min(1, (1 - t) * 1.6) ** .9 * (.75 + .25 * Math.sin(Math.PI * Math.min(1, t * 2 + .5))) } = {}) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), F = new THREE.Vector3(...face).normalize(), P = new THREE.Vector3(), T = new THREE.Vector3(), S = new THREE.Vector3(), N = new THREE.Vector3();
  return grille(n, 4, (t, u) => {
    cu.getPointAt(t, P); cu.getTangentAt(t, T); S.crossVectors(T, F); if (S.lengthSq() < 1e-6) S.set(1, 0, 0); S.normalize(); N.crossVectors(S, T).normalize();
    const v = u * 2 - 1, w = l * .5 * forme(t), d = pli * w * (1 - Math.abs(v));
    return [[P.x + S.x * v * w - N.x * d, P.y + S.y * v * w - N.y * d, P.z + S.z * v * w - N.z * d], couleur(t, v), [v * w, t, t, v]];
  });
}

/* Feuilles polaires (comme garnitures.feuilleGeo, avec des formes en plus) : R(a) = rayon du bord dans la direction a (0 = vers la pointe). */
const ovale = (b2, p) => a => { const c = Math.cos(a), s = Math.sin(a); return c <= 0 ? 0 : Math.pow(4 * c / (s * s / b2 + 4 * c * c), p); };
export const FORMES = {
  laurier: ovale(.07, 1.15),     // lancéolée
  large: ovale(.13, 1.05),       // ovale pointue (feuille de ronce, de rosée)
  ronde: ovale(.2, .85),         // cotylédon, feuille de jeune pousse
  petale: ovale(.1, 1.3),        // pétale de lotus, pointu
  coeur: a => { const x = Math.abs(a); return .5 + .5 * Math.cos(x * .9) ** 1.2 - .22 * Math.exp(-(((x - Math.PI) / .5) ** 2)); },
};
export function feuille(L, { forme = 'large', base, bord, pli = .22, courbe = .25, onde = .02, coupe = 0, n = 8, m = 72 } = {}) {
  const R = typeof forme === 'function' ? forme : FORMES[forme];
  return grille(n, m, (r, u) => {
    const a = (u * 2 - 1) * Math.PI, rr = r * R(a), X = Math.sin(a) * rr, Y = Math.cos(a) * rr;
    const z = pli * Math.abs(X) - courbe * Y * Y + onde * Math.sin(a * 9) * r * r + coupe * r * r;
    return [[X * L, Y * L, z * L], mele(base, bord, .75 * r * r), [X, Y, r, a]];
  });
}
/* Repère dont +y suit y (la pointe) et +z suit z (la face, réorthonormée), origine o. poserSur(geo, o, y, z) : y pose la géométrie (rendue). */
export function repere(o, y, z) {
  const Y = new THREE.Vector3(...y).normalize(), Z0 = new THREE.Vector3(...z), X = new THREE.Vector3().crossVectors(Y, Z0).normalize(), Z = new THREE.Vector3().crossVectors(X, Y).normalize();
  return new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(o[0], o[1], o[2]);
}
export const poserSur = (geo, o, y, z) => geo.applyMatrix4(repere(o, y, z));
/* Angles du kit (k.pousse(x, y, z, ry, s, rx)) qui couchent +y le long de d */
export const versY = d => { const l = Math.hypot(...d); return { ry: Math.atan2(d[0], d[2]), rx: Math.acos(Math.max(-1, Math.min(1, d[1] / l))) }; };
/* Croissant de lune (contour plat) : disque de rayon r rogné par un disque décalé de e·r vers +x */
export function croissant(r, e = .45, n = 40) {
  const R2 = r * .86, cx = e * r, dedans2 = (x, y) => (x - cx) ** 2 + y * y < R2 * R2, pts = [];
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r; if (!dedans2(x, y)) pts.push([x, y, a]); }
  pts.sort((p, q) => p[2] - q[2]);   // de haut en bas par la gauche
  const out = pts.map(p => [p[0], p[1]]), y0 = out[0][1], y1 = out.at(-1)[1], b = [];
  for (let i = 1; i < n; i++) { const y = y1 + (y0 - y1) * i / n, x = cx - Math.sqrt(Math.max(0, R2 * R2 - y * y)); b.push([x, y]); }
  return [...out, ...b];
}
/* Goutte posée : calotte de sphère (rayon R, bas = part sous l'équateur qui reste, 0…1), couleur peinte comme un verre d'eau :
   sombre au bord et du côté de la lampe, caustique claire à l'opposé de la lampe, à l'intérieur. M : matrice de pose (la goutte est faite sur y = 0). */
export function goutte(R, { bas = .55, couleur = '#5a78ff', clair = '#cfe0ff', fonce = '#1a2a8a', vue, M = null, n = 72, etire = 1 } = {}) {
  n = finesse(n); const m = finesse(32);
  const { lampe, vers } = camera(vue), C = rgb(couleur), K = rgb(clair), D = rgb(fonce), a0 = -Math.asin(bas), pts = [new THREE.Vector2(.0001, 0)];
  for (let i = 0; i <= m; i++) { const f = a0 + (Math.PI / 2 - a0) * i / m; pts.push(new THREE.Vector2(Math.max(.0001, R * Math.cos(f)), (R * Math.sin(f) + R * bas) * etire)); }
  const g = new THREE.LatheGeometry(pts, n);   // normales lisses du tour (ne pas les recalculer : facettes)
  const P = g.attributes.position, Nn = g.attributes.normal, col = [], nv = new THREE.Vector3(), L = lampe.clone(), V = vers.clone();
  if (M) { const inv = new THREE.Matrix3().getNormalMatrix(M).invert(); L.applyMatrix3(inv).normalize(); V.applyMatrix3(inv).normalize(); }  // directions dans le repère de la goutte
  for (let i = 0; i < P.count; i++) {
    nv.fromBufferAttribute(Nn, i);
    const bord = 1 - Math.abs(nv.dot(V)), cote = nv.dot(L), caus = pas01(-.1, -.85, cote) * pas01(.2, .9, 1 - Math.abs(nv.y) * .6);
    let c = mele(C, D, .55 * pas01(.35, .95, bord) + .35 * pas01(.2, .9, cote));
    c = mele(c, K, .85 * caus);
    col.push(...c);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  if (M) g.applyMatrix4(M);
  return g;
}

/* Motte de terre bosselée (rayon R, hauteur H, posée sur y = 0), le dessus coiffé de mousse (part : hauteur relative où la mousse commence). */
export function motte(R, H, { terre = '#5a3a20', mousse = null, part = .55, graine = 1, pas = .004 } = {}) {
  const T = rgb(terre), M = mousse ? rgb(mousse) : null;
  const f = (x, y, z) => oeuf(x, y - H * .45, z, R, H * .55, R) - .012 * bruit3(x * 30 + graine, y * 30, z * 30) - .006 * bruit3(x * 70, y * 70 + graine, z * 70);
  const couleur = (x, y, z) => { const b = bruit3(x * 60 + graine, y * 60, z * 60); let c = mele(T, [T[0] * 1.5, T[1] * 1.45, T[2] * 1.35], .5 * b); if (M) c = mele(c, mele(M, [M[0] * 1.4, M[1] * 1.35, M[2] * 1.1], b), pas01(H * part, H * (part + .18), y + .02 * b)); return c; };
  return sculpte(f, [-R - .02, -.005, -R - .02, R + .02, H + .02, R + .02], pas, { couleur, ombre: .5 });
}

/* Étincelle : étoile lumineuse à quatre branches, tournée vers l'objectif. */
export function etincelle(k, c, s, [x, y, z], vue, rz = 0) {
  const { ry, rx } = camera(vue);
  k.pousse(x, y, z, ry, 1, rx, rz); k.plaque('lumineux', c, etoile(s, s * .2, 4), .003, 0, 0, 0); k.tire();
}
