/* LE PASSAGE PIÉTON : quatre garçons en file sur les bandes blanches, à grands pas, tous du même pied sauf le troisième, qui est pieds nus.
   Costume blanc, costume noir, costume gris, tout en jean. Repère : milieu du passage ; la rue file vers le joueur (+z), ils traversent vers +x. */
import { M, perche, PI } from './communs.js';
import { perso, PEAUX } from './corps.js';
export function passage(k) {
  k.boite('pierre', '#514a63', 2.4, .07, 2.0, 0, -.03, 0); for (const v of [-1, 1]) k.boite('pierre', '#d9cfdc', .16, .1, 2.0, v * 1.26, -.03, 0);
  for (let i = 0; i < 6; i++) k.boite('lisse', '#f7f2e8', .23, .012, 1.3, -.975 + i * .39, .04, 0);
  /* les deux balises du passage : mât rayé noir et blanc, globe orangé */
  for (const [x, z] of [[-1.26, .92], [1.26, -.92]]) { for (let i = 0; i < 6; i++) k.cyl('lisse', i % 2 ? '#f7f2e8' : '#1d1a22', .035, .035, .2, 7, x, .07 + i * .2, z); k.boule('lumineux', '#ffb53a', .095, x, 1.36, z, { n: 9 }); }
  const pas = (a, o) => ({ s: 1.18, peau: 0, manches: true, pd: [-.055, .03, a * .17], pg: [.055, .03, -a * .17], md: [-.14, .34, -a * .1], mg: [.14, .34, a * .12], genoux: [0, 0, 1], ...o });
  /* de l'avant vers l'arrière de la file */
  perso(k, .72, .04, .05, PI / 2, pas(1, { haut: '#f7f3ea', bas: '#f7f3ea', chauss: '#f7f3ea', coiffe: 'long', teinte: '#6a3f24', barbe: true }));
  perso(k, .24, .04, -.02, PI / 2, pas(1, { haut: '#1d1a22', bas: '#1d1a22', chauss: '#1d1a22', coiffe: 'long', teinte: '#2a1c18', barbe: true }));
  perso(k, -.24, .04, .04, PI / 2, pas(-1, { haut: '#5d6678', bas: '#5d6678', chauss: PEAUX[0], coiffe: 'court', teinte: '#2a1c18' }));
  perso(k, -.72, .04, -.03, PI / 2, pas(1, { haut: '#4f76b8', bas: '#3c5f9e', chauss: '#e9dcc4', coiffe: 'long', teinte: '#3a2618', barbe: true }));
}
