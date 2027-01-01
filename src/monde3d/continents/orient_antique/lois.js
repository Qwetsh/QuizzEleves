/* LA STÈLE D'HAMMURABI. Haute borne de pierre noire : en haut le roi debout devant le dieu-soleil assis ; dessous, des rangs de coins d'argent. Un scribe sur l'échelle grave la dernière loi. Devant, deux voisins se boudent, chacun un œil au beurre noir : œil pour œil, l'affaire est réglée.
   LE SCEAU GÉANT. Deux apprentis roulent sur l'argile un cylindre de lapis-lazuli : taureau, étoile et arbre s'impriment derrière lui. C'est ainsi qu'on signe. À côté, l'école des scribes et ses tablettes qui sèchent. */
import { O, PI, TAU, sin, cos, abs, lisse, mix, coins, perche, echelle, rev, tore, mobile, vif, betail, palme, tour, montre, fonce, jarre } from './base.js';
import { scene, quidam, pose, babylo, enfant, bonnet, ciseau, T } from './gens.js';
import { chat } from '../egypte_antique/betes.js';
export function stele(k) {
  const f = k.fins, N = '#2d2b3c', P = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; P.push([cos(a) * .52, 2.15 + sin(a) * .42]); } for (const r of [[1.9, .18, 1.5, 0], [1.5, .18, 1.1, .18]]) k.boite('brique', O.cru, r[0], r[1], r[2], 0, r[3] - .06, 0); k.plaque('lisse', N, [[.6, 0], ...P, [-.6, 0]], .42, 0, .28, 0, { bord: .03 });
  const z = .25, c = '#d9cfe6', or = O.or; f.boite('lisse', '#4a475e', .92, .02, .02, 0, 1.98, z); /* le roi, à gauche ; le dieu à droite sur son trône, rayons aux épaules */
  f.boite('lisse', c, .13, .32, .05, -.2, 2.0, z); f.boule('lisse', c, .058, -.2, 2.37, z, { n: 7 }); perche(f, c, [-.16, 2.24, z], [-.06, 2.34, z + .01], .02, .018, 'lisse', 5); f.boule('lisse', c, .07, -.2, 2.41, z - .01, { n: 7, sy: .6 }); f.boite('lisse', or, .2, .2, .05, .24, 2.0, z); f.boite('lisse', c, .13, .2, .06, .2, 2.16, z); f.boite('lisse', c, .1, .2, .06, .1, 2.0, z); f.boule('lisse', c, .06, .19, 2.4, z, { n: 7 }); f.cone('lisse', or, .065, .11, 7, .19, 2.43, z); for (const v of [-1, 1]) for (let i = 0; i < 3; i++) perche(f, or, [.2 + v * .07, 2.26 + i * .03, z], [.2 + v * .17, 2.28 + i * .06, z], .01, .006, 'lisse', 4);
  coins(k, .92, 1.5, 0, .36, z, '#cfc8e0', 11, 12); echelle(k, [1.02, -.02, .55], [.66, 1.75, .12], .28, 8);
  quidam(k, .86, .62, .55, PI - .55, { h: .33, pen: .1, pd: [-.07, .05, 0], pg: [.07, .24, .06], md: [-.02, .22, .24], mg: [.12, .25, .22], od: { d: [0, .2, 1] }, t: [.1, .05] }, babylo({ p: 2, c: O.creme, c2: O.lapis, court: true, barbe: 'courte', tient: T.marteau, porte: ciseau }));
}
const coquard = v => q => { tore(q, 'lisse', '#7a3a9a', .2, .07, v * .31, .05, .76, { n: 10, f: 5, ry: v * .3 }); tore(q, 'lisse', O.or, 1.03, .09, 0, .42, -.08, { rx: PI / 2, n: 14, f: 4 }); };
export const voisins = k => scene(k, [
  [-.5, 0, 1.25, -.35, babylo({ p: 1, c: O.rouge, chef: coquard(1), bouche: 'moue', sourcils: .8 }), t => pose('croise', { t: [-.5 + .9 * lisse(.9, 1, sin(t * .6)), .05] })],
  [.28, 0, 1.3, .35, babylo({ p: 2, c: O.turq, chef: coquard(-1), bouche: 'moue', sourcils: .8 }), t => pose('croise', { t: [.5 - .9 * lisse(.9, 1, sin(t * .6)), .05] })],
  [-1.25, 0, .55, .9, babylo({ p: 1, c: O.lapis, c2: O.or, chef: bonnet(), cb: 'gris', bouche: 'sourire', tient: T.baton }), t => pose('debout', { md: [-.2, .16, .1], mg: [.14, .3 + .05 * sin(t * 2), .2], t: [.1 * sin(t), .05] }), 1.08]
]);
const LG = 3.5;
export function argile(k) {
  const f = k.fins; k.boite('lisse', O.boisF, LG + .5, .12, 1.25, 0, -.06, 0); k.boite('lisse', O.argile, LG + .2, .12, .98, 0, .05, 0);
  /* râtelier de tablettes, l'école assise par terre */
  for (const v of [-1, 1]) k.boite('lisse', O.bois, .08, .72, .26, 1.75 + v * .95, -.6, 1.35); k.boite('lisse', O.boisC, 2.2, .05, .3, 1.75, .1, 1.35); for (let i = 0; i < 6; i++) { const x = .9 + i * .34; k.boite('lisse', i % 2 ? O.argile : fonce(O.argile, 1.15), .26, .3, .06, x, .14, 1.33, 0, -.2); coins(k, .19, .2, x, .18, 1.385, '#7a4628', 3, 3); }
  quidam(k, -2.75, 0, .15, .7, pose('tailleur', { md: [.0, .12, .2], mg: [.1, .08, .18], t: [0, .35] }), enfant({ p: 2, c: O.lapisC, cv: 'noir', porte: T.tablette, tient: T.stylet, bouche: 'moue' })); quidam(k, -2.95, 0, -.6, .9, pose('tailleur', { md: [-.1, .3, .12], mg: [.1, .08, .18], t: [.3, -.1] }), enfant({ p: 1, c: O.or, cv: 'noir', femme: true, coif: 'tresses', porte: T.tablette, tient: T.stylet, bouche: 'rit' }));
  k.dans(3.45, .0, 1.25, -.5, 1, () => chat(k, 'assis')); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) f.boule('lisse', fonce(O.argile, .72), .016, 2.1 - i * .16, .175, -.1 + j * .13 + .04 * (i % 2), { n: 5, sy: .4 });
}
export function rouleau(k) { return scene(k, [-1, 1].map(v => [0, 0, v * .98, 0, babylo({ p: 1 + (v > 0), c: v > 0 ? O.rouge : O.creme, c2: O.lapis, court: true, barbe: v > 0 ? null : 'courte', bouche: 'serre' }), (t, g) => { const u = tour(t, 15), a = lisse(.04, .46, u) - lisse(.54, .96, u), m = a * 26, d = u < .5 ? 1 : -1; g.position.x = mix(-LG / 2 + .35, LG / 2 - .2, a) - .62 * d; g.rotation.y = d * PI / 2; return { h: .31, pen: .55, pd: [-.07, .045 + .05 * abs(cos(m)), .13 * sin(m)], pg: [.07, .045 + .05 * abs(sin(m)), -.13 * sin(m)], md: [-.1, .08, .3], mg: [.1, .08, .3], t: [0, -.35] }; }, 1.0]), G => {
  const c = vif(G), r = mobile(q => { q.cyl('lisse', O.lapis, .4, .4, 1.0, 18, 0, -.5, 0, { rx: PI / 2 }); for (const v of [-1, 1]) { q.cyl('lisse', O.or, .43, .43, .09, 18, 0, -.045, v * .5, { rx: PI / 2 }); q.cyl('lisse', O.boisF, .05, .05, .5, 7, 0, -.25, v * .72, { rx: PI / 2 }); } for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; for (let j = 0; j < 3; j++) q.boule('lisse', i % 3 ? O.lapisC : O.or, .07, cos(a) * .395, sin(a) * .395, -.28 + j * .28, { n: 5, sx: .5, sy: .9 }); } }, { ombre: true }); c.add(r);
  const E = [0, 1, 2, 3, 4].map(i => { const g = vif(G, null), x = -LG / 2 + .45 + i * .68; g.position.set(x, .172, 0); g.add(mobile(q => { q.fins = null; q.pousse(0, 0, .3, 0, 1, -PI / 2); if (i % 2) { for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; perche(q, '#8a4f2c', [0, .28, 0], [cos(a) * .2, .28 + sin(a) * .2, 0], .022, .01, 'lisse', 4); } } else betail(q, i === 2 ? 'lion' : 'taureau', 0, 0, 0, .62, 1, '#8a4f2c'); q.tire(); })); return [g, x]; });
  return t => { const u = tour(t, 15), a = lisse(.04, .46, u) - lisse(.54, .96, u), x = mix(-LG / 2 + .35, LG / 2 - .2, a); c.position.set(x, .57, 0); r.rotation.z = -x / .4; for (const [g, X] of E) g.scale.set(1, lisse(X - .1, X + .25, x) + .001, 1); };
}); }
void palme; void montre; void jarre; void rev;
