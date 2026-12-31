/* LE LAGON DE « SEUL AU MONDE » : un îlot de sable, un cocotier penché, un feu de détresse ; le naufragé hirsute, en loques, tend le bras vers son seul ami, le ballon de volley au visage peint
   d'une main rouge, qui s'éloigne au fil de l'eau en dansant sur les vagues. Son radeau à voile attend sur la plage, avec les colis échoués (l'un porte deux ailes peintes). Repère : le milieu de l'îlot, au ras de l'eau. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, barbe, ronds, palmeLA, SABLE, NOIRS } from './communs.js';
export const FEU = [.5, .25, -.35];
/* Le ballon : blanc, coutures grises, et la main rouge qui lui fait un visage */
export function ballon(q, r = .17) {
  q.boule('lisse', '#f6f4ee', r, 0, 0, 0, { n: 16 }); for (const a of [0, 2.1, 4.2]) q.tore('lisse', '#b8b4ac', r * 1.005, .006, 0, 0, 0, { rx: a, ry: a * .7, n: 24, arc: PI * .8 });
  q.pousse(0, -.01, r * .86, 0, 1, -.15); perle(q, 'lisse', '#c8262a', r * .42, 0, -.02, 0, { sz: .25, sy: 1.05 }); for (let i = 0; i < 4; i++) perle(q, 'lisse', '#c8262a', r * .1, -r * .27 + i * r * .18, r * (.5 + .08 * (i % 3 === 0 ? 0 : 1)), -.01, { sy: 2.2, sz: .35 }); perle(q, 'lisse', '#c8262a', r * .1, r * .45, r * .05, -.01, { sy: 2, sz: .35, rz: -1 });
  for (const v of [-1, 1]) perle(q, 'lisse', NOIRS, r * .07, v * r * .14, r * .1, .02, { sz: .4 }); bx(q, 'lisse', NOIRS, r * .3, r * .04, .01, 0, -r * .14, .02); q.tire();
}
export function naufrage(k, T) {
  const n = T.ici(k);
  /* l'îlot, le cocotier, le feu, le radeau, les colis */
  k.dome('platre', SABLE, 1.25, 0, -.28, 0, { n: 24, sy: .4, sz: .85 }); k.dome('platre', '#d8b06a', .5, -.55, .05, .3, { n: 12, sy: .25 }); k.dans(-.45, .05, -.25, 2.4, 1, () => { k.pousse(0, 0, 0, 0, 1, 0, -.28); palmeLA(k, 1.7, '#3f9a48'); k.tire(); for (let i = 0; i < 3; i++) perle(k, 'lisse', '#7a5a30', .07, .52 + .08 * cos(i * 2.1), 1.5 + .05 * sin(i * 2.1), .06 * sin(i * 2.1)); });
  for (let i = 0; i < 6; i++) barre(k, 'bois', '#8a6a48', [FEU[0] + .16 * cos(i * 1.05), FEU[1] - .12, FEU[2] + .16 * sin(i * 1.05)], [FEU[0], FEU[1] + .14, FEU[2]], .04); const fl = [0, 1].map(i => T.piece(n, q => lum(q, 2, () => q.cone('lumineux', i ? '#ffd65a' : '#ff7a2a', .08 - i * .02, .3 - i * .08, 6, 0, 0, 0)), { x: FEU[0], y: FEU[1] - .06, z: FEU[2] }));
  k.dans(.35, .08, .62, .5, .8, () => { for (let i = 0; i < 6; i++) barre(k, 'bois', i % 2 ? '#9a7a50' : '#7a5a3a', [-.36 + i * .14, .05, -.55], [-.36 + i * .14, .05, .55], .13, 7); for (const z of [-.4, .35]) barre(k, 'lisse', '#c8b88a', [-.42, .12, z], [.42, .12, z], .03); barre(k, 'bois', '#7a5a3a', [0, .1, 0], [0, 1.25, 0], .05); k.plaque('lisse', '#c9c4b8', [[0, 0], [.62, 0], [.55, .9], [0, .95]], .02, 0, .3, 0, { ry: -.3 }); });
  for (const [x, z, a] of [[.95, -.2, .4], [.82, .1, -.3]]) k.dans(x, .02, z, a, 1, () => { k.boite('lisse', '#b8864e', .24, .18, .2, 0, 0, 0); bx(k, 'lisse', '#e8d8b0', .25, .02, .04, 0, .09, 0); }); k.dans(.95, .2, -.2, .4, 1, () => { for (const v of [-1, 1]) k.plaque('lisse', '#f2c440', [[0, 0], [v * .1, .02], [v * .08, .05], [v * .05, .04]], .01, 0, 0, .101); });
  /* le naufragé : barbe et cheveux longs, maillot en lambeaux, le bras tendu vers le ballon */
  const h = acteur(T, n, { x: -.3, y: .16, z: .25, ry: .6, s: .82 }, { haut: '#ece6d6', bas: '#9a8462', p: 0, ch: 6, coupe: 'long', chev: '#6a4a30', pieds: '#e8b48c', g: 'bas', plus: (q, a) => { barbe(q, a.T, '#6a4a30', .14); for (let i = 0; i < 4; i++) q.cone('lisse', '#ece6d6', .03, .08, 3, -.09 + i * .06, .34, .1, { rx: PI }); } }, 'd');
  /* le ballon qui part à la dérive, en rond autour de l'îlot ; ses ronds dans l'eau */
  const w = T.piece(n, q => ballon(q, .2));
  ronds(T, n, [0, -.1, 0], { n: 3, r0: 1.2, r: 1.9, ez: .85, duree: 4 });
  T.anime(t => { const u = t * .2, x = 1.75 * sin(u), z = 1.12 + .22 * cos(u * 2) - .25 * Math.abs(sin(u)) ** 3; w.position.set(x, -.02 + .04 * sin(t * 2.1), z); w.rotation.set(.15 * sin(t * 1.7), 0, .12 * sin(t * 1.3)); h.corps.rotation.y = Math.atan2(x + .3, z - .25) - .2; h.d.rotation.set(-1.45 + .1 * sin(t * 2), 0, .1); fl.forEach((o, i) => o.scale.set(1, .8 + .3 * sin(t * (8 + 3 * i)), 1)); });
}
