/* L'AQUEDUC : trois étages d'arcades derrière toute la ville, et l'eau tout en haut. Un malin a percé le conduit pour alimenter son jardin ; l'inspecteur des eaux arrive par l'échelle (Frontin se plaignait déjà des fraudeurs). Au bout, le château d'eau et sa grande chute. */
import { THREE, R, PI, sin, cos, abs, max, mix, lisse, hypot, atan2, arcade, mobile, perche, barre, tore, rev, echelle, allege, tour, vif, cascade, colonne, fronton } from './base.js';
import { AQ, CANAL, LATRINES } from './plan.js';
import { acteur, homme, pose, T, scene, senateur } from './gens.js';
const [ax, az] = AQ.a, [bx, bz] = AQ.b, L = hypot(bx - ax, bz - az), RY = atan2(-(bz - az), bx - ax);
/* point du canal à la fraction u */
export const auAq = (u, dz = 0) => [mix(ax, bx, u), mix(AQ.y0, AQ.y1, u) + .1, mix(az, bz, u) + dz];
export function aqueduc(k, ile, B) {
  const n = AQ.n, l = L / n, p = .72; k.dans((ax + bx) / 2, 0, (az + bz) / 2, RY, 1, () => {
    for (let i = 0; i < n; i++) { const x = -L / 2 + (i + .5) * l, u = (i + .5) / n, top = mix(AQ.y0, AQ.y1, u), [wx, , wz] = auAq(u), s = Math.min(ile.hauteur(wx, wz), .1) - .5, h1 = 2.75, h2 = 1.95, h3 = top - h1 - h2 - .28;
      arcade(k, l, h1 - s, p, l * .74, h1 - s - l * .37 - .3, x, s, p / 2, 0, { c: i % 2 ? '#e9bd80' : '#e2b374', m: 'pierre', clav: [R.trav, R.trav2], n: 11 });
      arcade(k, l, h2, p * .84, l * .74, h2 - l * .37 - .16, x, h1, p * .42, 0, { c: i % 2 ? '#eec68c' : '#e8bc7e', m: 'pierre', clav: [R.trav, R.trav2], n: 11 });
      for (let j = 0; j < 4; j++) arcade(k, l / 4, h3, p * .72, l / 4 * .66, h3 * .5, x + (j - 1.5) * l / 4, h1 + h2, p * .36, 0, { c: j % 2 ? '#f2d09c' : '#ecc48a', m: 'pierre' });
      for (const [y, w] of [[h1 - .1, .14], [h1 + h2 - .08, .1]]) k.boite('lisse', R.trav, l + .01, .12, p + w, x, y, 0); for (const d of [-.5, .5]) k.boite('pierre', '#d6a566', .5, .55 - s, p + .24, x + d * l, s, 0); }
    /* conduit : fond, deux murets */
    const a = Math.atan2(AQ.y1 - AQ.y0, L); for (const [h, y, z, w, c] of [[.3, -.28, 0, p + .1, R.trav], [.13, 0, .3, .1, R.trav2], [.34, 0, -.28, .14, R.trav2], [.05, .12, .3, .14, R.marbre], [.07, .32, -.28, .2, R.marbre]]) k.boite('lisse', c, L + .3, h, w, 0, (AQ.y0 + AQ.y1) / 2 + y, z, 0, 0, a);
  });
  const A = auAq(0, 0), C = auAq(1, 0); B.poly(k, [[A[0], A[1], A[2] + .25], [C[0], C[1], C[2] + .25], [C[0], C[1], C[2] - .22], [A[0], A[1], A[2] - .2]]);
}
/* Le fraudeur, son tuyau de plomb, l'inspecteur */
export function fraude(k) {
  const u = .775, [x, y, z] = auAq(u, .42), f = k.fins; k.boite('planches', R.boisC, 1.7, .07, .6, x + .1, y - 1.75, z + .22); for (const v of [-.6, .8]) { perche(k, R.bois, [x + v, y - 1.72, z + .45], [x + v, .1, z + .6], .045, .055, 'lisse', 6); perche(f, R.bois, [x + v, y - 2.7, z + .5], [x + v, y - 1.75, z - .1], .03, .03, 'lisse', 5); } echelle(k, [x + 1.15, .1, z + .95], [x + 1.02, y - 1.5, z + .45], .3, 14);
  k.tube('lisse', '#7f8798', [[x - .2, y - .12, z - .1], [x - .2, y - .12, z + .2], [x - .5, y - .4, z + .3], [x - .55, y - 2, z + .32], [x - .55, .9, z + .4], [x - .8, .4, z + .8]], .05, 26, 6); tore(f, 'lisse', R.or, .06, .02, x - .2, y - .12, z + .02, { n: 10 });
  k.dans(x + .1, y - 1.68, z + .22, 0, 1, () => {}); return scene(k, [
    [x + .12, y - 1.68, z + .22, PI + .3, homme({ p: 2, c: '#7a8f3a', cv: 'noir', tient: T.marteau, bouche: 'serre', yeux: 'plisses' }), t => pose('ferme', { md: [-.04 - .05 * abs(sin(t * 4)), .4, .2], od: { d: [0, .7, .7] }, mg: [.12, .4, .18], t: [.75 * lisse(.4, .9, sin(t * .7)), -.1] })],
    [x + 1.1, y - 2.6, z + .72, PI + .1, senateur({ p: 0, cv: 'blanc', barbe: 'bacchantes', sourcils: .9, bouche: 'crie', c: R.bleuC, b: R.bleuF, porte: T.tablette }), (t, g) => { const m = t * 2.4, c = .5 + .5 * sin(t * .35), Y = y - 2.35 + .7 * c; g.position.y = Y; g.position.z = z + .86 - .1 * c; return { h: .35, pd: [-.07, .08 + .07 * sin(m), .1], pg: [.07, .08 - .07 * sin(m), .1], md: [-.1, .36 + .06 * sin(m), .22], mg: [.16, .1, .16], t: [0, -.3] }; }]]);
}
/* Le château d'eau : nymphée rond, bassin de partage, grande chute vers les thermes */
export function chateau(k, G, B) {
  const x = bx + .6, z = bz + .1, y = AQ.y1, f = k.fins; k.boite('pierre', '#e2b374', 2.5, y - .1, 1.7, x, -.4, z); k.boite('lisse', R.trav, 2.8, .16, 2.0, x, y - .5, z); for (const v of [-1, 0, 1]) { arcade(k, .78, 1.7, .1, .5, 1.05, x + v * .84, 3.2, z + .9, 0, { c: R.trav, clav: [R.rouge, R.lin] }); k.boite('lisse', R.bleuF, .5, 1.3, .03, x + v * .84, 3.25, z + .83); }
  for (const v of [-1, 1]) { k.boite('lisse', R.trav2, .2, .45, 1.9, x + v * 1.2, y - .34, z); } k.boite('lisse', R.trav2, 2.5, .45, .2, x, y - .34, z - .85); k.boite('lisse', R.trav2, .7, .45, .2, x - .88, y - .34, z + .85); k.boite('lisse', R.trav2, .7, .45, .2, x + .88, y - .34, z + .85); B.rect(k, x, y - .06, z, 2.2, 1.6);
  for (const v of [-1, 1]) { colonne(k, x + v * 1.12, y + .1, z + .75, 1.1, .07, { bas: R.rouge }); colonne(k, x + v * 1.12, y + .1, z - .75, 1.1, .07, { bas: R.rouge }); } k.boite('lisse', R.trav, 2.7, .14, 1.95, x, y + 1.2, z); fronton(k, 2.7, .55, 1.95, x, y + 1.34, z, R.bleu); f.boule('lisse', R.or, .14, x, y + 1.95, z + .9, { n: 9 });
  cascade(G, { x, y: y - .1, z: z + .85, dx: 0, dz: 1, largeur: 1.0, hauteur: y - 1.0, couleur: '#4fc8ec', fond: '#1f7fc0', graine: 7, jet: .9 });
  return { x, z };
}
/* LE PETIT BATEAU : coque de noyer, voile rouge ; de la neige à l'égout en une minute */
export function petitBateau(G) {
  const g = vif(G); g.add(mobile(q => { q.boule('lisse', R.boisC, .17, 0, .04, 0, { n: 10, sx: 1.7, sy: .62 }); q.boite('lisse', R.lin, .44, .03, .22, 0, .1, 0); q.cyl('lisse', R.boisF, .014, .018, .5, 5, .02, .1, 0); q.plaque('lisse', R.rouge, [[0, 0], [.3, .02], [0, .38]], .02, .04, .16, 0); q.plaque('lisse', R.or, [[0, .02], [-.2, .02], [0, .3]], .02, 0, .16, 0); }));
  const C = CANAL.map(p => [p[0], -.12, p[1]]), chem = [];
  const P = [[[0, ...auAq(0)], [.42, ...auAq(1)]], [[.42, bx + .6, AQ.y1 - .05, bz + 1.0], [.46, bx + .6, 1.6, bz + 1.8]], [[.49, 11.2, .92, -7.9], [.52, 10.2, .92, -7.9], [.525, 10.0, .82, -7.7], [.6, 8.9, .82, -6.0]], [[.62, ...C[0]], [.66, ...C[1]], [.72, ...C[2]], [.79, ...C[3]], [.86, ...C[4]], [.92, ...C[5]], [.955, .6, -.15, 13.6], [1, .6, -8, 15.4]]]; void chem;
  return { groupe: g, maj(t) { const u = tour(t, 64, .06); let ok = false; for (const S of P) if (u >= S[0][0] && u <= S.at(-1)[0]) for (let i = 0; i + 1 < S.length; i++) if (u <= S[i + 1][0]) { const a = S[i], b = S[i + 1], q = (u - a[0]) / (b[0] - a[0]), dx = b[1] - a[1], dz = b[3] - a[3]; g.position.set(mix(a[1], b[1], q), mix(a[2], b[2], q) + .02 * sin(t * 5), mix(a[3], b[3], q)); g.rotation.set(.12 * sin(t * 3), atan2(-dz, dx) + .25 * sin(t * 1.3), u > .955 ? -1.1 : .1 * sin(t * 2.4)); ok = true; break; } g.scale.setScalar(ok ? 1.35 : .01); } };
}
void THREE; void cos; void max; void barre; void rev; void allege; void acteur; void LATRINES;
