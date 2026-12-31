/* LES ROIS DE PIERRE : de part et d'autre du fleuve, deux rois géants casqués et couronnés lèvent la main gauche, paume ouverte, pour arrêter qui passe ; la droite tient une hache.
   Trois barques elfiques grises, à proue de cygne, glissent entre eux au fil de l'eau avec la Communauté à bord, et s'effacent avant la grande chute. Sur les rives, les grands arbres dorés de la forêt des elfes. Repère : pied de la statue, tournée vers +z. */
import { PI, sin, cos, bx, barre, acteur, HEROS, lisse, phase } from './communs.js';
import { tronc, feuillage } from '../../socle/index.js';
const P1 = '#8f948a', P2 = '#767b72', MOU = '#6f8a4a';
export function roi(k, v = 1) {
  k.boite('pierre', P2, 1.5, .9, 1.3, 0, 0, 0); k.boite('pierre', P1, 1.7, .14, 1.45, 0, .9, 0); k.pousse(0, 1.04, 0, 0, 1.3); /* socle, puis le roi debout (plus grand), manteau tombant */
  k.tour('roche', P1, [[.55, 0], [.52, .5], [.46, 1.3], [.42, 1.8], [.5, 2.15], [.36, 2.4], [.2, 2.52]], 12, 0, 0, 0, { sz: .8 });
  bx(k, 'roche', P2, .9, .14, .5, 0, 1.25, 0); k.cyl('roche', P1, .12, .14, .2, 8, 0, 2.45, 0); k.boule('roche', P1, .3, 0, 2.82, .03, { n: 12, sy: 1.1 }); k.cone('roche', P2, .18, .5, 8, 0, 2.02, .2, { rx: PI + .15 });
  k.dome('roche', P2, .33, 0, 2.85, 0, { n: 12, sy: 1.1 }); for (let i = 0; i < 7; i++) { const a = PI * (.1 + .8 * i / 6); k.cone('roche', P1, .05, .24, 4, cos(a) * .31, 3.08 + .05 * sin(a), sin(a) * .15 - .05); } bx(k, 'roche', P2, .05, .3, .1, 0, 2.65, .3);
  /* le bras gauche levé, la paume ouverte tournée vers qui arrive, doigts écartés */
  const g = -v; barre(k, 'roche', P1, [g * .45, 2.15, 0], [g * .75, 2.5, .35], .2, 8, .17); barre(k, 'roche', P1, [g * .75, 2.5, .35], [g * .8, 3.1, .5], .16, 8, .14); k.boite('roche', P1, .36, .38, .09, g * .8, 3.1, .5); for (let i = 0; i < 4; i++) bx(k, 'roche', P1, .07, .3, .07, g * (.67 + i * .09), 3.46, .5, 0, 0, g * (i - 1.5) * .12); bx(k, 'roche', P1, .08, .22, .08, g * .58, 3.2, .5, 0, 0, g * .8);
  /* le bras droit, la hache à la main, au repos */
  barre(k, 'roche', P1, [v * .45, 2.15, 0], [v * .62, 1.5, .15], .2, 8, .16); barre(k, 'roche', P1, [v * .62, 1.5, .15], [v * .62, .95, .4], .15, 8, .13); barre(k, 'roche', P2, [v * .62, -.05, .45], [v * .62, 1.9, .45], .05, 6); k.plaque('roche', P1, [[0, -.25], [.35, -.35], [.42, 0], [.35, .35], [0, .25]], .06, v * .62, 1.75, .45, { ry: PI / 2 * v });
  for (let i = 0; i < 10; i++) k.boule('mousse', MOU, .13, sin(i * 2.3) * .5, .1 + ((i * .41) % 1) * 2.6, .3 * cos(i * 2.3), { n: 6, sy: .4 }); k.tire();
}
export function mallorn(k, x, y, z, s = 1, q = 0) { k.dans(x, y, z, q, s, () => { tronc(k, '#d7d9de', [[0, -.2, 0], [.05, 1.4, 0], [-.05, 2.6, .05], [0, 3.3, 0]], .26, .1, { pied: .8, n: 8, matiere: 'bois' }); for (const [a, b, c, r, w] of [[0, 3.4, 0, .9, 0], [.8, 2.9, .2, .7, 1], [-.8, 3.0, -.1, .72, 2], [.1, 2.6, .7, .6, 3], [-.1, 2.7, -.7, .6, 4]]) feuillage(k, w % 2 ? '#f2c63a' : '#e8a92a', r, a, b, c, w + q, { leger: true }); }); }
/* Les barques descendent le fleuve : F(u) donne [x, z] le long du courant, Y(x, z) la hauteur de l'eau ; elles s'effacent au bout */
export function barques(T, F, Y) {
  const E = [['aragorn', 'frodon', 'sam'], ['legolas', 'gimli'], ['boromir', 'merry', 'pippin']].map((eq, i) => { const B = T.piece(null, q => { q.boule('bois', '#c9c9c4', .3, 0, .05, 0, { n: 10, sx: .9, sy: .35, sz: 2.4 }); q.boule('bois', '#e8e8e2', .26, 0, .1, 0, { n: 10, sx: .8, sy: .25, sz: 2.3 }); q.tube('bois', '#f4f4f0', [[0, .14, .55], [0, .4, .8], [0, .62, .75], [0, .68, .9]], .04, 10, 6); q.cone('lisse', '#d8a03a', .025, .1, 4, 0, .68, .96, { rx: PI / 2 }); }), A = eq.map((n, j) => acteur(T, B, { x: 0, y: -.05, z: .35 - j * .4, s: HEROS[n][0] * .9 }, { ...HEROS[n][1], assis: true }, 'd')); return [B, A, i]; });
  T.anime(t => { for (const [B, A, i] of E) { const u = phase(t, 24, i * .33), p = F(u), q = F(Math.min(1, u + .01)), vis = lisse(0, .06, u) * lisse(1, .9, u); B.position.set(p[0] + (i - 1) * .12, Y(p[0], p[1]) + .02 * sin(t * 2 + i), p[1]); B.rotation.y = Math.atan2(q[0] - p[0], q[1] - p[1]); B.rotation.z = .04 * sin(t * 1.5 + i); B.scale.setScalar(Math.max(.001, vis)); A.forEach((a, j) => { a.d.rotation.x = -.9 + .6 * sin(t * 2.4 + j); }); } });
}
