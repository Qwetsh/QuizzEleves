/* BRELOQUE : porte-bonheur de poche, une pièce percée d'un trou carré enfilée sur un cordon : boucle, nœud bouton, perle,
   la pièce (bord roulé, carré en relief, quatre marques frappées), puis un nœud et un pompon de fils sous la pièce.
   breloque({ piece, pieceNom, clair, sombre, cordon, cordonNom, perle, perleNom, pompon, bague, rayon, marques: 'points' | 'etoiles' })
   Repère : la breloque pend vers -y, la boucle du cordon en haut ; pièce face à +z, centrée en (0, 0). */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

const TAU = Math.PI * 2;
const rond = (r, n = 64) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [Math.cos(t) * r, Math.sin(t) * r]; });

export function breloque(P = {}) {
  const o = { piece: '#a8602c', pieceNom: 'bronze', clair: '#d8975a', sombre: '#6e3a18', cordon: '#8a1c16', cordonNom: 'tissu', perle: '#5a3418', perleNom: 'bois',
    pompon: '#8a1c16', bague: '#d9a84e', rayon: .17, marques: 'points', ...P };
  const k = new Kit(97); k.varie = .04;
  const R = o.rayon, e = .026, c = R * .27, M = o.pieceNom, pc = o.piece, cl = o.clair, Cn = o.cordonNom, cc = o.cordon, rc = .011;
  // ---- la pièce : disque percé d'un carré, bord roulé, carré en relief, marques frappées ----
  const trou = [[-c, -c], [c, -c], [c, c], [-c, c]];
  k.plaque(M, pc, rond(R - .004), e, 0, 0, 0, { trous: [trou], bord: .003 });
  k.tube(M, cl, rond(R - .006, 72).map(([x, y]) => [x, y, e / 2 + .002]), .009, 96, 8, true);
  k.tube(M, pc, rond(R - .006, 72).map(([x, y]) => [x, y, -e / 2 - .002]), .009, 96, 8, true);
  for (const [x, y, l, h] of [[0, c + .007, 2 * c + .028, .014], [0, -c - .007, 2 * c + .028, .014], [c + .007, 0, .014, 2 * c], [-c - .007, 0, .014, 2 * c]]) k.boite(M, cl, l, h, .008, x, y - h / 2, e / 2 + .002);
  const rm = (R + c) / 2 + .01;
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 2 + i * Math.PI / 2, x = Math.cos(a) * rm, y = Math.sin(a) * rm;
    if (o.marques === 'etoiles') k.plaque(M, cl, etoile(.03, .012, 5), .006, x, y, e / 2 + .002, { bord: .0015 });
    else { k.boule(M, cl, .016, x, y, e / 2 + .002, { n: 12, sz: .45 }); k.tore(M, cl, .03, .004, x, y, e / 2 + .002, { n: 24 }); }
  }
  // ---- cordon : deux brins qui passent dans le trou, perle, nœud bouton, boucle ----
  const yp = R + .05, yn = R + .12;
  for (const s of [-1, 1]) k.tube(Cn, cc, [[s * c * .35, 0, -e * .2], [s * c * .4, c + .01, -e / 2 - .012], [s * .014, R * .75, -e / 2 - .014], [s * .01, R + .01, -.008], [s * .008, yp - .02, 0]], rc, 24, 8);
  k.boule(Cn, cc, c * .62, 0, 0, 0, { n: 16, sz: 1.1 }); k.tore(Cn, cc, c * .5, rc * .8, 0, 0, .002, { n: 20 });
  k.boule(o.perleNom, o.perle, .036, 0, yp, 0, { n: 18, sy: .9 });
  k.tore(M, cl, .02, .005, 0, yp + .03, 0, { rx: Math.PI / 2, n: 16 });
  // nœud bouton : une boule de cordon et deux tours croisés
  k.boule(Cn, cc, .028, 0, yn, 0, { n: 14 });
  k.tore(Cn, cc, .026, rc * .9, 0, yn, 0, { n: 20 }); k.tore(Cn, cc, .026, rc * .9, 0, yn, 0, { ry: Math.PI / 2, n: 20 });
  const boucle = []; for (let i = 0; i <= 24; i++) { const t = i / 24 * TAU, r = .05; boucle.push([Math.sin(t) * r * .8, yn + .02 + r * (1 - Math.cos(t)) * 1.05, 0]); }
  k.tube(Cn, cc, boucle, rc, 48, 8);
  // ---- sous la pièce : nœud, bague et pompon de fils ----
  const yb = -R - .045;
  k.tube(Cn, cc, [[0, -c * .5, -e * .2], [0, -c - .01, -e / 2 - .012], [0, -R * .75, -e / 2 - .014], [0, -R - .01, -.008], [0, yb + .02, 0]], rc, 20, 8);
  if (o.pompon) {
    k.boule(Cn, o.pompon, .026, 0, yb + .006, 0, { n: 14, sy: .8 });
    k.cyl(Cn, o.pompon, .024, .03, .028, 18, 0, yb - .03, 0);
    k.tore('or', o.bague, .028, .006, 0, yb - .012, 0, { rx: Math.PI / 2, n: 20 });
    const n = 22, r = k.r, lg = .12;
    for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = .014 + .01 * (i % 2), x = Math.cos(a) * rr, z = Math.sin(a) * rr, l = lg * r(.85, 1.05); k.tube(Cn, o.pompon, [[x, yb - .03, z], [x * 1.6, yb - .03 - l * .5, z * 1.6], [x * 2.1 + r(-.004, .004), yb - .03 - l, z * 2.1]], .0065, 8, 5); }
  }
  return monter(k);
}
