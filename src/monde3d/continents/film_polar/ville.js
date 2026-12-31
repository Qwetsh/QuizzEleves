/* LA VILLE LA NUIT : réverbères à la lanterne chaude, chacun sa tache de lumière au sol et son halo ; flaques d'eau sombre où tremble un reflet ; bruine sur New York et flocons sur la plaine enneigée.
   Tout est posé dans le repère de l'île ; rend les halos et les lueurs à ajouter aux listes communes. */
import { bec, lum, perle } from './communs.js';
const BECS = [[-2.8, -4.6], [-9.6, -5.0], [-13.4, -2.3], [8.6, -2.6], [10.0, -6.0], [11.7, -6.15], [14.8, -6.15], [-6.6, 4.4], [-1.5, 6.4], [-13.5, 10.0]];
const FLAQUES = [[-3.4, -5.7, .55, .3], [-7.6, -4.3, .45, 1.2], [-.4, -4.3, .4, 2.0], [-4.8, 4.5, .5, .6], [1.6, 7.6, .45, .9], [-3.0, -3.6, .35, 2.4]];
export function ville(k, H) {
  const HL = [], L = [];
  for (const [x, z] of BECS) { const y = H(x, z) - .03; bec(k, x, y, z, { h: 1.75, e: 1.9 }); HL.push([x, y + 1.88, z, .55, '#ffcf7a', .55]); L.push([x, z, 1.5, '#ffd28a', .5]); }
  for (const [x, z, r, a] of FLAQUES) { const y = H(x, z) + .012; k.cyl('lisse', '#232a4c', r, r, .012, 18, x, y, z, { sx: 1.5, ry: a }); k.cyl('lisse', '#5a6aa8', r * .6, r * .6, .014, 14, x + .04, y, z + .03, { sx: 1.4, sz: .45, ry: a }); lum(k, 1.2, q => q.cyl('lumineux', '#ffd88a', r * .22, r * .22, .016, 10, x - r * .3 * Math.cos(a), y, z + r * .3 * Math.sin(a), { sx: 1.8, sz: .4, ry: a })); }
  return { HL, L, becs: BECS.map(([x, z]) => [x, z, .4]), flaques: FLAQUES.map(([x, z, r]) => [x, z, r * 1.4]) };
}
