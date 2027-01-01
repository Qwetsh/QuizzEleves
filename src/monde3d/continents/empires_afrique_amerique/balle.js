/* LE JEU DE BALLE : deux murs en pente, un anneau de pierre, une lourde balle de caoutchouc qu'on ne joue qu'à la hanche. Elle passe l'anneau ! L'ara qui s'y était perché ne s'en remet pas. Sur le mur, les supporters. */
import { E, PI, TAU, sin, cos, abs, max, mix, lisse, rev, tore, mobile, vif, fonce, gradins, tour, artisan, unku, huipil, panache, plume1 } from './base.js';
import { scene, quidam, pose } from '../rome_antique/gens.js';
import { perroquet } from '../livre_aventure/betes.js';
const ZR = -.62, YR = 1.12;
export function terrain(k) {
  const f = k.fins; f.boite('lisse', '#e9d3a0', 4.7, .05, 1.9, 0, 0, .1); for (const x of [-1.5, 0, 1.5]) { f.cyl('lisse', E.maya2, .2, .2, .02, 14, x, .045, .1); f.cyl('lisse', [E.rouge, E.turq, E.rouge][x / 1.5 + 1], .12, .12, .026, 12, x, .045, .1); }
  k.boite('pierre', E.maya, 4.5, .34, .5, 0, 0, -1.05); k.plaque('pierre', E.maya2, [[0, 0], [.32, 0], [.95, 1.35], [1.5, 1.35], [1.5, 0]], 4.5, 0, .3, -.82, { ry: PI / 2 }); f.boite('lisse', E.rouge, 4.5, .1, .03, 0, 1.52, -1.755 + .0); k.boite('lisse', E.maya, 4.6, .1, .62, 0, 1.64, -2.04); f.boite('lisse', E.rouge, 4.62, .06, .64, 0, 1.58, -2.04);
  k.boite('pierre', E.maya, 4.5, .34, .5, 0, 0, 1.3); f.boite('lisse', E.rouge, 4.52, .06, .52, 0, .3, 1.3); for (let i = 0; i < 9; i++) f.boite('lisse', i % 2 ? E.turq : E.or, .24, .14, .02, -2 + i * .5, .1, 1.56);
  /* l'anneau : deux serpents qui se mordent la queue */
  tore(k, 'lisse', '#e7d8a8', .25, .085, 0, YR, ZR, { ry: PI / 2, n: 20, f: 7 }); k.boite('lisse', '#e7d8a8', .16, .16, .7, 0, YR - .08, ZR - .55); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; for (const v of [-1, 1]) f.boule('lisse', i % 2 ? E.jade : E.turq, .035, v * .08, YR + sin(a) * .25, ZR + cos(a) * .25, { n: 5 }); }
  [[-1.7, 0], [-.75, 1], [.7, 2], [1.6, 3]].forEach(([x, i]) => quidam(k, x, 1.74, -2.02, .0 + .2 * (i - 1.5) * -1, pose(i % 2 ? 'hourra' : 'leve', { t: [0, .25] }), i % 2 ? huipil({ p: 2, c: [E.lin, E.rose][i >> 1], bouche: 'crie' }) : unku({ p: 3, c: [E.or, E.turq][i >> 1], c2: E.rouge, bouche: 'rit', tete: plume1(E.rouge, E.plume) })));
}
const joueur = (c, p) => artisan({ am: 1, torse: 1, p, c, c2: E.or, bouche: 'serre', tete: panache(c, [c, E.or], .7, 5, .8), plus: q => { tore(q, 'lisse', E.boisC, .145, .05, 0, .0, 0, { rx: PI / 2, n: 13, sy: .9, f: 6 }); tore(q, 'lisse', c, .15, .022, 0, .045, 0, { rx: PI / 2, n: 13, sy: .9, f: 4 }); } });
const D = 5.2;
export const partie = k => scene(k, [
  [-1.5, .05, -.1, 1.45, joueur(E.rouge, 2), t => coup(t, 0)], [1.5, .05, -.1, -1.45, joueur(E.turq, 3), t => coup(t, .5)],
  [-.95, .05, .72, 1.9, joueur(E.rouge, 3), (t) => pose('ferme', { h: .31 + .02 * sin(t * 5), pen: .2, md: [-.2, .14, .16], mg: [.2, .14, .16], t: [.3 * sin(t * 1.2), -.2] })], [1.05, .05, .75, -1.9, joueur(E.turq, 2), t => pose('hourra', { h: .33 + .04 * abs(sin(t * 4)), t: [0, -.2] })]
], G => { const b = mobile(q => { q.boule('lisse', '#3b2a2e', .125, 0, 0, 0, { n: 12 }); tore(q, 'lisse', E.or, .125, .012, 0, 0, 0, { n: 14, f: 4 }); }, { ombre: true }), g = vif(G); g.add(b); const a = vif(G), ar = mobile(q => perroquet(q, '#e8342e', '#2a6cc6')); a.add(ar); a.scale.setScalar(.95);
  return t => { const u = tour(t, D), s = u < .5 ? u * 2 : u * 2 - 1, x = u < .5 ? mix(-1.3, 1.3, s) : mix(1.3, -1.3, s); let y, z; if (u < .5) { const e = 4 * s * (1 - s); y = .5 + (YR - .5) * e ** .8; z = mix(-.1, ZR, lisse(0, 1, e)); } else { y = .5 + 1.15 * 4 * s * (1 - s); z = -.1 + .35 * sin(s * PI); } g.position.set(x, y, z); b.rotation.z = -t * 6; const v = lisse(.17, .22, u) * (1 - lisse(.5, .62, u)); a.position.set(.35 * v, YR + .32 + .55 * v, ZR - .05); a.rotation.set(0, 0, .3 * sin(t * 24) * v); }; });
function coup(t, ph) { const u = tour(t, D, .5 - ph) - .5, q = max(0, 1 - abs(u) / .07), a = max(0, 1 - abs(u + .1) / .1); return pose('ferme', { h: .33 - .05 * a + .05 * q, vr: -.5 * a + .9 * q, ro: .22 * q, pen: .1, pd: [-.13, .045 + .09 * q, -.03], pg: [.14, .045 + .07 * q, .05], md: [-.24, .22 + .16 * q, .04], mg: [.24, .22 + .16 * q, .04], t: [-.5 * q, -.15] }); }
void fonce; void gradins; void rev;
