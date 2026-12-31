/* LE VILLAGE MINIER DE « BILLY ELLIOT » : la rangée de maisons de brique toutes pareilles, cheminées fumantes, et au bout le chevalement noir du puits dont la grande roue tourne.
   Dans la rue, le garçon en tee-shirt blanc s'envole en grand écart au lieu d'aller à la boxe ; derrière lui, trois petites ballerines en tutu font leurs pliés à la barre, deux mineurs casqués en grève
   le regardent, les bras croisés ; dans le ring, la boxeuse en peignoir vert tape le sac. Repère : le milieu de la rue, les maisons au fond. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, equipier, acteur, marcheur, lon, BRIQUE, BRIQUE2, ARDOISE, NOIRS, BLANC } from './communs.js';
export const CHEMINEES = [[-1.95, 1.45, -1.75], [-.55, 1.45, -1.75]];
const casque = (q, T) => { q.dome('lisse', '#f2c43a', .145, 0, T + .02, 0, { n: 10, sy: .85 }); q.cyl('lisse', '#f2c43a', .17, .17, .015, 12, 0, T + .02, 0); perle(q, 'lumineux', '#fff2c0', .03, 0, T + .08, .14); };
const tutu = (q, a) => q.cyl('tissu', '#f8f4fa', .2, .24, .04, 14, 0, .42 + a.h, 0);
export function mine(k, T) {
  const n = T.ici(k);
  /* la rangée de maisons : briques, portes de couleur, fenêtres à guillotine, toit d'ardoise, cheminées */
  for (let i = 0; i < 4; i++) k.dans(-2.3 + i * .7, 0, -1.75, 0, 1, () => { k.boite('brique', i % 2 ? BRIQUE : BRIQUE2, .7, .85, .7, 0, 0, 0); bx(k, 'lisse', ['#2f5a3a', '#2a3a6a', '#8a2a2a', '#3a3a3a'][i], .16, .4, .03, -.18, 0, .35); bx(k, 'lisse', '#e8e0d0', .2, .04, .04, -.18, .41, .35); lum(k, .9, q => { bx(q, 'lumineux', '#ffd890', .18, .2, .02, .14, .14, .355); bx(q, 'lumineux', '#ffd890', .18, .2, .02, .14, .52, .355); bx(q, 'lumineux', '#ffd890', .18, .2, .02, -.18, .52, .355); }); });
  k.prisme('lisse', ARDOISE, .8, .4, 2.84, -1.25, .85, -1.75, PI / 2); for (const [x, y, z] of CHEMINEES) k.boite('brique', BRIQUE2, .16, y - 1.05, .16, x, 1.05, z);
  /* le chevalement : deux jambes en treillis, la tête, la grande roue qui tourne ; la salle des machines */
  k.dans(1.65, 0, -1.9, 0, 1, () => { for (const v of [-1, 1]) { barre(k, 'metal', '#2a2a32', [v * .4, 0, 0], [v * .12, 1.6, 0], .06); for (let i = 0; i < 5; i++) { const y = i * .32; barre(k, 'metal', '#2a2a32', [v * (.4 - .28 * y / 1.6), y, 0], [-v * (.4 - .28 * (y + .32) / 1.6), y + .32, 0], .03); } } barre(k, 'metal', '#2a2a32', [0, 1.6, 0], [0, .2, 1.0], .06); bx(k, 'metal', '#2a2a32', .4, .08, .3, 0, 1.58, 0); k.boite('brique', BRIQUE, .7, .6, .5, .9, 0, .1); bx(k, 'lisse', ARDOISE, .76, .06, .56, .9, .6, .1); });
  const ro = T.piece(n, q => { q.tore('lisse', '#3a3a42', .3, .025, 0, 0, 0, { n: 24 }); for (let i = 0; i < 6; i++) barre(q, 'lisse', '#3a3a42', [0, 0, 0], [.3 * cos(i * PI / 3), .3 * sin(i * PI / 3), 0], .02); }, { x: 1.65, y: 1.78, z: -1.9 });
  k.dans(1.3, 0, -.9, .3, 1, () => { bx(k, 'metal', '#4a4a52', .4, .22, .26, 0, .08, 0); for (const v of [-1, 1]) lon(k, 'lisse', NOIRS, .06, .04, v * .21, .07, 0, 8); for (let i = 0; i < 6; i++) k.roc('roche', NOIRS, .07, -.12 + (i % 3) * .12, .32, -.05 + (i >> 1 & 1) * .1, i); });
  /* le garçon qui s'envole en grand écart */
  const b = marcheur(T, n, { x: -.4, y: 0, z: .55, ry: .2, s: .72 }, { haut: BLANC, bas: '#6a6a78', p: 2, ch: 1, coupe: 'court', pieds: '#f4f4f4' });
  /* la classe de danse : la barre et trois petites ballerines */
  k.dans(-1.9, 0, .1, .35, 1, () => { barre(k, 'bois', '#c8a060', [-.6, .45, -.12], [.6, .45, -.12], .03); for (const x of [-.6, .6]) barre(k, 'metal', '#8a8a92', [x, 0, -.12], [x, .45, -.12], .025); });
  const D = [-.45, 0, .45].map((x, i) => acteur(T, n, { x: -1.9 + x * .94, y: 0, z: .1 + .16 + x * .34, ry: .35, s: .52 }, { robe: false, haut: '#f8f4fa', bas: '#f4e8ee', p: [2, 1, 3][i], ch: i * 2, coupe: 'chignon', pieds: '#f4c8d4', plus: tutu }, 'gd'));
  /* les deux mineurs en grève, casqués, bras croisés */
  for (const [x, z, a] of [[.3, -.7, -.3], [.75, -.55, -.6]]) equipier(k, x, 0, z, a, { s: .8, haut: '#4a4a52', veste: '#3a3a40', bas: '#3a3a40', p: 2, ch: 3, coupe: 'court', g: [[-.12, .5, .14], [.08, .52, .14]], d: [[.12, .5, .14], [-.08, .52, .14]], plus: (q, a2) => casque(q, a2.T) });
  /* le ring, le sac de frappe, la boxeuse en peignoir vert */
  k.dans(1.55, 0, .7, -.2, 1, () => { bx(k, 'bois', '#3a4a7a', 1.1, .14, 1.0, 0, 0, 0); for (const [x, z] of [[-.5, -.45], [.5, -.45], [-.5, .45], [.5, .45]]) barre(k, 'metal', '#e8e8f0', [x, .14, z], [x, .65, z], .03); for (const [y, c] of [[.32, '#d02a2a'], [.47, '#f4f4f4'], [.62, '#2a4ad0']]) { barre(k, 'lisse', c, [-.5, y, .45], [.5, y, .45], .015); barre(k, 'lisse', c, [.5, y, -.45], [.5, y, .45], .015); barre(k, 'lisse', c, [-.5, y, -.45], [-.5, y, .45], .015); } barre(k, 'metal', '#3a3a44', [.25, .14, -.3], [.25, 1.15, -.3], .03); barre(k, 'metal', '#3a3a44', [.25, 1.15, -.3], [0, 1.15, -.3], .025); });
  const sac = T.piece(n, q => { barre(q, 'lisse', '#3a3a44', [0, 0, 0], [0, -.15, 0], .01); q.cyl('lisse', '#8a2a2a', .08, .08, .35, 10, 0, -.5, 0); }, { x: 1.61, y: 1.15, z: .41 });
  const bo = acteur(T, n, { x: 1.5, y: .14, z: .74, ry: 2.8, s: .72 }, { haut: '#2f9a5a', veste: '#2f9a5a', bas: '#2f9a5a', p: 0, ch: 1, coupe: 'chignon', main: (q, v) => perle(q, 'lisse', '#c8202c', .06, v * .05, -.38, .06) }, 'gd');
  T.anime(t => {
    const u = t * .7 % 1, s = u < .35 ? sin(PI * u / .35) : 0; b.corps.position.y = .55 * s; b.j[0].rotation.x = -1.4 * s; b.j[1].rotation.x = 1.4 * s; b.g.rotation.set(0, 0, -2.6 * s - .2); b.d.rotation.set(0, 0, 2.6 * s + .2); b.corps.rotation.y = .2 + (u < .35 ? 0 : TAU * Math.min(1, (u - .4) / .3));
    D.forEach((d, i) => { const p = sin(t * 1.6 + i * .4); d.corps.position.y = -.05 * (1 + p) / 2; d.g.rotation.set(0, 0, -.6 - .9 * (1 + p) / 2); d.d.rotation.set(-.3, 0, .6 + .9 * (1 + p) / 2); });
    ro.rotation.z = t * 1.2; const c = t * 4 % 1, f = c < .5 ? 1 : 0; bo.g.rotation.x = -1.5 - .3 * f; bo.d.rotation.x = -1.5 - .3 * (1 - f); sac.rotation.x = .15 * sin(t * 8);
  });
}
