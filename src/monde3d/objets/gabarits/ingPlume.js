/* PLUME DE CORBEAU (ingrédient) : une longue rémige noire aux reflets bleu-violet et une plus courte qui la croise, barbes fines
   (garnitures.js : plumeGeo, matière plumeFine), reflets irisés peints sur les vexilles (violet en haut, bleu canard en bas), calamus gris sombre.
   ingPlume({ base, corps, reflet, reflet2, bord, longueur, largeur, seconde })
   Repère : la grande plume couchée le long de +x (calamus à l'origine), vexille dans le plan xy, face vers +z ; la seconde la croise. */
import { THREE, Kit } from '../../socle/index.js';
import { corne } from '../../plateau/pieces/formes.js';
import { rgb, mele, pas01 } from '../../menus/inventaire/sculpture.js';
import { plumeGeo, fusion } from '../garnitures.js';
import { monter, piece } from '../matieres.js';

/* repeint une plume de plumeGeo : corps sombre, bande de reflet le long de chaque vexille, bord et pointe plus noirs */
function peindre(geo, o, clair = 1) {
  const A = geo.attributes.aPl, C = geo.attributes.color, B = rgb(o.base), K = rgb(o.corps).map(c => c * clair), R1 = rgb(o.reflet), R2 = rgb(o.reflet2), D = rgb(o.bord);
  for (let i = 0; i < A.count; i++) {
    const t = A.getX(i), v = A.getY(i), av = Math.abs(v);
    let c = mele(B, K, pas01(0, .3, t));
    const s = Math.exp(-(((av - .42) / .2) ** 2)) * pas01(.15, .45, t) * (1 - pas01(.8, 1, t));
    c = mele(c, v > 0 ? R1 : R2, .62 * s);
    c = mele(c, D, .55 * pas01(.72, 1, av) + .35 * pas01(.86, 1, t));
    C.setXYZ(i, c[0], c[1], c[2]);
  }
  C.needsUpdate = true; return geo;
}

export function ingPlume(P = {}) {
  const o = { base: '#0c0c14', corps: '#1c1c38', reflet: '#3a3298', reflet2: '#183e6c', bord: '#0e0e1c', calamus: '#2a2a38', longueur: .62, largeur: .13, seconde: true, ...P };
  const L = o.longueur, W = o.largeur, g = new THREE.Group(), geos = [];
  geos.push(peindre(plumeGeo(L, W, 1, { base: [0, 0, 0], bout: [0, 0, 0], creux: -.42, tombe: .035, bas: .48 }), o));
  if (o.seconde) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, 0, -.62)).setPosition(.09, .06, -.016);
    geos.push(peindre(plumeGeo(L * .64, W * .95, -1, { base: [0, 0, 0], bout: [0, 0, 0], creux: -.4, tombe: .03, bas: .6 }), o, 1.12).applyMatrix4(m));
  }
  g.add(piece('plumeFine', fusion(geos)));
  const k = new Kit(77); k.varie = .02;
  corne(k, 'lisse', o.calamus, [[-.11, -.012, 0], [-.06, -.006, 0], [.03, 0, 0]], .0055, .0085, 10, 8);
  if (o.seconde) { k.pousse(.09, .06, -.016, 0, 1, 0, -.62); corne(k, 'lisse', o.calamus, [[-.07, .008, 0], [-.035, .004, 0], [.02, 0, 0]], .0045, .007, 8, 8); k.tire(); }
  g.add(monter(k)); return g;
}
