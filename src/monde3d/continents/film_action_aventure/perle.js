/* LE TROIS-MÂTS AUX VOILES NOIRES, sur la rivière qui file vers le bout du monde : coque noire, voiles déchirées, pavillon à tête de mort. Le capitaine au tricorne et au bandana rouge brandit son sabre à la proue,
   les canons crachent leur fumée par les sabords, et deux tentacules de la bête des profondeurs sortent de l'eau pour s'enrouler autour du navire. Repère : le milieu de la coque, la proue vers +x. */
import { PI, sin, cos, bx, barre, perle, lum, equipier, phase, coque } from './communs.js';
const NOIR = '#221c20', VOILE = '#1f1c24', OR = '#b8903a';
/* Voile déchirée, haut à y = 0, dans le plan yz (face à l'avant) */
const voile = (q, x, y, l, h) => { const B = []; for (let i = 0; i <= 6; i++) B.push([l / 2 - i * l / 6, -h + (i % 2 ? .14 : 0) * h + (i === 3 ? .1 * h : 0)]); q.plaque('tissu', VOILE, [[-l / 2, 0], [l / 2, 0], ...B.slice(0, -1).map(([a, b]) => [a, b]), [-l / 2, -h * .86]], .02, x, y, 0, { ry: PI / 2, trous: [[[l * .1, -h * .35], [l * .2, -h * .42], [l * .12, -h * .5]], [[-l * .25, -h * .55], [-l * .15, -h * .6], [-l * .22, -h * .68]]] }); bx(q, 'bois', '#3a2a22', .04, .04, l + .1, x, y - .02, 0); };
function navire(q) {
  coque(q, 'bois', NOIR, [[-1.3, .26, .3, .98], [-1.12, .42, .06, .95], [-.6, .47, -.06, .64], [0, .47, -.1, .56], [.6, .43, -.06, .56], [1.0, .3, .04, .64], [1.28, .07, .32, .74]], { q: 3, n: 16, nx: 18 });
  bx(q, 'bois', '#6a4a32', 1.8, .02, .7, -.05, .55, 0); bx(q, 'bois', '#2a2226', .6, .3, .76, -1.0, .62, 0); bx(q, 'bois', '#6a4a32', .58, .02, .62, -1.0, .93, 0); for (const z of [-.39, .39]) bx(q, 'lisse', OR, 2.3, .04, .015, -.05, .5, z * 1.17);
  lum(q, 1.8, l => { for (const z of [-.18, .18]) bx(l, 'lumineux', '#ffb84a', .02, .1, .1, -1.31, .72, z); });
  for (let i = 0; i < 4; i++) for (const z of [-1, 1]) { const x = -.55 + i * .38; bx(q, 'lisse', '#0c0a0c', .12, .1, .02, x, .28, z * .47); q.cyl('metal', '#3a3a40', .028, .035, .14, 6, x, .33, z * .5, { rx: z * PI / 2 }); }
  /* mâts, vergues et voiles noires déchirées ; beaupré et foc */
  for (const [x, h, s] of [[.55, 2.05, .85], [-.08, 2.35, 1], [-.68, 1.9, .8]]) { q.cyl('bois', '#3a2a22', .035, .05, h, 8, x, .55, 0); voile(q, x, .55 + h * .92, .8 * s, .55 * s); voile(q, x, .55 + h * .6, 1.05 * s, .65 * s); q.cyl('bois', '#3a2a22', .08, .08, .05, 8, x, .55 + h * .66, 0); }
  barre(q, 'bois', '#3a2a22', [1.15, .68, 0], [1.95, 1.05, 0], .035); q.plaque('tissu', VOILE, [[1.9, 1.03], [.62, 2.4], [.66, .7]], .015, 0, 0, 0); q.tore('bois', '#3a2a22', .1, .02, -1.25, 1.2, 0, { ry: PI / 2, n: 10 }); bx(q, 'bois', '#3a2a22', .04, .3, .04, -1.25, .93, 0);
  /* pavillon noir : tête de mort et sabres croisés, flottant vers l'arrière */
  const Y = .55 + 2.35; q.plaque('tissu', '#121014', [[0, 0], [-.55, .04], [-.6, -.36], [0, -.34]], .012, -.12, Y, 0); q.boule('lisse', '#f2ede2', .075, -.32, Y - .13, .012, { sz: .3 }); for (const v of [-1, 1]) { perle(q, 'lisse', '#121014', .02, -.32 + v * .028, Y - .12, .03); bx(q, 'lisse', '#f2ede2', .025, .3, .01, -.32, Y - .34, .01, 0, 0, v * .8); }
  /* le capitaine à la proue : tricorne, bandana rouge, cheveux longs, sabre levé */
  equipier(q, .88, .56, 0, PI / 2, { haut: '#efe6d2', veste: '#5a3a2a', bas: '#3a2e2a', p: 1, ch: 1, coupe: 'long', g: 'hanche', d: [[.18, .82, .08], [.24, 1.05, .14]], plus: (r, a) => { r.boule('tissu', '#c8282a', .125, 0, a.T + .02, 0, { sy: .75, n: 10 }); r.cyl('tissu', '#3a2418', .19, .19, .025, 3, 0, a.T + .08, 0); r.cone('tissu', '#3a2418', .1, .12, 8, 0, a.T + .1, 0); bx(r, 'metal', '#dfe4ea', .025, .45, .02, .24, a.T + .15, .14, 0, 0, -.25); } });
  equipier(q, -1.0, .94, 0, PI / 2, { haut: '#8a8a6a', bas: '#3a2e2a', p: 3, ch: 2, g: 'devant', d: 'devant' }); equipier(q, -.3, .56, .2, -.6, { haut: '#a83a3a', bas: '#e0d4b8', p: 4, ch: 0, coiffe: 'chapeau', cc: '#2a2420', g: 'leve', d: 'bouche', s: .9 });
}
/* Tentacule rouge à ventouses, base en (0, 0, 0), qui monte puis s'enroule */
const bras = (q, s) => { const P = []; for (let i = 0; i <= 12; i++) { const u = i / 12, a = u * 2.6; P.push([s * (.5 * sin(a) * u), 1.5 * sin(u * 1.4) + .1, .55 * (1 - cos(a)) * u]); } for (const [a, b, r] of [[0, 5, .14], [4, 9, .1], [8, 12, .06]]) q.tube('lisse', '#b23a5a', P.slice(a, b + 1), r, 10, 7); perle(q, 'lisse', '#b23a5a', .06, ...P[12]); for (let i = 2; i < 11; i += 2) perle(q, 'lisse', '#f2b8c0', .04, P[i][0], P[i][1], P[i][2] - .11); };
export function troisMats(k, T) {
  const n = T.ici(k), S = T.piece(n, navire), B = [T.piece(n, q => bras(q, 1), { x: .35, z: -1.0, y: -.2, ry: .1 }), T.piece(n, q => bras(q, -1), { x: -1.4, z: .95, y: -.2, ry: PI + .5, s: .85 })];
  const F = [0, 1, 2, 3].map(i => T.piece(S, q => { for (let j = 0; j < 4; j++) q.boule('lisse', '#e4e0da', .08 + .025 * j, .02 * j, .03 * j, .12 * j); }, { x: -.55 + i * .38, y: .33, z: .62, s: .001 }));
  T.anime(t => { S.position.y = .03 * sin(t * 1.4); S.rotation.x = .045 * sin(t * .9); S.rotation.z = .025 * sin(t * 1.1 + 1); B.forEach((b, i) => { b.rotation.x = .18 * sin(t * 1.3 + i * 2); b.rotation.z = .15 * sin(t * .8 + i); b.position.y = -.25 + .12 * sin(t * .6 + i * 3); });
    const u = phase(t, 7); F.forEach((f, i) => { const v = (u - i * .07) / .14; f.scale.setScalar(v > 0 && v < 1 ? .5 + .8 * v : .001); f.position.z = .62 + .4 * Math.max(0, Math.min(1, v)); }); });
}
