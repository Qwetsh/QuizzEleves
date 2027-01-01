/* CRISTAL D'ÉNERGIE : bouquet de cristaux à six pans taillés en pointe, qui luisent de leur couleur, serti dans un socle de métal tourné
   (griffes, anneau d'énergie lumineux), une plaque à l'éclair sur le devant du socle, deux scintillements.
   cristalEnergie({ cristal, anneau, metal, metalNom, fonce, eclair, scintille })
   Repère : socle posé sur y = 0, plaque vers +z. */
import { Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { symbole, habiller, rectA, PI } from './moduleOutils.js';

const pointe = (r, hp, hc) => [[.0001, -.02], [r * .9, -.005], [r, hp], [r * .55, hp + hc * .55], [.0001, hp + hc]];

export function cristalEnergie(P = {}) {
  const o = { cristal: '#c8187e', anneau: '#d0207e', metal: '#c3ccd8', metalNom: 'argent', fonce: '#3a3f4a', eclair: '#e8a800', scintille: '#a02870', ...P };
  const k = new Kit(13); k.varie = .03;
  const yb = .07;
  // socle tourné, anneau d'énergie, griffes
  k.tour(o.metalNom, o.metal, [[.0001, 0], [.16, 0], [.172, .012], [.172, .04], [.15, .055], [.125, yb - .004], [.11, yb], [.0001, yb]], 48);
  k.tore('lueur', o.anneau, .158, .008, 0, .047, 0, { rx: PI / 2, n: 64 });
  k.tore(o.metalNom, '#8f97a4', .105, .012, 0, yb, 0, { rx: PI / 2, n: 40 });
  // cristaux : un grand, deux sur les côtés, un derrière
  k.tour('gemme', o.cristal, pointe(.07, .2, .12), 6, 0, yb - .01, 0, { ry: .3 });
  for (const [x, z, rz, rx, s] of [[-.07, .02, .5, .1, .62], [.075, .015, -.42, .05, .7], [.01, -.06, .08, -.4, .55]]) {
    k.pousse(x, yb - .005, z, 0, s, rx, rz); k.tour('gemme', o.cristal, pointe(.065, .17, .1), 6, 0, 0, 0, { ry: x * 9 }); k.tire();
  }
  for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4, c = Math.cos(a), s = Math.sin(a); k.tube(o.metalNom, o.metal, [[c * .11, yb - .005, s * .11], [c * .1, yb + .03, s * .1], [c * .075, yb + .06, s * .075]], .01, 10, 8); k.boule(o.metalNom, o.metal, .012, c * .075, yb + .06, s * .075, { n: 8 }); }
  // plaque à l'éclair sur le devant du socle
  k.plaque(o.metalNom, o.metal, rectA(.09, .05, .012), .02, 0, .03, .165, { rx: -.2 });
  k.plaque('email', '#1a1420', rectA(.075, .038, .01), .006, 0, .031, .177, { rx: -.2 });
  symbole(k, 'eclair', { m: 'lueur', c: o.eclair, x: 0, y: .031, z: .179, s: .018, e: .12, rx: -.2, rz: -.3 });
  // scintillements
  for (const [x, y, s] of [[.1, .3, .03], [-.12, .2, .022]]) k.plaque('lumineux', o.scintille, etoile(s, s * .22, 4), .004, x, y, .03);
  return habiller(monter(k));
}
