/* LA PROUE DU PAQUEBOT : un demi-navire de décor, coque noire, carène rouge, pavois blanc, monté au bord de l'île, l'étrave au-dessus du vide.
   Tout au bout, elle ouvre les bras, il la tient par la taille ; des vagues de contreplaqué longent la coque.
   Repère : étrave vers +z, quille à y = 0, pont à y = H ; le navire est coupé net à l'arrière (z = -L / 2), où l'on voit les étais. */
import { THREE, Kit, PI, sin, cos, bx, barre, perle, dalle, nappe, etai, equipier, IVOIRE, OR, BOIS, BOISC, NOIR } from './communs.js';
const L = 3.6, W = .68, H = 1.5, larg = u => W * (1 - u ** 2.4) ** .8, zde = (u, v) => -L / 2 + u * L + .2 * v * u ** 4, flanc = (u, v) => [larg(u) * (.7 + .3 * v) + .012 * (1 - u), v * H, zde(u, v)];
export function paquebot(k, g, X, Y, Z, ry) {
  k.pousse(X, Y, Z, ry);
  /* coque : bandes de couleur de la quille au pavois, des deux bords */
  for (const [a, b, c, m] of [[0, .3, '#9a2f26', 'lisse'], [.3, .84, '#1f1d28', 'laque'], [.84, .875, OR, 'dore'], [.875, 1.06, '#f1ece0', 'lisse']]) { const geo = nappe((u, v) => flanc(u, a + (b - a) * v), 18, 3); for (const s of [1, -1]) k.add(m, geo, c, { sx: s }); }
  barre(k, 'lisse', '#1f1d28', [0, 0, zde(1, 0)], [0, H * 1.06, zde(1, 1.06)], .06, 6); dalle(k, 'planches', '#d9b98a', [...Array.from({ length: 15 }, (_, i) => [larg(i / 14), zde(i / 14, 1)]), ...Array.from({ length: 14 }, (_, i) => [-larg(1 - (i + 1) / 14), zde(1 - (i + 1) / 14, 1)])], .05, H);
  /* hublots éclairés, ancre, bittes d'amarrage, mâtereau d'étrave */
  { const e = k.eclat; k.eclat = 1.5; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const [x, y, z] = flanc(.04 + i * .1, .62); perle(k, 'lumineux', '#ffd98a', .045, s * (x - .01), y, z, { sx: .5 }); } k.eclat = e; }
  for (const s of [-1, 1]) { const [x, y, z] = flanc(.82, .66); barre(k, 'lisse', NOIR, [s * (x + .03), y + .14, z], [s * (x + .03), y - .14, z], .035); barre(k, 'lisse', NOIR, [s * (x + .03), y - .13, z - .09], [s * (x + .03), y - .13, z + .09], .035); k.cyl('metal', '#3a3640', .07, .08, .14, 10, s * .2, H, zde(.45, 1)); }
  barre(k, 'lisse', IVOIRE, [0, H, zde(.985, 1)], [0, H + .62, zde(.985, 1) + .05], .03, 6); { const e = k.eclat; k.eclat = 1.8; perle(k, 'lumineux', '#fff0c0', .035, 0, H + .66, zde(.985, 1) + .05); k.eclat = e; }
  /* garde-corps blanc jusqu'à la pointe */
  for (const s of [-1, 1]) { const P = Array.from({ length: 15 }, (_, i) => { const u = .02 + i * .0685; return [s * Math.max(.02, larg(u) - .025), H * 1.06, zde(u, 1.06)]; }); P.forEach((p, i) => { barre(k, 'lisse', IVOIRE, p, [p[0], p[1] + .2, p[2]], .022); if (i) for (const h of [.1, .2]) barre(k, 'lisse', IVOIRE, [P[i - 1][0], P[i - 1][1] + h, P[i - 1][2]], [p[0], p[1] + h, p[2]], .018); }); }
  /* coupe arrière : contreplaqué et étais, comme tout décor vu de dos */
  k.plaque('planches', BOISC, [[-W * .7, 0], [W * .7, 0], [W, H * 1.06], [-W, H * 1.06]], .05, 0, 0, -L / 2); for (const x of [-.4, .4]) { k.pousse(x, 0, -L / 2 - .03, 0); etai(k, 0, 1.3, 0, .8); k.tire(); } for (const s of [-1, 1]) barre(k, 'bois', BOIS, [s * .3, -.05, -.6], [s * .12, -.05, L / 2 + .1], .1);
  /* vagues découpées, deux rangs par bord, et l'écume à l'étrave */
  for (const s of [-1, 1]) for (const [d, h, c, ph] of [[.2, .34, '#2f7fb8', 0], [.36, .22, '#74bce2', 1.3]]) k.plaque('lisse', c, [[-L / 2 - .1, 0], ...Array.from({ length: 41 }, (_, i) => { const z = -L / 2 - .1 + i / 40 * (L + .5); return [z, h * (.62 + .38 * Math.abs(sin(z * 3.4 + ph)))]; }), [L / 2 + .4, 0]], .03, s * (W + d), 0, 0, { ry: -PI / 2 });
  for (const s of [-1, 1]) for (const [x, y, z, r] of [[.1, .12, L / 2 + .12, .16], [.24, .08, L / 2 - .1, .13], [.36, .06, L / 2 - .35, .1]]) k.boule('lisse', '#f4f6f4', r, s * x, y, z, { n: 8, sy: .7 });
  /* le couple à la proue */
  const zc = zde(.9, 1);
  equipier(k, 0, H + .02, zc, 0, { s: .62, haut: '#6a2a5a', robe: true, veste: '#e8dcc8', chev: '#c0502a', coupe: 'long', p: 2, g: [[.3, .71, 0], [.5, .73, .02]], d: [[.3, .71, 0], [.5, .73, .02]], plus: q => q.tube('tissu', '#f0e6d0', [[.08, .7, -.08], [.2, .76, -.3], [.14, .7, -.52], [.24, .78, -.7]], .03, 10, 5) });
  equipier(k, .02, H + .02, zc - .17, 0, { s: .66, haut: '#f1ece0', bas: '#6a5a48', chev: '#c9a25a', p: 0, pieds: '#3a2a22', g: [[.2, .54, .1], [.13, .5, .25]], d: [[.2, .54, .1], [.13, .5, .25]], plus: q => { for (const v of [-1, 1]) bx(q, 'lisse', '#4a3a30', .025, .3, .24, v * .07, .44, 0); } });
  k.tire();
}
