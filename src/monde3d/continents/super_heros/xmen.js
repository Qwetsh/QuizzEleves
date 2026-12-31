/* LES MUTANTS : le griffu en jaune et bleu, masque à pointes, six lames d'acier sorties des poings ; le maître du magnétisme, casque rouge et cape violette,
   fait flotter une voiture au-dessus de sa tête ; la femme aux cheveux blancs appelle l'orage et la foudre ; le professeur chauve veille dans son fauteuil roulant. */
import { PI, sin, cos, bx, barre, perle, lum, acteur, equipier, cape } from './communs.js';
const JAU = '#f2c81a', BLE = '#2a4ab8';
const griffes = (q, v, [x, y, z]) => { for (let i = -1; i <= 1; i++) barre(q, 'metal', '#e8eef6', [x + i * .022, y - .02, z + .03], [x + i * .03, y - .25, z + .05], .012, 4); };
const voiture = q => { q.boite('laque', '#3a9ad8', 1.0, .26, .5, 0, .1, 0); q.boite('laque', '#3a9ad8', .55, .22, .46, -.05, .34, 0); bx(q, 'lisse', '#c8e8ff', .5, .17, .47, -.05, .36, 0); for (const x of [-.32, .32]) for (const v of [-1, 1]) q.cyl('lisse', '#1c1c22', .11, .11, .08, 10, x, .07, v * .25, { rx: PI / 2 }); };
export function xmen(k, T) {
  const n = T.ici(k);
  /* le griffu */
  const W = acteur(T, n, { x: -1.3, z: .4, ry: .35, s: 1.3 }, { haut: JAU, bas: BLE, peau: JAU, coupe: 'aucun', pieds: '#6a3a2a', pas: .14, main: griffes, plus: (q, a) => { for (const v of [-1, 1]) { q.plaque('lisse', BLE, [[0, 0], [.09, .02], [.16, .15], [.05, .06]], .02, v * .07, a.T + .02, .02, { ry: v > 0 ? 0 : PI, rz: 0 }); bx(q, 'lisse', BLE, .04, .3, .22, v * .12, .38, 0); } bx(q, 'lisse', '#ffffff', .1, .02, .02, 0, a.T + .02, .121); q.cyl('lisse', '#c8262a', .118, .118, .05, 12, 0, .4, 0, { sz: .8 }); } }, 'gd');
  W.g.rotation.set(-1.1, 0, -.5); W.d.rotation.set(-1.5, 0, .4);
  /* le maître du magnétisme et la voiture qui flotte */
  const M = acteur(T, n, { x: .2, z: -.4, ry: -.1, s: 1.3 }, { haut: '#c8262a', bas: '#8a1a2a', peau: '#f0c8b0', coupe: 'aucun', pieds: '#6a2a3a', plus: (q, a) => { q.dome('laque', '#d8262a', .145, 0, a.T, -.01, { n: 14 }); for (const v of [-1, 1]) bx(q, 'laque', '#d8262a', .03, .16, .1, v * .13, a.T - .12, 0); cape(q, '#6a3a9a', { vent: .2, l: .7, w: .36 }); } }, 'gd');
  M.g.rotation.set(-2.6, 0, -.35); M.d.rotation.set(-2.6, 0, .35);
  const V = T.piece(n, voiture, { x: .2, y: 2.7, z: -.4, s: 1.2 });
  /* la femme qui appelle l'orage, son nuage et ses éclairs */
  const S = acteur(T, n, { x: 1.6, z: .5, ry: -.4, s: 1.3 }, { haut: '#24242c', bas: '#24242c', peau: '#8a5a40', chev: '#f4f4f8', coupe: 'long', pieds: '#24242c', plus: (q, a) => { cape(q, '#f0f0f4', { vent: .5, l: .7, w: .38 }); for (const v of [-1, 1]) perle(q, 'lisse', '#ffffff', .022, v * .046, a.T + .012, .12); } }, 'gd');
  S.g.rotation.set(-2.8, 0, -.5); S.d.rotation.set(-2.8, 0, .5);
  T.piece(n, q => { for (let i = 0; i < 7; i++) q.boule('lisse', i % 2 ? '#5a5e78' : '#6a6e88', .4 + .1 * sin(i * 3), cos(i * 1.7) * .55, sin(i * 2.3) * .12, sin(i * 1.3) * .35, { sy: .6, n: 10 }); }, { x: 1.7, y: 3.4, z: .2 });
  const E = [0, 1].map(j => T.piece(n, q => lum(q, 3, r => { let p = [0, 0, 0]; for (let i = 0; i < 4; i++) { const s = [p[0] + (i % 2 ? .2 : -.18) * (j ? -1 : 1), p[1] - .5, p[2] + .05]; barre(r, 'lumineux', '#eaf4ff', p, s, .05); p = s; } }), { x: 1.5 + j * .5, y: 3.2, z: .3 }));
  /* le professeur dans son fauteuil */
  k.dans(-2.6, 0, -.8, .5, 1.2, () => { for (const v of [-1, 1]) { k.cyl('lisse', '#2a2a30', .26, .26, .04, 18, v * .24, .24, -.02, { rz: PI / 2 }); k.tore('metal', '#9aa0b0', .22, .012, v * .27, .26, -.02, { ry: PI / 2, n: 18 }); } bx(k, 'lisse', '#3a3a4a', .44, .06, .4, 0, .3, 0); bx(k, 'lisse', '#3a3a4a', .44, .4, .05, 0, .3, -.2);
    equipier(k, 0, .06, 0, 0, { assis: true, haut: '#3a4a6a', bas: '#3a4a6a', p: 2, coupe: 'aucun', d: 'montre', veste: '#2a3a5a' }); });
  T.anime(t => { V.position.y = 2.7 + .15 * sin(t * 1.2); V.rotation.set(.3 * sin(t * .7), t * .6, .2 * sin(t * .9)); M.corps.rotation.y = -.1 + .1 * sin(t * 1.2); W.corps.position.y = .04 * Math.abs(sin(t * 2.4)); E.forEach((e, j) => e.scale.setScalar(sin(t * 7 + j * 2) > .6 || sin(t * 3.1 + j) > .9 ? 1 : .001)); });
}
