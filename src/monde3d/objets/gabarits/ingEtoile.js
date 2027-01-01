/* CŒUR D'ÉTOILE (ingrédient légendaire) : un astre tombé, étoile de cristal à cinq branches taillée en double pyramide (arêtes vives,
   cœur blanc-cyan qui pâlit vers le centre), une gerbe de rayons lumineux derrière elle (le halo), un éclat de cristal qui flotte,
   des étincelles en étoile tout autour et un scintillement sur la pointe du cœur.
   ingEtoile({ cristal, coeur, creux, rayons, eclat, etincelles, R })
   Repère : étoile face à +z, centrée à l'origine, une branche vers +y. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { rgb } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { etincelle, versCamera } from './ingMinerauxOutils.js';

/* étoile de cristal : contour à 2n sommets (pointes R, creux r) dans le plan z = 0, sommet avant (z = h) et arrière (z = -h) ; facettes à plat */
function etoileCristal(R, r, h, n, { pointe, coeur, creux }) {
  const P = [], C = [], N = [], cP = rgb(pointe), cC = rgb(coeur), cV = rgb(creux), v = [];
  for (let i = 0; i < 2 * n; i++) { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; v.push([Math.cos(a) * q, Math.sin(a) * q, 0, i % 2 ? cV : cP]); }
  const tri = (a, b, c) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...nn);
    for (const p of [a, b, c]) { P.push(p[0], p[1], p[2]); N.push(nn[0] / l, nn[1] / l, nn[2] / l); C.push(...p[3]); }
  };
  const av = [0, 0, h, cC], ar = [0, 0, -h, cV];
  for (let i = 0; i < 2 * n; i++) { const a = v[i], b = v[(i + 1) % (2 * n)]; tri(av, a, b); tri(ar, b, a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return g;
}

export function ingEtoile(P = {}) {
  const o = { cristal: '#006ab8', coeur: '#28bcf0', creux: '#004070', rayons: '#1cb8f4', eclat: '#0aa0e8', etincelles: ['#ffffff', '#a8f0ff', '#ffffff', '#c8f6ff', '#ffffff'], R: .2, ...P };
  const R = o.R, g = new THREE.Group();
  g.add(piece('gemme', etoileCristal(R, R * .5, R * .42, 5, { pointe: o.cristal, coeur: o.coeur, creux: o.creux })));
  const k = new Kit(97); k.varie = .03; k.eclat = 1;
  // gerbe de rayons derrière l'étoile, dans les creux entre les branches
  for (let i = 0; i < 20; i++) {
    const a = Math.PI / 2 + i * Math.PI / 10, L = R * (i % 2 ? 1.25 : i % 4 ? 1.62 : 1.5), w = i % 2 ? .006 : .009, r0 = R * .5;
    const c = Math.cos(a), s = Math.sin(a), px = -s, py = c, m = r0 + (L - r0) * .3;
    k.plaque('lumineux', o.rayons, [[c * r0, s * r0], [c * m + px * w, s * m + py * w], [c * L, s * L], [c * m - px * w, s * m - py * w]], .004, 0, 0, -R * .12);
  }
  // éclat de cristal qui flotte en haut à droite, et deux miettes
  k.eclat = 2.5;
  k.pousse(R * 1.2, R * 1.1, R * .1, .5, 1, .4, -.5); k.tour('gemme', o.eclat, [[.0001, -R * .26], [R * .11, 0], [.0001, R * .26]], 5, 0, 0, 0); k.tire();
  k.pousse(R * 1.42, R * .82, R * .1, 1.2, 1, .3, .6); k.tour('gemme', o.eclat, [[.0001, -R * .09], [R * .04, 0], [.0001, R * .09]], 4, 0, 0, 0); k.tire();
  // étincelles autour, scintillement sur la pointe du cœur
  const E = o.etincelles;
  [[-R * 1.25, R * .95, .05, R * .2], [R * 1.3, -R * .55, .04, R * .16], [-R * 1.05, -R * 1.0, .03, R * .13], [R * .2, R * 1.45, .02, R * .12], [-R * 1.5, R * .1, .02, R * .1]]
    .forEach(([x, y, z, s], i) => etincelle(k, E[i % E.length], s, x, y, z));
  etincelle(k, '#ffffff', R * .26, -R * .05, R * .06, R * .36 + .006);
  g.add(monter(k)); return g;
}
