/* LE BARRAGE DU GRAND SAUT : au bord de l'île, la paroi de béton courbe plonge dans le vide. L'agent en tenue noire court sur la crête, saute la tête la première du plongeoir
   et rebondit au bout de son élastique, très bas sous l'île, avant de remonter. Dans le lac de retenue, la voiture blanche en coin devenue sous-marin tourne, ailerons sortis, hélices au cul.
   Repère : celui de l'île ; on passe l'angle du bord et le lac. */
import { THREE, PI, sin, cos, bx, barre, perle, lum, equipier, acteur, phase, lisse, nappe, trajet, ENCRE, BLANC, BETON, BETONF } from './communs.js';
const D = .26, BAS = -3.4, AV = .95;
export function barrage(k, T, ile, a0, L) {
  /* la paroi : une nappe qui suit le bord, un peu en avant de lui, du ras du sol jusque très bas ; nervures et bandeaux plus sombres */
  const pt = (a, e = 0) => { const p = ile.bord(a), q = ile.bord(a + .01), tx = q.x - p.x, tz = q.z - p.z, l = Math.hypot(tx, tz); return [p.x + tz / l * (AV + e), p.y, p.z - tx / l * (AV + e), tz / l, -tx / l]; };
  const H = a => pt(a)[1] + .08, haut = Math.max(...[-D, 0, D].map(d => H(a0 + d)));
  k.add('platre', nappe((u, v) => { const w = 1 - .62 * v, [x, , z, nx, nz] = pt(a0 + D * w - u * 2 * D * w), y = haut - v * (haut - BAS), b = .25 * v; return [x + nx * b, y, z + nz * b]; }, 20, 8), '#b8b0a2');
  k.add('platre', nappe((u, v) => { const [x, , z] = pt(a0 - D + u * 2 * D, -1.3 * v); return [x, haut, z]; }, 14, 2), '#ddd6ca');
  for (let i = 1; i <= 5; i++) { const e = -1 + i / 3, [x, , z] = pt(a0 + D * e, .02), [x2, , z2, nx, nz] = pt(a0 + D * e * .38, .02); barre(k, 'lisse', '#a8a092', [x, haut, z], [x2 + nx * .25, BAS, z2 + nz * .25], .04, 4); }
  /* la crête : chaussée, garde-corps, lampadaires, et le plongeoir du saut au milieu */
  for (const e of [-.03, -1.25]) { k.tube('metal', '#8a909a', Array.from({ length: 9 }, (_, i) => { const [x, , z] = pt(a0 - D + i * D / 4, e); return [x, haut + .3, z]; }), .018, 20, 4); for (let i = 0; i <= 8; i++) { const [x, , z] = pt(a0 - D + i * D / 4, e); barre(k, 'metal', '#8a909a', [x, haut, z], [x, haut + .3, z], .015, 3); } }
  for (let i = 0; i <= 4; i++) { const [x, , z] = pt(a0 - D + i * D / 2, -.12); barre(k, 'metal', '#5a606a', [x, haut, z], [x, haut + .9, z], .03); lum(k, 2, q => perle(q, 'lumineux', '#fff0b0', .06, x, haut + .92, z)); }
  const [X, , Z, nx, nz] = pt(a0), ry = Math.atan2(nx, nz); k.dans(X, haut, Z, ry, 1, () => { bx(k, 'metal', '#6a707a', .5, .06, 1.3, 0, 0, .4); for (const v of [-1, 1]) barre(k, 'metal', '#c84a2a', [v * .25, .06, 1.0], [v * .25, .5, 1.1], .025); barre(k, 'metal', '#c84a2a', [-.25, .5, 1.1], [.25, .5, 1.1], .025); });
  /* l'agent : il court, plonge, file vers le bas, rebondit, on le remonte ; l'élastique le suit */
  const n = T.noeud(); n.position.set(X, haut, Z); n.rotation.y = ry; const S = acteur(T, n, {}, { haut: '#2a2e2a', bas: '#2a2e2a', p: 2, ch: 3, g: 'leve', d: 'leve', pieds: ENCRE }).corps, E = T.piece(n, q => q.cyl('lisse', '#e8402a', .02, .02, 1, 5, 0, -1, 0), { y: .5, z: 1.1 }), f = BAS + 1.7 - haut;
  T.anime(t => { const u = phase(t, 10); let y = .06, z = -.25, r = 0, l = 0;
    if (u < .12) { z = -.25 + 1.05 * u / .12; y = .06 + .03 * Math.abs(sin(t * 12)); } else if (u < .2) { const v = (u - .12) / .08; z = .8 + .3 * v; y = .06 + .35 * sin(v * PI); r = PI * v; l = v > .5 ? 1 : 0; }
    else if (u < .88) { const v = (u - .2) / .68, w = (v - .25) / .75; z = 1.1; r = PI; l = 1; y = v < .25 ? .06 + (f - .06) * (v / .25) ** 2 : f * (1 - .45 * Math.abs(sin(w * 3 * PI)) * (1 - w)); }
    else if (u < .97) { z = 1.1; r = PI; l = 1; y = f * (1 - (u - .88) / .09) + .06 * (u - .88) / .09; } else { const v = (u - .97) / .03; z = 1.1 - 1.35 * v; r = PI * (1 - v); }
    S.position.set(0, y, z); S.rotation.x = r; E.scale.set(1, l ? Math.max(.05, .5 - y) : .001, 1); });
  /* le sous-marin blanc qui tourne dans le lac */
  const C = trajet(Array.from({ length: 10 }, (_, i) => { const w = i / 10 * 2 * PI; return [L.x + cos(w) * L.rx * .62, L.y - .1, L.z + sin(w) * L.rz * .55]; })), V = T.piece(null, q => { q.plaque('lisse', BLANC, [[-.55, .03], [-.55, .1], [.05, .25], [.45, .23], [.53, .1], [.45, 0], [-.4, 0]], .5, -.25, 0, 0, { ry: PI / 2 }); q.plaque('lisse', '#2a3448', [[-.12, .17], [.1, .265], [.38, .245], [.4, .17]], .52, -.26, 0, 0, { ry: PI / 2 }); for (const v of [-1, 1]) { q.plaque('lisse', '#c8ccd4', [[0, 0], [.22, -.08], [.22, -.26], [0, -.2]], .02, v * .26, .07, .15, { ry: PI / 2 + v * PI / 2 }); bx(q, 'lisse', '#c8ccd4', .02, .16, .16, v * .2, .22, -.45); } }), H2 = T.piece(V, q => { for (let i = 0; i < 3; i++) bx(q, 'metal', '#9aa0aa', .03, .2, .05, 0, -.1, 0, 0, 0, i * PI / 1.5); }, { y: .08, z: -.55 });
  T.anime(t => { C(-t * .05, V); V.rotation.y += PI; V.position.y = L.y - .08 + .05 * sin(t * 1.7); H2.rotation.z = t * 9; });
}
