/* POUDRE : bourse de velours nouée, panse plissée vers le col, collerette froncée ouverte sur un tas de poudre qui luit ;
   un anneau de métal serre le col, deux cordons retombent (une gemme en goutte au bout de l'un), étincelles qui s'échappent,
   et une petite traînée de poudre renversée devant la bourse.
   poudre({ bourse, bourseNom, poudre, poudreClair, etincelles: [couleurs], metal, metalNom, clair, cordon, gemme, renverse })
   Repère : bourse posée sur y = 0, axe vertical en x = z = 0, ouverture vers +y ; la poudre renversée vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { sculpte, uni, oeuf, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { taille } from './joaillerie.js';
import { monter, piece } from '../matieres.js';

export function poudre(P = {}) {
  const o = { bourse: '#3e1a6e', bourseNom: 'veloursFin', poudre: '#a63ae8', poudreClair: '#e070ff', etincelles: ['#18b8f0', '#e848d8', '#f0c020', '#9a50ff'],
    metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', cordon: '#c9a24a', gemme: '#2fd0e8', renverse: false, ...P };
  const yc = .3;   // col
  // ---- bourse sculptée : panse plissée, col serré, collerette froncée ----
  const f = (x, y, z) => {
    const r = Math.hypot(x, z), a = Math.atan2(z, x);
    let d = oeuf(x, y - .145, z, .165, .148, .165) - .006 * Math.sin(a * 9) * pas01(.12, .27, y);
    d = Math.max(d, .014 - y);
    const col = Math.max(r - (.05 + .02 * pas01(yc + .01, yc - .06, y) + .006 * Math.sin(a * 9)), Math.abs(y - yc + .01) - .05);
    d = uni(d, col, .03);
    const rr = .05 + .07 * pas01(yc, yc + .085, y) + .012 * Math.sin(a * 8 + y * 20) * pas01(yc, yc + .08, y);
    const fr = Math.max(Math.abs(r - rr) - .009, Math.abs(y - (yc + .045)) - .045);
    return uni(d, fr, .012);
  };
  const BO = rgb(o.bourse);
  const teinte = (x, y, z) => mele(BO, fois(BO, 1.35), .35 * bruit3(x * 18, y * 18, z * 18) + .2 * pas01(.25, .38, y));
  const g = new THREE.Group(); g.add(piece(o.bourseNom, sculpte(f, [-.19, -.01, -.19, .19, yc + .11, .19], .0045, { couleur: teinte, ombre: .6 })));
  const k = new Kit(149); k.varie = .04;
  const M = o.metalNom, mc = o.metal, cl = o.clair, r = k.r;
  // ---- tas de poudre qui luit dans l'ouverture, grains qui débordent ----
  k.dome('lumineux', o.poudre, .095, 0, yc + .055, 0, { sy: .55, n: 28 });
  k.dome('lumineux', o.poudreClair, .055, .01, yc + .08, .01, { sy: .55, n: 20 });
  for (let i = 0; i < 16; i++) { const a = r(0, Math.PI * 2), q = r(.02, .09); k.boule('lumineux', i % 3 ? o.poudreClair : '#ffffff', r(.005, .009), Math.cos(a) * q, yc + .1 + r(0, .04), Math.sin(a) * q, { n: 6 }); }
  // étincelles qui s'échappent
  const E = o.etincelles;
  [[-.07, yc + .17, .03, .036], [.06, yc + .22, 0, .045], [.12, yc + .14, .02, .026], [-.12, yc + .11, .02, .022], [-.01, yc + .28, -.01, .03], [.15, yc + .26, 0, .02]].forEach(([x, y, z, s], i) => {
    k.plaque('lumineux', E[i % E.length], etoile(s, s * .2, 4), .004, x, y, z, { rz: r(-.25, .25) });
  });
  // ---- anneau de métal au col, cordons et gemme en goutte ----
  k.tore(M, mc, .062, .012, 0, yc - .004, 0, { rx: Math.PI / 2, n: 40 });
  k.tore(M, cl, .062, .005, 0, yc + .01, 0, { rx: Math.PI / 2, n: 40 });
  k.tore(M, cl, .062, .005, 0, yc - .018, 0, { rx: Math.PI / 2, n: 40 });
  const a0 = .45, px = Math.sin(a0) * .074, pz = Math.cos(a0) * .074;
  k.pousse(px, yc - .004, pz, a0); k.tore(M, cl, .02, .005, 0, 0, .002, { n: 18 }); taille(k, o.gemme, .018, .017, 7, { x: 0, y: 0, z: .004, rx: Math.PI / 2 }); k.tire();
  const ax = Math.sin(a0 + .5) * .074, az = Math.cos(a0 + .5) * .074;
  k.tube('tissu', o.cordon, [[ax, yc - .01, az], [ax + .025, yc - .05, az + .035], [ax + .035, yc - .09, az + .05]], .0065, 18, 6);
  k.tube('tissu', o.cordon, [[ax, yc - .01, az], [ax + .005, yc - .045, az + .045], [ax - .002, yc - .075, az + .062]], .0065, 18, 6);
  k.boule('tissu', o.cordon, .011, ax + .035, yc - .094, az + .05, { n: 10 }); k.boule('tissu', o.cordon, .011, ax - .002, yc - .079, az + .062, { n: 10 });
  // ---- poudre renversée devant ----
  if (o.renverse) {
    k.dome('lumineux', o.poudre, .045, .05, .004, .15, { sy: .3, sx: 1.4, n: 20 });
    k.dome('lumineux', o.poudreClair, .025, .085, .004, .17, { sy: .35, n: 14 });
    for (let i = 0; i < 9; i++) k.boule('lumineux', i % 2 ? o.poudreClair : '#ffffff', r(.004, .007), r(0, .16), .006, r(.13, .21), { n: 6 });
  }
  g.add(monter(k)); return g;
}
