/* LE WAKANDA : sur la montagne verte du bout de l'île, la cité cachée, tours rondes couleur de sable aux toits de chaume doré cerclés de lumière violette ;
   à la tête des chutes qui tombent de l'île, la grande panthère noire de pierre veille, et le roi en tenue de panthère, collier d'argent, croise les bras sur la poitrine.
   Construit dans le repère de l'île (H = hauteur du sol). */
import { cristaux } from '../../socle/index.js';
import { PI, sin, cos, bx, barre, perle, lum, equipier } from './communs.js';
const SABLE = '#dcae7c', CHAUME = '#c8903a', VIBRA = '#b06aff', NOIRP = '#1c1c26';
function tourRonde(k, h, r = .45) {
  k.tour('platre', SABLE, [[r * 1.15, 0], [r, h * .2], [r * .86, h * .6], [r * 1.05, h * .9], [r * 1.12, h]], 16); k.dome('lisse', CHAUME, r * 1.25, 0, h, 0, { sy: 1.5, n: 18 }); k.cyl('lisse', '#a8702a', r * 1.28, r * 1.3, .08, 18, 0, h - .02, 0); k.cyl('metal', '#c8c0b0', .025, .02, .4, 5, 0, h + r * 1.8, 0);
  lum(k, 2.4, q => { for (const f of [.35, .88]) q.tore('lumineux', VIBRA, r * (f > .5 ? 1.06 : .92), .022, 0, h * f, 0, { rx: PI / 2, n: 20 }); }); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .3; bx(k, 'lisse', '#3a2a24', .08, .22, .04, sin(a) * r * .9, h * .55, cos(a) * r * .9, a); }
}
const panthere = k => { k.boule('laque', NOIRP, 1, 0, .62, -.1, { sx: .42, sy: .62, sz: .5, n: 14 }); k.boule('laque', NOIRP, 1, 0, .28, -.25, { sx: .5, sy: .32, sz: .55, n: 12 }); k.boule('laque', NOIRP, .27, 0, 1.28, .12, { n: 14 }); k.boule('laque', NOIRP, 1, 0, 1.2, .34, { sx: .13, sy: .1, sz: .13, n: 8 });
  for (const v of [-1, 1]) { k.cone('laque', NOIRP, .08, .16, 5, v * .15, 1.46, .08, { rz: -v * .3 }); barre(k, 'laque', NOIRP, [v * .16, .7, .18], [v * .15, .04, .36], .14, 8, .11); perle(k, 'lumineux', '#e8d24a', .035, v * .1, 1.32, .35); }
  barre(k, 'laque', NOIRP, [0, .12, -.65], [.4, .06, -.25], .08, 6); barre(k, 'laque', NOIRP, [.4, .06, -.25], [.55, .1, .25], .07, 6); };
export function wakanda(k, T, H) {
  for (const [x, z, h, r] of [[15.6, -6.6, 2.0, .42], [16.6, -7.9, 3.0, .5], [18.0, -7.3, 2.4, .45], [16.3, -5.0, 1.3, .36], [18.9, -6.5, 1.5, .36]]) k.dans(x, H(x, z) - .1, z, x, 1, () => tourRonde(k, h, r));
  /* la panthère de pierre sur son socle, à la tête des chutes */
  k.dans(18.6, H(18.6, -4.9) - .05, -4.9, -.35, 1.3, () => { k.boite('roche', '#6a6070', .9, .5, 1.1, 0, -.2, 0); k.pousse(0, .3, 0); panthere(k); k.tire(); });
  /* le roi panthère sur le sommet, bras croisés */
  const x = 17.15, z = -6.55, y = H(x, z); k.boule('roche', '#7a7080', 1, x, y - .05, z, { sx: .55, sy: .25, sz: .45, n: 10 });
  equipier(k, x, y + .12, z, -.1, { s: 1.45, haut: NOIRP, bas: NOIRP, peau: NOIRP, coupe: 'aucun', pieds: NOIRP, g: [[.16, .56, .14], [-.05, .7, .16]], d: [[.16, .58, .15], [-.05, .72, .17]], plus: (q, a) => { for (const v of [-1, 1]) { q.cone('lisse', NOIRP, .03, .07, 4, v * .075, a.T + .1, 0, { rz: -v * .2 }); perle(q, 'lumineux', '#e8f0ff', 1, v * .045, a.T + .015, .118, { sx: .035, sy: .018, sz: .01 }); } q.tore('metal', '#e8eef6', .09, .014, 0, .74, .02, { rx: PI / 2 - .3, n: 14 }); lum(q, 2.2, r => { for (const v of [-1, 1]) barre(r, 'lumineux', VIBRA, [v * .03, .7, .115], [v * .1, .4, .1], .012, 3); }); } });
  /* les cristaux de vibranium au pied de la montagne */
  for (const [cx, cz, s] of [[19.4, -5.9, .5], [15.4, -4.4, .4], [17.8, -4.2, .35]]) cristaux(k, VIBRA, cx, H(cx, cz), cz, s, 5);
}
