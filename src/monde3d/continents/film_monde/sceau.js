/* LE SEPTIÈME SCEAU : sur une grève de galets gris au bord du monde, le chevalier revenu des croisades joue aux échecs contre la Mort, cape noire et visage de craie ; elle avance une pièce, il réfléchit.
   Sur la dune voisine, la danse macabre : une file de silhouettes noires se tient par la main derrière la Mort et sa faux. Repère : la pierre de l'échiquier. */
import { PI, sin, cos, hasard, bx, barre, perle, acteur, equipier, phase, lisse, allege } from './communs.js';
const NOIR = '#16141c', CRAIE = '#f2eee6';
const capuche = (q, h, c = NOIR) => { q.dome('tissu', c, .168, 0, h - .03, -.03, { n: 14, sy: 1.35 }); q.tour('tissu', c, [[.3, .05], [.25, .3], [.17, .62], [.12, .76]], 14, 0, 0, -.01, { sz: .85 }); };
export function sceau(k, T) {
  const r = hasard(7), R = T.ici(k);
  for (let i = 0; i < 26; i++) { const a = r(0, 6.28), d = r(.8, 2.3); k.roc('roche', i % 3 ? '#8f8c90' : '#6f6c74', r(.1, .32), cos(a) * d, 0, sin(a) * d * .8 - .3, i); } for (let i = 0; i < (allege() ? 30 : 70); i++) perle(k, 'lisse', i % 2 ? '#b9b6b4' : '#9a979c', r(.03, .06), r(-2.2, 2.2), .02, r(-1.8, 1.2), { sy: .5 });
  barre(k, 'ecorce', '#b7aa98', [-1.6, .06, .9], [-.7, .1, 1.3], .09, 6); k.roc('roche', '#7f7c82', .48, 0, .12, 0, 3, { sy: .75, sx: 1.2 });
  /* l'échiquier et ses pièces */
  k.pousse(0, .43, 0); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) bx(k, 'lisse', (i + j) % 2 ? '#2a2630' : '#ece6d6', .055, .02, .055, (i - 3.5) * .055, 0, (j - 3.5) * .055); bx(k, 'bois', '#6a4a30', .48, .018, .48, 0, -.012, 0);
  for (const [i, j, b, h] of [[0, 1, 1, .06], [2, 1, 1, .06], [3, 0, 1, .1], [4, 0, 1, .12], [5, 2, 1, .06], [1, 6, 0, .06], [3, 6, 0, .06], [3, 7, 0, .1], [4, 7, 0, .12], [6, 5, 0, .08], [6, 6, 0, .06]]) { const c = b ? '#f4efe2' : '#1b1a22', x = (i - 3.5) * .055, z = (j - 3.5) * .055; k.cyl('lisse', c, .014, .02, h, 8, x, .02, z); perle(k, 'lisse', c, .016, x, .02 + h, z); } k.tire();
  /* le chevalier : cotte de mailles, tunique blanche à croix rouge ; l'épée plantée, le heaume posé */
  const ch = acteur(T, R, { x: -.62, y: .12, z: 0, ry: PI / 2 }, { assis: true, haut: '#ece6d8', bas: '#8a8e96', p: 2, ch: 1, coupe: 'aucun', plus: (q, { T: h }) => { q.dome('lisse', '#8a8e96', .148, 0, h - .02, -.01, { n: 12, sy: 1.25 }); bx(q, 'lisse', '#c8202e', .045, .22, .02, 0, .4, .118); bx(q, 'lisse', '#c8202e', .16, .045, .02, 0, .54, .118); q.cyl('lisse', '#8a8e96', .14, .15, .1, 12, 0, h - .2, 0); } }, 'd');
  barre(k, 'metal', '#c9ccd6', [-.9, -.1, -.45], [-.9, .62, -.45], .035); barre(k, 'metal', '#8a6a30', [-1.02, .5, -.45], [-.78, .5, -.45], .04); perle(k, 'dore', '#c9a040', .04, -.9, .66, -.45); k.cyl('metal', '#9a9ea8', .12, .13, .22, 12, -.95, .02, .45); k.cyl('metal', '#9a9ea8', .13, .13, .03, 12, -.95, .24, .45); bx(k, 'lisse', NOIR, .14, .02, .01, -.95, .14, .58);
  /* la Mort */
  const m = acteur(T, R, { x: .62, y: .12, z: 0, ry: -PI / 2 }, { assis: true, haut: NOIR, bas: NOIR, peau: CRAIE, coupe: 'aucun', pieds: NOIR, plus: (q, { T: h }) => capuche(q, h) }, 'd');
  T.anime(t => { const u = phase(t, 9), v = lisse(.1, .3, u) * lisse(.62, .45, u); m.d.rotation.set(-.6 - 1.0 * v, 0, .35 * v); m.corps.rotation.x = .12 * v; ch.d.rotation.set(-1.2 - .3 * sin(t * .7), 0, -.5); ch.corps.rotation.x = .1 + .05 * sin(t * .5); });
}
/* La danse macabre sur la dune, de gauche à droite (coordonnées de l'île) */
export function danse(T, H) {
  const P = [[-11.4, -7.6], [-10.6, -7.85], [-9.7, -7.95], [-8.8, -7.9], [-8.0, -7.65]], n = P.length - 1, at = u => { const q = Math.max(0, Math.min(.9999, u)) * n, i = q | 0, f = q - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
  const D = Array.from({ length: 7 }, (_, i) => T.piece(null, q => equipier(q, 0, 0, 0, 0, { haut: NOIR, bas: NOIR, peau: NOIR, chev: NOIR, pieds: NOIR, robe: i === 0, coupe: i % 2 ? 'long' : 'court', g: i ? [[.27, .7, 0], [.4, .74, 0]] : 'leve', d: [[.27, .7, 0], [.4, .74, 0]], plus: (r, { T: h, mg }) => { if (i === 0) { capuche(r, h); barre(r, 'lisse', NOIR, [mg[0], mg[1] - .6, mg[2]], [mg[0], mg[1] + .25, mg[2]], .03); r.plaque('lisse', NOIR, [[0, 0], [.42, .06], [.36, -.06], [.1, -.06]], .02, mg[0], mg[1] + .24, mg[2], { ry: -PI / 2 }); } } }), { s: .95 }));
  T.anime(t => D.forEach((o, i) => { const u = phase(t, 40) * 1.4 - i * .068, [x, z] = at(u), [x2, z2] = at(u + .01); o.position.set(x, H(x, z) + .06 * Math.abs(sin(t * 3 + i)), z); o.rotation.set(0, Math.atan2(x2 - x, z2 - z) - PI / 2 + .25, .1 * sin(t * 3 + i)); o.scale.setScalar(.95 * Math.max(.001, Math.min(1, u * 14, (1 - u) * 14))); }));
}
