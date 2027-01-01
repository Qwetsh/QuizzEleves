/* LA MONTGOLFIÈRE COUSUE MAIN (1979) : deux familles, des rideaux, des draps et des imperméables assemblés à la machine, et le mur passe dessous. */
import { THREE, W, PI, TAU, sin, cos, abs, geo, mobile, vif, perche, une, rev } from './base.js';
import { quidam, pose, dame, gamin, jeune } from './gens.js';
const C = ['#e0453a', '#ffc53a', '#3a8fe0', '#4fb06a', '#ff8ab0', '#fff0d0', '#8a62c8', '#ff9440', '#5cc6c4', '#c8624a'];
export function ballon(G) {
  const g = vif(G), prof = v => { const a = v * PI; return [1.32 * sin(a) ** .82 * (v > .62 ? 1 - .30 * ((v - .62) / .38) ** 1.2 : 1) + (v > .9 ? .3 * (v - .9) / .1 : 0), 1.35 * cos(a) * (v > .5 ? 1.22 : 1)]; }, n = 14, m = 9;
  g.add(mobile(q => { const c = new THREE.Color(), P = [], p = (i, j) => { const a = i / n * TAU, [r, y] = prof(j / m); return [sin(a) * r, y, cos(a) * r]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) P.push(...p(i, j), ...p(i, j + 1), ...p(i + 1, j + 1), ...p(i, j), ...p(i + 1, j + 1), ...p(i + 1, j)); q.peindre('lisse', geo(P), (x, y, z, ny, w) => { const e = w / 6 | 0, i = e / m | 0, j = e % m; return c.set(C[(i * 3 + j * 7 + (i * j) % 4) % 10]); });
    for (let i = 0; i < n; i += 1) { const a = i / n * TAU; for (const j of [3, 4, 5]) { const [r, y] = prof(j / m); q.boite('lisse', '#fff6e0', .07, .018, .018, sin(a) * r * 1.005, y, cos(a) * r * 1.005, a); } }
    for (const u of [-1, 1]) for (const v of [-1, 1]) { perche(q, '#8a6a48', [u * .28, -1.58, v * .28], [u * .5, -2.5, v * .42], .012, .012, 'lisse', 4); perche(q, W.gris3, [u * .5, -2.95, v * .42], [u * .5, -2.45, v * .42], .018, .018, 'lisse', 5); }
    q.cyl('lisse', W.gris3, .02, .02, .9, 6, 0, -2.93, 0); q.cyl('lisse', W.gris2, .1, .06, .08, 9, 0, -2.06, 0); q.boite('lisse', W.boisC, 1.16, .07, .98, 0, -3.0, 0); for (const y of [-2.7, -2.5]) { for (const v of [-1, 1]) { q.boite('lisse', W.boisF, 1.04, .025, .025, 0, y, v * .42); q.boite('lisse', W.boisF, .025, .025, .86, v * .5, y, 0); } } for (const v of [-1, 1]) q.cyl('lisse', W.gris2, .08, .08, .32, 8, v * .1, -2.93, 0);
    const o = { s: .78 }; quidam(q, -.3, -2.93, .18, .1, pose('hourra'), dame(2, { ...o, bouche: 'rit' })); quidam(q, .3, -2.93, .2, .2, pose('leve', { t: [.2, .2] }), jeune(3, { ...o, cv: 'brun', barbe: 'courte' })); quidam(q, .02, -2.93, .26, 0, pose('montre', { t: [0, .3] }), gamin(1, { ...o, s: .9 })); quidam(q, -.28, -2.93, -.2, -.5, pose('leve'), jeune(5, { ...o })); }));
  const F = mobile(q => { q.eclat = 1.6; rev(q, 'lumineux', '#ffb03a', [[0, 0], [.09, .12], [.05, .34], [0, .55]], 7); }); F.position.y = -2.0; g.add(F);
  return { groupe: G, maj(t) { const u = .5 - .5 * cos(t * .13); g.position.set(-2.6 - 2.3 * u, 6.35 + .25 * sin(t * .7) + .7 * sin(u * PI), -5.8 + 3.2 * u); g.rotation.set(.03 * sin(t * .8), .35 * sin(t * .2), .04 * sin(t * .6)); F.scale.set(1, .7 + .4 * abs(sin(t * 7) * sin(t * 2.3)), 1); } };
}
void une;
