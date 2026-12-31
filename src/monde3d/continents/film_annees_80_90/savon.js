/* LE SAVON ROSE ET LE SOUS-SOL : une savonnette rose géante, bombée, d'où montent des bulles irisées. À côté, dans la pénombre d'une cave de béton, une ampoule nue se balance au bout de son fil
   au-dessus d'un cercle d'hommes : au milieu, deux bagarreurs torse nu échangent des coups de poing. Le premier qui en parle a perdu. Repère : entre le savon et la cave. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, lum, acteur, equipier, phase, frise, BETON, BETONF } from './communs.js';
const ROSE = '#ff8ec4', ROSEC = '#ffb4d8', PEAU = '#e8b48c';
export function savon(k, T) {
  const n = T.ici(k);
  /* la savonnette géante, son relief ovale, et les bulles */
  k.dans(-1.4, 0, -.2, .35, 1, () => { k.boule('lisse', ROSE, 1, 0, .42, 0, { n: 24, sx: 1.25, sy: .45, sz: .78 }); k.boite('lisse', ROSE, 2.2, .42, 1.3, 0, 0, 0); k.boule('lisse', ROSEC, 1, 0, .62, 0, { n: 20, sx: .82, sy: .26, sz: .48 }); k.boule('lisse', '#ffd0e8', .2, -.45, .82, -.15, { n: 10, sy: .3 }); });
  const B = frise(10, i => T.piece(n, q => { q.boule('lisse', ['#e8f4ff', '#ffe0f4', '#e0fff4'][i % 3], .06 + .03 * (i % 3), 0, 0, 0, { n: 10 }); perle(q, 'lumineux', '#ffffff', .016, .025, .03, .05); }, { graine: i }));
  T.anime(t => B.forEach((b, i) => { const u = phase(t, 5 + i % 3, i / 10); b.position.set(-1.4 + .9 * cos(i * 2.3) + .25 * sin(t + i), 1.0 + 1.9 * u, -.2 + .5 * sin(i * 2.3)); b.scale.setScalar(Math.max(.001, Math.min(1, u * 10, (1 - u) * 6))); }));
  /* la cave : dalle et murs bas de béton, poteau et fil, l'ampoule qui balance */
  k.boite('lisse', BETONF, 2.4, .06, 2.0, 1.25, 0, -.1); for (const [x, z, l, p] of [[1.25, -1.1, 2.4, .12], [2.45, -.1, .12, 2.0]]) k.boite('pierre', BETON, l, .5, p, x, 0, z); barre(k, 'metal', '#3a3842', [2.4, 0, -1.05], [2.4, 2.4, -1.05], .07); barre(k, 'metal', '#3a3842', [2.4, 2.4, -1.05], [1.25, 2.4, -.1], .05);
  const A = T.noeud(n); A.position.set(1.25, 2.4, -.1); T.piece(A, q => { barre(q, 'metal', '#2a2830', [0, 0, 0], [0, -.75, 0], .015); q.cyl('metal', '#3a3842', .04, .04, .06, 8, 0, -.81, 0); }); const L = T.piece(A, q => q.boule('lumineux', '#fff0b8', .07, 0, -.86, 0, { n: 10, sy: 1.2 }), { eclat: 3 });
  T.anime(t => { A.rotation.z = .18 * sin(t * 1.4); A.rotation.x = .08 * sin(t * 1.1); L.scale.setScalar(.95 + .05 * sin(t * 13)); });
  /* le cercle des spectateurs */
  for (let i = 0; i < 7; i++) { const a = -.3 + i * (PI + .6) / 6, x = 1.25 + cos(a) * .85, z = -.05 - sin(a) * .7; equipier(k, x, .06, z, a - PI / 2, { haut: ['#3a3a44', '#5a4a3a', '#2a3a4a', '#4a2a2a', '#3a4a3a', '#f4f2ee', '#2a2830'][i], bas: '#2a2a34', p: i, ch: i, g: i % 3 ? 'bas' : 'leve', d: i % 2 ? 'leve' : 'hanche', s: .92 }); }
  /* les deux bagarreurs */
  const F = [[-1, '#3a4a6a'], [1, '#2a2a30']].map(([v, bas], i) => { const a = acteur(T, n, { x: 1.25 + v * .26, y: .06, z: .1, ry: -v * PI / 2, s: 1.0 }, { haut: PEAU, bas, p: i * 2, ch: i + 1, peau: PEAU }, 'gd'); return a; });
  T.anime(t => F.forEach((f, i) => { const u = phase(t, 1.3, i * .5), c = Math.max(0, sin(u * PI * 2)), w = sin(t * 3 + i); f.g.rotation.set(-1.4 - .2 * c, 0, -.2); f.d.rotation.set(-1.2 - .4 * (1 - c), 0, .1); f.corps.position.x = 1.25 + (i ? 1 : -1) * (.26 - .06 * c); f.corps.position.y = .06 + .03 * abs(w); f.corps.rotation.z = .05 * w; }));
}
