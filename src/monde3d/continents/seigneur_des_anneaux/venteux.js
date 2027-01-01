/* LE MONT VENTEUX ET LE GUÉ. Derrière la route, au sommet de la butte, l'anneau de pierres usées de la tour d'Amon Sûl : cinq spectres noirs aux manteaux déchirés se referment, épées pâles levées,
   sur le porteur tombé à terre qui clignote, à moitié invisible ; le rôdeur accourt dans la pente en faisant tournoyer sa torche.
   Devant la route, le gué de la Bruinen : l'elfe aux cheveux noirs sur son cheval blanc, le hobbit blessé devant elle, s'est retournée sur la rive et lève son épée ;
   les cavaliers noirs entrent dans l'eau… et la crue arrive, une vague d'écume aux têtes de chevaux blancs qui les emporte. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, lum, acteur, monture, ecuyer, nazgul, NOIRC, HEROS, flammes, fuseau, BRAISE, phase, lisse, hasard } from './communs.js';
import { tdRuines, tdBall } from './maquette.js';
/* Le sommet ; repère : le milieu du plateau */
export function venteux(k, T) {
  const r = hasard(23); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + .2, h = [3, 2, 0, 1, 3, 3, 2, 0, 1, 2, 3, 2, 1, 0, 0, 2, 3, 2, 1, 2, 3, 1][i]; for (let j = 0; j < h; j++) bx(k, 'pierre', j % 2 ? '#a39c8c' : '#8e887a', .34 - j * .03, .19, .26 - j * .02, cos(a) * 1.0 + r(-.04, .04), j * .19 - .04, sin(a) * .95 + r(-.04, .04), -a + PI / 2 + r(-.25, .25), r(-.08, .08), r(-.1, .1)); }
  for (const [a, h] of [[.6, 1.25], [2.3, .85], [4.4, 1.1]]) { k.cyl('pierre', '#9a9384', .12, .14, h, 7, cos(a) * 1.05, 0, sin(a) * .98); k.roc('pierre', '#8e887a', .17, cos(a) * 1.05, h, sin(a) * .98, 7, { sy: .4 }); }
  for (const [x, z, a] of [[1.3, .8, .5], [-1.2, .9, 1.2], [.3, -1.3, 2.2]]) k.roc('pierre', '#8a8476', .22, x, .02, z, a * 5, { sy: .45 });
  const R = T.ici(k), F = acteur(T, R, { y: 0, z: .05, ry: PI * .15, s: HEROS.frodon[0] }, { ...HEROS.frodon[1], assis: true }, 'gd'); F.d.rotation.set(-1.6, 0, .2); F.g.rotation.set(-.5, 0, -.8);
  const S = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU + .9; return [T.piece(R, q => nazgul(q, { h: 1.05, bras: .85 }), { x: cos(a) * .75, z: sin(a) * .75, ry: -a - PI / 2 }), a]; });
  const A = acteur(T, R, { x: 1.25, y: -.15, z: 1.2, ry: -PI * .72, s: HEROS.aragorn[0] }, HEROS.aragorn[1], 'gd'), Fl = T.piece(A.d, q => { barre(q, 'bois', '#5a3a22', [.05, -.4, .06], [.05, .1, .06], .03); lum(q, 2.6, r => r.dans(.05, .1, .06, 0, 1, () => flammes(r, .1, 5, BRAISE))); });
  T.anime(t => { const u = .5 + .5 * sin(t * .8); S.forEach(([o, a], i) => { const d = .62 + .22 * u + .04 * sin(t * 3 + i); o.position.set(cos(a) * d, .03 * sin(t * 2 + i), sin(a) * d); o.rotation.x = -.18 * u; o.rotation.z = .05 * sin(t * 1.3 + i); }); F.corps.scale.setScalar(HEROS.frodon[0] * (sin(t * 1.7) > .6 ? .001 : 1)); A.d.rotation.set(-2.4 + .5 * sin(t * 4), 0, .2); A.g.rotation.set(-1.0, 0, -.3); A.corps.position.y = -.15 + .03 * abs(sin(t * 6)); Fl.rotation.z = .3 * sin(t * 4); }); tdRuines(k);
}
/* Une tête de cheval d'écume, crinière en embruns ; tournée vers +z */
const tete = q => { fuseau(q, 'lisse', '#f4fbff', [[0, -.2, -.25, .16, .2], [0, .25, -.05, .13, .15], [0, .55, .12, .1, .12], [0, .5, .42, .08, .09], [0, .42, .55, .06, .07]], { n: 9 }); for (let i = 0; i < 7; i++) perle(q, 'lisse', i % 2 ? '#ffffff' : '#dff2ff', .09 - i * .006, 0, .62 - i * .12, -.02 - i * .07, { sx: .7 }); for (const v of [-1, 1]) q.cone('lisse', '#ffffff', .03, .1, 5, v * .05, .66, .16, { rz: -v * .2 }); for (const v of [-1, 1]) tdBall(q, '#629dbb', v * .076, .575, .234, .021); };
/* Le gué ; repère : la rivière au niveau de l'eau, au milieu du gué ; l'aval vers +z */
export function gue(k, T, riv) {
  const R = T.ici(k), M = monture(T, R, { x: 1.25, y: .05, z: -.1, ry: -PI / 2 - .35, s: .9 }, { c: '#f2f2f4', crin: '#ffffff', selle: '#c9c2b8', tapis: '#5a6a8a' }, q => { ecuyer(q, { ...HEROS.arwen[1], d: 'leve', plus: (p, a) => { HEROS.arwen[1].plus(p, a); barre(p, 'metal', '#e8eef8', [a.md[0], a.md[1], a.md[2]], [a.md[0] + .05, a.md[1] + .55, a.md[2] - .05], .03); } }); });
  const Fr = acteur(T, M.corps, { y: 1.02, z: .3, s: .6 }, { ...HEROS.frodon[1], assis: true, peau: '#e8d8d0' }, 'gd'); Fr.g.rotation.set(-.6, 0, .3); Fr.d.rotation.set(-.6, 0, -.3);
  const N = [[-1.0, -.6, .3], [-.55, .45, -.1], [-1.5, .7, .2]].map(([x, z, a], i) => { const C = monture(T, R, { x, y: -.32, z, ry: PI / 2 + a, s: .82 }, NOIRC), n = T.piece(C.corps, q => nazgul(q, { monte: true, bras: .9 }), { y: 1.02, z: -.04 }); return { C, n, x, z, a, i }; });
  /* la crue : une crête d'écume qui descend la rivière, et ses chevaux d'eau */
  const V = T.noeud(R), Cr = T.piece(V, q => { fuseau(q, 'lisse', '#e6f6ff', [[-1.0, 0, 0, .08, .1], [-.5, .25, .08, .16, .3], [0, .34, .12, .2, .36], [.5, .25, .08, .16, .3], [1.0, 0, 0, .08, .1]], { n: 8 }); const h = hasard(3); for (let i = 0; i < 14; i++) perle(q, 'lisse', '#ffffff', h(.07, .13), h(-.9, .9), h(.2, .55), h(-.05, .2)); }), Ch = [-.45, .1, .55].map((x, i) => T.piece(V, tete, { x, y: .2, z: .05, s: .85 + .15 * (i % 2) }));
  T.anime(t => { const u = phase(t, 9), z = -3.6 + 7.4 * u, f = lisse(0, .12, u) * lisse(1, .85, u); V.position.set(riv(z), 0, z); V.scale.setScalar(Math.max(.001, f)); V.rotation.y = .15 * sin(z * .8); Ch.forEach((c, i) => { c.position.y = .15 + .12 * sin(t * 5 + i * 2); c.rotation.x = -.3 + .25 * sin(t * 4 + i); });
    M.allure(t * 3, .18); M.corps.rotation.z = .04 * sin(t * 1.5);
    N.forEach(({ C, n, x, z: z0, a, i }) => { const d = Math.max(0, 1 - abs(z - z0) / 1.2) * f, cabre = .55 * d; C.allure(t * 4 + i, .3 + .4 * d); C.corps.rotation.x = -cabre; C.corps.position.y = -.32 + .25 * d; C.corps.position.z = z0 + .5 * d * d; C.corps.rotation.y = PI / 2 + a + .4 * d * sin(t * 6 + i); n.rotation.x = .2 - .4 * d; }); });
}
