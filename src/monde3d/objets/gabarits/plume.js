/* PLUME : grande rémige aux barbes fines (garnitures.js : plumeGeo, matière plumeFine), une plus petite en éventail derrière elle,
   calamus d'ivoire pris dans une virole de métal sertie d'une gemme, et deux filets de vent qui s'enroulent sous la plume.
   plume({ base, bout, bord, base2, bout2, longueur, largeur, metal, metalNom, clair, gemme, vent, venteCouleur })
   Repère : plume couchée le long de +x (le calamus à l'origine, la pointe vers +x), vexille dans le plan xy, face vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { corne } from '../../plateau/pieces/formes.js';
import { rgb } from '../../menus/inventaire/sculpture.js';
import { plumeGeo, fusion } from '../garnitures.js';
import { taille } from './joaillerie.js';
import { monter, piece } from '../matieres.js';

export function plume(P = {}) {
  const o = { base: '#4a88d8', bout: '#0e3486', bord: '#08245e', base2: '#8cbcec', bout2: '#2a66c4', longueur: .62, largeur: .17,
    metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', gemme: '#38c0e8', vent: false, ventCouleur: '#dff4ff', ...P };
  const L = o.longueur, W = o.largeur, g = new THREE.Group();
  const grande = plumeGeo(L, W, 1, { base: rgb(o.base), bout: rgb(o.bout), bord: rgb(o.bord), creux: -.5, tombe: .05 });
  const petite = plumeGeo(L * .66, W * .78, 1, { base: rgb(o.base2), bout: rgb(o.bout2), bord: rgb(o.bout), creux: -.45, tombe: .04 })
    .applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, 0, .3)).setPosition(.004, .004, -.014));
  g.add(piece('plumeFine', fusion([grande, petite])));
  const k = new Kit(131); k.varie = .02;
  const M = o.metalNom, mc = o.metal, cl = o.clair;
  // calamus d'ivoire, virole, gemme sertie
  corne(k, 'os', '#efe4c8', [[-.13, -.012, 0], [-.07, -.006, 0], [.02, 0, 0]], .006, .01, 10, 8);
  k.cyl(M, mc, .02, .02, .07, 24, -.075, -.035, 0, { rz: Math.PI / 2 });
  for (const x of [-.108, -.042]) k.tore(M, cl, .021, .0045, x, 0, 0, { ry: Math.PI / 2, n: 24 });
  k.cyl(M, mc, .006, .02, .016, 20, -.124, -.008, 0, { rz: Math.PI / 2 });
  k.tore(M, cl, .019, .005, -.075, 0, .02, { n: 20 });
  taille(k, o.gemme, .017, .016, 8, { x: -.075, y: 0, z: .022, rx: Math.PI / 2 });
  // filets de vent qui s'enroulent sous la plume
  if (o.vent) {
    const spirale = (x0, y0, r0, tours, sens) => { const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = sens * (t * tours * Math.PI * 2), r = r0 * (1 - .65 * t); p.push([x0 - .18 * (1 - t) * L + Math.cos(a) * r * t, y0 + Math.sin(a) * r * t, .03]); } return p; };
    k.tube('lumineux', o.ventCouleur, spirale(L * .62, -.13, .05, .9, 1), .0055, 60, 6);
    k.tube('lumineux', o.ventCouleur, spirale(L * .42, -.18, .04, .8, 1), .0045, 50, 6);
  }
  g.add(monter(k)); return g;
}
