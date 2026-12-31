/* LA TOUR EN ALLUMETTES : la tour Eiffel de cette France-là est la maquette d'un collectionneur, bâtie allumette par allumette, têtes rouges comprises ; la dernière, tout en haut, brûle comme un phare.
   Au pied, la boîte géante entrouverte, le tube de colle, et le petit monsieur en veste beige qui, en haut de son échelle, colle encore. Autour, deux pelouses du Champ-de-Mars et des immeubles de pierre à toits de zinc.
   Repère : le centre de la tour, l'allée vers +z. */
import { PI, sin, cos, bx, barre, perle, acteur, immeuble, echelle } from './communs.js';
const BOIS = '#ecc98e', TETE = '#d9302a', H1 = 1.18, H2 = 2.36, H3 = 5.6;
const w = y => 1.3 * (1 - y / 6.6) ** 3 + .07, wi = y => w(y) - (.5 - .2 * y / H1);
const allu = (k, a, b) => { barre(k, 'bois', BOIS, a, b, .05); perle(k, 'lisse', TETE, .043, ...b, { sy: 1.3 }); };
const file = (k, a, b, n) => { for (let i = 0; i < n; i++) { const p = i / n, q = (i + .9) / n; allu(k, a.map((v, j) => v + (b[j] - v) * p), a.map((v, j) => v + (b[j] - v) * q)); } };
/* Une arête de la tour : de y0 à y1 en n allumettes, à la largeur f(y) ; sx, sz = coin */
const arete = (k, f, g, sx, sz, y0, y1, n) => { for (let i = 0; i < n; i++) { const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + .92) / n; allu(k, [sx * f(a), a, sz * g(a)], [sx * f(b), b, sz * g(b)]); } };
export function eiffel(k, T) {
  /* les quatre pieds, chacun un pilier ajouré, puis les arches */
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { for (const [f, g] of [[w, w], [wi, w], [w, wi], [wi, wi]]) arete(k, f, g, sx, sz, 0, H1, 3); for (let i = 0; i < 3; i++) { const a = H1 * i / 3, b = H1 * (i + 1) / 3; allu(k, [sx * w(a), a, sz * w(a)], [sx * wi(b), b, sz * w(b)]); allu(k, [sx * w(a), a, sz * wi(a)], [sx * w(b), b, sz * w(b)]); } }
  for (let f = 0; f < 4; f++) { k.pousse(0, 0, 0, f * PI / 2); const z = w(.6) - .05, x0 = wi(.3); let p = [-x0, .3, z]; for (let i = 1; i <= 6; i++) { const u = -1 + 2 * i / 6, q = [u * x0, .3 + .6 * Math.sqrt(Math.max(0, 1 - u * u)), z]; allu(k, p, q); p = q; } k.tire(); }
  /* le fût, croisillons en zigzag sur chaque face */
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) arete(k, w, w, sx, sz, H1, H3, 10); for (let f = 0; f < 4; f++) { k.pousse(0, 0, 0, f * PI / 2); for (let i = 0; i < 10; i++) { const a = H1 + (H3 - H1) * i / 10, b = H1 + (H3 - H1) * (i + 1) / 10, s = i % 2 ? 1 : -1; allu(k, [s * w(a), a, w(a)], [-s * w(b), b, w(b)]); } k.tire(); }
  /* les trois étages : plancher d'allumettes couchées et garde-corps */
  for (const [y, n] of [[H1, 7], [H2, 5], [H3, 2]]) { const r = w(y) + .12; for (let i = 0; i <= n; i++) { const x = -r + 2 * r * i / n; barre(k, 'bois', BOIS, [x, y, -r], [x, y, r], .055); } for (let f = 0; f < 4; f++) { k.pousse(0, y, 0, f * PI / 2); file(k, [-r, .26, r], [r, .26, r], n > 2 ? 3 : 1); for (let i = 0; i <= n; i += 2) barre(k, 'bois', BOIS, [-r + 2 * r * i / n, 0, r], [-r + 2 * r * i / n, .26, r], .04); k.tire(); } }
  /* le campanile et la dernière allumette, allumée */
  k.cyl('bois', BOIS, .05, .14, .4, 8, 0, H3, 0); barre(k, 'bois', BOIS, [0, H3 + .4, 0], [0, H3 + 1.05, 0], .055); perle(k, 'lisse', TETE, .06, 0, H3 + 1.07, 0, { sy: 1.4 });
  const fl = T.piece(T.ici(k), q => { q.cone('lumineux', '#ffb43a', .07, .3, 8, 0, 0, 0); q.cone('lumineux', '#fff0a0', .04, .18, 6, 0, .01, 0); }, { y: H3 + 1.1, eclat: 2.4 }); T.anime(t => { fl.scale.set(1 + .15 * sin(t * 13), 1 + .3 * sin(t * 9) + .15 * sin(t * 23), 1 + .15 * sin(t * 11)); fl.rotation.z = .12 * sin(t * 7); });
  /* la boîte géante, son tiroir plein, le tube de colle, des allumettes perdues */
  k.dans(1.75, 0, 1.55, -.4, 1, () => { k.boite('lisse', '#2f56b8', 1.2, .36, .78); bx(k, 'lisse', '#e8d2a0', 1.0, .02, .58, 0, .36, 0); k.plaque('lisse', '#e0303a', [[-.3, -.18], [.3, -.18], [.3, .18], [-.3, .18]], .02, 0, .38, 0, { rx: -PI / 2 }); k.plaque('lisse', '#f4ead0', [[0, .14], [.12, -.1], [-.12, -.1]], .02, 0, .395, 0, { rx: -PI / 2 }); bx(k, 'lisse', '#6a4a3a', 1.21, .2, .04, 0, .08, .38); k.boite('lisse', '#d8c08a', 1.1, .3, .7, 0, .04, .62); for (let i = 0; i < 14; i++) { const z = .35 + (i % 7) * .09, x = i < 7 ? -.4 : -.42; barre(k, 'bois', BOIS, [x, .3, z], [x + .82, .32, z], .05); perle(k, 'lisse', TETE, .045, x + .84, .32, z); } });
  k.dans(-1.9, 0, 1.4, .5, 1, () => { k.cyl('metal', '#e8e4dc', .08, .08, .5, 10, 0, .08, 0, { rz: PI / 2 }); k.cone('lisse', '#e0303a', .08, .12, 10, -.25, .16, 0, { rz: PI / 2 }); k.cyl('lisse', '#2f56b8', .081, .081, .2, 10, .05, .08, 0, { rz: PI / 2 }); }); for (const [x, z, a] of [[-1.2, 2.0, .3], [-.6, 2.3, 1.9], [1.0, 2.6, 2.6]]) { barre(k, 'bois', BOIS, [x, .03, z], [x + .5 * cos(a), .03, z + .5 * sin(a)], .05); perle(k, 'lisse', TETE, .045, x + .5 * cos(a), .03, z + .5 * sin(a)); }
  /* le maquettiste sur son échelle, contre le pied avant droit ; une goutte de colle au bout du tube */
  echelle(k, [1.75, 0, 1.6], [1.12, 1.0, 1.08], .3, '#8a6a4a'); const m = acteur(T, T.ici(k), { x: 1.48, y: .52, z: 1.4, ry: -2.4, s: .82 }, { haut: '#c9a873', bas: '#6a5a4a', p: 2, ch: 3, coupe: 'court', main: (q, v, p) => { if (v > 0) { q.cyl('lisse', '#e8e4dc', .025, .025, .14, 6, p[0], p[1] - .02, p[2] + .02, { rx: PI / 2 }); perle(q, 'lisse', '#fffbe8', .025, p[0], p[1], p[2] + .1); } } }, 'd'); T.anime(t => { m.d.rotation.set(-1.9 + .25 * sin(t * 2.4), 0, .2 * sin(t * 1.2)); m.corps.rotation.z = .04 * sin(t * 1.2); });
  /* le Champ-de-Mars et les immeubles du quartier */
  for (const v of [-1, 1]) { k.boite('feuille', '#5fa83c', .9, .05, 3.2, v * .95, 0, 4.0); for (let i = 0; i < 4; i++) k.boite('feuille', '#4f8f34', .3, .34, .3, v * 1.55, 0, 2.7 + i * .9); }
  k.dans(-3.0, 0, -.6, .25, 1, () => immeuble(k, 1.7, 3, 1.1)); k.dans(3.2, 0, -.9, -.3, 1, () => immeuble(k, 1.5, 3, 1.0, { pierre: '#e6d8b8' }));
}
