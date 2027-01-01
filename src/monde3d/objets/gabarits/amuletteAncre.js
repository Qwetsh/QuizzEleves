/* AMULETTE ANCRE : pendentif en forme d'ancre (celle qui tient bon) : organeau, jas à boules, verge, bras en croissant terminés par des pattes
   en fer de lance, une gemme sertie au croisement, un cordage torsadé enroulé autour de la verge ; chaîne courte qui remonte derrière.
   amuletteAncre({ metal, metalNom, clair, gemme, corde, cordeNom, chaine, taille })
   Repère : ancre face à +z, verge verticale, organeau en haut ; les bras en bas, la croisée du jas vers y = 0.15. */
import { THREE, Kit } from '../../socle/index.js';
import { taille, chaine } from './joaillerie.js';
import { monter } from '../matieres.js';

export function amuletteAncre(P = {}) {
  const o = { metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', gemme: '#c4162c', corde: '#8a1c22', cordeClair: '#b8342c', cordeNom: 'tissu', chaine: true, ...P };
  const k = new Kit(137); k.varie = .03;
  const M = o.metalNom, mc = o.metal, cl = o.clair, rv = .024, yb = -.27, yj = .15, yo = .24;
  // verge et diamant du bas
  k.cyl(M, mc, rv * .85, rv, yo - yb - .04, 24, 0, yb, 0);
  // organeau
  k.tore(M, mc, .046, .013, 0, yo + .02, 0, { n: 32 });
  k.tore(M, cl, .032, .007, 0, yj + .04, 0, { rx: Math.PI / 2, n: 20 });
  // jas : barre horizontale bombée, boules aux bouts
  k.tube(M, mc, [[-.15, yj - .004, 0], [-.07, yj + .004, 0], [0, yj + .006, 0], [.07, yj + .004, 0], [.15, yj - .004, 0]], .017, 40, 12);
  for (const s of [-1, 1]) { k.boule(M, cl, .028, s * .158, yj - .005, 0, { n: 16 }); k.tore(M, mc, .02, .006, s * .13, yj, 0, { ry: Math.PI / 2, n: 16 }); }
  // bras en croissant et pattes en fer de lance
  const bras = []; for (let i = 0; i <= 24; i++) { const t = -1 + 2 * i / 24, a = t * 1.05; bras.push([Math.sin(a) * .2, yb + .2 - Math.cos(a) * .2 + .01, 0]); }
  k.tube(M, mc, bras, .021, 60, 12);
  k.boule(M, cl, .034, 0, yb - .005, 0, { n: 16, sy: .85 });
  for (const s of [-1, 1]) {
    const a = s * 1.05, x = Math.sin(a) * .2, y = yb + .2 - Math.cos(a) * .2 + .01;
    k.pousse(x, y, 0, 0, 1, 0, -s * .55);
    k.plaque(M, mc, [[0, .085], [s * .055, -.005], [s * .02, -.02], [0, 0], [-s * .012, -.02]].map(([u, v]) => [u, v]), .022, 0, -.01, 0, { bord: .005 });
    k.tire();
  }
  // gemme sertie au croisement de la verge et du jas
  k.cyl(M, mc, .036, .04, .014, 28, 0, yj - .007, .016, { rx: Math.PI / 2 });
  k.tore(M, cl, .036, .007, 0, yj, .026, { n: 28 });
  taille(k, o.gemme, .03, .028, 8, { x: 0, y: yj, z: .03, rx: Math.PI / 2 });
  // cordage torsadé autour de la verge, qui retombe en boucle
  const cor = [[.03, yo + .005, .012], [-.07, yj + .03, .03], [-.1, yj - .03, .03], [-.05, yj - .08, .03], [0, yj - .1, -.034], [.06, yj - .13, .03], [.08, yj - .19, .032], [.03, yj - .24, .03], [0, yj - .26, -.034], [-.06, yj - .3, .03], [-.1, yj - .36, .03], [-.11, yj - .4, .025]];
  const cu = new THREE.CatmullRomCurve3(cor.map(p => new THREE.Vector3(...p))), P2 = cu.getSpacedPoints(160);
  for (const ph of [0, Math.PI]) { const pts = P2.map((v, i) => { const t = cu.getTangentAt(i / 160), n = new THREE.Vector3(0, 0, 1).cross(t).normalize(), a = ph + i * .9; return [v.x + n.x * Math.cos(a) * .005, v.y + n.y * Math.cos(a) * .005, v.z + Math.sin(a) * .005]; }); k.tube(o.cordeNom, ph ? o.corde : o.cordeClair, pts, .0075, 320, 7); }
  k.boule(o.cordeNom, o.corde, .012, -.11, yj - .405, .025, { n: 10 });
  if (o.chaine) chaine(k, M, mc, cl, yo + .06, { s: .52, l: .8, maillon: .019, fil: .0062 });
  return monter(k);
}
