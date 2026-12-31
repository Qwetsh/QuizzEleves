/* SAINT-TROPEZ : la gendarmerie crépie d'ocre rose, volets bleus, drapeau tricolore au balcon ; devant, la brigade en chemisette beige et képi marche au pas derrière son petit chef
   qui salue, raide comme la justice. La bonne sœur au volant de sa 2 CV grise fonce en zigzag, cornette blanche au vent, la voiture sur deux roues dans les virages.
   Dans le port, les barques de pêche peintes dansent sur l'eau. Repères : tropez() le milieu de la place, la gendarmerie au fond (-z) ; pointus() celui de l'île. */
import { PI, sin, cos, abs, bx, barre, marcheur, maison, drapeau, kepi, deuch, coque, lisse, TUILE, VOLET } from './communs.js';
const BEIGE = '#dccaa0', MARINE = '#1e2540';
const cornette = (q, h) => { q.boule('lisse', '#f8f8f4', .15, 0, h + .02, -.02, { n: 10 }); for (const v of [-1, 1]) q.plaque('lisse', '#ffffff', [[0, 0], [.32, .14], [.3, .24], [0, .14]], .02, v * .08, h + .08, -.02, { ry: v > 0 ? 0 : PI, rz: .15 }); };
export function tropez(k, T) {
  const n = T.ici(k);
  k.dans(0, 0, -1.3, 0, 1, () => { maison(k, { l: 2.2, h: 1.35, p: 1.0, mur: '#f2b48c', toiture: TUILE, R: .4, etages: 2, fen: 4, volet: VOLET, porte: MARINE, chem: false }); bx(k, 'pierre', '#f8e8d0', .8, .05, .3, 0, .68, .62); for (let i = 0; i < 8; i++) barre(k, 'metal', '#2a2a30', [-.38 + i * .108, .73, .76], [-.38 + i * .108, .93, .76], .015); drapeau(k, .42, .7, .74, .9, .8, -.4); bx(k, 'lisse', '#1e4aa8', .6, .1, .02, 0, 1.12, .51); bx(k, 'pierre', '#e8d8b8', .7, .08, .3, 0, 0, .65); });
  for (const [x, z] of [[-1.9, -.4], [1.9, -.5]]) { barre(k, 'bois', '#9a8a70', [x, 0, z], [x, 1.1, z], .16, 7); k.boule('feuille', '#5a9a3a', .55, x, 1.45, z, { n: 10, sy: .75 }); }
  /* la brigade au pas, son chef devant */
  const G = [0, 1, 2, 3].map(i => [marcheur(T, n, { s: i ? .95 : .82 }, { haut: BEIGE, bas: MARINE, p: i * 2 % 6, ch: [3, 1, 6, 0][i], pieds: '#14141a', coupe: 'court', plus: (q, { T: h }) => kepi(q, h, MARINE, '#d8b040') }), i]);
  T.anime(t => G.forEach(([o, i]) => { const a = t * .32 - i * .3, x = -.85 + .75 * cos(a), z = .75 + .55 * sin(a); o.corps.position.set(x, .03 * abs(sin(t * 7)), z); o.corps.rotation.y = Math.atan2(-.75 * sin(a), .55 * cos(a)); o.marche(t * 7, .6); if (!i) o.d.rotation.set(-2.4, 0, -.6); }));
  /* la 2 CV de la bonne sœur */
  const V = T.piece(n, q => { deuch(q, '#98a2b0'); q.dans(-.05, .45, .15, PI / 2, .78, () => { const r = q; r.cyl('lisse', '#1a1a22', .14, .16, .3, 10, 0, .2, 0); r.boule('lisse', '#f2cba8', .11, 0, .62, 0, { n: 10 }); cornette(r, .62); }); }, { s: .9 });
  T.anime(t => { const a = t * .75, dx = 1.05 * cos(a), dz = 1.1 * cos(2 * a), c = dx * -2.2 * sin(2 * a) + dz * 1.05 * sin(a), r = Math.tanh(c / (dx * dx + dz * dz + .3) * .8); V.position.set(.95 + 1.05 * sin(a), .04 * abs(r), .85 + .55 * sin(2 * a)); V.rotation.set(.3 * r + .03 * sin(t * 13), Math.atan2(-dz, dx), .02 * sin(t * 9)); });
}
/* Les barques du port : coques peintes à liseré, petit mât ; elles dansent sur place */
export function pointus(T, L, y0) {
  const C = [['#2a78d8', '#ffd23a'], ['#e8402a', '#ffffff'], ['#2aa878', '#ff8a3a'], ['#ffd23a', '#2a58b8']];
  L.forEach(([x, z, ry], i) => { const [c, l] = C[i % 4], o = T.piece(null, q => { coque(q, 'laque', c, [[-.55, .2, .0, .34], [-.3, .28, -.05, .3], [.25, .28, -.05, .3], [.5, .2, .0, .36], [.62, .04, .1, .42]], { q: 3, n: 12 }); for (const v of [-1, 1]) bx(q, 'lisse', l, 1.1, .04, .02, 0, .25, v * .27); bx(q, 'bois', '#c89a6a', .9, .03, .4, 0, .18, 0); barre(q, 'bois', '#8a5a3a', [-.1, .2, 0], [-.1, .95, 0], .03); q.plaque('lisse', '#f6f0e0', [[0, 0], [.45, 0], [0, .6]], .01, -.08, .3, 0); }, { x, y: y0, z, ry });
    T.anime(t => { o.position.y = y0 + .03 * sin(t * 1.3 + i * 2); o.rotation.set(.05 * sin(t * 1.1 + i), ry, .06 * sin(t * .9 + i * 1.7)); }); });
}
