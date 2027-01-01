/* LE BORD DU CANYON : deux buttes de roche rouge, une piste de terre qui file droit vers le vide, et derrière, les voitures de police alignées. La décapotable vert d'eau fonce, s'envole au-dessus du gouffre
   avec ses deux passagères main dans la main… et l'image se fige en plein ciel, comme sur pause. Puis la cassette se rembobine. Repère : le départ de la piste, le vide vers +x. */
import { PI, sin, cos, bx, barre, perle, lum, equipier, phase, lisse, decapotable, magneto, coque, foulard, lunettes, neon, NJAUNE, CHROME, butte, caillou } from './communs.js';
const VERT = '#7cd0b8';
function police(q) { /* berline blanche aux portes noires, le nez vers +x */
  coque(q, 'lisse', '#f4f2ee', [[-1.05, .4, .15, .46], [-.9, .45, .12, .52], [0, .46, .12, .52], [.8, .45, .12, .5], [1.05, .38, .15, .42]], { q: 4, n: 12, nx: 10 }); q.boite('lisse', '#1c1a22', 1.0, .08, .9, 0, .36, 0); coque(q, 'lisse', '#f4f2ee', [[-.5, .38, .5, .55], [-.4, .4, .5, .8], [.3, .4, .5, .8], [.45, .38, .5, .55]], { q: 4, n: 10, nx: 8 }); for (const v of [-1, 1]) { bx(q, 'lisse', '#2a3a5a', .62, .2, .02, -.05, .56, v * .4); for (const x of [.65, -.65]) { q.cyl('lisse', '#1c1820', .18, .18, .1, 12, x, .18 - .05, v * .44, { rx: PI / 2 }); } }
  bx(q, 'lisse', '#1c1a22', .14, .05, .5, 0, .8, 0); lum(q, 2.6, r => { r.boite('lumineux', '#ff2a3a', .12, .07, .18, 0, .84, -.14); r.boite('lumineux', '#2a6aff', .12, .07, .18, 0, .84, .14); });
}
export function thelma(k, T) {
  const n = T.ici(k);
  /* les buttes rouges, la piste, des cailloux */
  k.dans(-2.0, -.1, -2.5, 0, 1, () => butte(k, { r: .85, h: 2.8, hp: .8, pied: 1.4, g: 3, n: 8, nr: 7 })); k.dans(.2, -.1, -2.7, 0, 1, () => butte(k, { r: .5, h: 1.9, hp: .6, pied: 1.4, g: 5, n: 6, nr: 4 })); k.dans(-3.9, -.1, -3.7, 0, 1, () => butte(k, { r: .5, h: 1.4, hp: .5, pied: 1.4, g: 7, n: 5, nr: 4 }));
  /* les voitures de police et leurs agents */
  for (const [x, z, ry] of [[-4.3, -1.25, .3], [-3.7, -2.35, .05]]) { k.dans(x, 0, z, ry, .82, () => police(k)); } for (const [x, z] of [[-3.0, -1.75], [-3.4, .25]]) equipier(k, x, 0, z, PI / 2 - .2, { haut: '#a89a7a', bas: '#6a5a4a', p: 2, ch: 3, coiffe: 'chapeau', cc: '#c8b88a', s: .95, g: 'hanche', d: 'montre' });
  /* la décapotable et ses deux passagères ; le signe pause */
  const gens = [[-.35, -.2, { haut: '#f4f0e8', p: 2, ch: 4, plus: (q, a) => { foulard(q, a.T, '#ffd8e0'); lunettes(q, a.T); } }], [-.35, .2, { haut: '#5a7ab8', p: 2, ch: 4, coupe: 'long', plus: (q, a) => lunettes(q, a.T) }]];
  const V = T.piece(n, q => decapotable(q, VERT, { long: 1.12, ailes: 1, interieur: '#f0e8dc', gens }), { s: .9 }), S = T.piece(n, q => { neon(q, [[-.12, 0, 0], [-.12, .5, 0]], NJAUNE, .05, 2.6); neon(q, [[.12, 0, 0], [.12, .5, 0]], NJAUNE, .05, 2.6); }, { eclat: 2.6 });
  T.anime(t => { const [p, etat] = magneto(phase(t, 13), { lecture: .5, pause: .26 }), r = Math.min(1, p / .55), x = p < .55 ? -2.1 + 4.6 * r * r : 2.5 + 2.6 * (p - .55) / .45, y = p < .55 ? 0 : 1.6 * sin((p - .55) / .45 * PI / 2) - .15, j = etat === 'pause' ? .025 * sin(t * 47) : 0;
    V.position.set(x, y + j, -.6); V.rotation.set(etat === 'retour' ? .03 * sin(t * 50) : 0, 0, p < .55 ? .02 * sin(t * 30) : .12 * lisse(.55, .8, p)); S.position.set(x + .2, y + 1.7, -.6); S.scale.setScalar(etat === 'pause' && phase(t, .8) < .6 ? 1 : .001); });
}
