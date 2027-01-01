/* GRAPPE DE BAIES (ingrédient) : baies rondes, lisses et luisantes (reflet net de la lampe, un peu plus sombres au creux), chacune au bout
   d'un pédicelle ; les pédicelles rejoignent un rameau ligneux qui porte deux feuilles nervurées. Un petit calice sombre sous chaque baie.
   ingBaie({ baie, fonce, rameau, feuille, bordFeuille, baies: [[x, y, z, r], …], calice })
   baie : la teinte qui domine. Repère : grappe pendue sous le rameau, posée au plus bas sur y ≈ 0 ; le rameau part vers -x et le haut. */
import { THREE, Kit } from '../../socle/index.js';
import { rgb, mele, pas01 } from '../../menus/inventaire/sculpture.js';
import { etoile, corne } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { feuille, poserSur, maille, camera, matFeuille, matLuisant } from './ingFloreOutils.js';
import { fusion } from '../garnitures.js';

const GRAPPE = [[0, .2, .06, .072], [.1, .18, -.01, .068], [-.09, .17, .0, .066], [.04, .1, .07, .07], [-.05, .08, .04, .067], [.12, .08, .06, .062], [.0, .02, .0, .06], [-.02, .19, -.09, .064]];

export function ingBaie(P = {}) {
  const o = { baie: '#c00a1c', fonce: '#58020e', clair: '#ff3444', rameau: '#5a3a1c', feuille: '#2a6a14', bordFeuille: '#164a0c', baies: GRAPPE, calice: '#3a1a10', vue: { az: 20, el: 24 }, ...P };
  const g = new THREE.Group(), cam = camera(o.vue), k = new Kit(71), kb = new Kit(72); k.varie = .03; kb.varie = .0;
  // ---- rameau : arrive du haut à gauche, se ramifie vers chaque baie ----
  const noeud = [-.01, .31, -.01];
  corne(k, 'bois', o.rameau, [[-.2, .42, -.04], [-.12, .37, -.03], [-.05, .33, -.02], noeud], .014, .01, 14, 8, { bouts: true });
  for (const [x, y, z, r] of o.baies) {
    const sommet = [x * .85, y + r * .92, z * .85];
    corne(k, 'lisse', '#6a7a24', [noeud, [(noeud[0] + sommet[0]) / 2, (noeud[1] + sommet[1]) / 2 + .02, (noeud[2] + sommet[2]) / 2], sommet], .0055, .0045, 10, 6);
    // calice : petite étoile sombre au sommet de la baie
    k.pousse(...sommet, 0, 1, -Math.PI / 2, 0); k.plaque('lisse', o.calice, etoile(r * .34, r * .14, 5), .006, 0, 0, 0); k.tire();
    kb.boule('baie', o.baie, r, x, y, z, { n: 32, sy: .94 });
  }
  // ---- baies : couleur peinte d'après la normale et la lampe (creux sombres, flanc éclairé plus vif) ----
  const gb = kb.groupe(), Cb = rgb(o.baie), Cf = rgb(o.fonce), Ccl = rgb(o.clair), L = cam.lampe, V = cam.vers, nv = new THREE.Vector3();
  for (const m of gb.children) {
    const nn = m.geometry.attributes.normal, c = m.geometry.attributes.color;
    for (let i = 0; i < nn.count; i++) { nv.fromBufferAttribute(nn, i); const bord = 1 - Math.abs(nv.dot(V)); let q = mele(Cb, Cf, .55 * pas01(.45, 1, bord) + .25 * pas01(0, -.9, nv.y)); q = mele(q, Ccl, .3 * pas01(.3, .9, nv.dot(L))); c.setXYZ(i, ...q); }
    m.material = matLuisant(.5); m.castShadow = m.receiveShadow = true;
  }
  g.add(gb);
  // ---- deux feuilles au rameau ----
  const F = rgb(o.feuille), B = rgb(o.bordFeuille);
  g.add(maille(matFeuille(), fusion([
    poserSur(feuille(.2, { forme: 'large', base: mele(F, [1, 1, .7], .12), bord: B, pli: .25, courbe: .2 }), [-.1, .37, -.03], [-.45, .75, -.35], [-.2, .5, .8]),
    poserSur(feuille(.17, { forme: 'large', base: mele(F, [1, 1, .7], .12), bord: B, pli: .25, courbe: .2 }), [-.06, .34, -.02], [.7, .55, -.45], [.3, .6, .7]),
  ])));
  g.add(monter(k));
  return g;
}
