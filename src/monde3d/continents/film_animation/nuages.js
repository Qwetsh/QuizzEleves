/* LES NUAGES ET LES AMARRES : l'île s'est envolée pour de bon. Des cumulus d'été la portent tout autour, et de petits bouquets de ballons, amarrés à des piquets sur le bord, aident la maison à soulever le quartier. */
import { PI, TAU, sin, cos, barre, perle, equipier, hypot, grappe, nuage, BALLONS } from './communs.js';
/* [angle en degrés depuis l'est, vers le joueur ; écart au bord ; y ; longueur, hauteur, profondeur] */
const TOUR = [[8, 1.0, -3.6, 5, 2.2, 3.4], [30, .7, -4.6, 6.5, 2.5, 3.4], [62, .5, -5.6, 6, 2.2, 3], [92, .8, -5.0, 7.6, 2.7, 3.6], [124, .5, -5.4, 6, 2.3, 3], [152, .7, -4.4, 6.4, 2.6, 3.4], [176, 1.1, -3.4, 5, 2.3, 3.2], [204, 1.6, -2.6, 6, 3.0, 3.4], [232, 1.6, -2.6, 7, 3.0, 3], [262, 1.8, -2.8, 7, 2.7, 3], [294, 1.8, -2.6, 7, 3.0, 3], [322, 1.6, -2.4, 6, 3.2, 3.2], [346, 1.5, -3.0, 5, 2.6, 3]];
export function nuages(k, T, ile) {
  TOUR.forEach(([d, e, y, l, h, p], i) => { const a = d * PI / 180, b = ile.bord(a), n = hypot(b.x / 484, b.z / 196), nx = b.x / 484 / n, nz = b.z / 196 / n; k.dans(b.x + nx * e, y, b.z + nz * e, Math.atan2(nx, nz), 1, () => nuage(k, 0, 0, 0, l, h, p, 15, i + 2)); });
  const V = [[-12.5, 9.2, -12, 1.4], [9.5, 10.2, -11.5, 1.3], [20.5, 8.4, -8, 1.2], [-7.5, 9.6, -12, 1.0]].map(([x, y, z, s], i) => [T.piece(null, q => nuage(q, 0, 0, 0, 2.6, .95, 1.2, 9, i + 40), { x, y, z, s }), x, i]); T.anime(t => V.forEach(([o, x, i]) => { o.position.x = x + 1.6 * sin(t * .09 + i * 2); }));
}
const AMARRES = [[-20.6, 1.2, 15], [-19.0, -7.0, 13], [20.6, -.2, 15]];
export function amarres(k, T, ile) {
  AMARRES.forEach(([x, z, n], i) => { const y = ile.hauteur(x, z); ile.reserver(x, z, .4); k.dans(x, y, z, 0, 1, () => { k.cyl('bois', '#a9713f', .07, .1, .6, 8, 0, -.12, 0, { rz: -Math.sign(x) * .12 }); k.tore('lisse', '#ecd9a8', .09, .025, 0, .33, 0, { rx: PI / 2, n: 12 }); }); const B = T.piece(null, q => { barre(q, 'lisse', '#fff6e0', [0, -1.7, 0], [0, 0, 0], .022, 4); grappe(q, 'lisse', n, 1.45, .74, .72, .33, i + 5); }, { x, y: y + 2.05, z }); T.anime(t => { B.rotation.set(.09 * sin(t * .8 + i), 0, .11 * sin(t * .63 + i * 2)); }); });
}
