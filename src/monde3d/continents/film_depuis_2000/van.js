/* LE DÉSERT DE « NOMADLAND » : un fourgon blanc tout simple, garé pour la nuit au milieu de l'armoise ; une guirlande d'ampoules court jusqu'à un piquet.
   La voyageuse en bonnet, assise sur sa chaise pliante, tend les mains vers le feu de camp ; plus loin un camping-car voisin et des collines rayées de rose. Repère : le milieu du fourgon, son flanc vers +z. */
import { PI, sin, bx, barre, perle, lum, acteur, bonnet, hor, BLANC, VITRE, NOIRS } from './communs.js';
export const FEU = [.95, .12, 1.0];
export function van(k, T, A) {
  const n = T.ici(k);
  /* le fourgon : caisse haute, nez incliné, porte coulissante entrouverte, roue de secours au cul */
  k.boite('laque', BLANC, 1.55, .72, .74, -.15, .2, 0); k.boite('laque', BLANC, .5, .42, .72, .82, .2, 0); k.plaque('laque', BLANC, [[.5, .6], [1.02, .6], [.66, .92], [.5, .92]], .72, 0, 0, 0); bx(k, 'lisse', VITRE, .4, .02, .6, .848, .76, 0, 0, 0, -.726);
  for (const v of [-1, 1]) { bx(k, 'lisse', VITRE, .38, .24, .02, .55, .64, v * .372); bx(k, 'lisse', '#8a96a8', 1.58, .04, .75, -.15, .2, 0); } bx(k, 'lisse', VITRE, .3, .24, .02, -.2, .62, .372); bx(k, 'lisse', '#e2a050', .36, .5, .02, .15, .28, .38); bx(k, 'lisse', '#d8d4cc', .5, .04, .5, -.4, .93, 0);
  for (const [x, v] of [[-.6, -1], [-.6, 1], [.75, -1], [.75, 1]]) hor(k, 'lisse', NOIRS, .17, .12, x, .17, v * .36, 12); hor(k, 'lisse', NOIRS, .16, .1, -.98, .55, 0, 12, .16, { ry: PI / 2 }); perle(k, 'lumineux', '#ff5a3a', .03, -.94, .4, .3); perle(k, 'lumineux', '#fff2c0', .035, 1.08, .36, .26);
  /* la chaise, la voyageuse, le feu, la petite table et sa tasse */
  k.dans(.55, 0, 1.05, -1.1, 1, () => { for (const v of [-1, 1]) { barre(k, 'metal', '#4a4a52', [v * .15, 0, -.15], [v * .15, .3, .15], .025); barre(k, 'metal', '#4a4a52', [v * .15, 0, .15], [v * .15, .3, -.15], .025); } bx(k, 'tissu', '#2f6f6a', .32, .03, .28, 0, .28, 0); bx(k, 'tissu', '#2f6f6a', .32, .3, .03, 0, .3, -.15, 0, -.2); });
  const f = acteur(T, n, { x: .55, y: .1, z: 1.05, ry: -1.1, s: .85 }, { assis: true, haut: '#6f6248', veste: '#6f6248', bas: '#3a4258', p: 2, ch: 5, coupe: 'aucun', g: 'devant', plus: (q, a) => { bonnet(q, a.T + .02, '#4a4a58', '#6a6a78'); q.boule('lisse', '#b8b4ae', .1, 0, a.T - .05, -.06, { n: 9, sy: .9 }); } }, 'd');
  for (let i = 0; i < 5; i++) barre(k, 'bois', '#6a4a30', [FEU[0] + .22 * Math.cos(i * 1.26), .02, FEU[2] + .22 * Math.sin(i * 1.26)], [FEU[0], .22, FEU[2]], .05); for (let i = 0; i < 8; i++) k.roc('roche', '#8a8478', .07, FEU[0] + .3 * Math.cos(i * .79), .04, FEU[2] + .3 * Math.sin(i * .79), i);
  const fl = [0, 1, 2].map(i => T.piece(n, q => lum(q, 2, () => { q.cone('lumineux', i === 1 ? '#ffd65a' : '#ff8a2a', .09 - i * .015, .34 - i * .06, 6, 0, 0, 0); }), { x: FEU[0] + .05 * (i - 1), y: .1, z: FEU[2] + .04 * (i - 1) }));
  bx(k, 'bois', '#9a7048', .3, .03, .22, .2, .3, 1.55); for (const [x, z] of [[.07, 1.46], [.33, 1.46], [.07, 1.64], [.33, 1.64]]) barre(k, 'bois', '#7a5838', [x, 0, z], [x, .3, z], .025); k.cyl('lisse', '#e8e0d0', .035, .03, .07, 8, .24, .33, 1.55);
  /* la guirlande, du toit au piquet */
  barre(k, 'bois', '#6a4a30', [1.6, 0, .4], [1.6, 1.05, .4], .04); bx(k, 'lisse', '#c8402c', .1, .07, .02, 1.6, .55, .42); A.file(k, [[-.9, .95, .36], [-.2, .82, .7], [.6, .88, .7], [1.6, 1.02, .4]], .14, .028, { c: '#ffd890', e: 2.2 });
  /* le camping-car voisin, au loin, et les collines rayées */
  k.dans(-1.7, 0, -1.5, .5, .6, () => { k.boite('laque', '#eeeae0', 1.6, .8, .78, 0, .25, 0); bx(k, 'lisse', '#c0603a', 1.62, .08, .8, 0, .55, 0); k.boite('laque', '#eeeae0', .5, .35, .76, .95, .25, 0); for (const x of [-.5, .5]) hor(k, 'lisse', NOIRS, .16, .8, x, .17, 0, 12); for (let i = 0; i < 3; i++) bx(k, 'lisse', VITRE, .24, .18, .8, -.5 + i * .4, .72, 0); });
  for (const [x, z, s] of [[-.3, -2.3, 1], [.7, -2.0, .7], [1.6, -1.6, .85]]) k.dans(x, -.05, z, x, s, () => { for (let i = 0; i < 6; i++) k.cyl('roche', ['#e8c8b0', '#d99a90', '#f0dcc4', '#c98078', '#ecd0b8', '#b8706a'][i], .62 - (i + 1) * .1, .62 - i * .1, .15, 9, 0, i * .15, 0); });
  T.anime(t => { fl.forEach((o, i) => { o.scale.set(1, .8 + .35 * sin(t * (7 + i * 2.3) + i), 1); o.rotation.z = .1 * sin(t * 5 + i); }); f.d.rotation.x = -1.1 + .12 * sin(t * 1.3); });
}
