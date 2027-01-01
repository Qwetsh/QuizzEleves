/* ISTANBUL : la mosquée de Soliman, œuvre de l'architecte Sinan. Une cascade de coupoles de plomb bleuté, une cour à arcades, quatre minarets fins comme des crayons ; entre les deux plus grands, les lampes des soirs de fête dessinent une tulipe. */
import { A, PI, TAU, sin, cos, mix, rev, tore, perche, gradins, baie, vitre, coupole, ampoules, allege, tourne } from './base.js';
const P1 = A.nacre, P2 = '#eadbd2', P3 = '#d3bfc4';
function minaret(k, x, z, h, r, nb) {
  const f = k.fins; k.boite('lisse', P2, r * 3.1, .7, r * 3.1, x, 0, z); rev(k, 'lisse', P1, [[r * 1.5, .7], [r, 1.0], [r * .96, h * .6], [r * .8, h]], 12, x, 0, z);
  for (let i = 0; i < nb; i++) { const y = mix(h * .52, h * .9, nb > 1 ? i / (nb - 1) : .5); rev(k, 'lisse', P2, [[r * .9, y - .2], [r * 1.9, y], [r * 1.95, y + .12], [r * 1.75, y + .12], [r * 1.7, y + .02], [r * .8, y + .02]], 14, x, 0, z); f.cyl('lisse', A.turq, r * 1.98, r * 1.98, .03, 14, x, y + .05, z, { ouvert: true }); if (i === nb - 1) tourne(6, a => f.boule('lumineux', '#ffdc8a', .035, x + sin(a) * r * 1.95, y + .16, z + cos(a) * r * 1.95, { n: 5 })); }
  rev(k, 'lisse', A.plombF, [[r * 1.05, h], [r * .98, h + .06], [r * .45, h + .7], [0, h + 1.15]], 12, x, 0, z); rev(f, 'lisse', A.or, [[.03, 0], [.05, .07], [.015, .14], [.035, .2], [0, .36]], 6, x, h + 1.1, z);
}
const mur = (k, l, h, x, y, z, ry, n, rang = 2) => k.dans(x, y, z, ry, 1, () => { const f = k.fins; for (let j = 0; j < rang; j++) for (let i = 0; i < n; i++) { const X = ((i + .5) / n - .5) * l * .92, Y = h * (.1 + j * .46), lo = l / n * .5, hs = h * .2; vitre(f, 'lisse', A.turqF, lo * 1.25, hs * 1.08, 'persan', X, Y - .02, .006); vitre(k, 'lumineux', '#ffcf84', lo, hs, 'persan', X, Y, .014); } f.boite('lisse', P3, l, .05, .05, 0, h * .5, .01); f.boite('lisse', P2, l + .06, .07, .08, 0, h - .07, .01); });
export function mosquee(k) {
  const f = k.fins; gradins(k, 'lisse', P2, [[3.0, 2.95, -.4], [3.0, 2.95, .12], [2.9, 2.85, .12], [2.9, 2.85, .22], [0, 0, .22]]); k.boite('lisse', P3, 1.5, .11, .5, 0, 0, 3.1);
  k.pousse(0, .22, -1.15);
  /* salle de prière, contreforts, étage */
  k.boite('lisse', P1, 3.7, 1.35, 3.0, 0, 0, 0); mur(k, 3.7, 1.35, 0, 0, 1.5, 0, 7); for (const v of [-1, 1]) mur(k, 3.0, 1.35, v * 1.85, 0, 0, v * PI / 2, 6); k.boite('lisse', P1, 2.9, .5, 2.5, 0, 1.35, 0); mur(k, 2.7, .5, 0, 1.35, 1.25, 0, 9, 1);
  for (const v of [-1, 1]) for (let i = 0; i < 5; i++) coupole(k, i === 2 ? .31 : .25, v * 1.62, 1.35, -1.15 + i * .575, { n: 14, or: .9 });
  for (const w of [-1, 1]) { k.cyl('lisse', P1, 1.0, 1.02, .22, 20, 0, 1.62, w * .95); coupole(k, 1.0, 0, 1.84, w * .95, { n: 22, sy: .72, or: 0 }); for (const v of [-1, 1]) coupole(k, .36, v * .98, 1.85, w * 1.0, { n: 14, or: .9 }); }
  for (const v of [-1, 1]) for (const w of [-1, 1]) { k.cyl('lisse', P1, .2, .23, 1.1, 8, v * 1.18, 1.6, w * .78); coupole(k, .22, v * 1.18, 2.7, w * .78, { n: 12, or: .9 }); }
  k.cyl('lisse', P1, 1.2, 1.24, .5, 28, 0, 2.2, 0); tourne(allege() ? 12 : 20, a => k.dans(sin(a) * 1.215, 2.28, cos(a) * 1.215, a, 1, () => { vitre(k, 'lumineux', '#ffd894', .12, .2, 'plein', 0, 0, .012); })); coupole(k, 1.24, 0, 2.7, 0, { n: 32, sy: .84, cotes: 18, or: 1.1 });
  k.tire();
  /* cour à portiques : arcades, petites coupoles, fontaine */
  k.pousse(0, .22, 1.55); const ar = (x, z, ry, n, l) => k.dans(x, 0, z, ry, 1, () => { const w = l / n; for (let i = 0; i < n; i++) baie(k, 'lisse', i % 2 ? P1 : '#fbe7ea', w, .74, .1, { lo: w * .68, hs: .36, type: 'persan', n: 6, dos: true }, -l / 2 + (i + .5) * w, 0, 0); f.boite('lisse', A.turq, l, .04, .03, 0, .68, .01); k.boite('lisse', P2, l + .1, .06, .5, 0, .74, -.2); });
  ar(0, 1.15, 0, 6, 3.6); for (const v of [-1, 1]) ar(v * 1.8, .1, v * PI / 2, 4, 2.1); for (let i = 0; i < 6; i++) coupole(k, .22, -1.5 + i * .6, .8, .95, { n: 12, or: .8 }); for (const v of [-1, 1]) for (let i = 0; i < 3; i++) coupole(k, .22, v * 1.58, .8, -.62 + i * .55, { n: 12, or: .8 });
  k.boite('lisse', P1, .9, 1.05, .2, 0, 0, 1.12); vitre(f, 'lisse', A.turqF, .5, .5, 'persan', 0, 0, 1.226); vitre(k, 'lumineux', '#ffcf84', .36, .4, 'persan', 0, 0, 1.232); rev(f, 'lisse', A.or, [[.05, 0], [.02, .05], [.05, .1], [0, .22]], 6, 0, 1.05, 1.12); k.cyl('lisse', P1, .3, .34, .3, 8, 0, 0, .1); coupole(k, .36, 0, .5, .1, { n: 12 }); k.tire();
  minaret(k, -2.45, -2.45, 5.5, .17, 3); minaret(k, 2.45, -2.45, 5.5, .17, 3); minaret(k, -2.3, 2.5, 3.9, .15, 2); minaret(k, 2.3, 2.5, 3.9, .15, 2);
  /* lampes tendues entre les minarets, et leur tulipe */
  for (const y of [5.3]) ampoules(k, [-2.3, y, -2.45], [2.3, y, -2.45], { creux: .35, pas: .2, C: ['#ffe08a', '#9af2e6'], r: .05 }); const T = []; for (let i = 0; i <= 10; i++) { const u = i / 10; T.push([-.34 * sin(u * PI) ** .8 * (1 - .2 * u), 5.15 + .9 * u]); } for (const v of [-1, 1]) for (const [x, y] of T) k.boule('lumineux', '#ff8fb4', .05, v * x, y - .35, -2.45, { n: 6 }); for (let i = 0; i < 5; i++) k.boule('lumineux', '#8ff0c0', .042, 0, 4.72 - i * .13, -2.45, { n: 6 });
}
void TAU; void perche; void tore;
