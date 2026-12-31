/* L'ESCALIER DU JOKER : un long escalier de béton coincé entre deux immeubles de briques, rampes de fer, escalier de secours en zigzag. À mi-hauteur, le clown en costume rouge, gilet moutarde et cheveux verts, le descend en dansant, bras au ciel.
   Repère : le pied de l'escalier est à z = +3, son sommet à z = -1,6 et 2,5 de haut. */
import { PI, hasard, sin, bx, barre, perle, acteur, fenetres, BRIQUE, GOTHF } from './communs.js';
const N = 15, Z0 = 3, LG = 4.6, HT = 2.5, W = 1.3;
export function escalier(k, T) {
  const r = hasard(5); for (let i = 0; i < N; i++) { const z = Z0 - (i + .5) * LG / N, y = (i + 1) * HT / N; bx(k, 'platre', i % 2 ? '#b9b4aa' : '#aaa59c', W, y, LG / N + .01, 0, 0, z); bx(k, 'lisse', '#8a867e', W, .02, .04, 0, y - .01, z + LG / N / 2 - .02); }
  bx(k, 'platre', '#aaa59c', W, HT, 1.7, 0, 0, Z0 - LG - .85);
  for (const v of [-1, 0, 1]) { const e = v * (W / 2 - .06); barre(k, 'metal', '#3c3e4a', [e, .9, Z0], [e, HT + .9, Z0 - LG], .04, 6); for (let i = 0; i <= 5; i++) { const q = i / 5; barre(k, 'metal', '#3c3e4a', [e, q * HT, Z0 - q * LG], [e, q * HT + .9, Z0 - q * LG], .03, 5); } }
  /* les deux immeubles */
  for (const [x, l, h, c] of [[-1.42, 1.5, 4.0, BRIQUE], [1.52, 1.7, 4.7, '#8a5246']]) { k.boite('brique', c, l, h, 5.6, x, 0, -.2); bx(k, 'pierre', GOTHF, l + .1, .14, 5.7, x, h, -.2); fenetres(k, r, x, 2.61, 0, l - .3, .4, h - .7, { d: .55 }); fenetres(k, r, x - Math.sign(x) * (l / 2 + .01), -.2, -Math.sign(x) * PI / 2, 4.8, HT + .5, h - HT - .9, { d: .5 }); if (x > 0) fenetres(k, r, x + l / 2 + .01, -.2, PI / 2, 4.8, .4, h - .7, { d: .5 }); }
  /* escalier de secours sur la façade de droite */
  for (let e = 0; e < 3; e++) { const y = 1.2 + e * 1.1, s = e % 2 ? -1 : 1; bx(k, 'metal', '#2e3038', 1.1, .04, .5, 1.52, y, 2.85); barre(k, 'metal', '#2e3038', [1.0, y + .45, 3.1], [2.05, y + .45, 3.1], .03); barre(k, 'metal', '#2e3038', [1.52 - s * .45, y, 2.75], [1.52 + s * .45, y + 1.1, 2.75], .06); }
  /* le clown */
  const n = T.ici(k), q = (i => [Z0 - (i + .5) * LG / N, (i + 1) * HT / N])(7), J = acteur(T, n, { x: 0, y: q[1], z: q[0], s: 1.3 }, { haut: '#c9922a', veste: '#c8262a', bas: '#c8262a', peau: '#f4efe6', chev: '#3a9a3a', coupe: 'court', pieds: '#5a3a2a', pas: .1, plus: (m, a) => { bx(m, 'lisse', '#d0202a', .1, .02, .02, 0, a.T - .06, .12); for (const v of [-1, 1]) bx(m, 'lisse', '#3a6ad8', .018, .05, .01, v * .045, a.T + .02, .121); bx(m, 'lisse', '#2f8a4a', .05, .12, .02, 0, .6, .115); } }, 'gd');
  T.anime(t => { const b = sin(t * 3.2); J.corps.rotation.set(-.12 + .06 * sin(t * 6.4), .5 * sin(t * 1.6), .14 * b); J.corps.position.y = q[1] + .05 * Math.abs(sin(t * 3.2)); J.g.rotation.set(-2.7 + .35 * sin(t * 3.2), 0, -.35 - .25 * b); J.d.rotation.set(-2.4 - .35 * sin(t * 3.2 + 1), 0, .35 - .25 * b); });
}
