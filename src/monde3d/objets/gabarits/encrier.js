/* ENCRIER : pot de faïence à pans, épaule ronde, col et lèvre de métal, encre au ras du col ; une étiquette de papier marquée d'un grand point
   d'interrogation ; une plume d'oie plantée dedans, penchée (barbes encochées, rachis, tuyau qui plonge dans l'encre).
   encrier({ pot, encre, metal, metalNom, etiquette, signe, plume, pointe, pans })
   Repère : posé sur y = 0, étiquette vers +z, centré ; la plume penche vers +x. */
import { Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';
import { pointQuestion } from './lettre.js';

/* contour d'une plume d'écriture (axe le long de +y, de 0 à L) : barbes plus larges d'un côté, deux encoches */
export function contourPlume(L, w) {
  const n = 16, g = [], d = [], larg = t => w * Math.sin(Math.PI * Math.min(1, t * 1.08) ** .75) * (t < .08 ? t / .08 : 1);
  for (let i = 0; i <= n; i++) { const t = .06 + .94 * i / n; let l = larg(t), r = larg(t) * .62; if (Math.abs(t - .48) < .03) l *= .55; if (Math.abs(t - .7) < .025) r *= .5; g.push([-l, t * L]); d.push([r, t * L]); }
  return [...d, ...g.reverse()];
}

export function encrier(P = {}) {
  const o = { pot: '#1e2c6e', encre: '#0a0c1c', metal: '#8f8a80', metalNom: 'bronze', etiquette: '#cbb88e', signe: '#1e3c9e', plume: '#bdb6a8', pointe: '#3a3a44', pans: 8, ...P };
  const k = new Kit(109); k.varie = .02; const M = o.metalNom;
  const R = .13, n = o.pans, ap = Math.PI / n;   // un pan face à +z
  k.tour('email', o.pot, [[0, 0], [R * .92, 0], [R, .012], [R * 1.03, .05], [R, .095], [R * .8, .128], [R * .46, .142], [R * .4, .146], [0, .146]], n, 0, 0, 0, { ry: ap });
  k.tour(M, o.metal, [[R * .34, .14], [R * .44, .142], [R * .46, .16], [R * .5, .168], [R * .5, .18], [R * .4, .182], [R * .36, .168], [R * .34, .16]], 24);
  k.cyl('email', o.encre, R * .36, R * .36, .004, 24, 0, .16, 0);
  // étiquette posée sur le pan de devant, point d'interrogation à l'encre
  const zf = R * 1.03 * Math.cos(ap) + .003, ye = .052, he = .066, we = .086;
  k.plaque('papier', o.etiquette, [[-we / 2, -he / 2], [we / 2, -he / 2], [we / 2, he / 2], [-we / 2, he / 2]], .003, 0, ye, zf, { bord: .001 });
  const q = pointQuestion(), s = he * .42;
  k.tube('email', o.signe, q.map(([x, y]) => [x * s, ye + y * s + .004, zf + .003]), .0055, 28, 6);
  k.boule('email', o.signe, .0065, 0, ye - .58 * s + .004, zf + .003, { n: 8 });
  // plume : tuyau qui plonge dans le col, barbes, rachis
  const L = .4, w = .058;
  k.pousse(.004, .1, 0, -.25, 1, 0, -.34);
  k.plaque('plume', o.plume, contourPlume(L, w), .006, 0, .09, 0, { bord: .002 });
  k.plaque('plume', o.pointe, contourPlume(L * .3, w * .72).map(([x, y]) => [x, y + L * .7]), .007, 0, .09, 0);
  k.tube('plume', '#e8e2d4', [[0, 0, .004], [0, .09, .005], [.002, .09 + L * .5, .005], [.006, .09 + L * .98, .003]], .0055, 24, 6);
  k.tire();
  return monter(k);
}
