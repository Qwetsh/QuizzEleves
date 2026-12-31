/* BULLITT, LES COLLINES DE SAN FRANCISCO : une rue qui monte et dégringole sur deux bosses, bordée de maisons victoriennes aux couleurs de dragée, bow-windows et frises blanches.
   La Mustang vert sombre y passe en trombe, la grosse berline noire à ses trousses : à chaque sommet, les deux voitures décollent et retombent en raclant. Tout est posé dans le repère de l'île. */
import { PI, sin, bx, barre, lum, auto, CHROME } from './communs.js';
import { RUE_Z } from './plan.js';
const MAISONS = [[10.9, '#f2a6b8', '#c8506a'], [12.45, '#9fd8c4', '#3f8a7a'], [14.0, '#ffe08a', '#c98a2a'], [15.55, '#c9b2ec', '#6a4a9a'], [17.1, '#9cc8f0', '#3a6aa8']], RZ = -7.0, X0 = 10.4, X1 = 19.2;
function victorienne(k, c, c2) {
  const B = '#fbf6ec'; k.boite('planches', c, 1.3, 2.0, 1.1, 0, 0, 0); k.prisme('planches', c2, 1.42, .75, 1.22, 0, 2.0, 0); for (const v of [-1, 1]) barre(k, 'bois', B, [v * .71, 2.0, .62], [0, 2.75, .62], .07);
  k.boite('planches', c, .62, 1.5, .26, -.25, .3, .62); k.prisme('planches', c2, .72, .28, .34, -.25, 1.8, .62); for (const y of [.55, 1.15]) lum(k, 1.15, q => bx(q, 'lumineux', '#ffd88a', .4, .38, .02, -.25, y, .76)); for (const y of [.3, .98, 1.78]) bx(k, 'bois', B, .7, .06, .32, -.25, y, .62);
  bx(k, 'bois', B, 1.36, .1, 1.16, 0, 1.95, 0); for (let i = 0; i < 9; i++) bx(k, 'bois', B, .04, .12, .03, -.62 + i * .155, 1.82, .57); lum(k, 1.1, q => bx(q, 'lumineux', '#ffe2a0', .26, .4, .02, .4, 1.15, .56)); bx(k, 'bois', B, .34, .06, .05, .4, 1.57, .57);
  bx(k, 'bois', '#7a3a3a', .26, .55, .03, .4, .3, .56); bx(k, 'bois', B, .36, .06, .06, .4, .86, .57); for (let i = 0; i < 3; i++) bx(k, 'pierre', '#d8d0c4', .4, .1, .16, .4, .2 - i * .1, .66 + i * .14); lum(k, 1.6, q => q.cyl('lumineux', '#ffe9b0', .05, .05, .1, 8, .62, .75, .6));
}
export function frisco(k, T, H) {
  /* les maisons, chacune sur son soubassement qui épouse la pente */
  for (const [x, c, c2] of MAISONS) { const hs = [-.65, .65].flatMap(a => [-.55, .9].map(b => H(x + a, RZ + b))), lo = Math.min(...hs), hi = Math.max(...hs); k.boite('pierre', '#8f8aa0', 1.36, hi - lo + .32, 1.16, x, lo - .3, RZ); k.dans(x, hi, RZ, 0, 1, () => victorienne(k, c, c2)); }
  /* la ligne jaune au milieu de la rue, le trottoir d'en face */
  for (let x = X0 + .3; x < X1 - .3; x += .5) { const a = H(x, RUE_Z), b = H(x + .3, RUE_Z); k.dans(x + .15, (a + b) / 2 + .02, RUE_Z, 0, 1, () => bx(k, 'lisse', '#ffd23a', .3, .015, .06, 0, -.0075, 0, 0, 0, Math.atan2(b - a, .3))); }
  for (let x = X0; x < X1; x += .45) { const a = H(x, RZ + .95), b = H(x + .45, RZ + .95); k.dans(x + .225, (a + b) / 2, RZ + .95, 0, 1, () => bx(k, 'pierre', '#b4aec4', .46, .1, .3, 0, -.04, 0, 0, 0, Math.atan2(b - a, .45))); }
  /* la poursuite : altitude de la rue, plus un saut après chaque sommet */
  const air = x => .55 * Math.max(0, sin(PI * (x - 12.45) / 1.7)) * (x > 12.45 && x < 14.15) + .6 * Math.max(0, sin(PI * (x - 16.65) / 1.8)) * (x > 16.65 && x < 18.45), y = x => H(x, RUE_Z) + air(x);
  const V = [['#2c4a34', 'fastback', 0], ['#16151c', 'berline', -1.9]].map(([c, forme, d]) => [T.piece(null, q => auto(q, c, { forme, c2: forme === 'berline' ? '#16151c' : null }), { s: .9 }), d]);
  T.anime(t => V.forEach(([o, d]) => { const u = ((t * 2.6 + d) % 14 + 14) % 14, x = X0 + u * (X1 - X0 + 2) / 14 - 1, a = y(x - .5), b = y(x + .5); o.position.set(x, y(x), RUE_Z + .25 * (d < 0) - .1); o.rotation.z = Math.atan2(b - a, 1) - .12 * (air(x) > .05 ? sin(PI * Math.min(1, air(x) / .6)) : 0); o.scale.setScalar(.9 * Math.max(.001, Math.min(1, (x - X0 + .4) * 2, (X1 - x + .2) * 2))); }));
}
