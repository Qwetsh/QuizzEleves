/* ARDOISE D'ÉCOLIER : tableau de pierre sombre dans un cadre de bois aux angles chevillés (coins de métal en option), des écritures à la craie
   (un grand point d'interrogation, des lignes de calcul soulignées), une note rouge entourée, un bâton de craie et une ficelle pour la pendre.
   ardoise({ pierre, bois, craie, rouge, coins: { metal, metalNom } | null, largeur, hauteur, ficelle })
   Repère : debout sur y = 0, face vers +z, centrée en x. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { pointQuestion } from './lettre.js';

export function ardoise(P = {}) {
  const o = { pierre: '#262e2e', bois: '#7a4a22', craie: '#d6d6cc', rouge: '#c41c1c', coins: null, largeur: .46, hauteur: .34, ficelle: '#a08a5a', ...P };
  const W = o.largeur, H = o.hauteur, cb = .036, eb = .026, ep = .012, PI = rgb(o.pierre);
  // tableau : pierre mate, poussière de craie effacée en nuages
  const plan = (x, y, z) => Math.max(Math.abs(x) - W / 2 + cb * .5, Math.abs(y - H / 2) - H / 2 + cb * .5, Math.abs(z) - ep / 2);
  const teinte = (x, y, z) => mele(PI, fois(PI, 1.9), .35 * pas01(.45, .8, bruit3(x * 6, y * 6, 1)) + .15 * bruit3(x * 40, y * 40, 2));
  const g = new THREE.Group(); g.add(piece('papier', sculpte(plan, [-W / 2, 0, -ep, W / 2, H, ep], .006, { couleur: teinte, ombre: 0 })));
  const k = new Kit(113); k.varie = .04;
  // cadre : quatre baguettes, chevilles aux angles
  for (const y of [cb / 2, H - cb / 2]) k.boite('bois', o.bois, W + .004, cb, eb, 0, y - cb / 2, 0);
  for (const s of [-1, 1]) k.boite('bois', o.bois, cb, H - 2 * cb + .002, eb, s * (W / 2 - cb / 2), cb - .001, .001);
  for (const sx of [-1, 1]) for (const y of [cb / 2, H - cb / 2]) k.cyl('bois', fois3(o.bois, .7), .007, .007, .006, 10, sx * (W / 2 - cb / 2), y - .003, eb / 2 + .002, { rx: Math.PI / 2 });
  if (o.coins) { const C = o.coins, c = .05; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * W / 2, y = H / 2 + sy * H / 2; k.plaque(C.metalNom || 'argent', C.metal || '#c3ccd8', [[0, 0], [-sx * c, 0], [-sx * c, -sy * .012], [-sx * .012, -sy * .012], [-sx * .012, -sy * c], [0, -sy * c]], eb + .008, x + sx * .003, y + sy * .003, 0, { bord: .002 }); k.boule(C.metalNom || 'argent', C.metal || '#c3ccd8', .007, x - sx * .02, y - sy * .02, eb / 2 + .006, { n: 8 }); } }
  // craie : grand point d'interrogation à droite, lignes de calcul à gauche, soulignées
  const zc = ep / 2 + .0015, cr = .0058, q = pointQuestion(), s = H * .3, qx = W * .2, qy = H * .52;
  k.tube('papier', o.craie, q.map(([x, y]) => [qx + x * s, qy + y * s, zc]), cr * 1.5, 40, 6);
  k.boule('papier', o.craie, cr * 2, qx, qy - .58 * s, zc, { n: 10, sz: .4 });
  const x0 = -W / 2 + cb + .03;
  for (const [y, l] of [[H * .72, .16], [H * .56, .19], [H * .4, .13]]) { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([x0 + t * l, y + .012 * Math.sin(t * 26) * (i % 4 === 3 ? .3 : 1) + .004 * Math.sin(t * 61), zc]); } k.tube('papier', o.craie, pts, cr * .8, 60, 5); }
  k.tube('papier', o.craie, [[x0 - .005, H * .3, zc], [x0 + .1, H * .295, zc], [x0 + .19, H * .302, zc]], cr * .8, 16, 5);
  // note rouge entourée, en bas à gauche
  const nr = []; for (let i = 0; i <= 30; i++) { const t = i / 30 * Math.PI * 2.15; nr.push([x0 + .055 + Math.cos(t) * .045, H * .17 + Math.sin(t) * .03, zc + .0005]); } k.tube('papier', o.rouge, nr, cr * .9, 60, 5);
  const zero = []; for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI * 2; zero.push([x0 + .055 + Math.sin(t) * .011, H * .17 + Math.cos(t) * .017, zc + .001]); } k.tube('papier', o.rouge, zero, cr * .8, 40, 5, true);   // un zéro
  // bâton de craie posé sur la baguette du bas, ficelle pour pendre l'ardoise
  k.cyl('papier', '#e2e2da', .01, .01, .08, 10, W * .18, cb + .011 - .04, eb / 2 + .012, { rz: Math.PI / 2 + .1 });
  if (o.ficelle) k.tube('tissu', o.ficelle, [[-W * .32, H - .004, 0], [-W * .22, H + .09, -.004], [0, H + .13, -.006], [W * .22, H + .09, -.004], [W * .32, H - .004, 0]], .006, 40, 6);
  g.add(monter(k)); return g;
}
const fois3 = (c, f) => new THREE.Color(c).multiplyScalar(f);
