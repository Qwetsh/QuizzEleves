/* L'ANDUIN. Les Argonath : deux rois de pierre géants de part et d'autre du fleuve, couronne et barbe, manteau à grands plis, la main gauche levée paume ouverte pour arrêter qui vient,
   la hache dans la droite ; la pierre a verdi par endroits. Les barques elfiques de la Communauté descendent le fleuve entre eux.
   Devant la route, Parth Galen : deux barques tirées sur la rive ; la troisième traverse, avec le porteur et son jardinier qui partent seuls vers l'autre rive, avant les chutes du Rauros. */
import { PI, TAU, sin, cos, bx, barre, perle, acteur, HEROS, fuseau, coque, phase, lisse } from './communs.js';
import { tdArgonath, tdCygne, tdVoute } from './maquette.js';
const PIERRE = '#9a9484', PIERRE2 = '#8a8474', MOUSSE = '#6f8050';
/* Un roi de pierre, tourné vers +z ; repère : le pied du socle */
export function roi(k) {
  k.roc('roche', '#7e786c', .95, 0, -.25, 0, 3, { sy: .7 }); k.cyl('pierre', PIERRE2, .62, .7, .35, 8); k.tour('lisse', PIERRE, [[.55, .35], [.52, .8], [.44, 1.4], [.38, 1.8], [.46, 2.15], [.5, 2.3], [.32, 2.45], [.13, 2.5]], 12);
  for (let i = 0; i < 7; i++) { const a = PI * (.15 + .7 * i / 6); barre(k, 'lisse', PIERRE2, [cos(a) * .53, .4, sin(a) * .53], [cos(a) * .4, 1.75, sin(a) * .4], .07, 5, .05); }
  k.boule('lisse', PIERRE, .21, 0, 2.7, .02, { n: 12, sy: 1.1 }); k.cone('lisse', PIERRE2, .15, .42, 8, 0, 2.18, .14, { rx: PI + .15 }); k.cyl('lisse', PIERRE2, .22, .23, .14, 12, 0, 2.8, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.cone('lisse', PIERRE, .05, .2, 4, cos(a) * .19, 2.92, sin(a) * .19); }
  /* la main gauche (côté +x, face à nous) levée paume ouverte ; la hache dans la droite */
  fuseau(k, 'lisse', PIERRE, [[.42, 2.28, 0, .14], [.6, 2.62, .2, .11], [.64, 3.0, .32, .09], [.64, 3.12, .34, .07]], { n: 8 }); k.plaque('lisse', PIERRE, [[-.09, 0], [.09, 0], [.1, .16], [-.1, .16]], .05, .64, 3.08, .36); for (let i = 0; i < 4; i++) barre(k, 'lisse', PIERRE, [.57 + i * .045, 3.24, .36], [.56 + i * .05, 3.4, .36], .035, 4); barre(k, 'lisse', PIERRE, [.73, 3.14, .36], [.8, 3.24, .37], .035, 4);
  fuseau(k, 'lisse', PIERRE, [[-.42, 2.28, 0, .14], [-.56, 1.85, .14, .11], [-.52, 1.5, .3, .09]], { n: 8 }); barre(k, 'lisse', PIERRE2, [-.52, .5, .32], [-.52, 2.35, .32], .07, 6); k.plaque('lisse', PIERRE, [[0, -.22], [.3, -.35], [.38, 0], [.3, .35], [0, .22]], .05, -.52, 2.15, .32, { ry: -PI / 2 });
  for (const [x, y, z, r] of [[-.3, 2.32, -.05, .18], [.25, 2.35, .05, .16], [0, 2.95, 0, .14], [-.4, .36, .3, .22], [.35, .36, -.3, .2]]) k.boule('feuille', MOUSSE, r, x, y, z, { n: 7, sy: .35 }); tdArgonath(k);
}
/* Une barque elfique le long de x ; dedans, des silhouettes en capes grises */
export function barque(q, n = 2, c = '#ece8de') {
  coque(q, 'lisse', c, [[-.55, .01, .14, .2], [-.4, .12, .03, .16], [0, .17, 0, .15], [.4, .12, .03, .16], [.55, .01, .14, .22]], { q: 3, n: 12 }); q.tube('lisse', c, [[.5, .18, 0], [.62, .32, 0], [.6, .45, 0], [.52, .48, 0]], .03, 8, 5);
  for (let i = 0; i < n; i++) { const x = -.22 + i * .38; q.cone('tissu', '#8a9088', .12, .3, 8, x, .08, 0); q.boule('lisse', '#e8c4a0', .07, x, .42, 0, { n: 7 }); q.boule('tissu', '#7a8078', .085, x, .45, -.015, { n: 7, sy: .9 }); } barre(q, 'bois', '#b89a6a', [-.2, .2, -.2], [.05, .35, .35], .02, 4); tdCygne(q, n, c);
}
/* Les barques qui descendent le fleuve entre les rois ; xr(z) = milieu du fleuve dans le repère de l'île */
export function barques(T, xr, y = .02) {
  const B = [0, 1, 2].map(i => T.piece(null, q => barque(q, i === 1 ? 3 : 2)));
  T.anime(t => B.forEach((o, i) => { const u = phase(t, 26, i / 3), z = -11.8 + 11.6 * u, f = lisse(0, .06, u) * lisse(1, .9, u); o.position.set(xr(z) + .12 * sin(t * .5 + i), y + .015 * sin(t * 1.6 + i), z); o.rotation.set(0, -PI / 2 + .08 * sin(t * .4 + i), .03 * sin(t * 1.3 + i)); o.scale.setScalar(Math.max(.001, f * .85)); }));
}
/* Parth Galen ; repère : la rive ouest ; le fleuve vers +x */
export function parth(k, T, xr) {
  k.dans(.1, .02, -.5, .5, 1, () => { k.pousse(0, 0, 0, 0, .85, 0, .12); barque(k, 0); k.tire(); }); k.dans(-.25, .02, .3, .3, 1, () => { k.pousse(0, 0, 0, 0, .85, 0, -.1); barque(k, 0, '#e2ddd2'); k.tire(); }); k.roc('roche', '#8a8478', .26, -.5, 0, -.3, 4);
  const R = T.ici(k), B = T.piece(R, q => barque(q, 0)), S = acteur(T, B, { x: -.2, y: .02, ry: PI / 2, s: HEROS.sam[0] * .9 }, { ...HEROS.sam[1], assis: true }, 'gd'), F = acteur(T, B, { x: .2, y: .02, ry: PI / 2, s: HEROS.frodon[0] * .9 }, { ...HEROS.frodon[1], assis: true }, 'gd');
  T.anime(t => { const u = phase(t, 14), x0 = .7, x1 = xr(1.4) + .9, f = lisse(0, .08, u) * lisse(1, .88, u), z = 1.4 + .3 * sin(u * PI); B.position.set(x0 + (x1 - x0) * u, -.14 + .015 * sin(t * 2), z); B.rotation.set(0, -.25 + .2 * sin(u * PI), .03 * sin(t * 1.7)); B.scale.setScalar(Math.max(.001, f)); F.d.rotation.set(-1.0 + .5 * sin(t * 2.4), 0, .2); F.g.rotation.set(-1.0 - .5 * sin(t * 2.4), 0, -.2); S.g.rotation.set(-.6, 0, -.2); S.d.rotation.set(-.6, 0, .2); });
}
/* Une buse : la tête de pont de pierre où la rivière passe sous la route ; repère : la sortie, l'eau vers +z */
export function buse(k) { k.plaque('pierre', '#a49e90', [[-1.0, -.5], [1.0, -.5], [1.0, .32], [-1.0, .32]], .3, 0, 0, -.05, { trous: [Array.from({ length: 11 }, (_, i) => { const a = i / 10 * PI; return [cos(a) * .55, -.42 + sin(a) * .55]; })] }); k.plaque('lisse', '#0c1218', [[-.56, -.5], [.56, -.5], [.56, -.1], [0, .16], [-.56, -.1]], .02, 0, 0, -.2); for (let i = 0; i < 11; i++) { const a = i / 10 * PI; bx(k, 'pierre', i % 2 ? '#bcb6a8' : '#948e80', .14, .1, .34, cos(a) * .62, -.47 + sin(a) * .6, -.05, 0, 0, a - PI / 2); } tdVoute(k); }
