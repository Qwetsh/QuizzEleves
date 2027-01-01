/* INGRÉDIENTS ET POTIONS EN VRAI VOLUME au laboratoire : les modèles qui ont servi à peindre leurs icônes (objets/familles), sculptés plus lâche.
   nomModele(cle) → nom du modèle d'un objet du jeu, ou null (image choisie à la main dans l'éditeur, objet inconnu) : la scène montre alors son image.
   modele(cle, taille) → groupe centré sur l'origine, sa plus grande dimension à `taille` ; null sans modèle.
     userData.corps : à faire tourner sur lui-même. Formes et matières sont partagées : ne rien y détruire.
   enCoupelle(cle) → le même à la taille d'une coupelle ; userData.y : hauteur de son centre quand il repose au fond, ou sur le rebord s'il est large.
   preparer(equipes) : génératrice ; sculpte d'avance ce que les équipes ont dans leur sac et rend le groupe caché qui fait compiler toutes les matières.
   Chaque modèle est tourné pour montrer la même face que son icône (reflets et caustiques y sont peints pour cet angle). */
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { THREE, MODE } from '../../socle/index.js';
import { memoire, oublier } from '../../socle/memoire.js';
import { ITEMS } from '../../../data/items';
import { assembler } from '../../objets/assembler.js';
import * as flore from '../../objets/familles/ingredients-flore.js';
import * as mineraux from '../../objets/familles/ingredients-mineraux.js';
import * as potions from '../../objets/familles/potions.js';
import { grossier, pas01 } from '../inventaire/sculpture.js';
import { creux } from './labo.js';

const { OBJETS3D, fabriquer } = assembler({ flore, mineraux, potions });
const INGREDIENTS = [...Object.keys(flore.OBJETS), ...Object.keys(mineraux.OBJETS)];

export function nomModele(cle) {
  const img = ITEMS[cle]?.img, nom = img?.startsWith('obj3d-') ? img.slice(6) : !img || img.startsWith('alc-') ? cle : null; // alc- : les anciennes images peintes des mêmes objets
  return nom && OBJETS3D[nom] ? nom : null;
}

/* --- lumière : le laboratoire est sombre et n'a pas de ciel à refléter ; un petit studio (grande fenêtre chaude en haut à gauche, lune derrière) éclaire ces objets-là seulement --- */
let ciel = null; oublier(() => { ciel = null; });
function studio() {
  const L = 64, H = 32, D = new Uint16Array(L * H * 4), h = THREE.DataUtils.toHalfFloat, v = new THREE.Vector3();
  const T = [[[-.6, .62, .55], .62, .9, [7.5, 6.6, 5.4]], [[.75, .35, .6], .8, .97, [3.2, 2.9, 2.8]], [[.45, .3, -.85], .78, .97, [2.2, 2.6, 5]], [[0, .05, 1], .2, 1, [.5, .47, .45]]].map(([d, a, b, c]) => [new THREE.Vector3(...d).normalize(), a, b, c]);
  for (let j = 0; j < H; j++) for (let i = 0; i < L; i++) {
    const a = ((i + .5) / L - .5) * 2 * Math.PI, b = ((j + .5) / H - .5) * Math.PI; v.set(Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)); const m = v.y < 0 ? [.34, .26, .3] : [.5 + .2 * v.y, .44 + .2 * v.y, .52 + .22 * v.y];
    for (const [d, p, q, c] of T) { const k = Math.min(1, Math.max(0, (v.dot(d) - p) / (q - p))), e = k * k * (3 - 2 * k); for (let w = 0; w < 3; w++) m[w] += c[w] * e; }
    const o = (i + j * L) * 4; for (let w = 0; w < 3; w++) D[o + w] = h(m[w]); D[o + 3] = h(1);
  }
  const t = new THREE.DataTexture(D, L, H, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}
const REFLETS = .7, CLARTE = .6, habits = new Map(); oublier(() => habits.clear());
/* La matière du catalogue sert aussi ailleurs (héros, pions) : le laboratoire en prend une copie, qui reflète son studio. */
function habiller(m) {
  if (!m.isMeshStandardMaterial) return m;
  let c = habits.get(m); if (!c) { habits.set(m, c = m.clone()); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.envMap = ciel ||= studio(); c.envMapIntensity = REFLETS * m.envMapIntensity; c.color.multiplyScalar(m.transparent ? .22 : CLARTE); // les lampes du lieu sont plus fortes que celles de la vitrine : sans CLARTE, les couleurs claires tournent au blanc
    if (c.sheen) c.sheen *= .3; if (c.side === THREE.DoubleSide) c.side = THREE.FrontSide; } // voir adosser()
  return c;
}
/* Une feuille, une plume : une seule épaisseur, visible des deux côtés. L'ombrage de contact du rendu ne voit que les faces tournées vers nous : vu de dos, le décor de derrière s'y imprimerait. On leur donne un vrai dos. */
const CLOSES = ['aileIng']; // déjà en volume
function adosser(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, R = new THREE.BufferGeometry();
  for (const [nom, a] of Object.entries(g.attributes)) { const t = a.itemSize, A = new a.array.constructor(a.array.length * 2), sens = nom === 'normal' ? -1 : 1; A.set(a.array); for (let i = 0; i < n; i++) for (let c = 0; c < t; c++) A[(n + i) * t + c] = sens * a.array[(i - i % 3 + 2 - i % 3) * t + c]; R.setAttribute(nom, new THREE.BufferAttribute(A, t, a.normalized)); }
  g.dispose(); if (g !== geo) geo.dispose(); return R;
}

/* --- les maîtres : chaque modèle fabriqué une fois, ses morceaux fusionnés par matière --- */
const maitres = memoire({}), GRAINS = { vifArgent: 1.25 }; // coquille mince : sculptée plus lâche, elle se troue
function maitre(nom) {
  return maitres[nom] ||= (() => {
    const d = OBJETS3D[nom], g = grossier(GRAINS[nom] || (MODE.leger ? 3 : 2), () => fabriquer(nom)), P = new THREE.Group(), lots = new Map(); P.add(g); P.rotation.y = -(d.vue?.az || 0) * Math.PI / 180; P.updateMatrixWorld(true);
    g.traverse(o => {
      if (!o.isMesh) return; let geo = o.geometry.clone().applyMatrix4(o.matrixWorld); if (o.material.side === THREE.DoubleSide && !CLOSES.includes(o.name)) geo = adosser(geo); const cle = [o.material.uuid, o.renderOrder, o.castShadow, !!geo.index, Object.keys(geo.attributes).sort()].join();
      if (!lots.has(cle)) lots.set(cle, { mat: habiller(o.material), ordre: o.renderOrder, ombre: o.castShadow, mince: o.material.side === THREE.DoubleSide, nom: o.name, L: [] }); lots.get(cle).L.push(geo);
    });
    g.traverse(o => o.geometry?.dispose());
    const B = new THREE.Box3(), R = [...lots.values()].map(({ L, ...q }) => { const geo = L.length > 1 ? mergeGeometries(L) : L[0]; if (L.length > 1) L.forEach(x => x.dispose()); geo.userData.commune = true; geo.computeBoundingBox(); geo.computeBoundingSphere(); if (!q.mat.isMeshBasicMaterial) B.union(geo.boundingBox); return { ...q, geo }; }); // les étincelles autour ne comptent pas dans la taille
    return { lots: R, centre: B.getCenter(new THREE.Vector3()), dim: B.getSize(new THREE.Vector3()) };
  })();
}
function monter({ lots }) {
  const g = new THREE.Group();
  for (const q of lots) { const o = new THREE.Mesh(q.geo, q.mat); o.name = q.nom; o.renderOrder = q.ordre; o.castShadow = q.ombre && !q.mat.transparent; o.receiveShadow = !q.mat.isMeshBasicMaterial && !q.mince; if (q.mat.transparent || q.mat.isMeshBasicMaterial) o.userData.menu = true; g.add(o); }
  return g;
}
export function modele(cle, taille = 1) {
  const nom = nomModele(cle); if (!nom) return null;
  const m = maitre(nom), { x, y, z } = m.dim, s = taille / Math.max(x, y, z * .8), G = new THREE.Group(), corps = new THREE.Group(), g = monter(m);
  g.scale.setScalar(s); g.position.copy(m.centre).multiplyScalar(-s); corps.add(g); G.add(corps); G.userData.corps = corps; return G;
}
/* Dans la coupelle : le pied au-dessus du creux (une plume penchée, une brindille y tombent), puis descendu jusqu'à toucher le laiton. */
const DANS = .86;
function poserAuCreux(m) {
  if (m.coupelle) return m.coupelle; const { x, y, z } = m.dim, s = DANS / Math.max(x, y, z * .8), c = m.centre, y0 = c.y - y * .5, L = m.lots.filter(q => !q.mat.isMeshBasicMaterial).map(q => q.geo.attributes.position); let n = 0, px = 0, pz = 0;
  for (const P of L) for (let i = 0; i < P.count; i++) if (P.getY(i) < y0 + y * .12) { px += P.getX(i); pz += P.getZ(i); n++; }
  const debout = pas01(.75, .95, y / Math.max(x, z)), recule = v => Math.max(-.13, Math.min(.13, -s * .7 * debout * v)), dx = recule(px / n - c.x), dz = recule(pz / n - c.z); let h = -9; // couché (os, feuille) : centré sur la coupelle
  for (const P of L) for (let i = 0; i < P.count; i++) h = Math.max(h, creux(Math.hypot((P.getX(i) - c.x) * s + dx, (P.getZ(i) - c.z) * s + dz)) - (P.getY(i) - c.y) * s);
  return m.coupelle = { dx, dz, y: h };
}
export function enCoupelle(cle) {
  const o = modele(cle, DANS); if (!o) return null; const q = poserAuCreux(maitre(nomModele(cle))), g = o.userData.corps.children[0];
  g.position.x += q.dx; g.position.z += q.dz; o.userData.y = q.y; return o;
}

/* --- d'avance : à elles trois, ces potions portent toutes les matières des 120 flacons (vérifié par les tests) --- */
export const TEMOINS = ['potion-arcane-neutre', 'potion-butin-ombre', 'potion-avare-suie'];
export function* preparer(equipes = []) {
  const reserve = new THREE.Group(), vues = new Set(), grain = new THREE.BufferGeometry(); reserve.visible = false;
  for (const a of ['position', 'normal', 'color']) grain.setAttribute(a, new THREE.Float32BufferAttribute(new Float32Array(9), 3)); grain.setAttribute('aPl', new THREE.Float32BufferAttribute(new Float32Array(12), 4));
  const montrer = (nom) => { for (const q of maitre(nom).lots) if (!vues.has(q.mat)) { vues.add(q.mat); const o = new THREE.Mesh(grain, q.mat); o.receiveShadow = true; reserve.add(o); } };
  const sac = new Set((equipes || []).flatMap(t => t?.bag || []).map(c => (typeof c === 'string' ? c : c?.key)));
  for (const nom of TEMOINS) { montrer(nom); yield; } for (const nom of INGREDIENTS) if (sac.has(nom)) { montrer(nom); yield; }
  return reserve;
}
