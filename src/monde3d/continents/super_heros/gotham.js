/* GOTHAM : un bouquet de gratte-ciel gothiques à gradins, pierre sombre, pinacles et gargouilles, mille fenêtres jaunes. Tout en haut de la plus haute tour, sur une gargouille, le justicier aux oreilles pointues veille, cape au vent.
   Repère : le milieu du quartier ; les façades regardent vers +z, et vers +x celles que voit la caméra. */
import { PI, hasard, bx, barre, perle, equipier, fenetres, batman, cape, NUITC, GOTH, GOTH2, GOTHF, BRIQUE } from './communs.js';
/* Gargouille accroupie sur sa console, tournée vers +z */
export function gargouille(k, x, y, z, ry = 0, s = 1) { k.dans(x, y, z, ry, s, () => { bx(k, 'pierre', GOTH2, .22, .1, .5, 0, -.1, .12); k.boule('pierre', GOTH, .15, 0, .1, .22, { n: 9, sy: .85, sz: 1.2 }); k.boule('pierre', GOTH, .1, 0, .2, .4, { n: 8 }); for (const v of [-1, 1]) { k.cone('pierre', GOTH2, .03, .1, 5, v * .05, .27, .38, { rx: -.5 }); k.plaque('pierre', GOTH2, [[0, 0], [.26, .16], [.22, -.02], [.3, -.12], [.08, -.08]], .03, v * .1, .12, .14, { ry: v > 0 ? 0 : PI, rz: .2 }); perle(k, 'lumineux', '#ffcf5a', .018, v * .035, .23, .49); } }); }
/* Une tour à gradins : l × p au pied, hauteurs des étages, retrait à chaque étage, pinacles aux angles */
function tour(k, r, x, z, l, p, H, { c = GOTH, d = .45, pinacles = true, fleche = 0, cote = 1 } = {}) {
  let y = 0, L = l, P = p; for (let e = 0; e < H.length; e++) { const h = H[e]; k.boite('pierre', e % 2 ? GOTH2 : c, L, h, P, x, y, z); bx(k, 'pierre', GOTHF, L + .1, .12, P + .1, x, y + h - .12, z); fenetres(k, r, x, z + P / 2 + .01, 0, L - .24, y + .2, h - .45, { d }); fenetres(k, r, x + cote * (L / 2 + .01), z, cote * PI / 2, P - .24, y + .2, h - .45, { d: d * .8 });
    for (const a of [-1, 1]) bx(k, 'pierre', GOTHF, .12, h, .12, x + a * (L / 2 - .02), y, z + P / 2 - .02); if (pinacles && e < H.length - 1) for (const a of [-1, 1]) for (const b of [-1, 1]) { k.boite('pierre', GOTH2, .14, .3, .14, x + a * (L / 2 - .06), y + h, z + b * (P / 2 - .06)); k.cone('ardoise', GOTHF, .1, .45, 4, x + a * (L / 2 - .06), y + h + .3, z + b * (P / 2 - .06), { ry: PI / 4 }); }
    y += h; L *= .74; P *= .74; }
  if (fleche) { k.cone('ardoise', GOTHF, Math.min(L, P) * .72, fleche, 4, x, y, z, { ry: PI / 4 }); barre(k, 'metal', '#3a3a48', [x, y + fleche - .1, z], [x, y + fleche + .5, z], .03); } return y;
}
export function gotham(k, T) {
  const r = hasard(31);
  /* la plus haute : trois étages, flèche d'ardoise, quatre gargouilles au deuxième gradin */
  const y1 = 3.9 + 1.5; tour(k, r, 1.1, -2.0, 1.8, 1.6, [3.9, 1.5, .9], { fleche: 1.7, d: .5 }); for (const [a, b, ry] of [[-1, 1, -PI / 4], [1, 1, PI / 4], [-1, -1, -3 * PI / 4], [1, -1, 3 * PI / 4]]) gargouille(k, 1.1 + a * .55, y1 + .05, -2.0 + b * .48, ry, 1.15);
  tour(k, r, -1.5, -1.1, 1.9, 1.5, [2.6, 1.1, .8], { d: .55 }); tour(k, r, -.4, -3.6, 1.6, 1.4, [3.2, 1.2], { fleche: 1.2, c: GOTH2 }); tour(k, r, 2.9, .1, 1.3, 1.3, [1.6, .7], { pinacles: false, d: .6 }); tour(k, r, -3.1, 1.0, 1.2, 1.2, [1.4], { pinacles: false, d: .6 });
  /* l'immeuble de briques et sa citerne */
  k.boite('brique', BRIQUE, 1.5, 1.3, 1.3, .2, 0, 1.7); fenetres(k, r, .2, 2.36, 0, 1.2, .25, .9, { d: .6 }); fenetres(k, r, .96, 1.7, PI / 2, 1.0, .25, .9, { d: .5 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) barre(k, 'lisse', '#5a3a2a', [.5 + a * .22, 1.3, 1.5 + b * .22], [.5 + a * .18, 1.75, 1.5 + b * .18], .04); k.cyl('lisse', '#7a5038', .3, .32, .5, 12, .5, 1.75, 1.5); k.cone('lisse', '#4a3024', .36, .25, 12, .5, 2.25, 1.5);
  /* le veilleur : debout sur la gargouille de devant à gauche, cape au vent */
  const g = [1.1 - .55 - .3, y1 + .3, -2.0 + .48 + .3]; equipier(k, g[0], g[1], g[2], -.35, batman({ sansCape: true, s: 1.85, g: [[.2, .55, -.04], [.16, .32, .02]], d: [[.2, .55, -.04], [.16, .32, .02]] }));
  const c = T.piece(T.ici(k), q => cape(q, NUITC, { y0: 0, l: .72, w: .36, vent: .45, z0: -.1 }), { x: g[0], y: g[1] + .73 * 1.85, z: g[2], ry: -.35, s: 1.85 }); T.anime(t => { c.rotation.x = -.12 - .12 * Math.sin(t * 2.3) - .05 * Math.sin(t * 5.1); });
}
