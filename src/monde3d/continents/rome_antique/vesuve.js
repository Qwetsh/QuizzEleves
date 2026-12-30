/* LE VÉSUVE, qui fume gentiment. Ses pentes sont couvertes de vignes, comme sur la fresque de la maison du Centenaire où Bacchus porte une robe de raisins. Un vigneron foule sa cuve, un autre tape sur la montagne qui gronde pour qu'elle se taise. */
import { THREE, ombreMont, R, PI, TAU, sin, cos, max, mix, lisse, fbm, coul, mont, mobile, caillou, perche, rev, tore, pan, fumee, allege, hach, amphore, bond, abs } from './base.js';
import { VESUVE, vesuve } from './plan.js';
import { scene, pose, homme, enfant, T } from './gens.js';
const c1 = coul('#6d4a4e'), c2 = coul('#93605a'), ve = coul('#6aa53c'), ve2 = coul('#93bf4c'), br = coul('#ff6a2a');
export const hv = (ile, x, z) => max(ile.hauteur(x, z) - .1, vesuve(x, z));
export function volcan(k, ile, s = k) {
  ombreMont(k, ile, VESUVE[0], VESUVE[1], 3.6, vesuve);
  mont(s, ile, VESUVE[0], VESUVE[1], 3.75, vesuve, (c, x, y, z) => { const b = fbm(x * 1.1 + 3, z * 1.1 + y, 3), a = Math.atan2(x - VESUVE[0], z - VESUVE[1]); c.copy(c1).lerp(c2, lisse(.35, .65, b + .12 * sin(a * 17))); c.lerp(b > .5 ? ve : ve2, lisse(2.75 + 1.4 * (b - .5), 2.1 + 1.4 * (b - .5), y)); const d = Math.hypot(x - VESUVE[0], z - VESUVE[1]); return d < .5 ? c.lerp(br, .8 * lisse(.5, .1, d)) : c; }, { na: 92, nr: 26 });
  const f = k.fins; f.eclat = 1.7; f.boule('lumineux', '#ff7a2a', .42, VESUVE[0], vesuve(...VESUVE) - .02, VESUVE[1], { n: 10, sy: .22 }); f.eclat = 1.35;
  /* rangs de vigne en terrasses */
  const n = allege() ? 80 : 175; for (let i = 0; i < n; i++) { const r = 1.62 + (i % 5) * .34, a = -1.75 + (i / n) * 3.9 + .05 * (i % 5), x = VESUVE[0] + sin(a) * r, z = VESUVE[1] + cos(a) * r; if (ile.dedans(x, z) < .025) continue; const y = hv(ile, x, z); if (y < .2) continue; perche(f, R.bois, [x, y - .05, z], [x, y + .3, z], .014, .012, 'lisse', 4); f.boule('lisse', i % 3 ? '#4f8f34' : '#76ad3e', .14, x, y + .24, z, { n: 5, sy: .78, sx: 1.45 }); if (i % 2) f.boule('lisse', '#6a2a8a', .045, x + sin(a) * .1, y + .18, z + cos(a) * .1, { n: 4, sy: 1.4 }); }
}
export const panache = (G) => { const [x, z] = VESUVE, y = vesuve(x, z) + .3; fumee(G, x, y, z, { couleur: '#d8ccd4', taille: 1.15, monte: 4.2, n: 16, opacite: .62, vent: .5 }); };
/* Le pressoir, au pied */
export function cuve(k) { const f = k.fins; rev(k, 'lisse', R.boisC, [[.4, 0], [.46, .3], [.42, .3], [.38, .22], [0, .22]], 16, 0, 0, 0); for (const y of [.05, .2]) tore(f, 'lisse', R.boisF, .43 + y * .1, .018, 0, y, 0, { rx: PI / 2, n: 16, f: 4 }); f.cyl('lisse', '#7a2a86', .4, .4, .02, 16, 0, .23, 0); amphore(k, .62, 0, .25, .9); amphore(k, .78, 0, .05, .8, R.cuite2); }
export const vignerons = k => scene(k, [[0, .2, 0, .2, homme({ p: 2, c: '#7a2a86', bouche: 'rit', yeux: 'joie', cv: 'noir', surtete: null }), (t, g) => { const m = t * 5; g.position.y = .2 + .03 * abs(sin(m)); return { h: .34, pd: [-.07, .05 + .1 * max(0, sin(m)), .03], pg: [.07, .05 + .1 * max(0, -sin(m)), .03], md: [-.26, .32, .05], mg: [.26, .32, .05], t: [.2 * sin(m / 2), 0, .1 * sin(m / 2)] }; }, .95]]);
void THREE; void cos; void TAU; void mix; void mobile; void caillou; void pan; void hach; void bond; void enfant; void T;
