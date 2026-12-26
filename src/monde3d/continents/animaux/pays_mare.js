/* LA MARE ET LE PRÉ : canards, libellules, ruche et abeilles, renard, lapins, hérisson. */
import { THREE, coul, lisse, hasard, fbm } from '../../socle/index.js';
import { voile, sin, cos, PI, abs, max, min, hypot } from './sculpt.js';
import * as B from './betes.js'; import { barre, vivant, Kit } from './communs.js';
/* Ruche à cadres sur pieds : corps, hausse, toit, planche d'envol, un cadre d'alvéoles posé contre */
export function ruche(k, x, y, z, ry, c = '#e9c46a') {
  k.pousse(x, y, z, ry); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('bois', '#7a5638', .08, .34, .08, a * .28, 0, b * .24); k.boite('planches', '#8a6242', .84, .06, .76, 0, .33, .04); k.boite('planches', c, .72, .42, .62, 0, .39, 0); k.boite('planches', '#f3e3b8', .72, .26, .62, 0, .83, 0); k.boite('metal', '#b9b4a8', .8, .06, .7, 0, 1.1, 0); k.boite('lisse', '#2a1c14', .34, .045, .02, 0, .42, .315); for (const [h, q] of [[.62, 1], [.96, 1]]) k.boite('bois', '#7a5638', .2, .035, .05, 0, h, .33); for (const q of [-1, 1]) k.boite('bois', '#7a5638', .05, .035, .22, q * .38, .62, 0);
  k.pousse(.62, .02, .2, -.35, 1, -.28); k.boite('bois', '#a87c4e', .56, .05, .05, 0, .5, 0); k.boite('bois', '#a87c4e', .5, .04, .05, 0, 0, 0); for (const q of [-1, 1]) k.boite('bois', '#a87c4e', .04, .5, .05, q * .23, .02, 0); k.boite('lisse', '#c9801e', .43, .46, .02, 0, .04, 0); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) k.cyl('lisse', (i * 7 + j * 3) % 5 ? '#ffc63a' : '#f2e2b0', .031, .031, .014, 6, -.18 + i * .072 - (j % 2) * .034 + .017, .08 + j * .064, .015, { rx: PI / 2 }); k.tire(); k.tire();
}
export function abeilles(G, x, y, z) {
  const L = [[4, .8, .9, 0], [4, 1.35, -.62, 2], [3, 1.9, .45, 4]].map(([n, R, v, p]) => [vivant(G, k => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + p; k.dans(cos(a) * R, .25 * sin(a * 3 + p), sin(a) * R * .8, -a - Math.sign(v) * PI / 2, .24, () => B.abeille(k)); } }, { x, y: y + 1.15, z, ombre: false }), v, p]);
  return t => { for (const [g, v, p] of L) { g.rotation.y = -t * v; g.position.y = y + 1.1 + .14 * sin(t * 2.1 + p); } };
}
export function mare(k, G, H, l, y) {
  const flot = (f, R, v, p, s) => [vivant(G, f, { s, ombre: false }), R, v, p], F = [flot(k => { k.dans(0, 0, 0, 0, .74, () => B.canard(k)); k.dans(-.85, 0, .42, .15, .7, () => B.canard(k, 'femelle')); for (let i = 0; i < 4; i++) k.dans(-1.42 - i * .31, 0, .5 + .16 * i + .08 * sin(i * 2), .3, .4, () => B.canard(k, 'caneton')); }, .5, .16, 1, 1)];
  const D = [[-1.2, .8, .4, 0, '#2f9fe0'], [.9, .95, -.9, 2.1, '#e0502f'], [2.3, .75, .7, 4.2, '#2fc49a']].map(([a, h, b, p, c]) => { const g = new THREE.Group(); g.userData.vif = true; G.add(g); vivant(g, q => B.libellule(q, c, false), { ombre: false }); const w = vivant(g, q => B.ailesL(q), { ombre: false }); g.scale.setScalar(.62); return { g, w, x: l.x + a, y: y + h, z: l.z + b, p }; });
  return t => { for (const [g, R, v, p] of F) { const a = t * v + p; g.position.set(l.x + cos(a) * l.rx * R, y + .02 + .015 * sin(t * 1.7), l.z + sin(a) * l.rz * R); g.rotation.y = Math.atan2(-cos(a) * l.rz, -sin(a) * l.rx); } for (const o of D) { const u = t * .7 + o.p, e = lisse(.2, .8, .5 + .5 * sin(u)); o.g.position.set(o.x + 1 * e, o.y + .12 * sin(t * 2.3 + o.p), o.z + .5 * sin(u * .6)); o.g.rotation.y = .5 * sin(u * .5) + o.p; o.w.rotation.x = .3 * sin(t * 38 + o.p); } };
}
