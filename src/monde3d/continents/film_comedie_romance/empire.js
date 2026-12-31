/* LE HAUT DU GRATTE-CIEL, AU-DESSUS DES NUAGES : les derniers étages en gradins, l'antenne et son feu rouge ; la nuit de la Saint-Valentin, ses fenêtres dessinent un grand cœur rouge.
   Sur la terrasse d'observation, l'homme, la femme et le petit garçon au sac à dos se retrouvent enfin ; des cœurs s'envolent du sommet. Repère : le pied de la tour, dans les nuages. */
import { TAU, sin, cos, bx, lum, equipier, coeur, coeurs } from './communs.js';
const P1 = '#ddd6c6', P2 = '#c2b9a8';
export function empire(k, T) {
  const n = T.ici(k);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = 1.3 + .3 * sin(i * 2.3); k.boule('lisse', i % 3 ? '#fff6fb' : '#ffd6ea', .44 + .14 * sin(i * 1.7), cos(a) * r, .3 + .12 * sin(i * 3), sin(a) * r, { n: 10, sy: .66 }); }
  const bloc = (l, y0, y1, f) => { k.boite('pierre', P1, l, y1 - y0, l, 0, y0, 0); for (let s = 0; s < 4; s++) { k.pousse(0, 0, 0, s * TAU / 4); const m = Math.max(2, Math.round(l * 6)); for (let i = 0; i < m; i++) { const x = (i - (m - 1) / 2) * l / m; bx(k, 'pierre', P2, .03, y1 - y0, .03, x + l / m / 2, y0, l / 2); if (f) lum(k, .9, q => bx(q, 'lumineux', (i + s) % 3 ? '#ffe6a6' : '#fff4d8', l / m * .45, (y1 - y0) * .86, .02, x, y0 + (y1 - y0) * .07, l / 2 + .004)); } k.tire(); } k.boite('pierre', P2, l + .06, .06, l + .06, 0, y1 - .03, 0); };
  bloc(1.5, .2, 2.5, 1); bloc(1.16, 2.5, 3.3, 1); bloc(.9, 3.3, 3.95, 1); bloc(.66, 3.95, 4.3, 0); bloc(.5, 4.3, 4.62, 0);
  lum(k, 1.8, q => { q.plaque('lumineux', '#ff2a4a', coeur(.5), .03, 0, 1.38, .77); q.plaque('lumineux', '#ff6a8a', coeur(.22), .03, 0, 3.62, .47); for (let s = 0; s < 4; s++) { q.pousse(0, 0, 0, s * TAU / 4); bx(q, 'lumineux', '#ff3a5a', .5, .22, .02, 0, 4.36, .255); q.tire(); } });
  k.tour('metal', '#c8c4cc', [[.2, 0], [.17, .3], [.12, .42], [.1, .9], [.065, 1.0], [.045, 1.6], [.014, 1.95]], 10, 0, 4.62, 0); lum(k, 2.2, q => q.boule('lumineux', '#ff2a2a', .06, 0, 6.6, 0, { n: 8 }));
  for (let s = 0; s < 4; s++) { k.pousse(0, 0, 0, s * TAU / 4); bx(k, 'metal', '#5a5a66', .9, .14, .02, 0, 3.95, .45); k.tire(); }
  /* la terrasse : lui en manteau sombre, elle en manteau clair, le petit garçon et son sac rouge */
  equipier(k, -.2, 3.95, .32, .5, { s: .42, haut: '#2a2c3a', bas: '#2a2c3a', p: 2, ch: 1, g: 'devant' }); equipier(k, .14, 3.95, .32, -.5, { s: .42, haut: '#e8e0d0', robe: true, p: 2, ch: 2, coupe: 'boucles', d: 'devant' }); equipier(k, -.02, 3.95, .38, 0, { s: .3, haut: '#3a5a9a', bas: '#3a3a48', p: 2, ch: 2, coiffe: 'casquette', cc: '#c8282a', plus: q => bx(q, 'lisse', '#c8282a', .18, .2, .1, 0, .42, -.15) });
  coeurs(T, n, [[0, 4.8, .2], [-.2, 5.1, .1], [.25, 4.9, .1], [0, 5.3, -.1]], { haut: 2.2, duree: 5.5, s: 1.4 });
}
