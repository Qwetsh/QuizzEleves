/* CRISTAL DE FOUDRE (ingrédient) : un grand cristal brut bleu électrique en flèche (prisme à six pans irréguliers, longue pointe,
   base cassée), deux éclats plus petits collés à son pied, veines de foudre claires sur ses faces, éclairs qui crépitent autour
   (lignes brisées aux angles vifs) et quelques étincelles. Pas de socle.
   ingCristal({ cristal, fonce, clair, eclair, gaine, veine, hauteur, rayon })
   Repère : cristal posé sur y = 0, axe vertical (la pose l'incline), faces irrégulières autour de l'axe y. */
import { Kit } from '../../socle/index.js';
import { bloc, cercle } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { eclairs } from './moduleOutils.js';
import { etincelle, alea } from './ingMinerauxOutils.js';

export function ingCristal(P = {}) {
  const o = { cristal: '#0a5ae4', fonce: '#0636a8', clair: '#2a86f2', eclair: '#d8f8ff', gaine: '#2a9cff', veine: '#cff4ff', hauteur: .5, rayon: .075, ...P };
  const k = new Kit(23); k.varie = .04; const r = alea(11), H = o.hauteur, Rr = o.rayon;
  // prisme irrégulier : profil [hauteur, retrait] de bas en haut (base cassée en biais, longue pointe)
  const prisme = (c, rr, h, graine, pointe = .34) => {
    const poly = cercle(rr, 6, a => .84 + .26 * Math.abs(Math.sin(a * 2.3 + graine)));
    bloc(k, 'gemme', c, poly, [[0, rr * .12], [h * .05, 0], [h * (1 - pointe), rr * .05], [h * (1 - pointe * .35), rr * .62], [h, rr * .985]]);
  };
  // grand cristal
  prisme(o.cristal, Rr, H, 1.3, .36);
  // éclats au pied
  for (const [x, z, rx, rz, s, c] of [[.07, .03, .25, -.75, .5, o.clair], [-.06, .045, .45, .62, .38, o.fonce], [.01, -.06, -.6, .1, .3, o.cristal]]) {
    k.pousse(x, .01, z, r(0, 3), 1, rx, rz); prisme(c, Rr * s * 1.2, H * s, r(0, 5), .4); k.tire();
  }
  // veines de foudre sur les faces du grand cristal (légèrement en relief, claires)
  const poly = cercle(Rr, 6, a => .84 + .26 * Math.abs(Math.sin(a * 2.3 + 1.3)));
  const faceZ = (y, a) => {   // point de la face du prisme dans la direction a (intersection du rayon et d'un côté du polygone)
    const dx = Math.cos(a), dz = Math.sin(a);
    for (let i = 0; i < 6; i++) { const p = poly[i], q = poly[(i + 1) % 6], ex = q[0] - p[0], ez = q[1] - p[1], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
      const t = (p[0] * ez - p[1] * ex) / den, s = (p[0] * dz - p[1] * dx) / den; if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6) return [dx * t * 1.004, y, dz * t * 1.004]; }
    return [dx * Rr, y, dz * Rr];
  };
  for (const [a0, y0, dy] of [[1.2, .1, .3], [2.4, .16, .2], [.2, .06, .26]]) {
    const pts = []; let a = a0, y = y0; for (let i = 0; i < 6; i++) { pts.push(faceZ(y, a)); a += (i % 2 ? .22 : -.18); y += dy / 6; }
    eclairs(k, 'lumineux', o.veine, pts, .0035);
  }
  // éclairs qui crépitent autour : lignes brisées qui partent du cristal
  const eclat = (p0, dir, n, l, graine) => { const q = alea(graine), pts = [p0]; let p = p0.slice(); for (let i = 0; i < n; i++) { p = [p[0] + dir[0] * l + q(-1, 1) * l * .8, p[1] + dir[1] * l + q(-1, 1) * l * .6, p[2] + dir[2] * l + q(-.5, .5) * l * .4]; pts.push(p); } return pts; };
  // chaque éclair : une gaine bleu vif qui luit, un cœur presque blanc posé devant elle
  const foudre = (pts, rr) => { k.eclat = 1.5; eclairs(k, 'lumineux', o.gaine, pts, rr * 1.9); k.eclat = 2.5; eclairs(k, 'lumineux', o.eclair, pts.map(p => [p[0], p[1], p[2] + rr * 1.3]), rr * .8); };
  foudre(eclat([.06, H * .62, .03], [.9, .35, .1], 5, .032, 3), .0055);
  foudre(eclat([-.06, H * .45, .03], [-.85, .5, .1], 4, .03, 8), .005);
  foudre(eclat([-.02, H * .86, .02], [-.6, .8, .05], 4, .026, 4), .0045);
  foudre(eclat([.07, H * .25, .04], [.95, -.15, .1], 3, .028, 9), .0045);
  // étincelles
  for (const [x, y, s] of [[.16, H * .78, .028], [-.15, H * .7, .022], [.17, H * .3, .018], [-.12, H * 1.02, .016]]) etincelle(k, '#bff2ff', s, x, y, .04);
  return monter(k);
}
