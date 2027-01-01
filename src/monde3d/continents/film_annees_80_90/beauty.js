/* LA MAISON DE BANLIEUE : façade de planches blanches, volets noirs, porte rouge vif, barrière de piquets blancs. Les rosiers débordent de roses rouges énormes,
   des pétales s'envolent en tourbillon, et un sac plastique blanc danse dans le vent avec les feuilles mortes. Repère : le pied de la façade ; façade basse, elle est devant la route. */
import { PI, TAU, sin, cos, bx, barre, perle, phase, frise, feuillage, hasard } from './communs.js';
const BLANC = '#f4f2ec', ROSE = '#e0102a', ROSEF = '#a80a20', FEUILLE = '#2f6a2a';
const rose = (k, x, y, z, r) => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; k.boule('lisse', i % 2 ? ROSE : '#f0203a', r * .62, x + cos(a) * r * .45, y, z + sin(a) * r * .45, { n: 7, sy: .7 }); } k.boule('lisse', ROSEF, r * .5, x, y + r * .25, z, { n: 7 }); };
export function beauty(k, T) {
  const n = T.ici(k), r = hasard(41);
  /* la façade : planches, toit à pignon, porte rouge, deux fenêtres à volets, petit perron */
  k.boite('bois', BLANC, 2.6, 1.3, .8, 0, 0, -1.3); for (let i = 0; i < 8; i++) bx(k, 'bois', '#e2e0da', 2.62, .02, .82, 0, .12 + i * .15, -1.3); k.prisme('ardoise', '#4a4a5a', 2.8, .75, 1.0, 0, 1.3, -1.3); k.plaque('bois', BLANC, [[-1.3, 0], [1.3, 0], [0, .62]], .04, 0, 1.3, -.88);
  bx(k, 'lisse', ROSE, .38, .78, .04, 0, .08, -.88); perle(k, 'metal', '#e8c060', .03, .12, .45, -.85); bx(k, 'bois', BLANC, .5, .06, .06, 0, .86, -.87); k.boite('pierre', '#c8c4bc', .8, .08, .35, 0, 0, -.72);
  for (const v of [-1, 1]) { bx(k, 'lisse', '#ffe8b0', .42, .42, .03, v * .8, .45, -.89); bx(k, 'bois', BLANC, .48, .04, .05, v * .8, .43, -.88); for (const w of [-1, 1]) bx(k, 'lisse', '#24222a', .14, .48, .04, v * .8 + w * .3, .42, -.88); }
  /* la barrière de piquets blancs */
  for (let i = 0; i < 15; i++) { const x = -1.6 + i * .23; if (Math.abs(x) < .3) continue; k.plaque('bois', BLANC, [[-.04, 0], [.04, 0], [.04, .44], [0, .5], [-.04, .44]], .03, x, 0, .55); } for (const y of [.14, .34]) for (const v of [-1, 1]) bx(k, 'bois', BLANC, 1.35, .05, .03, v * .98, y, .52);
  /* les rosiers et leurs roses */
  for (const [x, z, s] of [[-.95, -.45, 1], [.95, -.45, 1], [-1.5, .05, .8], [1.5, .05, .8], [-.55, .2, .65], [.6, .25, .7]]) { feuillage(k, FEUILLE, .38 * s, x, .3 * s, z, x * 5, { leger: true }); for (let i = 0; i < 6; i++) rose(k, x + r(-.3, .3) * s, .28 * s + r(.0, .3) * s, z + r(-.2, .25) * s, .11 * s); }
  /* les pétales en tourbillon, le sac plastique et les feuilles */
  const P = frise(14, i => T.piece(n, q => q.boule('lisse', i % 3 ? ROSE : '#ff3a50', .05, 0, 0, 0, { n: 6, sy: .25 }), { graine: i }));
  T.anime(t => P.forEach((p, i) => { const u = phase(t, 6, i / 14), a = u * 9 + i * 2.1, R = .3 + 1.2 * u; p.position.set(cos(a) * R * .9, .4 + 2.2 * u, .1 + sin(a) * R * .5); p.rotation.set(t * 3 + i, t * 2, i); p.scale.setScalar(Math.max(.001, Math.min(1, u * 8, (1 - u) * 5))); }));
  const S = T.piece(n, q => { q.boule('lisse', '#f8f8fb', .16, 0, 0, 0, { n: 9, sx: 1.1, sy: 1.3, sz: .55 }); for (const v of [-1, 1]) q.cone('lisse', '#f0f0f6', .04, .12, 5, v * .08, .17, 0, { rz: -v * .3 }); }), F = frise(5, i => T.piece(n, q => q.plaque('feuille', ['#e0a02a', '#c8602a', '#a8402a'][i % 3], [[0, -.06], [.05, 0], [0, .07], [-.05, 0]], .01), { graine: i + 20 }));
  T.anime(t => { const a = t * .7; S.position.set(1.9 * cos(a) + .3 * sin(a * 3), 1.0 + .45 * sin(a * 2.3) + .2 * sin(a * 5), .9 + .4 * sin(a)); S.rotation.set(.6 * sin(t * 1.7), t * 1.1, .5 * sin(t * 1.3)); F.forEach((f, i) => { const b = a + .5 + i * .35; f.position.set(1.9 * cos(b) + .2 * sin(b * 4 + i), .5 + .35 * sin(b * 2.1 + i) + .15 * i, .9 + .5 * sin(b)); f.rotation.set(t * 2 + i, t * 3, i); }); });
}
