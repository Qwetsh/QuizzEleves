/* BESPIN, LA CHAMBRE DE CARBONITE : plateforme ronde éclairée d'orange, fosse fumante au centre. Le seigneur noir en cape et casque croise son sabre rouge
   avec le sabre bleu du jeune héros ; à côté, le contrebandier figé dans son bloc sombre, mains levées, gardé par le chasseur de primes au casque vert,
   tandis que le grand Wookiee rugit avec, dans son dos, la tête du droïde doré. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, vador, luke, boba, chewie, sabre, fumee, phase, ROUGE, BLEU, OR3 } from './communs.js';
const SOL = '#4a4e58', SOLF = '#2e3038', ORANGE = '#ff8a3a';
export function chambre(k, T) {
  /* la plateforme : disque à nervures, fosse au centre, couronne de lampes */
  k.cyl('metal', SOL, 2.05, 2.15, .16, 36); k.tore('metal', '#6a6e78', 2.08, .05, 0, .16, 0, { rx: PI / 2, n: 48 }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; k.dans(cos(a) * 1.3, .16, sin(a) * 1.3, -a, 1, () => bx(k, 'metal', SOLF, 1.2, .025, .07, 0, 0, 0)); }
  k.cyl('lisse', '#16161a', .62, .62, .02, 24, 0, .16, 0); k.tore('metal', '#8a8e98', .64, .06, 0, .18, 0, { rx: PI / 2, n: 28 }); lum(k, 2.4, () => { k.cyl('lumineux', ORANGE, .42, .42, .02, 20, 0, .17, 0); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; perle(k, 'lumineux', '#ffb060', .04, cos(a) * 1.95, .2, sin(a) * 1.95); } });
  /* au fond, les tuyaux et les pylônes */
  for (const a of [-2.2, -1.57, -.94]) { const x = cos(a) * 2.35, z = sin(a) * 2.35; k.cyl('metal', '#5a5e68', .14, .17, 1.7, 10, x, 0, z); lum(k, 2, () => perle(k, 'lumineux', ORANGE, .05, x, 1.6, z + .13)); k.tube('lisse', '#3a3c44', [[x, 1.4, z], [x * .6, 1.0, z * .6], [x * .3, .4, z * .3], [x * .25, .18, z * .25]], .05, 10, 5); }
  /* le contrebandier dans son bloc, sur son traîneau */
  k.dans(1.3, .16, .95, -.5, 1, () => { bx(k, 'metal', '#3a3c44', .78, .14, .5, 0, 0, 0); k.pousse(0, .14, 0, 0, 1, -.12); bx(k, 'metal', '#565a62', .62, 1.15, .26, 0, 0, 0); for (const [x, y, r] of [[0, .86, .11], [-.17, .98, .07], [.17, 1.0, .07], [0, .55, .16], [-.12, .2, .09], [.12, .2, .09]]) k.boule('metal', '#6a6e76', r, x, y, .12, { sz: .5, n: 10 }); lum(k, 2, () => { perle(k, 'lumineux', '#ff4a3a', .025, .36, .7, 0); perle(k, 'lumineux', '#4aff6a', .025, .36, .6, 0); }); k.tire(); });
  const o = T.ici(k);
  const b = acteur(T, o, { x: 2.0, y: .16, z: .45, ry: -.7 }, boba({ g: 'hanche' }), 'd'); b.d.rotation.set(-1.2, 0, 0); T.piece(b.d, q => barre(q, 'lisse', '#2a2a2e', [.05, -.36, .04], [.05, -.36, .55], .05, 6), {});
  /* le duel */
  const V = acteur(T, o, { x: -.55, y: .16, z: -.8, ry: 1.76 }, vador({ g: 'bas' }), 'd'), L = acteur(T, o, { x: .75, y: .16, z: -1.05, ry: -1.38 }, luke({ haut: '#c9c0aa', bas: '#c9c0aa' }), 'd');
  T.piece(V.d, q => sabre(q, ROUGE, [.05, -.38, .06], [0, 0, 1], .78), {}); T.piece(L.d, q => sabre(q, BLEU, [.05, -.38, .06], [0, 0, 1], .7), {});
  /* le Wookiee, la tête dorée dans son dos */
  const W = acteur(T, o, { x: -1.6, y: .16, z: .5, ry: .55, s: 1.32 }, chewie({ encore: (q, a) => { q.boule('dore', OR3, .1, .19, a.T - .1, -.12, { n: 10, sy: 1.1 }); lum(q, 2.4, () => { for (const v of [-1, 1]) perle(q, 'lumineux', '#ffe27a', .022, .21 + v * .035, a.T - .09, -.03); }); } }), 'gd');
  fumee(o, 0, .3, 0, { couleur: '#f0e6dc', taille: .55, monte: 1.9, n: 10, opacite: .32, vent: .2 });
  T.anime(t => { const u = sin(t * 2.6), c = Math.max(0, sin(t * 2.6 + 1.2)); V.d.rotation.set(-1.25 - .45 * u, 0, .35 + .25 * u); L.d.rotation.set(-1.45 + .4 * u, 0, -.35 - .2 * u); V.corps.position.x = -.55 + .08 * c; L.corps.position.x = .75 - .05 * c;
    for (const [i, a] of [[0, W.g], [1, W.d]]) a.rotation.set(-PI * .85 + .15 * sin(t * 4 + i), 0, (i ? .3 : -.3)); W.corps.position.y = .16 + .02 * Math.abs(sin(t * 4)); });
}
