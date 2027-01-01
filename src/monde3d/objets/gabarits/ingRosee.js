/* ROSÉE (ingrédient) : grosses gouttes posées sur une feuille nervurée, couchée et inclinée vers l'objectif, sa pointe qui retombe ;
   chaque goutte est une calotte de liquide peinte comme un verre d'eau (bord sombre, caustique claire à l'opposé de la lampe, point de lumière net).
   ingRosee({ eau, fonce, clair, feuille, bordFeuille, tige, gouttes: [[X, Y, R], …], L, vue })
   eau : la teinte qui domine ; gouttes : position sur la feuille (X en travers, Y le long, en longueurs de feuille) et rayon.
   Repère : feuille centrée sur l'origine, tournée vers l'objectif (vue), pétiole en bas à gauche de l'image ; les gouttes suivent sa face. */
import { THREE, Kit } from '../../socle/index.js';
import { rgb, mele } from '../../menus/inventaire/sculpture.js';
import { corne } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { feuille, repere, goutte, matVerreGoutte, matFeuille, maille, camera } from './ingFloreOutils.js';

const GOUTTES = [[.02, .52, .085], [-.1, .24, .054], [.08, .8, .048], [.13, .34, .024], [-.09, .74, .022], [-.15, .48, .022]];

export function ingRosee(P = {}) {
  const o = { eau: '#3a5cf2', fonce: '#14268a', clair: '#c4d4ff', feuille: '#2a6a26', bordFeuille: '#184a14', tige: '#36601a', gouttes: GOUTTES, L: .42, pli: .18, courbe: .28, vue: { az: 20, el: 24 }, ...P };
  const g = new THREE.Group(), cam = camera(o.vue), L = o.L;
  // la feuille : en biais dans l'image (pétiole en bas à gauche, pointe en haut à droite qui fuit un peu), face tournée vers le ciel et l'objectif
  const dir = cam.droite.clone().multiplyScalar(.8).addScaledVector(cam.haut, .62).addScaledVector(cam.vers, -.25), face = cam.vers.clone().multiplyScalar(.75).add(new THREE.Vector3(0, .65, 0));
  const M = repere(dir.clone().multiplyScalar(-L * .5).toArray(), dir.toArray(), face.toArray());
  const F = rgb(o.feuille), B = rgb(o.bordFeuille);
  g.add(maille(matFeuille(), feuille(L, { forme: 'large', base: mele(F, [1, 1, .8], .1), bord: B, pli: o.pli, courbe: o.courbe, onde: .015 }).applyMatrix4(M)));
  const k = new Kit(81); k.varie = .03;
  // pétiole
  const p0 = new THREE.Vector3(0, 0, 0).applyMatrix4(M), p1 = new THREE.Vector3(0, -.04, .008).applyMatrix4(M), p2 = new THREE.Vector3(.012, -.075, -.004).applyMatrix4(M);
  corne(k, 'lisse', o.tige, [p0.toArray(), p1.toArray(), p2.toArray()], .009, .007, 10, 8, { bouts: true });
  // gouttes : chacune posée sur la surface de la feuille, axe le long de sa face
  const geos = [], hl = new THREE.Vector3().addVectors(cam.lampe, cam.vers).normalize();
  for (const [X, Y, R] of o.gouttes) {
    const z = (o.pli * Math.abs(X) - o.courbe * Y * Y) * L, Md = M.clone().multiply(new THREE.Matrix4().makeTranslation(X * L, Y * L, z - R * .04)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
    geos.push(goutte(R, { bas: .5, couleur: o.eau, clair: o.clair, fonce: o.fonce, vue: o.vue, M: Md, n: 72 }));
    // point de lumière : là où la lampe se reflète
    if (R > .03) { const c = new THREE.Vector3(0, R * .5, 0).applyMatrix4(Md).addScaledVector(hl, R * .93); k.eclat = 1.3; k.boule('lumineux', '#ffffff', R * .17, c.x, c.y, c.z, { n: 10, sy: .7 }); }
  }
  for (const q of geos) g.add(maille(matVerreGoutte(1, .16), q));
  g.add(monter(k));
  return g;
}
