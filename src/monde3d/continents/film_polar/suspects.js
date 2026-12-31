/* USUAL SUSPECTS : la séance d'identification. Cinq hommes alignés contre la toise murale, sous la rampe de néons ; le cinquième, veste beige et main recroquevillée, boite en se dandinant…
   et de temps en temps, quand personne ne regarde, il se redresse tout droit. Repère : le pied du mur, face à +z ; rend les faisceaux de la rampe. */
import { bx, barre, lum, acteur, equipier, pegre, feutre } from './communs.js';
export function suspects(k, T) {
  k.boite('platre', '#b8bccd', 3.8, 2.3, .16, 0, 0, -.55); bx(k, 'lisse', '#5a5e74', 3.9, .1, .22, 0, 2.3, -.55);
  for (let i = 0; i < 19; i++) { const y = .2 + i * .1, gros = i % 5 === 0; bx(k, 'lisse', '#2a2a38', gros ? 3.6 : 3.4, gros ? .035 : .015, .02, 0, y, -.465); }
  barre(k, 'metal', '#3a3a46', [-1.9, 2.75, .3], [1.9, 2.75, .3], .1); for (const v of [-1, 1]) barre(k, 'metal', '#3a3a46', [v * 1.9, 2.75, .3], [v * 1.9, 2.3, -.5], .06); lum(k, 1.8, q => bx(q, 'lumineux', '#f4f8ff', 3.6, .04, .1, 0, 2.68, .3));
  const R = T.ici(k), O = [pegre({ veste: '#2a2a36', haut: '#3a3a4a', p: 0, ch: 5, cravate: false }), { haut: '#2a2228', bas: '#3a3a4a', p: 2, ch: 0, coiffe: 'casquette', cc: '#3a3a4a' }, pegre({ veste: '#7a5a3a', haut: '#e8dcc0', bas: '#7a5a3a', p: 3, ch: 3, pochette: '#c8243a', cravate: '#3a2a20' }), { haut: '#6a6a7a', veste: '#5a5a6a', bas: '#3a3a46', p: 0, ch: 1 }, { haut: '#e8e0d0', veste: '#c9b48a', bas: '#8a7a64', p: 2, ch: 1, coupe: 'court' }];
  const S = O.map((o, i) => acteur(T, R, { x: -1.44 + i * .72, z: -.2, s: 1.02 + .04 * Math.sin(i * 2.3) }, o, i === 4 ? 'd' : ''));
  T.anime(t => { const u = t % 11, droit = u > 8.4 && u < 10.2 ? 1 : 0, b = Math.abs(Math.sin(t * 1.8)); S[4].corps.rotation.z = droit ? 0 : -.1 - .06 * b; S[4].corps.position.y = droit ? .03 : -.03 * b; S[4].d.rotation.set(droit ? -.1 : -1.0, 0, droit ? .1 : -.5); S[1].corps.rotation.y = .3 * Math.max(0, Math.sin(t * .5)); S[2].corps.rotation.y = -.2 * Math.max(0, Math.sin(t * .37 + 1)); });
  return [-1.44, -.72, 0, .72, 1.44].map(x => [[x, 2.65, .3], [x, 0, -.1], .45, '#eef4ff', .35, .1]);
}
