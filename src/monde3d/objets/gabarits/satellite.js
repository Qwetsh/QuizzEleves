/* SATELLITE : corps à huit pans cerclé de bagues, deux ailes de panneaux solaires (cellules bleues dans un cadre de métal),
   petite parabole sur le dessus, tuyère dessous ; sur la face avant, un écu émaillé serti d'une gemme ; un anneau d'énergie
   (couleur du bouclier) ceinture le corps.
   satellite({ corps, corpsNom, metal, metalNom, clair, panneau, panneauClair, cadre, longueur, ecu: { couleur, bord }, gemme, anneau, bout })
   Repère : corps vertical centré en (0, 0, 0), ailes le long de ±x, écu face à +z. */
import { Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';
import { ecu } from './astre.js';

const PI = Math.PI;
export function satellite(P = {}) {
  const o = { corps: '#c3ccd8', corpsNom: 'acierFin', metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', panneau: '#0e2a7a', panneauClair: '#1a46aa', cadre: '#c3ccd8',
    longueur: .17, haut: .115, inclin: -.35, ecu: { couleur: '#38c8e0', bord: '#d4dbe4' }, gemme: '#38c8e0', anneau: '#38c8e0', bout: '#38c8e0', ...P };
  const k = new Kit(97); k.varie = .025;
  const M = o.metalNom, mc = o.metal, cl = o.clair, Rc = .088, Hc = .22, E = o.ecu;
  // corps à huit pans (une face à l'avant), bagues, couvercles
  k.cyl(o.corpsNom, o.corps, Rc, Rc, Hc, 8, 0, -Hc / 2, 0, { ry: PI / 8 });
  for (const y of [-Hc / 2 + .018, Hc / 2 - .018]) k.cyl(M, cl, Rc * 1.06, Rc * 1.06, .014, 32, 0, y - .007, 0);
  k.tour(M, mc, [[Rc * 1.02, 0], [Rc * .9, .018], [Rc * .5, .03], [0, .032]], 32, 0, Hc / 2, 0);
  k.tour(M, mc, [[0, -.032], [Rc * .5, -.03], [Rc * .9, -.018], [Rc * 1.02, 0]], 32, 0, -Hc / 2, 0);
  k.tour(M, '#6c7480', [[.018, -.028], [.036, -.052], [.04, -.05], [.034, -.03], [.022, 0]], 20, 0, -Hc / 2 - .028, 0);   // tuyère
  // anneau d'énergie
  k.tore('lumineux', o.anneau, Rc * 1.12, .0065, 0, -.002, 0, { rx: PI / 2, n: 48 });
  // écu sur la face avant, serti d'une gemme
  const zf = Rc * Math.cos(PI / 8);
  k.plaque(M, E.bord, ecu(.112, .13), .012, 0, .028, zf + .004, { bord: .003 });
  k.plaque('email', E.couleur, ecu(.088, .104), .008, 0, .029, zf + .011, { bord: .002 });
  k.boule('gemme', o.gemme, .019, 0, .036, zf + .017, { n: 6, sz: .6 }); k.tore(M, cl, .02, .0045, 0, .036, zf + .015, { n: 16 });
  // ailes : bras, charnière, panneau cadré, cellules des deux côtés
  const L = o.longueur, h = o.haut, x0 = Rc + .045;
  for (const s of [-1, 1]) {
    k.tube(M, mc, [[s * Rc * .9, 0, 0], [s * x0, 0, 0]], .009, 4, 8);
    k.cyl(M, cl, .014, .014, .03, 14, s * x0, -.015, 0);
    k.pousse(s * x0, 0, 0, 0, 1, o.inclin, 0);
    k.boite('email', '#1a1e2a', L, h, .008, s * (L / 2 + .006), -h / 2, 0);
    for (const y of [-h / 2, h / 2]) k.boite(M, o.cadre, L + .004, .008, .012, s * (L / 2 + .006), y - .004, 0);
    for (const x of [0, L / 3, L * 2 / 3, L]) k.boite(M, o.cadre, .006, h, .012, s * (x + .006), -h / 2, 0);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) for (const z of [.0052, -.0052]) {
      const cx = s * (.006 + L / 6 + i * L / 3), cy = -h / 4 + j * h / 2, w = L / 3 - .012, hh = h / 2 - .012;
      k.boite(o.celluleNom || 'tissu', (i + j) % 2 ? o.panneau : o.panneauClair, w, hh, .002, cx, cy - hh / 2, z);
      k.boite(o.celluleNom || 'tissu', o.filet || '#5a88e0', w, .0018, .0026, cx, cy - .0009, z);   // filet qui partage la cellule
    }
    k.tire();
  }
  // parabole sur le dessus, tournée vers l'avant, et son antenne
  k.cyl(M, mc, .008, .01, .04, 10, 0, Hc / 2 + .02, -.01);
  k.pousse(0, Hc / 2 + .07, 0, 0, 1, PI / 2 - .9, 0);
  k.tour('email', '#e8ecf0', Array.from({ length: 10 }, (_, i) => { const r = (9 - i) / 9 * .07; return [r, r * r * 6]; }), 36, 0, 0, 0);
  k.tour(M, mc, Array.from({ length: 10 }, (_, i) => { const r = i / 9 * .07; return [r, r * r * 6 - .004]; }), 36, 0, 0, 0);
  k.tore(M, cl, .07, .004, 0, .07 * .07 * 6 - .002, 0, { rx: PI / 2, n: 36 });
  k.tube(M, mc, [[0, 0, 0], [0, .045, 0]], .0035, 4, 6); k.boule('lumineux', o.bout, .009, 0, .048, 0, { n: 10 });
  k.tire();
  return monter(k);
}
