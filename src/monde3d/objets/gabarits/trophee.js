/* TROPHÉE : grande coupe de métal poli à deux anses en volute, pied tourné à nœud, socle à deux gradins avec plaque gravée ; une gemme sertie
   sur la panse, une lumière qui monte de la coupe (étoiles), des piles de pièces au pied (tout ce qu'on a misé).
   trophee({ metal, metalNom, clair, socle, socleNom, gemme, gemmes, lueur, question, pieces })   question : un point d'interrogation lumineux flotte au-dessus
   Repère : posé sur y = 0, gemme vers +z, centré. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { pile, pointQuestion } from './lettre.js';

export function trophee(P = {}) {
  const o = { metal: '#e0ae48', metalNom: 'or', clair: '#f6dc8a', socle: '#2a1a12', socleNom: 'bois', gemme: '#c4162c', gemmes: '#2f6fe0', lueur: '#ffd25a', question: false, pieces: 6, ...P };
  const k = new Kit(131); k.varie = .02; const M = o.metalNom, mc = o.metal, cl = o.clair;
  // socle à deux gradins, plaque gravée
  k.boite(o.socleNom, o.socle, .3, .06, .24, 0, 0, 0);
  k.boite(o.socleNom, o.socle, .24, .05, .19, 0, .06, 0);
  k.boite(M, cl, .26, .006, .2, 0, .057, 0);
  k.boite(M, mc, .15, .034, .006, 0, .068, .096);
  for (const x of [-.05, -.02, .01, .04]) k.boite(M, fois3(mc, .6), .022, .004, .002, x + .004, .08, .1);
  // pied tourné : base, nœud, tige qui s'évase sous la coupe
  const y0 = .11;
  k.tour(M, mc, [[0, 0], [.09, 0], [.092, .01], [.07, .022], [.04, .036], [.026, .06], [.024, .085], [.044, .1], [.046, .112], [.026, .13], [.02, .17], [.03, .2], [.06, .22], [0, .22]], 48, 0, y0);
  k.tore(M, cl, .086, .007, 0, y0 + .008, 0, { rx: Math.PI / 2, n: 48 });
  // coupe : panse, lèvre roulée, dedans
  const yc = y0 + .21, pro = [[.06, 0], [.12, .02], [.16, .06], [.175, .11], [.17, .17], [.18, .21], [.19, .225]], dedans = pro.slice(1).reverse().map(([r, y]) => [r - .012, y + .004]);
  k.tour(M, mc, [[0, 0], ...pro, [.192, .232], ...dedans, [0, .03]], 64, 0, yc);
  k.tore(M, cl, .19, .01, 0, yc + .228, 0, { rx: Math.PI / 2, n: 64 });
  k.tore(M, cl, .168, .006, 0, yc + .1, 0, { rx: Math.PI / 2, n: 64 });
  // anses en volute
  for (const s of [-1, 1]) { k.tube(M, mc, [[s * .16, yc + .19, 0], [s * .24, yc + .2, 0], [s * .27, yc + .13, 0], [s * .22, yc + .07, 0], [s * .15, yc + .05, 0]], .014, 40, 10); k.boule(M, cl, .018, s * .25, yc + .21, 0, { n: 12 }); }
  // gemme sertie, petites gemmes autour
  const zg = .178, yg = yc + .125;
  k.tore(M, cl, .042, .009, 0, yg, zg, { n: 32 }); k.boule('gemme', o.gemme, .04, 0, yg, zg + .006, { n: 8, sz: .62 });
  for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2 + Math.PI / 6, x = Math.cos(t) * .068, y = Math.sin(t) * .062, z = Math.sqrt(Math.max(0, .176 ** 2 - x * x)) - .004; k.boule('gemme', o.gemmes, .011, x, yg + y, z, { n: 6, sz: .6 }); }
  // lumière qui monte de la coupe
  if (o.lueur) {
    k.cyl('lumineux', o.lueur, .17, .17, .004, 48, 0, yc + .19, 0);
    if (o.question) { const q = pointQuestion(), s = .085, y = yc + .37; k.tube('lumineux', o.lueur, q.map(([x, yy]) => [x * s, y + yy * s, .02]), .012, 30, 8); k.boule('lumineux', o.lueur, .014, 0, y - .58 * s, .02, { n: 10 }); }   // la question qui monte de la coupe
    for (const [x, y, z, r] of [[o.question ? -.15 : 0, yc + (o.question ? .4 : .33), 0, o.question ? .034 : .05], [-.12, yc + .29, .04, .03], [.13, yc + .31, -.02, .034], [.12, yc + .44, .02, .024]]) k.plaque('lumineux', o.lueur, etoile(r, r * .22, 4), .006, x, y, z);
  }
  // pièces misées, au pied
  if (o.pieces) { pile(k, -.2, 0, .1, o.pieces, { or: mc, clair: cl }); pile(k, .2, 0, .12, Math.max(1, o.pieces - 2), { or: mc, clair: cl }); pile(k, .24, 0, .02, Math.max(1, o.pieces - 4), { or: mc, clair: cl }); }
  return monter(k);
}
const fois3 = (c, f) => new THREE.Color(c).multiplyScalar(f);
