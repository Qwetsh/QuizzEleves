/* LE COMPTOIR AU BOL DE NOUILLES (second repère) : échoppe de laque rouge, fanions de toile, tabourets ; sur le toit, un bol géant qui fume,
   où deux baguettes soulèvent les nouilles. Repère : centre de l'échoppe, y = 0 sur son plancher. */
import { C, Kit, rev, surface, barre, tige, tourne, geo, lanterne, habitant, jardiniere, feuilles, caisse, THREE, allege, hasard, mix, lisse, max, min, abs, sin, cos, PI, TAU } from './communs.js';
import { LEGUMES as V } from './aliments.js';
const LAQUE = '#b32a1e', LAQUEF = '#7d1f1a', RB = 2.8, YB = 3.3, HB = 2.05;
export function echoppe(k) {
  k.boite('pierre', C.creme, 5.3, .5, 4.5, 0, -.52, .3); k.boite('planches', C.bois, 5, .08, 4.2, 0, -.04, .3); k.boite('pierre', C.creme, 2.2, .16, .4, 0, -.28, 2.7); k.boite('pierre', C.creme, 2.4, .16, .4, 0, -.42, 3.0);
  for (const x of [-1.85, 1.85]) for (const z of [-1.4, 1.35]) { k.boite('pierre', C.cremeF, .34, .16, .34, x, 0, z); k.boite('bois', LAQUE, .2, 2.75, .2, x, .1, z); k.boite('bois', LAQUEF, .5, .1, .2, x, 2.5, z); k.boite('bois', LAQUEF, .2, .1, .5, x, 2.6, z); }
  k.boite('planches', '#8a5a38', 3.6, 2.5, .1, 0, .1, -1.42); for (const s of [-1, 1]) { k.boite('planches', '#8a5a38', .1, 1.1, 2.6, s * 1.88, 0, 0); for (let i = 0; i < 7; i++) k.boite('bois', LAQUEF, .05, 1.5, .05, s * 1.88, 1.1, -1.1 + i * .37); }
  for (const z of [-1.4, 1.35]) k.boite('bois', LAQUE, 4.5, .2, .18, 0, 2.7, z); for (const x of [-1.85, 1.85]) k.boite('bois', LAQUE, .18, .2, 3.6, x, 2.7, 0);
  /* toit bas à quatre pans relevés, puis cerclage de bois qui porte le bol */
  for (let c = 0; c < 4; c++) { const w = c % 2 ? 1.95 : 2.35, d = c % 2 ? 2.35 : 1.95; k.pousse(0, 0, 0, c * PI / 2); surface(k, 'tuile', (u, v) => { const t = u * 2 - 1, W = mix(1.05, w + .45, v), z = mix(1.05, d + .42, v), r = 0; return [t * W, mix(3.42, 2.78, v) + r, z]; }, 2, 2, '#a23c22', { inverse: true }); k.boite('bois', LAQUEF, (w + .45) * 1.55, .1, .1, 0, 2.7, d + .4); k.tire(); }
  for (const s of [-1, 1]) for (const q of [-1, 1]) tige(k, 'tuile', '#7c2a1c', [[s * 1.0, 3.45, q * 1.0], [s * 1.95, 3.1, q * 1.72], [s * 2.82, 2.83, q * 2.4], [s * 3.05, 2.98, q * 2.57]], .085, .06, 7, 6); // arêtiers aux bouts relevés
  tourne(4, a => { const x = sin(a + PI / 4) * 3.05, z = cos(a + PI / 4) * 3.05; k.boule('metal', C.laiton, .1, x * 1.02, 3.05, z * .93); });
  k.cyl('bois', C.boisF, 1.35, 1.6, .24, 28, 0, 3.2, 0); k.tore('metal', C.laiton, 1.42, .035, 0, 3.36, 0, { rx: PI / 2, n: 36 });
  /* fanions de toile à l'entrée : cinq pans fendus, un rond crème sur chacun */
  for (let i = 0; i < 5; i++) { const x = -1.42 + i * .71; surface(k, 'tissu', (u, v) => [x + (u - .5) * .66, 2.68 - .56 * v, 1.48 + .05 * sin(v * 3 + i * 2) + .025 * sin(u * 6 + i)], 4, 4, C.tomate); k.cyl('tissu', C.blanc, .15, .15, .012, 16, x, 2.38, 1.5 + .055 * sin(1.6 + i * 2) + .012, { rx: PI / 2 }); k.cyl('tissu', C.tomate, .09, .09, .014, 14, x, 2.38, 1.512 + .055 * sin(1.6 + i * 2) + .008, { rx: PI / 2 }); }
  for (const s of [-1, 1]) { barre(k, 'bois', LAQUEF, [s * 1.85, 2.62, 1.35], [s * 2.35, 2.62, 1.75], .06); lanterne(k, s * 2.35, 2.25, 1.75, 1.5, '#ff5a24'); }
  /* comptoir, bols servis, pots de baguettes */
  k.boite('planches', LAQUE, 3.7, .74, .12, 0, 0, 1.3); k.boite('bois', C.boisC, 3.9, .09, .62, 0, .74, 1.42); for (const [x, c] of [[-1.35, '#d98a3a'], [-.45, '#c9762e'], [.5, '#d98a3a'], [1.4, '#e0a04a']]) bolet(k, x, .83, 1.5, c); for (const x of [-.9, .95]) { k.cyl('bois', C.boisF, .06, .05, .15, 8, x, .83, 1.36); for (let i = 0; i < 5; i++) k.cyl('bois', C.boisC, .007, .007, .22, 3, x + .025 * cos(i * 1.3), .86, 1.36 + .025 * sin(i * 1.3), { rx: .1 * sin(i), rz: .1 * cos(i), ouvert: true }); }
  for (let i = 0; i < 4; i++) { const x = -1.35 + i * .9; k.cyl('bois', C.tomate, .19, .19, .07, 14, x, .42, 2.05); for (let j = 0; j < 4; j++) { const a = j * PI / 2 + .78; barre(k, 'bois', C.boisF, [x + cos(a) * .12, .42, 2.05 + sin(a) * .12], [x + cos(a) * .19, 0, 2.05 + sin(a) * .19], .04); } }
  habitant(k, -1.35, .23, 2.05, PI, { assis: true, haut: C.safran, bas: '#4f5f7a', p: 3, ch: 1, coif: 'long', mains: [[-.1, .36, .25], [.1, .44, .2]] }); habitant(k, .45, .23, 2.05, PI + .1, { assis: true, haut: C.basilic, bas: '#6a4a3a', p: 2, ch: 3, coif: 'afro', mains: [[-.1, .36, .25], [.12, .4, .24]] });
  /* derrière : fourneau, marmites, étagère de bols, cuisinier */
  k.boite('brique', C.brique, 2.8, .78, .6, -.2, 0, -1); for (const [x, r, h] of [[-1.1, .27, .42], [-.3, .22, .3], [.55, .27, .42]]) { rev(k, 'metal', C.acier, [[r, 0], [r, h], [r * 1.06, h + .02], [r * .94, h], [0, h - .05]], 16, x, .78, -1); } k.boite('bois', C.boisF, 3.2, .05, .26, 0, 1.75, -1.24); for (let i = 0; i < 8; i++) for (let j = 0; j < 2 + i % 2; j++) rev(k, 'lisse', i % 3 ? C.creme : LAQUE, [[.05, 0], [.12, .08], [.1, .08], [0, .03]], 10, -1.4 + i * .4, 1.8 + j * .035, -1.24);
  habitant(k, .1, .04, .55, .1, { haut: '#efe6d6', bas: '#3a3a48', chapeau: C.tomate, tablier: '#2f3a55', p: 0, ch: 3, mains: [[-.14, .46, .2], [.14, .5, .2]] }); caisse(k, 2.2, .04, -.9, { ry: PI / 2 }, () => { for (let i = 0; i < 5; i++) V.oignon(k, -.16 + .08 * i, .02, .05 * (i % 2 ? 1 : -1), 1.1); });
  jardiniere(k, -2.15, .04, 2.1, .6, { p: .22, h: .24, c: LAQUEF }); jardiniere(k, 2.15, .04, 2.1, .6, { p: .22, h: .24, c: LAQUEF });
}
function bolet(k, x, y, z, c) { rev(k, 'lisse', LAQUE, [[.06, 0], [.08, .02], [.15, .1], [.135, .1], [.12, .08]], 14, x, y, z); k.cyl('lisse', c, .128, .128, .01, 14, x, y + .075, z); for (let i = 0; i < 4; i++) k.tore('lisse', '#f0d88c', .035 + .012 * i, .009, x - .03 + .012 * i, y + .09, z + .01, { rx: PI / 2, n: 9 }); k.boule('lisse', '#6fae46', .02, x + .06, y + .092, z - .04); k.boule('lisse', '#f2ede2', .034, x + .06, y + .088, z + .035, { sy: .5 }); k.boule('lisse', '#ee9a2c', .018, x + .06, y + .1, z + .035, { sy: .6 }); }
/* Le bol : laque rouge, frise de vagues crème, intérieur clair */
export function bol(k) {
  const pr = [[1.15, 0], [1.15, .22], [1.05, .26], [1.55, .42], [2.2, .85], [2.6, 1.42], [RB, HB]], cv = new THREE.CatmullRomCurve3(pr.slice(2).map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'catmullrom', .5), at = t => cv.getPoint(t); k.pousse(0, YB, 0);
  rev(k, 'galet', LAQUEF, pr.slice(0, 3), 40); surface(k, 'galet', (u, v) => { const p = at(v), a = u * TAU; return [sin(a) * p.x, p.y, cos(a) * p.x]; }, 56, 12, LAQUE, { ferme: true }); rev(k, 'galet', C.creme, [[RB, HB], [RB + .05, HB + .06], [RB - .03, HB + .1], [RB - .14, HB + .02], [2.45, 1.3]], 56);
  const cadre = (t, a, f) => { const p = at(t), q = at(min(1, t + .02)), r = at(max(0, t - .02)), inc = Math.atan2(q.x - r.x, q.y - r.y); k.pousse(sin(a) * p.x, p.y, cos(a) * p.x, a, 1, inc); f(); k.tire(); };
  for (const t of [.56, .9]) { const p = at(t); k.tore('galet', C.creme, p.x, .035, 0, p.y, 0, { rx: PI / 2, n: 56 }); }
  const n = 26; for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU; cadre(.6, a, () => { for (const r of [.27, .18, .09]) k.tore('galet', C.creme, r, .024, 0, 0, .012, { arc: PI, n: 9 }); }); cadre(.735, a + PI / n, () => { for (const r of [.23, .13]) k.tore('galet', C.safran, r, .02, 0, 0, .012, { arc: PI, n: 12 }); }); }
  k.tire();
}
const YS = YB + 1.78; // surface du bouillon
export const RBOUILLON = [2.62, YS];
/* Garniture : nid de nouilles, deux moitiés d'œuf, algues, rondelles de ciboule, spirales roses, champignons, maïs, pousses */
export function garniture(k) {
  /* nid : un matelas de nouilles, puis des boucles entières posées dessus, sans cassure */
  const r = hasard(8), y = YS, bom = d => .2 * Math.sqrt(max(0, 1 - (d / 2.0) ** 2)); k.dome('galet', '#dcb05a', 2.0, -.1, y - .03, .1, { sy: .1, n: 24 });
  for (let i = 0; i < (allege() ? 18 : 38); i++) { const cx = r(-.6, .4), cz = r(-.4, .6), R0 = r(.35, 1.35), a0 = r(0, TAU), L = r(2.4, 5), h = .02 + .1 * (i / 38), e = r(.75, 1.1); tige(k, 'galet', i % 4 ? '#edc970' : '#f5dfa0', Array.from({ length: 9 }, (_, j) => { const a = a0 + j / 8 * L, X = cx + cos(a) * R0, Z = cz + sin(a) * R0 * e, d = Math.hypot(X, Z), f = d > 1.95 ? 1.95 / d : 1; return [X * f - .1, y + bom(d * f) + h + .02 * sin(j * .8 + i), Z * f + .1]; }), .058, .058, 15, 6); }
  const demi = (x, z, a, inc) => { k.pousse(x, y + .26, z, a, 1, inc); k.add('galet', new THREE.SphereGeometry(.48, 22, 9, 0, TAU, PI / 2, PI / 2), '#e9e1d2', { sx: .84, sz: 1.12, sy: .8 }); k.add('galet', new THREE.CircleGeometry(.48, 26).rotateX(-PI / 2), '#f3efe6', { sx: .84, sz: 1.12 }); k.boule('galet', '#f09a22', .26, 0, .0, .05, { sy: .36, n: 16 }); k.tire(); };
  demi(1.35, 1.1, .5, .32); demi(.5, 1.68, .1, .36);
  for (const [x, z, a, h] of [[-1.55, -1.55, .55, 1.5], [-1.0, -1.85, .35, 1.62], [-.42, -2.05, .15, 1.45]]) surface(k, 'tissu', (u, v) => { const X = (u - .5) * .9, Y = v * h; return [x + X * cos(a) + .1 * sin(v * 3), y - .1 + Y, z - X * sin(a) - .28 * v + .04 * sin(u * 7 + v * 5)]; }, 6, 8, (u, v) => (u * 9 + v * 13) % 1 < .5 ? '#1f3a2a' : '#2c5237');
  for (const [x, z, a, i] of [[-1.7, .75, .4, .5], [-1.25, 1.4, .9, .45], [-1.98, .05, .2, .55]]) { k.pousse(x, y + .2, z, a, 1, i); rev(k, 'galet', '#f1ebe2', [[.3, 0], [.3, .09], [0, .09]], 22); tourne(12, b => k.cyl('galet', '#f1ebe2', .055, .055, .09, 7, cos(b) * .3, 0, sin(b) * .3)); tige(k, 'galet', '#e56a8a', Array.from({ length: 16 }, (_, j) => { const b = j * .72, q = .03 + j * .0145; return [cos(b) * q, .095, sin(b) * q]; }), .026, .026, 26, 4); k.tire(); }
  for (let i = 0; i < 46; i++) { const a = r(0, TAU), d = 2.1 * Math.sqrt(r()), x = cos(a) * d, z = sin(a) * d; if (z < -1.5) continue; k.tore('galet', r() < .5 ? '#6fae3c' : '#a9d06a', r(.05, .085), .022, x, y + .16 + .16 * max(0, 1 - d / 2), z, { rx: PI / 2 + r(-.4, .4), n: 10 }); }
  for (const [x, z] of [[1.75, .0], [1.45, -.65], [2.0, -.75]]) { k.dome('galet', '#7a4a2e', .34, x, y + .14, z, { sy: .6, n: 16 }); for (const b of [0, PI / 2]) k.boite('lisse', '#e6c9a0', .42, .02, .07, x, y + .325, z, b + .4); } for (let i = 0; i < 30; i++) k.boule('galet', '#f2c42e', .062, .95 + r(-.4, .4), y + .16 + r(0, .1), -1.35 + r(-.35, .35)); for (let i = 0; i < 6; i++) feuilles(k, i % 2 ? '#4f9f3c' : '#7cbf4a', .34, -.15 + r(-.35, .35), y + .3, .25 + r(-.3, .3), i, .8);
}
/* Baguettes et nouilles soulevées : montent et redescendent lentement ; les nouilles s'étirent depuis le bouillon */
export function baguettes(P) {
  const g = new THREE.Group(), n = new THREE.Group(), k = new Kit(311), q = new Kit(312), r = hasard(4); for (const s of [-1, 1]) { const a = [-.18, .06 * s, .1 * s], b = [2.9 + .2 * s, 2.95 - .3 * s, -.9 + .3 * s], m = t => a.map((v, i) => mix(v, b[i], t)); tige(k, 'galet', LAQUEF, [a, m(.5), b], [.05, .075, .095], 0, 3, 8); tige(k, 'galet', C.laiton, [m(.9), m(.93)], .1, .1, 1, 8); tige(k, 'galet', C.laiton, [m(.96), m(.985)], .105, .105, 1, 8); tige(k, 'galet', '#1f1a1c', [a, m(.12)], .052, .058, 1, 8); }
  for (let i = 0; i < 15; i++) { const a = i / 15 * TAU, d = .16 * (i % 3 ? 1 : .4), X = cos(a) * d * 1.7, Z = sin(a) * d; tige(q, 'galet', i % 3 ? '#eccb74' : '#f3dc98', [[X * 1.7 + r(-.12, .12), 0, Z * 2.2], [X * 1.25 + r(-.05, .05), .3, Z * 1.4], [X, .7, Z], [X * .8, 1.02, Z * .8], [X * .3, 1.08, Z * .9]], .047, .047, 12, 5); }
  g.add(k.groupe()); n.add(q.groupe()); g.position.set(P[0] + .45, P[1] + YS, P[2] + .1); n.position.copy(g.position); const G = new THREE.Group(); G.add(g, n);
  return { groupe: G, maj(t) { const h = 1.25 + .5 * sin(t * .55); g.position.y = P[1] + YS + h; g.rotation.z = .05 * sin(t * .55 + .6); n.scale.y = h + .04; } };
}
