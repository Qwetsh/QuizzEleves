/* LE DRESSING DE BEVERLY HILLS : sur une estrade blanche, le grand portant rond tourne et fait défiler les tenues ; sur le bureau, le gros écran d'ordinateur essaie les tenues une à une.
   Devant, la lycéenne blonde en tailleur à carreaux jaunes et chaussettes hautes blanches, et son amie en carreaux noir et blanc, grand chapeau. Repère : le centre de l'estrade ; tout est bas, c'est devant la route. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, equipier, phase, frise, NROSE } from './communs.js';
const JAUNE = '#f2cc2a', TEINTES = ['#ff5ab4', '#3fc8ff', '#ffe04a', '#9a5cff', '#ff8a3a', '#f4f4f4', '#2fd0a0', '#e8304a', '#f2cc2a', '#24222a', '#ffb0d8', '#5a7ae8'];
const carreaux = (q, a, c, y0, y1, r) => { for (let y = y0; y < y1; y += .06) q.tore('lisse', c, r(y), .008, 0, y + a.h, 0, { rx: PI / 2, n: 14 }); };
const jupe = (q, a, c, l) => { q.tour('tissu', c, [[.1, .47], [.15, .4], [.19, .28], [.0, .28]], 14); carreaux(q, a, l, .31, .45, y => .19 - (y - .28) * .5); carreaux(q, a, l, .5, .72, () => .142); for (let i = 0; i < 8; i++) { const b = i * TAU / 8; barre(q, 'lisse', l, [cos(b) * .19, .29, sin(b) * .19], [cos(b) * .1, .46, sin(b) * .1], .012); } };
export function clueless(k, T) {
  const n = T.ici(k);
  /* l'estrade, le portant tournant et ses tenues */
  k.cyl('lisse', '#f6f2f4', 1.25, 1.3, .12, 28, -.5, 0, -.4); k.cyl('lisse', '#ffb0d8', 1.31, 1.31, .03, 28, -.5, .0, -.4); k.cyl('metal', '#d8d4e0', .05, .06, 1.35, 8, -.5, .12, -.4);
  const P = T.piece(n, q => { q.tore('metal', '#e0dce8', .85, .022, 0, 1.3, 0, { rx: PI / 2, n: 28 }); for (const a of [0, PI / 2]) barre(q, 'metal', '#e0dce8', [-.85 * cos(a), 1.32, -.85 * sin(a)], [.85 * cos(a), 1.32, .85 * sin(a)], .03);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; q.dans(cos(a) * .85, 1.3, sin(a) * .85, -a + PI / 2, 1, () => { q.tore('metal', '#b8b4c0', .04, .007, 0, .0, 0, { arc: PI, n: 6 }); barre(q, 'metal', '#b8b4c0', [-.14, -.08, 0], [.14, -.08, 0], .012);
      if (i % 3 === 1) q.plaque('tissu', TEINTES[i], [[-.14, -.08], [.14, -.08], [.2, -.62], [-.2, -.62]], .03); else q.plaque('tissu', TEINTES[i], [[-.14, -.08], [.14, -.08], [.24, -.18], [.18, -.24], [.12, -.18], [.12, -.45], [-.12, -.45], [-.12, -.18], [-.18, -.24], [-.24, -.18]], .03); }); } }, { x: -.5, y: 0, z: -.4 });
  T.anime(t => { P.rotation.y = t * .35; });
  /* le bureau et l'ordinateur qui essaie les tenues */
  k.dans(1.15, 0, -.35, -.5, 1, () => { k.boite('lisse', '#f4f2f4', .9, .05, .5, 0, .5, 0); for (const v of [-1, 1]) bx(k, 'lisse', '#f4f2f4', .05, .5, .45, v * .4, 0, 0); k.boite('lisse', '#e2d8c4', .46, .4, .4, 0, .55, -.05); bx(k, 'lisse', '#d2c8b4', .5, .04, .3, 0, .55, .14); lum(k, 1.6, q => bx(q, 'lumineux', '#8ad8ff', .36, .29, .02, 0, .6, .16)); });
  const E = frise(3, i => T.piece(n, q => { const c = [JAUNE, NROSE, '#3fc8ff'][i]; perle(q, 'lumineux', '#f4d8b8', .025, 0, .1, 0); q.plaque('lumineux', c, [[-.04, .07], [.04, .07], [.05, -.03], [-.05, -.03]], .005); q.plaque('lumineux', c, [[-.05, -.03], [.05, -.03], [.07, -.1], [-.07, -.1]], .005); }, { x: 1.065, y: .74, z: -.185, ry: -.5, eclat: 1.9 }));
  T.anime(t => { const j = Math.floor(t / 1.6) % 3; E.forEach((e, i) => e.scale.setScalar(i === j ? 1 : .001)); });
  /* les deux amies */
  const C = acteur(T, n, { x: .35, y: 0, z: .75, ry: -.25, s: 1.0 }, { haut: JAUNE, veste: JAUNE, bas: '#f8f8f8', p: 2, ch: 4, chev: '#f6dc8a', coupe: 'long', pieds: '#2a2024', plus: (q, a) => jupe(q, a, JAUNE, '#2a2420') }, 'd');
  T.anime(t => { C.d.rotation.set(-.4 - .25 * sin(t * 2.2), 0, .5); });
  equipier(k, -.3, 0, 1.05, .2, { haut: '#2a2a30', bas: '#f4f4f4', p: 4, ch: 0, coupe: 'boucles', coiffe: 'chapeau', cc: '#2a2a30', g: 'hanche', d: 'montre', plus: (q, a) => jupe(q, a, '#2a2a30', '#f4f4f4') });
}
