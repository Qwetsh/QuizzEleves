/* LE DINER DES CURE-DENTS : carrelage noir et blanc, banquettes de skaï rouge, comptoir chromé. La boîte rouge est tombée, les cure-dents géants se sont éparpillés par terre,
   et le grand frère en veste beige, la tête penchée, les a déjà comptés d'un coup d'œil : l'enseigne au néon affiche 246. Repère : le milieu du carrelage. */
import { PI, sin, cos, bx, barre, perle, acteur, equipier, phase, hasard, chiffres, neon, frise, NROSE, NCYAN, CHROME } from './communs.js';
const SKAI = '#d8202e', BOIS = '#e8c890';
export function rainman(k, T) {
  const n = T.ici(k), r = hasard(246);
  /* le carrelage, la banquette, la table, le comptoir et ses tabourets */
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) bx(k, 'lisse', (i + j) % 2 ? '#f4f2ee' : '#24222a', .34, .04, .34, -1.19 + i * .34, 0, -.85 + j * .34);
  k.dans(-.9, 0, -.55, 0, 1, () => { for (const v of [-1, 1]) { k.boite('lisse', SKAI, .9, .26, .32, 0, .05, v * .42); k.boite('lisse', SKAI, .9, .5, .1, 0, .3, v * .62); for (let i = 0; i < 4; i++) bx(k, 'lisse', '#b8101e', .02, .44, .02, -.33 + i * .22, .33, v * .57); bx(k, 'metal', CHROME, .92, .03, .04, 0, .79, v * .62); }
    k.cyl('metal', CHROME, .05, .12, .48, 8, 0, .04, 0); k.boite('lisse', '#f4ecdc', .8, .04, .44, 0, .52, 0); bx(k, 'metal', CHROME, .82, .03, .46, 0, .5, 0); k.cyl('lisse', '#f4f4f0', .06, .05, .12, 10, .2, .56, .05); perle(k, 'lisse', '#3a2418', .055, .2, .67, .05, { sy: .2 }); });
  k.boite('lisse', '#7ac8c0', .5, .7, 1.9, 1.15, 0, -.3); bx(k, 'metal', CHROME, .56, .05, 1.96, 1.15, .7, -.3); for (let i = 0; i < 3; i++) { const z = -.95 + i * .62; k.cyl('metal', CHROME, .03, .08, .5, 8, .72, .04, z); k.cyl('lisse', SKAI, .15, .15, .08, 12, .72, .54, z); }
  /* l'enseigne au néon : 246 */
  for (const v of [-1, 1]) barre(k, 'metal', '#3a3842', [v * .8, 0, -1.15], [v * .8, 2.1, -1.15], .06); k.boite('lisse', '#1c1a2a', 1.9, .62, .1, 0, 1.85, -1.15); neon(k, [[-.92, 1.88, -1.09], [.92, 1.88, -1.09], [.92, 2.44, -1.09], [-.92, 2.44, -1.09]], NROSE, .025, 2.2, true); chiffres(k, '246', 0, 1.97, -1.09, .38, NCYAN, 2.6);
  /* les cure-dents éparpillés, la boîte renversée */
  k.dans(.1, .05, .25, .5, 1, () => { k.boite('lisse', SKAI, .26, .36, .14, 0, 0, 0, 0, PI / 2 - .1); bx(k, 'lisse', '#f4f2ee', .262, .08, .142, 0, .12, .1, 0, PI / 2 - .1); });
  for (let i = 0; i < 34; i++) { const a = r(-1.2, 1.2) + .9, d = r(.15, 1.1), x = .1 + cos(a) * d, z = .3 + sin(a) * d * .6; k.cyl('bois', BOIS, .012, .012, .55, 5, x, .055, z, { rz: PI / 2, ry: r(0, PI) }); }
  const D = frise(5, i => T.piece(n, q => q.cyl('bois', BOIS, .012, .012, .55, 5, 0, -.27, 0, { rz: PI / 2 }), { graine: i })); T.anime(t => D.forEach((p, i) => { const u = phase(t, 2.2, i / 5); p.position.set(.1 + .55 * u * cos(i * 1.3), .25 + .4 * u - 1.0 * u * u + .06, .3 + .5 * u * sin(i * 1.3) * .6); p.rotation.set(u * 8, i, u * 5); p.scale.setScalar(u < .9 ? 1 : .001); }));
  /* le grand frère, tête penchée ; le cadet en costume ; la serveuse */
  const R = acteur(T, n, { x: -.35, y: .04, z: .55, ry: .6, s: 1.05 }, { haut: '#d8d4d0', veste: '#c8b48a', bas: '#7a6a5a', p: 0, ch: 2, noeud: '#5a4a3a' }, 'gd'); T.anime(t => { R.corps.rotation.z = .12 + .03 * sin(t * 1.7); R.g.rotation.set(-1.1, 0, .2); R.d.rotation.set(-1.1, 0, -.2); });
  equipier(k, -1.0, .04, .95, .9, { haut: '#f4f4f4', veste: '#3a3a4a', bas: '#3a3a4a', p: 0, ch: 1, noeud: '#7a1a2a', g: 'hanche', d: 'bouche', s: 1.05 }); equipier(k, .75, .04, .7, -.7, { robe: true, haut: '#ff9ac0', p: 2, ch: 5, coupe: 'chignon', d: 'bouche', g: 'devant', plus: (q, a) => bx(q, 'tissu', '#f8f8f8', .18, .2, .02, 0, .2, .16) });
}
