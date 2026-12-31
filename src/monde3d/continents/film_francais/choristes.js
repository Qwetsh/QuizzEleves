/* L'INTERNAT : la vieille pension de pierre grise, ses deux rangs de fenêtres et son clocheton ; dans la cour, les garçons en blouse grise à col blanc chantent sur les marches,
   le surveillant au crâne dégarni les dirige à grands gestes ; par les fenêtres du haut s'envolent des avions de papier qui planent jusqu'aux pieds des joueurs.
   Repère : le milieu de la cour ; la pension au fond (-z), façade vers +z. */
import { PI, sin, cos, abs, bx, barre, acteur, notes, fenetre, toit, phase, lisse, ARDOISE, BLANC } from './communs.js';
const GRIS = '#a8a49a', BLOUSE = '#6f737e';
const avion = q => { q.plaque('lisse', '#fbf8f0', [[0, .22], [.16, -.12], [0, -.06], [-.16, -.12]], .01, 0, 0, 0, { rx: -PI / 2 }); q.plaque('lisse', '#e8e4da', [[0, .22], [0, -.08], [-.04, -.1]], .01, 0, -.02, 0, { rz: PI / 2, ry: PI / 2 }); };
export function choristes(k, T) {
  const n = T.ici(k), W = 3.0, D = 1.0, H = 1.5;
  k.dans(0, 0, -1.25, 0, 1, () => { k.boite('pierre', GRIS, W, H, D); bx(k, 'pierre', '#8f8b82', W + .06, .06, D + .06, 0, .75, 0); toit(k, 'ardoise', ARDOISE, W, D, H, .55, .1, GRIS);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { if (j === 0 && (i === 2 || i === 3)) continue; fenetre(k, -W / 2 + .25 + i * .5, .22 + j * .75, D / 2, .22, .34, { volet: null, cadre: '#e8e2d4', vitre: '#3c4658', lumiere: j && i % 2 ? 1.1 : 0 }); }
    bx(k, 'bois', '#4a3426', .6, .62, .05, 0, 0, D / 2); k.plaque('pierre', '#8f8b82', [[-.34, .62], [.34, .62], [.34, .7], [0, .82], [-.34, .7]], .06, 0, 0, D / 2 + .01);
    k.boite('pierre', GRIS, .34, .42, .34, 0, H + .4, 0); k.cone('ardoise', ARDOISE, .3, .45, 4, 0, H + .82, 0, { ry: PI / 4 }); k.boule('metal', '#d8a040', .08, 0, H + .55, .18, { n: 10 }); barre(k, 'metal', '#2a2a30', [0, H + 1.27, 0], [0, H + 1.45, 0], .02); });
  /* les marches et les choristes : trois rangs, du plus petit au plus grand */
  for (let r = 0; r < 3; r++) bx(k, 'pierre', '#bdb8ac', 2.3 - r * .2, .12 + r * .12, .4, -.25, 0, .23 - r * .38);
  const B = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const x = -.25 + (i - 1) * .5, o = acteur(T, n, { x, y: .36 - r * .12, z: -.53 + r * .38, s: .78 - .04 * r + .02 * (i % 2) }, { haut: BLOUSE, bas: '#3a3a44', p: (i + r) % 6, ch: (i * 3 + r) % 7, pieds: '#2a2020', noeud: null, plus: (q, { T: h }) => { q.tour('lisse', BLANC, [[.08, .72], [.13, .735], [.06, .78]], 12, 0, 0, .01, { sz: .9 }); q.boule('lisse', '#2a1a1a', .03, 0, h - .07, .12, { n: 6, sy: .8 }); } }); B.push(o); }
  T.anime(t => B.forEach((o, i) => { o.corps.rotation.y = .1 * sin(t * 1.2 + i * .7); o.corps.position.y = .36 - Math.floor(i / 4) * .12 + .015 * abs(sin(t * 2.2 + i)); }));
  /* le surveillant chef de chœur, de dos à la rue, face à ses garçons */
  const M = acteur(T, n, { x: .55, z: .55, ry: PI + .45 }, { haut: '#4a4038', veste: '#5a4e44', bas: '#3a3430', p: 0, ch: 5, coupe: 'aucun', plus: (q, { T: h }) => { for (const v of [-1, 1]) q.boule('lisse', '#6a5a4c', .07, v * .11, h - .01, -.04, { n: 8, sy: 1.2 }); } }, 'gd');
  T.anime(t => { M.g.rotation.set(-1.9 + .5 * sin(t * 3.1), 0, -.3 + .2 * sin(t * 1.6)); M.d.rotation.set(-1.7 - .6 * abs(sin(t * 3.1)), 0, .3 + .3 * sin(t * 3.1)); M.corps.rotation.z = .05 * sin(t * 1.6); });
  notes(T, n, [[-.9, 1.3, -.6], [-.2, 1.45, -.4], [.5, 1.35, -.6]], { c: '#fff4c8', haut: 1.4, duree: 3.4 });
  /* les avions de papier : ils quittent les fenêtres du haut et planent vers la rue */
  const A = [-1.2, -.25, .75, 1.25].map((x0, i) => [T.piece(n, avion, { s: 1.3 }), x0, i]); T.anime(t => A.forEach(([o, x0, i]) => { const u = phase(t, 6, i * .27), z = -.7 + 3.6 * u, y = 1.2 + .4 * sin(u * PI * 1.2) - 1.0 * u * u, x = x0 + .5 * sin(u * 4 + i); o.position.set(x, Math.max(.05, y), z); o.rotation.set(-.25 + .4 * u, .5 * cos(u * 4 + i) * .3, .5 * cos(u * 4 + i)); o.scale.setScalar(1.3 * Math.max(.001, Math.min(1, u * 14, (1 - u) * 8))); }));
}
