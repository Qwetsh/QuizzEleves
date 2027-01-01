/* LE RING EN NOIR ET BLANC : ici tout est gris, comme sur la pellicule du film. Sous le projecteur, le boxeur au peignoir tacheté, capuche sur la tête, danse seul au ralenti entre les cordes
   et boxe dans le vide ; au bord du ring, les photographes font éclater leurs flashs. Repère : le centre du ring. */
import { PI, sin, cos, abs, bx, barre, perle, lum, acteur, equipier, phase, faisceaux } from './communs.js';
const G1 = '#ececec', G2 = '#b4b4b4', G3 = '#787878', G4 = '#343434', PEAU = '#dedede', ROBE = '#9c9c9c';
export function ring(k, T) {
  const n = T.ici(k), L = 2.2, h = .45, c = L / 2;
  /* le ring : socle, tapis, poteaux, trois rangs de cordes, deux tabourets, l'escabeau */
  k.boite('lisse', G4, L + .4, h - .04, L + .4, 0, 0, 0); k.boite('lisse', G1, L + .3, .05, L + .3, 0, h - .06, 0); for (const v of [-1, 1]) { bx(k, 'lisse', G3, L + .42, .12, .02, 0, h - .2, v * (c + .21)); bx(k, 'lisse', G3, .02, .12, L + .42, v * (c + .21), h - .2, 0); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) { k.cyl('metal', G3, .045, .05, 1.0, 8, a * c, h - .02, b * c); for (const y of [.3, .55, .8]) k.boite('lisse', G1, .1, .1, .1, a * c, h + y - .05, b * c); }
  for (const y of [.3, .55, .8]) for (let i = 0; i < 4; i++) { const P = [[-c, -c], [c, -c], [c, c], [-c, c]], A = P[i], B = P[(i + 1) % 4]; barre(k, 'lisse', i % 2 ? G1 : G2, [A[0], h + y, A[1]], [B[0], h + y, B[1]], .035, 5); }
  for (const [x, z] of [[-c + .25, -c + .25], [c - .25, c - .25]]) { k.cyl('lisse', G2, .12, .1, .32, 10, x, h, z); k.cyl('lisse', G3, .13, .13, .03, 10, x, h + .32, z); } for (let i = 0; i < 3; i++) bx(k, 'lisse', G3, .5, .15, .18, -.3, i * .15, c + .3 + (2 - i) * .16);
  /* le projecteur sur son mât, son faisceau qui tombe sur le tapis */
  barre(k, 'metal', G4, [c + .5, 0, -c - .5], [c + .5, 3.2, -c - .5], .08); barre(k, 'metal', G4, [c + .5, 3.2, -c - .5], [.3, 3.3, -.3], .05); k.cyl('metal', G3, .18, .24, .3, 12, .3, 3.05, -.3); lum(k, 2.4, q => q.cyl('lumineux', '#ffffff', .2, .2, .02, 12, .3, 3.03, -.3));
  T.noeud(n).add(faisceaux([[[.3, 3.0, -.3], [0, h, 0], .85, '#ffffff', .35, .16]]));
  /* le boxeur au peignoir tacheté, au ralenti */
  const B = acteur(T, n, { x: 0, y: h, z: 0, ry: .4, s: 1.15 }, { haut: ROBE, veste: ROBE, bas: G4, p: 0, ch: 6, chev: G4, peau: PEAU, pieds: G4, plus: (q, a) => { q.dome('lisse', ROBE, .16, 0, a.T - .02, -.02, { n: 12, sy: 1.15 }); for (let i = 0; i < 12; i++) perle(q, 'lisse', G4, .022, .12 * cos(i * 2.3), .42 + .025 * i, .1 * sin(i * 2.3) + .03); q.tour('lisse', ROBE, [[.16, .28], [.2, .06], [.0, .06]], 12); } }, 'gd');
  T.anime(t => { const w = t * 1.4, g = Math.max(0, sin(w)), d = Math.max(0, sin(w + PI)); B.g.rotation.set(-1.0 - .7 * g, 0, -.15); B.d.rotation.set(-1.0 - .7 * d, 0, .15); B.corps.position.y = h + .05 * abs(sin(w * .5)); B.corps.rotation.y = .4 + .35 * sin(t * .35); B.corps.rotation.z = .06 * sin(w); });
  /* les photographes et leurs flashs */
  for (const [x, z, ry, i] of [[-1.7, .9, .9, 0], [1.6, 1.2, -.7, 1]]) { equipier(k, x, 0, z, ry, { haut: G3, veste: G4, bas: G4, p: 0, ch: i, peau: PEAU, chev: G4, coiffe: 'chapeau', cc: G4, d: 'bouche', g: 'bouche', s: .95, plus: (q, o) => { bx(q, 'lisse', G4, .16, .11, .08, 0, o.T - .12, .19); q.cyl('metal', G3, .035, .04, .06, 10, 0, o.T - .095, .23, { rx: PI / 2 }); } }); const F = T.piece(n, q => q.boule('lumineux', '#ffffff', .09, 0, 0, 0, { n: 8 }), { x: x + .19 * Math.sin(ry), y: .98, z: z + .19 * Math.cos(ry), eclat: 3 }); T.anime(t => F.scale.setScalar(phase(t, 2.3 + i * .7, i * .4) < .06 ? 1 : .001)); }
}
