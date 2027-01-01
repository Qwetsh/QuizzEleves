/* OUTILS DES INGRÉDIENTS MINÉRAUX ET ANIMAUX (famille ingredients-mineraux : géode, plume, toile, aile, croc, cristal, braise, os, perles, étoile).
   Ce n'est pas un gabarit.
   - VUE : angle de photo commun aux 20 ingrédients (3/4 légèrement plongeant) ; versCamera(t) oriente une pièce plate (+z) vers l'objectif.
   - axeY(d) : angles { rx, ry, rz } (ordre YXZ du kit) qui tournent +y vers la direction d ; pousseVers(k, p, d, s, tour) pousse ce repère.
   - etincelle(k, c, r, x, y, z) : étincelle plate à quatre branches qui luit, tournée vers l'objectif.
   - matières locales, à poser après monter(k) avec habillerIng(groupe) sur les lots de ce nom :
       « nacreIng »  blanc irisé (fils de soie, rosée, intérieur de coquille, ailes) ;
       « mercure »   métal liquide miroir teinté par la couleur du sommet ; « perleArgent » perle d'argent lustrée, à peine nacrée ;
       « braise »    roche dont les couleurs chaudes luisent (fissures orange), les sombres restent mates ;
       « aileIng »   membrane d'aile vernie et irisée (opaque : le trait sombre de la photo passerait sous une matière transparente). */
import { THREE, enrichir } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';

export const PI = Math.PI;
export const VUE = { az: 20, el: 24 };
const rad = d => d * PI / 180;
/* rotation qui tourne une pièce plate (face +z) vers l'objectif de la vitrine */
export const versCamera = (az = VUE.az, el = VUE.el) => ({ ry: rad(az), rx: -rad(el) });

const q = new THREE.Quaternion(), e = new THREE.Euler(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
export function axeY(d) { q.setFromUnitVectors(Y, v.set(d[0], d[1], d[2]).normalize()); e.setFromQuaternion(q, 'YXZ'); return { rx: e.x, ry: e.y, rz: e.z }; }
/* pousse un repère du kit en p, son +y le long de d, échelle s, puis tourné de `tour` autour de ce nouvel axe ; à refermer par k.tire() (deux fois si tour) */
export function pousseVers(k, p, d, s = 1, tour = 0) { const a = axeY(d); k.pousse(p[0], p[1], p[2], a.ry, s, a.rx, a.rz); if (tour) k.pousse(0, 0, 0, tour); return k; }

/* étincelle à quatre branches, plate, tournée vers l'objectif */
export function etincelle(k, c, r, x, y, z, { m = 'lumineux', rz = 0 } = {}) {
  const t = versCamera(); return k.plaque(m, c, etoile(r, r * .22, 4), r * .1, x, y, z, { ry: t.ry, rx: t.rx, rz });
}

/* hasard reproductible */
export const alea = (graine = 1) => { let s = graine * 9301 + 49297; return (a = 0, b = 1) => { s = (s * 9301 + 49297) % 233280; return a + (b - a) * s / 233280; }; };

/* --- matières propres --- */
const M = {};
const FAB = {
  nacreIng: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .22, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, iridescence: .9, iridescenceIOR: 1.45, iridescenceThicknessRange: [220, 560], sheen: .5, sheenColor: new THREE.Color('#e8f0ff') }),
  perleArgent: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .55, roughness: .14, clearcoat: 1, clearcoatRoughness: .05, iridescence: .35, iridescenceIOR: 1.4, iridescenceThicknessRange: [200, 480] }),
  mercure: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 1, roughness: .07, clearcoat: 1, clearcoatRoughness: .04 }),
  aileIng: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .3, metalness: 0, clearcoat: .6, clearcoatRoughness: .12, iridescence: .7, iridescenceIOR: 1.5, iridescenceThicknessRange: [300, 600], side: THREE.DoubleSide }),
  // braise : seules les couleurs chaudes et vives luisent (fissures et faces brûlantes), la croûte de charbon reste mate et sombre
  braise: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .82, metalness: 0 }), { cle: 'ing-braise',
    couleur: '{vec3 p=vLoc;float g=fb3(p*22.);diffuseColor.rgb*=.86+.24*g;}',
    emission: '{vec3 c=diffuseColor.rgb;float k=smoothstep(.05,.45,c.r-c.b);totalEmissiveRadiance+=c*k*.55;}' }),
};
export const matIng = nom => M[nom] ||= FAB[nom]();
/* après monter(k) (ou sur un groupe de pièces) : donne leur matière propre aux lots nommés nacreIng, mercure, perleArgent, aileIng, braise */
export function habillerIng(g) {
  g.traverse(o => { if (o.isMesh && FAB[o.name]) { o.material = matIng(o.name); if (o.name === 'braise') o.castShadow = true; } });
  return g;
}
