/* MATIÈRES DES OBJETS : celles du monde (socle/matieres.js) réglées pour être vues de près, plus le cuir, l'or poli, les gemmes et le miroir.
   Toutes sont colorées par sommet : la couleur vient du modèle, la matière ne donne que le grain et l'éclat.
   monter(kit) : le groupe du kit, chaque lot recevant la matière de son nom. piece(nom, geo) : un maillage sculpté. */
import { THREE, mat, matUnique, enrichir } from '../socle/index.js';

const cache = {};
const FABRIQUES = {
  // cuir patiné : grain fin, plis larges, un vernis léger qui accroche la lampe
  cuir: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .6, clearcoat: .22, clearcoatRoughness: .5 }), { cle: 'o-cuir',
    couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),g=fb3(p*4.),f=vn3(p*70.)*loinPx(px,70.);gH=.35*g+.3*f;diffuseColor.rgb*=.93+.12*g-.05*f;}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.004,faceDirection);' }),
  or: () => matUnique('lisse', { metalness: 1, roughness: .24 }),          // or poli des bijoux
  orTerni: () => matUnique('metal', { roughness: .42 }),                   // or noirci, rayé (couronne maudite)
  acier: () => matUnique('metal', { roughness: .26 }),
  // gemme : facettes nettes, vernis, et un peu de sa propre couleur qui ressort de l'intérieur
  gemme: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .05, metalness: .15, clearcoat: 1, clearcoatRoughness: .03, flatShading: true }), { cle: 'o-gemme', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.38;' }),
  miroir: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 1, roughness: .03, clearcoat: 1 }),
  plume: () => matUnique('lisse', { roughness: .72 }),                  // plumes : mates, douces
  email: () => matUnique('lisse', { roughness: .18, metalness: .05 }),     // émail des blasons
  velours: () => matUnique('tissu', { roughness: 1 }),
  argent: () => matUnique('lisse', { metalness: 1, roughness: .2 }),       // argent poli
  bronze: () => matUnique('metal', { roughness: .36 }),                    // bronze, laiton, cuivre (la couleur fait la différence)
  papier: () => matUnique('platre', { roughness: .92 }),                   // parchemin, pages, papier
  // verre : verres de lunettes, loupes, fioles ; presque transparent, avec un reflet net
  verre: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0, roughness: .03, clearcoat: 1, transparent: true, opacity: .32, depthWrite: false }),
};
// Toute autre matière du socle marche aussi par son nom : tissu, bois, os, cristal, pierre, marbre, metal, lisse, ecorce, galet, lumineux…
export const matiere = nom => cache[nom] ||= (FABRIQUES[nom] ? FABRIQUES[nom]() : mat(nom));

export function monter(k) {
  const g = k.groupe();
  for (const o of g.children) { o.material = matiere(o.name); o.castShadow = o.name !== 'lumineux'; o.receiveShadow = o.name !== 'lumineux'; }
  return g;
}
export function piece(nom, geo) { const o = new THREE.Mesh(geo, matiere(nom)); o.name = nom; o.castShadow = o.receiveShadow = true; return o; }
