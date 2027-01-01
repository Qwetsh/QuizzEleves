/* LA CHAPELLE DE L'ÎLE GRECQUE : sur son rocher, une petite chapelle blanchie à la chaux, coupole bleue et clocher-mur, une maison aux volets bleus noyée de bougainvillées ; un ponton de bois file au-dessus du vide.
   On y danse la disco : la mère en salopette et ses deux amies en combinaisons blanches à pattes d'éléphant, bras tendus vers le ciel, et la fiancée en robe blanche. Repère : le haut du rocher, la façade vers +z. */
import { PI, sin, abs, bx, barre, perle, acteur, arche, feuillage, notes } from './communs.js';
const CH = '#f8f6f0', BLEU = '#2a64c8';
export function chapelle(k, T) {
  const n = T.ici(k);
  for (const [x, z, r, y] of [[-.6, .9, .55, -.55], [.7, .8, .5, -.6], [.1, 1.1, .45, -.75], [-1.0, -.2, .5, -.45], [1.0, -.4, .45, -.5], [-.2, -1.0, .6, -.5], [.9, .2, .4, -.8]]) k.roc('pierre', '#d9c8ae', r, x, y, z, x * 7 + z, { sy: .9 });
  k.dans(-.15, 0, -.25, 0, 1, () => { k.boite('lisse', CH, .95, .85, 1.1, 0, 0, 0); k.cyl('lisse', CH, .34, .36, .16, 16, 0, .85, 0); k.dome('lisse', BLEU, .36, 0, 1.0, 0, { n: 20 }); barre(k, 'metal', '#e8c24a', [0, 1.34, 0], [0, 1.6, 0], .035); barre(k, 'metal', '#e8c24a', [-.08, 1.52, 0], [.08, 1.52, 0], .035);
    k.plaque('lisse', BLEU, arche(.34, .6), .04, 0, 0, .56); k.plaque('lisse', CH, [[-.36, 0], [.36, 0], [.36, .42], [0, .62], [-.36, .42]], .1, .05, .85, .5); k.plaque('lisse', '#3a3040', arche(.2, .3), .12, .05, .97, .5); perle(k, 'metal', '#e8b84a', .07, .05, 1.06, .5); });
  k.dans(.75, -.1, .15, -.3, 1, () => { k.boite('lisse', CH, .8, .7, .7, 0, 0, 0); bx(k, 'lisse', BLEU, .24, .42, .03, -.15, 0, .36); for (const v of [-1, 1]) bx(k, 'lisse', BLEU, .1, .22, .03, .18 + v * .07, .32, .36); for (let i = 0; i < 6; i++) feuillage(k, i % 2 ? '#ff3a9a' : '#e8288a', .16, -.38 + i * .1, .55 + .1 * sin(i * 2), .36, i, { leger: true }); });
  for (let i = 0; i < 5; i++) k.boite('lisse', CH, .5, .5, .26, -.55, -.52 - i * .12, .5 + i * .24);
  /* le ponton au-dessus du vide */
  k.dans(1.0, -.12, -.1, 0, 1, () => { bx(k, 'bois', '#9a7a52', 2.2, .06, .7, 1.1, 0, 0); for (const x of [.4, 1.2, 2.0]) for (const v of [-1, 1]) barre(k, 'bois', '#6a5038', [x, .06, v * .32], [x, -1.2, v * .32], .07); barre(k, 'lisse', '#e8dcc8', [2.2, .3, -.32], [2.2, .3, .32], .03); });
  /* la disco : salopette, combinaisons blanches à pattes d'éléphant, robe de mariée */
  const D = [[1.4, -.05, '#f6f2ea', '#5a7ac0', 'boucles', 2, 1], [2.05, -.1, '#f8f8ff', '#f8f8ff', 'court', 4, 2], [.85, .6, '#f8f8ff', '#f8f8ff', 'long', 2, 6], [-.25, .85, '#ffffff', null, 'long', 2, 2]].map(([x, z, h, b, coupe, p, ch], i) => { const a = acteur(T, n, { x, y: i < 2 ? -.06 : 0, z, s: 1.05 }, { haut: h, bas: b || h, robe: !b, p, ch, coupe, pieds: i === 0 ? '#e8dcc8' : '#c8c8d8', plus: (q, o) => { if (i === 0) { bx(q, 'lisse', '#5a7ac0', .2, .2, .02, 0, .46, .11); for (const v of [-1, 1]) barre(q, 'lisse', '#5a7ac0', [v * .07, .65, .1], [v * .08, .55, .11], .03); } if (i === 1 || i === 2) for (const v of [-1, 1]) q.cyl('lisse', '#f8f8ff', .09, .05, .14, 8, v * .07, .02, 0); if (i === 3) q.tour('tissu', '#ffffff', [[.05, .1], [.2, -.4], [.16, -.42]], 12, 0, o.T, -.05); } }, 'gd'); return a; });
  T.anime(t => D.forEach((a, i) => { const w = t * 3.4 + i * .9, s = sin(w), haut = s > 0; a.corps.rotation.y = .3 * sin(t * 1.7 + i); a.d.rotation.set(haut ? -2.6 : -.6, 0, haut ? .5 : .3); a.g.rotation.set(-.4, 0, haut ? -.6 : -1.0); a.corps.rotation.z = .06 * s; }));
  notes(T, n, [[1.3, 1.4, 0], [2.0, 1.7, -.1], [.2, 2.0, .3]], { c: ['#ffffff', '#5aa0ff', '#ff6ab8'] });
}
