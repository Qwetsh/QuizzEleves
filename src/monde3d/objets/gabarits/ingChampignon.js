/* CHAMPIGNONS (ingrédient) : une talle de champignons sur un coussin de mousse ; chapeaux bombés qui luisent légèrement de leur couleur,
   semés de points lumineux, lames claires et lumineuses dessous, pieds pâles un peu courbés (anneau au grand), bulbe au pied.
   ingChampignon({ chapeau, clair, lames, pied, points, spores, mousse, terre, lueur, talle: [[x, z, hauteur, rayon, inclinaison x, inclinaison z], …] })
   chapeau : la teinte qui domine ; lueur : part de la couleur des chapeaux rendue en lumière propre (0 : chapeau mat).
   Repère : coussin de mousse posé sur y = 0, champignons dressés vers +y. */
import { THREE, Kit } from '../../socle/index.js';
import { rgb, mele, pas01 } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { motte, matMat, matLueur, maille, TAU } from './ingFloreOutils.js';

const TALLE = [[.0, -.01, .26, .13, -.06, .1], [.12, .05, .17, .085, .05, -.32], [-.11, .06, .12, .065, .12, .35], [.05, .12, .06, .035, .25, -.1]];

export function ingChampignon(P = {}) {
  const o = { spores: 0, chapeau: '#00866a', clair: '#00b48e', lames: '#4ee0c0', pied: '#c4bca4', points: '#c8fff0', mousse: '#1c4430', terre: '#33251a', lueur: .2, talle: TALLE, ...P };
  const g = new THREE.Group();
  g.add(maille(matMat(), motte(.145, .068, { terre: o.terre, mousse: o.mousse, part: .15, graine: 11, pas: .005 })));
  const kc = new Kit(61), kl = new Kit(62), k = new Kit(63); kc.varie = kl.varie = k.varie = .03;
  const Cc = rgb(o.chapeau), Ccl = rgb(o.clair);
  for (const [i, [x, z, h, R, ix, iz]] of o.talle.entries()) {
    const y0 = .045;
    k.pousse(x, y0, z, i * 1.7, 1, ix, iz);
    // pied : bulbe au pied, s'affine vers le chapeau
    k.tour('lisse', o.pied, [[.0001, 0], [R * .34, 0], [R * .38, h * .08], [R * .3, h * .22], [R * .24, h * .6], [R * .22, h * .98], [.0001, h]], 20);
    if (i === 0) k.tour('lisse', o.pied, [[R * .23, h * .66], [R * .4, h * .7], [R * .42, h * .73], [R * .25, h * .78]], 24);   // anneau
    // lames : disque clair et lumineux sous le chapeau, lames rayonnantes
    kl.pousse(x, y0, z, i * 1.7, 1, ix, iz);
    kl.tour('lumineux', o.lames, [[R * .2, h * .97], [R * .93, h * .9], [R * .2, h * .985]], 28);
    for (let j = 0; j < 22; j++) { const a = j / 22 * TAU; kl.boite('lumineux', o.lames, R * .7, R * .07, .003, Math.cos(a) * R * .56, h * .9, -Math.sin(a) * R * .56, a); }
    kl.tire();
    k.tire();
    // chapeau : dôme bombé, bord légèrement roulé ; couleur : plus claire au sommet et au bord qui luit
    kc.pousse(x, y0, z, i * 1.7, 1, ix, iz);
    const H = R * .78, prof = [[R * .2, h * .97], [R * .9, h * .9], [R * 1.0, h * .93], [R * 1.02, h * .97]];
    for (let q = 1; q <= 12; q++) { const f = q / 12 * Math.PI / 2; prof.push([Math.max(.0001, R * Math.cos(f) * (1 - .06 * Math.sin(f * 2))), h + H * Math.sin(f) ** .85]); }
    kc.tour('lueur', o.chapeau, prof, 36);
    // points lumineux sur le chapeau
    const n = i === 0 ? 5 : i < 3 ? 3 : 1;
    for (let j = 0; j < n; j++) { const a = j / n * TAU + i, f = .35 + .45 * ((j * 5) % 3) / 2, rr = R * Math.cos(f) * 1.0, yy = h + H * Math.sin(f) ** .85; kc.boule('lumineux', o.points, R * (.06 + .025 * (j % 2)), Math.cos(a) * rr, yy, Math.sin(a) * rr, { n: 10, sy: .45 }); }
    kc.tire();
  }
  // le chapeau : plus clair sur le dessus (le kit ne donne qu'une couleur par forme : on repeint d'après la normale)
  const gc = kc.groupe();
  for (const m of gc.children) {
    if (m.name === 'lueur') { const nn = m.geometry.attributes.normal, c = m.geometry.attributes.color; for (let i = 0; i < nn.count; i++) c.setXYZ(i, ...mele(Cc, Ccl, .4 * pas01(.35, 1, nn.getY(i)))); m.material = matLueur(o.lueur, { cc: .5, rug: .22, k: .4 }); }
    else m.castShadow = false;
  }
  g.add(gc);
  // spores lumineuses qui flottent autour
  const ks = new Kit(64); ks.eclat = 1.5;
  [[-.13, .25, .06, .008], [.17, .3, .04, .007], [.07, .36, .1, .006], [-.06, .4, -.05, .006], [.2, .14, .1, .005]].slice(0, o.spores).forEach(([x, y, z, s]) => ks.boule('lumineux', o.points, s, x, y, z, { n: 8 }));
  g.add(monter(ks));
  const gl = kl.groupe(); for (const m of gl.children) { m.material = matLueur(.75, { cc: 0, rug: .6, k: .3 }); m.castShadow = false; } g.add(gl);
  g.add(monter(k));
  return g;
}
