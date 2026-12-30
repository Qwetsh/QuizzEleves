/* LE COULOIR DE L'HÔTEL, monté en décor sur la neige : la moquette à hexagones orange, les deux jumelles en robe bleue au bout, la porte 237.
   Ni plafond ni quatrième mur : on voit dedans, et derrière les cloisons, les étais. Un tricycle avance, s'arrête net, repart en marche arrière.
   Repère : le couloir file le long de z, ouvert vers +z ; le sol du décor est à y = 0,1. */
import { C, mobile, gens, geo, barre, ancre, sin, cos, lisse, mix, PI, TAU, allege } from './communs.js';
import { jumelles } from './icones.js';
import { tricycle } from './hotel.js';
export const LG = 1.9, LO = 3.4, SOL = .1;
const MUR = '#f1e6cc', PLINTHE = '#7a4630', PORTE = '#8a3b2c';
/* La moquette : trois hexagones emboîtés par alvéole, brun, rouge, orange */
function moquette(k) {
  const X = LG / 2, Z = LO / 2, w = LG / 5, r = w / Math.sqrt(3), L = [[], [], []], cl = (v, m) => Math.max(-m, Math.min(m, v));
  for (let j = -1; j * 1.5 * r - r < 2 * Z; j++) for (let i = -1; i < 6; i++) { const cx = -X + (i + (j & 1 ? .5 : 0)) * w, cz = -Z + j * 1.5 * r; [.93, .66, .36].forEach((e, n) => { for (let q = 0; q < 6; q++) { const a = PI / 6 + q * TAU / 6, b = a + TAU / 6, y = SOL + .004 + n * .003; L[n].push(cl(cx, X), y, cl(cz, Z), cl(cx + cos(b) * r * e, X), y, cl(cz + sin(b) * r * e, Z), cl(cx + cos(a) * r * e, X), y, cl(cz + sin(a) * r * e, Z)); } }); }
  k.boite('tissu', '#ee8a2c', LG, .01, LO, 0, SOL - .007, 0); ['#4a2618', '#c02a1e', '#f08a2a'].forEach((c, n) => k.add('tissu', geo(L[n]), c));
}
const TRAITS = { 2: [[0, 1], [.6, 1], [.6, .5], [0, .5], [0, 0], [.6, 0]], 3: [[0, 1], [.6, 1], [.6, 0], [0, 0], null, [.12, .5], [.6, .5]], 7: [[0, 1], [.6, 1], [.22, 0]] };
function chiffres(k, txt, x, y, z, h, c) { [...txt].forEach((q, i) => { const T = TRAITS[q]; for (let j = 0; j + 1 < T.length; j++) { const a = T[j], b = T[j + 1]; if (!a || !b) continue; const X = u => x + (i * .9 + u[0]) * h, Y = u => y + u[1] * h; barre(k, 'metal', c, [X(a), Y(a), z], [X(b), Y(b), z], .012, h * .17); } }); }
const porte = (k, x, z, ry) => k.dans(x, SOL, z, ry, 1, () => { k.boite('lisse', '#fbf4e2', .56, 1.06, .03, 0, 0, 0); k.boite('lisse', PORTE, .46, 1.0, .03, 0, 0, .012); for (const y of [.12, .56]) k.boite('lisse', '#74301f', .32, .34, .012, 0, y, .03); k.boule('metal', C.or, .024, .17, .48, .04, { n: 6 }); });
export function decor(k) {
  const X = LG / 2, Z = LO / 2, hf = 1.55, hc = 1.2;
  k.boite('bois', C.boisC, LG + .3, SOL + .1, LO + .12, 0, -.1, 0); moquette(k);
  /* le mur du fond : papier clair, lambris, la porte 237 */
  k.boite('platre', MUR, LG + .16, hf, .08, 0, SOL, -Z - .04); k.boite('lisse', PLINTHE, LG, .1, .03, 0, SOL, -Z + .012); k.boite('lisse', '#d9c49a', LG, .03, .03, 0, SOL + .5, -Z + .012); porte(k, .55, -Z + .012, 0); chiffres(k, '237', .365, SOL + .72, -Z + .05, .15, C.or);
  for (const x of [-.72, -.36]) { k.boite('lisse', '#fbf4e2', .26, .34, .02, x, SOL + .74, -Z + .012); k.boite('lisse', ['#5f8fa8', '#a86a5a'][x < -.5 ? 0 : 1], .2, .28, .02, x, SOL + .77, -Z + .02); } // deux cadres
  /* les cloisons : portes de chambres, appliques */
  for (const v of [-1, 1]) { k.boite('platre', MUR, .08, hc, LO, v * (X + .04), SOL, 0); k.boite('lisse', PLINTHE, .03, .1, LO, v * (X - .012), SOL, 0); k.boite('bois', C.bois2, .12, .05, LO + .1, v * (X + .04), SOL + hc, 0); for (const z of [-.85, .75]) { porte(k, v * (X - .012), z, -v * PI / 2); const e = k.eclat; k.eclat = 1.7; k.boule('lumineux', '#ffd98a', .05, v * (X - .06), SOL + 1.02, z + .78, { n: 8, sy: 1.3 }); k.eclat = e; k.boite('metal', C.or, .03, .06, .06, v * (X - .02), SOL + .95, z + .78); } }
  k.boite('bois', C.bois2, LG + .2, .05, .12, 0, SOL + hf, -Z - .04);
  /* l'envers : étais et sacs de sable */
  for (const x of [-.6, .6]) { barre(k, 'bois', C.boisC, [x, SOL + hf - .15, -Z - .1], [x, -.05, -Z - .95], .08); barre(k, 'bois', C.boisC, [x, .02, -Z - .1], [x, .02, -Z - .95], .07); }
  for (const v of [-1, 1]) for (const z of [-.9, .7]) { barre(k, 'bois', C.boisC, [v * (X + .1), SOL + hc - .12, z], [v * (X + .75), -.05, z], .08); k.boule('tissu', '#c9b58c', .13, v * (X + .78), .04, z + .05, { n: 8, sy: .55, sx: 1.4 }); }
  jumelles(k, -.1, SOL + .005, -Z + .45, 0, .98);
}
/* Le petit au tricycle : il roule vers le fond, pile devant les jumelles, et fait marche arrière bien plus vite */
export function cycliste(k) {
  const g = ancre(k, .12, SOL + .005, 0), q = mobile(19); q.dans(0, 0, 0, PI / 2, .82, tricycle); gens(q, 0, .2, .07, PI, { s: .64, assis: true, p: 0, ch: 4, c: '#c8352e', bas: '#3d5a8a', long: true, d: 'pousse', g: 'pousse' }); const o = q.groupe(); g.add(o);
  return { groupe: g, maj: t => { const u = t * .11 % 1, a = u < .5 ? lisse(0, .5, u) : u < .62 ? 1 : 1 - lisse(.62, .78, u); o.position.z = mix(1.25, -.25, a); o.position.x = u < .5 ? .05 * sin(t * 2.2) : 0; o.rotation.y = u < .5 ? .1 * cos(t * 2.2) : 0; } };
}
