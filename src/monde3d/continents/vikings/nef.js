/* LE NAVIRE DE PIERRES : des dalles dressées qui dessinent une coque dans l'herbe, comme on en voit en Scandinavie sur les lieux de mémoire. Des moutons ont embarqué, l'un d'eux fait figure de proue ; deux petits chevaux broutent à côté et une petite fille tresse la crinière du plus patient. */
import { V, PI, TAU, sin, cos, abs, lisse, mobile, ancre, tour } from './base.js';
import { quidam, femme, pose } from './gens.js';
import { mouton, chevalet, corbeau } from './betes.js';
export function nef(k) {
  const n = 11, L = 3.5; for (let i = 0; i <= n; i++) for (const v of [-1, 1]) { const u = -1 + 2 * i / n; if (abs(u) > .99 && v < 0) continue; const x = u * L, z = abs(u) > .99 ? 0 : v * 1.22 * (1 - abs(u) ** 2.4) ** .8, h = .42 + .95 * abs(u) ** 3, a = Math.atan2(v * -2.6 * abs(u) ** 1.4 * Math.sign(u) * .5, 1); k.plaque('roche', ['#c3c7d4', '#adb2c2', '#d0ced2'][(i + (v > 0 ? 1 : 0)) % 3], [[-.19, 0], [.18, 0], [.17, h * .72], [.05 + .05 * sin(i * 3), h], [-.13, h * .84]], .15, x, -.08, z, { ry: -a, rx: .05 * sin(i * 3), rz: .06 * cos(i * 5 + v), bord: .03 }); if (i % 3 === 0) k.fins.boule('lisse', '#8fb04a', .1, x, h - .1, z, { n: 7, sy: .4 }); }
  k.cyl('roche', '#adb2c2', .11, .17, .9, 6, 0, -.05, 0); k.dans(0, .87, 0, .5, 1.2, () => corbeau(k)); for (const [x, z, ry, i] of [[-1.5, .15, .5, 1], [1.2, -.3, 2.6, 0], [1.9, .25, -.4, 2]]) k.dans(x, 0, z, ry, 1.05, () => mouton(k, i));
}
export function troupeau(k) {
  const G = ancre(k), m = mobile(q => mouton(q, 0), { ombre: true }), b = mobile(q => mouton(q, 0), { ombre: true }); m.position.set(3.5, 1.28, 0); m.scale.setScalar(1.05); b.scale.setScalar(.95); G.add(m, b);
  return { groupe: G, maj(t) { m.rotation.set(.04 * sin(t * 1.1), 0, .06 * sin(t * .7) + .06); const u = tour(t, 13), a = u * TAU, s = abs(sin(t * 5)); b.position.set(1.6 * cos(a) - .1, .07 * s, .55 * sin(a)); b.rotation.set(0, -Math.atan2(.55 * cos(a), -1.6 * sin(a)), .12 * sin(t * 10)); } };
}
export function chevaux(k) {
  const f = k.fins; k.dans(-.35, 0, 0, .35, .98, () => { chevalet(k); for (let i = 0; i < 5; i++) for (const v of [-1, 1]) f.boule('lisse', [V.rouge, V.ocre, V.creme, V.bleu, V.rouge][i], .034, .24 + i * .1, 1.06 + i * .083, v * .055, { n: 6 }); }); quidam(k, .28, 0, .42, PI - .1, pose('ferme', { md: [-.1, .42, .2], mg: [.08, .44, .2], t: [0, -.2] }), femme({ t: V.violet, c: V.creme, cv: 'roux', bouche: 'sourire' })); k.dans(1.6, 0, -.2, 3.0, .92, () => chevalet(k, { cle: 'bai', c1: '#b9713e', c2: '#d99a62', crin: '#5a3626', raie: '#2f1f1c' }));
}
