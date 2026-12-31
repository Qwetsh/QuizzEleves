/* L'ARAIGNÉE GÉANTE DU COL : dans un recoin de rochers noirs tendu de toiles blanches, l'énorme araignée aux huit yeux rouges avance sur ses longues pattes ; elle recule devant la lumière.
   Le jardinier brandit la fiole qui brille comme une étoile et l'épée elfique qui luit en bleu ; derrière lui, son maître pend, emmailloté dans la soie. Repère : centre de l'antre. */
import { PI, TAU, sin, cos, barre, perle, lum, acteur, HEROS, epee } from './communs.js';
const AR = '#2a2220', AR2 = '#4a3a30', SOIE = '#eeeef2';
export function araignee(k, T) {
  for (const [x, z, r] of [[-1.6, -1.0, .7], [1.5, -1.2, .8], [-.4, -1.7, .6], [.9, -1.9, .55], [-2.1, .2, .5], [2.1, .1, .5]]) k.roc('roche', '#2c2628', r, x, r * .3, z, x * 3);
  for (const [a, b] of [[[-1.6, 1.0, -1.0], [1.5, 1.2, -1.2]], [[-1.6, .9, -1.0], [-.4, .2, .3]], [[1.5, 1.1, -1.2], [.4, .1, .2]], [[-.4, 1.0, -1.7], [.9, .9, -1.9]], [[-1.6, 1.0, -1.0], [-2.1, .6, .2]], [[1.5, 1.0, -1.2], [2.1, .5, .1]]]) barre(k, 'lisse', SOIE, a, b, .012, 3);
  for (let i = 0; i < 6; i++) { const r = .25 + i * .22; for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, c = (j + 1) / 8 * TAU; barre(k, 'lisse', SOIE, [-1.0 + cos(a) * r * .9, 1.6 + sin(a) * r, -1.3], [-1.0 + cos(c) * r * .9, 1.6 + sin(c) * r, -1.3], .008, 3); } }
  for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; barre(k, 'lisse', SOIE, [-1.0, 1.6, -1.3], [-1.0 + cos(a) * 1.3, 1.6 + sin(a) * 1.4, -1.3], .01, 3); }
  /* le maître emmailloté, pendu à son fil */
  const R = T.ici(k), Co = T.piece(R, q => { barre(q, 'lisse', SOIE, [0, 0, 0], [0, 1.2, 0], .01, 3); q.boule('lisse', SOIE, .16, 0, -.25, 0, { n: 10, sy: 2.4 }); for (let i = 0; i < 5; i++) q.tore('lisse', '#d8d8de', .15, .015, 0, -.5 + i * .12, 0, { rx: PI / 2 + .2 * sin(i * 2), n: 10 }); perle(q, 'lisse', '#e8b48c', .07, 0, .1, .1); }, { x: 1.35, y: 1.1, z: -.5 });
  /* l'araignée : corps, huit pattes coudées, yeux rouges */
  const A = T.noeud(R), C = T.piece(A, q => { q.boule('lisse', AR, .55, 0, .85, -.6, { n: 14, sx: 1.05, sy: .85, sz: 1.25 }); for (let i = 0; i < 5; i++) perle(q, 'lisse', '#a89a7a', .07, .18 * sin(i * 2), 1.2 + .1 * cos(i), -.4 - i * .18); q.boule('lisse', AR2, .3, 0, .75, .1, { n: 12, sz: 1.2 }); lum(q, 2.4, r => { for (let i = 0; i < 8; i++) perle(r, 'lumineux', '#ff2a1a', i < 2 ? .045 : .03, (i % 4 - 1.5) * .07 * (i < 4 ? 1 : .6), .86 + (i >> 2) * .07, .42); }); for (const v of [-1, 1]) q.cone('lisse', '#1a1414', .04, .2, 5, v * .06, .62, .45, { rx: PI * .65 }); });
  const P = []; for (const v of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -.9 + i * .6, h = T.piece(A, q => { barre(q, 'lisse', AR, [0, 0, 0], [v * .65, .55, 0], .06, 5, .05); barre(q, 'lisse', AR, [v * .65, .55, 0], [v * 1.15, -.78, 0], .05, 5, .025); }, { x: v * .2, y: .78, z: .1 + sin(a) * .28, ry: v * a }); P.push([h, v, i]); }
  A.position.set(-.6, 0, -.2);
  /* le jardinier, la fiole et l'épée bleue */
  const S = acteur(T, R, { x: .75, z: .9, ry: -PI * .78, s: HEROS.sam[0] * 1.1 }, HEROS.sam[1], 'gd'), L = T.piece(S.g, q => lum(q, 3.4, r => { r.boule('lumineux', '#ffffff', .07, .0, -.42, .08); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; r.cone('lumineux', '#cfe8ff', .02, .16, 4, cos(a) * .08, -.42 + sin(a) * .08, .08, { rz: a - PI / 2 }); } })); T.piece(S.d, q => epee(q, [.05, -.38, .06], '#8fd0ff', .42, 'lumineux'), { eclat: 2.6 });
  T.anime(t => { const u = .5 + .5 * sin(t * .7); A.position.z = -.25 + .45 * (1 - u); A.position.y = .04 * sin(t * 6); C.rotation.x = -.08 * u; P.forEach(([h, v, i]) => { h.rotation.x = .12 * sin(t * 6 + i * 1.6 + (v > 0 ? PI : 0)); }); S.g.rotation.set(-2.3 + .15 * u, 0, -.2); S.d.rotation.set(-1.3, 0, .3); L.scale.setScalar(.85 + .3 * u); Co.rotation.z = .1 * sin(t * .9); });
}
