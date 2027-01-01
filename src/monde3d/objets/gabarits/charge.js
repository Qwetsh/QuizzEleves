/* CHARGE : réserves d'énergie de science-fiction.
   'pile'   : cellule debout ; culots de métal cerclés, tube de verre où luisent des barres de charge empilées, tiges de garde,
              borne sur le dessus, écu lumineux frappé d'un éclair sur le culot du bas.
   'sphere' : réacteur de partage ; globe d'énergie dans deux anneaux croisés, sur un socle d'où partent des conduits
              vers plusieurs sorties ; au-dessus de chaque sortie flotte une pièce, reliée au globe par un rayon.
   charge({ forme, metal, metalNom, clair, culot, culotNom, energie, verre, barres, ecu: { couleur, bord }, sorties, piece, rayon })
   Repère : posé sur y = 0, face vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { ecu } from './astre.js';

const PI = Math.PI;
const verres = {};
const matVerre = op => verres[op] ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .1, roughness: .03, clearcoat: 1, transparent: true, opacity: op, depthWrite: false });
const disque = (r, n = 40) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * PI * 2) * r, Math.sin(i / n * PI * 2) * r]);

export function charge(P = {}) {
  const o = { forme: 'pile', metal: '#8f8a80', metalNom: 'acier', clair: '#c8c2b4', culot: '#5c5852', culotNom: 'metal', energie: '#4ad83a', fonce: '#1d6a1a', verre: '#d8f0d0', opacite: .26,
    barres: 4, ecu: { couleur: '#4ad83a', bord: '#8f8a80' }, sorties: 4, piece: '#e0ae48', pieceNom: 'or', rayon: '#ffc23a', ...P };
  const k = new Kit(101); k.varie = .025;
  const M = o.metalNom, mc = o.metal, cl = o.clair;
  if (o.forme === 'pile') {
    const R = .078, yb = .085, yh = .3, H = yh - yb;
    // culot du bas, culot du haut, borne
    k.tour(o.culotNom, o.culot, [[0, 0], [R * 1.12, 0], [R * 1.18, .012], [R * 1.18, yb - .014], [R * 1.08, yb], [R * .8, yb + .004]], 40);
    for (const y of [.018, yb - .02]) k.tore(M, mc, R * 1.19, .006, 0, y, 0, { rx: PI / 2, n: 48 });
    k.tour(o.culotNom, o.culot, [[R * .8, yh - .004], [R * 1.08, yh], [R * 1.16, yh + .012], [R * 1.12, yh + .045], [R * .7, yh + .056], [0, yh + .058]], 40);
    k.tore(M, mc, R * 1.17, .006, 0, yh + .022, 0, { rx: PI / 2, n: 48 });
    k.cyl(M, cl, .028, .032, .03, 20, 0, yh + .052, 0); k.dome(M, cl, .028, 0, yh + .082, 0, { sy: .4 });
    k.tore(M, mc, .032, .005, 0, yh + .06, 0, { rx: PI / 2, n: 20 });
    // tube de verre et barres de charge lumineuses
    k.cyl('verre', o.verre, R, R, H, 40, 0, yb, 0, { ouvert: true });
    k.cyl('email', o.fonce, R * .42, R * .42, H, 20, 0, yb, 0);
    const n = o.barres, e = H / n;
    for (let i = 0; i < n; i++) k.cyl('lumineux', i < (o.pleines ?? n) ? o.energie : o.fonce, R * .78, R * .78, e - .02, 32, 0, yb + i * e + .01, 0);
    // tiges de garde
    for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; k.cyl(M, mc, .007, .007, H + .01, 10, Math.cos(a) * R * 1.08, yb - .005, Math.sin(a) * R * 1.08); }
    // écu sur le culot du bas
    k.plaque(M, o.ecu.bord, ecu(.07, .078), .012, 0, yb * .5 - .002, R * 1.18 + .002, { bord: .003 });
    k.plaque('lumineux', o.ecu.couleur, ecu(.052, .06), .006, 0, yb * .5, R * 1.18 + .009, {});
    k.plaque(M, o.ecu.bord, [[.002, .026], [.013, .026], [.004, .006], [.014, .006], [-.009, -.03], [-.001, -.004], [-.012, -.004]].map(([x, y]) => [x * 1.15, y * 1.05]), .005, 0, yb * .5 + .002, R * 1.18 + .012, { bord: .001 });   // éclair sur l'écu
  } else {
    // socle : disque bombé, colonne
    const Rs = o.socle || .17, yo = .2, ro = o.globe || .066, n = o.sorties;
    k.tour(M, mc, [[0, 0], [Rs, 0], [Rs + .012, .014], [Rs, .03], [Rs * .55, .045], [.04, .06], [.03, .1], [0, .1]], 48);
    k.tore(M, cl, Rs + .004, .007, 0, .016, 0, { rx: PI / 2, n: 64 });
    k.tour(M, cl, [[0, .09], [.036, .09], [.05, .11], [.04, .125], [0, .125]], 32);
    // globe : cœur qui luit dans une coque de verre ambrée, deux anneaux croisés
    k.boule('lumineux', o.energie, ro * .74, 0, yo, 0, { n: 28 });
    k.boule('verre', o.verre, ro, 0, yo, 0, { n: 32 });
    k.tore(M, cl, ro + .016, .007, 0, yo, 0, { n: 64, ry: PI / 4 });
    k.tore(M, cl, ro + .016, .007, 0, yo, 0, { n: 64, ry: -PI / 4 });
    k.tore(M, mc, ro + .024, .008, 0, yo, 0, { rx: PI / 2, n: 64 });
    k.boule('gemme', o.gemme || o.energie, .016, 0, yo + ro + .024, 0, { n: 6 });
    k.cyl(M, mc, .014, .02, yo - ro - .11, 12, 0, .118, 0);
    // conduits vers les sorties, pièces qui flottent au-dessus, rayons
    for (let i = 0; i < n; i++) {
      const a = PI / 4 + i * PI * 2 / n, c = Math.cos(a), s = Math.sin(a), r = Rs * .86, xs = s * r, zs = c * r;
      k.tube(M, mc, [[s * .04, .055, c * .04], [s * r * .6, .05, c * r * .6], [xs, .045, zs]], .011, 12, 8);
      k.cyl(M, mc, .02, .024, .022, 16, xs, .03, zs); k.tour(M, cl, [[.012, .05], [.028, .053], [.032, .06], [.028, .062], [.012, .058]], 20, xs, 0, zs);
      k.cyl('lumineux', o.rayon, .015, .015, .004, 16, xs, .058, zs);
      const yp = o.hautPiece || .14, rp = o.taillePiece || .04;
      k.pousse(xs * 1.06, yp, zs * 1.06, a, 1, -(o.bascule ?? .6), 0);
      k.cyl(o.pieceNom, o.piece, rp, rp, .009, 32, 0, -.0045, 0, { rx: PI / 2 });
      k.tore(o.pieceNom, o.pieceClair || o.piece, rp * .98, .0035, 0, 0, .004, { n: 32 }); k.tore(o.pieceNom, o.pieceClair || o.piece, rp * .98, .0035, 0, 0, -.004, { n: 32 });
      k.plaque(o.pieceNom, o.pieceClair || o.piece, etoile(rp * .55, rp * .24, 5), .004, 0, 0, .005, {}); k.plaque(o.pieceNom, o.pieceClair || o.piece, etoile(rp * .55, rp * .24, 5), .004, 0, 0, -.005, {});
      k.tire();
      k.tube('lumineux', o.rayon, [[s * ro * .92, yo + .01, c * ro * .92], [s * r * .66, yo + .045, c * r * .66], [xs * 1.04, yp + rp + .012, zs * 1.04]], .007, 24, 6);
      k.tube('lumineux', o.rayon, [[xs * 1.02, .062, zs * 1.02], [xs * 1.04, yp - rp - .006, zs * 1.04]], .0035, 4, 5);
    }
  }
  const g = monter(k); for (const m of g.children) if (m.name === 'verre') m.material = matVerre(o.opacite);
  return g;
}
