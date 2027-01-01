/* LES JARDINS SUSPENDUS. Quatre terrasses sur arcades, des palmiers, des grenadiers et des lianes qui retombent et deux cascades qui sautent d'étage en étage. Au balcon, la reine venue des montagnes respire sa fleur ; le roi attend le compliment. */
import { O, PI, TAU, sin, cos, mix, abs, arcade, rosettes, merlons, touffe, palme, perche, tore, mobile, vif, hach, tour, allege, fonce, rev } from './base.js';
import { scene, babylo, babylone, bonnet, pose, quidam } from './gens.js';
const N = 4, H = .95, PR = .95, L = j => 4.9 - .55 * j;
export function jardins(k, B) {
  const f = k.fins; for (let j = 0; j < N; j++) { const l = L(j), z = 1.3 - j * PR, n = [5, 4, 4, 3][j], y = j * H; k.boite('brique', fonce(O.cru2, .7), l - .1, H, PR * (N - j) + .2, 0, y - .1, z - PR * (N - j) / 2 - .1); for (let i = 0; i < n; i++) { const x = -l / 2 + (i + .5) * l / n; arcade(k, l / n, H, .22, l / n * .56, H * .42, x, y - .02, z, 0, { c: j % 2 ? O.cru : O.pierre, clav: [O.lapis, O.or], n: 7 }); } k.boite('lisse', O.creme, l + .12, .1, .5, 0, y + H - .1, z - .08); rosettes(k, l, 0, y + H - .26, z + .125, { h: .13 }); k.boite('terre', '#7a5638', l - .3, .08, .5, 0, y + H - .03, z - .42);
    /* plantes : touffes, palmiers, fleurs et lianes */
    const m = [9, 8, 7, 6][j]; for (let i = 0; i < m; i++) { const x = -l / 2 + .3 + i * (l - .6) / (m - 1), q = hach(i, j + 3); if (abs(abs(x) - 1.05) < .24) continue; if (i % 3 === 1) palme(k, x, y + H, z - .5, .75 + .5 * q, .48, q * 6); else touffe(k, x, y + H + .16, z - .32, .22 + .08 * q, [O.vert, O.vertC, '#2f8450'][i % 3], q * 6); for (let u = 0; u < 3; u++) f.boule('lisse', ['#ff5f8e', '#ffd23a', '#ffffff', '#c04ad0'][(i + u + j) % 4], .05, x + (u - 1) * .12, y + H + .3 + .05 * (u % 2), z - .14, { n: 5 }); if (i % 2) { const lg = .35 + .35 * q; for (let u = 0; u < 4; u++) k.boule('feuille', u % 2 ? O.vertC : O.vert, .1 - .014 * u, x + .04 * sin(u * 2), y + H - .03 - u * lg / 4, z + .2, { n: 5, sy: 1.25 }); } }
    for (const v of [-1, 1]) { k.boite('lisse', O.lapis, .36, .3, .26, v * 1.05, y + H - .02, z - .12); } }
  k.boite('terre', '#7a5638', 2.6, .1, 1.0, 0, N * H, -2.9); for (const [x, z, h] of [[-.95, -2.6, 1.3], [0, -2.9, 1.6], [.95, -2.6, 1.2]]) palme(k, x, N * H, z, h, .7, x); for (const x of [-.5, .5]) touffe(k, x, N * H + .2, -2.5, .36, O.vertC, x);
  for (const v of [-1, 1]) { k.boite('lisse', O.pierre2, .9, .22, .5, v * 1.05, -.02, 1.75); B.rect(k, v * 1.05, .205, 1.75, .78, .38); }
}
/* l'eau : rideaux de gouttes qui tombent d'un étage à l'autre */
export function eauJardins(k, G) { void G; return scene(k, [
  [-.35, .95, 1.12, .2, babylone({ p: 1, c: '#f27aa8', c2: O.or, yeux: 'joie', porte: q => { perche(q, O.vert, [0, -.05, 0], [0, .1, 0], .008, .008, 'lisse', 4); for (let i = 0; i < 6; i++) q.boule('lisse', '#ff5f8e', .035, cos(i * 1.05) * .04, .12, sin(i * 1.05) * .04, { n: 5 }); q.boule('lisse', O.or, .025, 0, .13, 0, { n: 5 }); } }), t => pose('debout', { mg: [.05, .26 + .02 * sin(t * 1.3), .16], md: [-.14, .02, .06], t: [.1, .15 + .1 * sin(t * 1.3)] }), 1.0],
  [.3, .95, 1.12, -.35, babylo({ p: 2, c: O.lapis, chef: bonnet(O.or, O.rouge), bouche: 'rit', sourcils: -.5 }), t => pose('hanches', { t: [-.7, .05 * sin(t * 2)], mg: [.26, .2, .1], coude: [[-1, 0, -.3], null] }), 1.02]
], g => {
  const E = [], n = allege() ? 5 : 9; for (const v of [-1, 1]) for (let j = 0; j < N; j++) for (let i = 0; i < n; i++) { const m = mobile(q => { q.eclat = 1; q.boite('lumineux', i % 3 ? '#8fdcf6' : '#e8fbff', .07, .24, .03, 0, -.12, 0); }); g.add(m); E.push([m, v, j, i]); }
  return t => { for (const [m, v, j, i] of E) { const u = tour(t, .85, i / 9 + j * .3), z = 1.3 - j * PR + .17 + .1 * Math.sqrt(u); m.position.set(v * 1.05 + ((i * 7) % 5 - 2) * .06, mix((j + 1) * H + .16, j ? j * H + .2 : .2, u * u), z); } };
}); }
void quidam; void merlons; void tore; void vif; void rev; void cos;
