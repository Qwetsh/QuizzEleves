/* LE PORTÉ DANS LE LAC : au milieu de l'eau, le professeur de danse en chemise blanche tient sa partenaire à bout de bras, allongée à l'horizontale, bras ouverts comme si elle volait ; ils tournent lentement et les ronds dans l'eau s'élargissent.
   Sur la rive, la jeune fille arrive à la fête, une pastèque dans les bras. Plus loin, le pont couvert rouge enjambe la rivière et le photographe y règle son trépied. Repères : le milieu du lac au ras de l'eau ; le milieu du pont. */
import { PI, TAU, sin, cos, bx, barre, perle, acteur, equipier, phase, notes } from './communs.js';
export function porte(k, T, H, X, Z) {
  const n = T.ici(k), duo = T.noeud(n), j = acteur(T, duo, { y: -.78, ry: PI / 2, s: 1.3 }, { haut: '#f4f2ec', bas: '#2a2a34', p: 2, ch: 3 }, 'gd');
  j.g.rotation.set(-PI * .97, 0, -.06); j.d.rotation.set(-PI * .97, 0, .06);
  const b = acteur(T, duo, { x: -.42, y: .56, rx: PI / 2 - .22, ry: PI / 2, s: 1.15 }, { haut: '#ffd8e4', bas: '#f2cba8', p: 2, ch: 1, coupe: 'boucles', pieds: '#f2cba8' }, 'gd'); b.g.rotation.set(.35, 0, -1.45); b.d.rotation.set(.35, 0, 1.45);
  const O = [0, 1, 2].map(() => T.piece(n, q => q.tore('lisse', '#eaf8ff', 1, .016, 0, .02, 0, { rx: PI / 2, n: 40 }))); T.anime(t => { duo.rotation.y = t * .3; duo.position.y = .03 * sin(t * 1.3); O.forEach((o, i) => { const u = phase(t, 3.6, i / 3), s = u < .92 ? .3 + 1.5 * u : .001; o.scale.set(s, s, s); }); });
  /* la jeune fille et sa pastèque, sur la rive */
  const x = X + 1.9, z = Z - 2.15; k.dans(1.9, H(x, z) + .12, -2.15, -.4, 1, () => { equipier(k, 0, 0, 0, 0, { s: 1.05, haut: '#f4c8d4', bas: '#e8e0c8', p: 2, ch: 1, coupe: 'boucles', g: [[.16, .5, .12], [.12, .5, .3]], d: [[.16, .5, .12], [.12, .5, .3]] }); k.boule('lisse', '#2f8a3a', .2, 0, .55, .3, { n: 14, sx: 1.25 }); for (let i = 0; i < 5; i++) k.tore('lisse', '#1d5a2a', .2, .012, 0, .55, .3, { ry: i / 5 * PI, n: 18, sx: 1.25 }); });
  notes(T, n, [[0, 1.6, 0], [-.5, 1.2, .3], [.5, 1.4, -.3]], { c: ['#ffd0e0', '#ffffff', '#c9a2f0'] });
}
export function pontCouvert(k, T) {
  const R = '#b8322a', L = 2.7, W = 1.15, Hm = .95;
  bx(k, 'bois', '#8a6a4a', W + .1, .08, L, 0, .3, 0); bx(k, 'lisse', '#2a1a18', W - .1, Hm - .05, L - .12, 0, .38, 0);
  for (const v of [-1, 1]) { k.boite('bois', R, .06, Hm, L, v * W / 2, .38, 0); bx(k, 'lisse', '#2a1a18', .08, .12, L * .7, v * W / 2, .38 + .58, 0); k.boite('pierre', '#8f8a90', W + .25, .55, .5, 0, -.2, v * (L / 2 - .12)); k.plaque('bois', R, [[-W / 2, 0], [W / 2, 0], [W / 2, Hm], [0, Hm + .52], [-W / 2, Hm]], .06, 0, .38, v * L / 2, { trous: [[[-.36, .03], [.36, .03], [.36, .78], [-.36, .78]]] }); }
  k.prisme('lisse', '#5c5a62', W + .4, .58, L + .32, 0, .38 + Hm - .02, 0);
  }
/* Le photographe du magazine, sur la berge, qui vise le pont avec son appareil sur trépied */
export function photographe(k) { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; barre(k, 'metal', '#3a3a44', [cos(a) * .22, 0, sin(a) * .22], [0, .72, 0], .03, 5); } bx(k, 'lisse', '#2a2a30', .16, .12, .2, 0, .72, 0); k.cyl('lisse', '#4a4a54', .05, .05, .14, 10, 0, .72, .1, { rx: PI / 2 }); equipier(k, 0, 0, -.42, 0, { haut: '#c2a872', bas: '#4a5a7a', p: 0, ch: 5, veste: '#a88a58', g: [[.16, .58, .1], [.06, .84, .3]], d: [[.16, .58, .1], [.06, .82, .3]] }); }
