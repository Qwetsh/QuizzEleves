/* LES ABORDS : la marge de papier qui borde l'île, les gouttières entre les cases, les bulles sans mots, les arbres au trait, les crayons-lampadaires et ce qui est réservé au sol. */
import { THREE, Kit, B, E, une, geo, coul, ancre, perche, mobile, bulle, arbreBD, buissonBD, bouleG, nappe, allege, hasard, trait, perso, PI, TAU, sin, cos, hypot, atan2, max, min, abs, mix, lisse } from './communs.js';
import { PLANCHE, PARVIS, FESTIVAL, VILLE, RUE, MANGA, GAULOIS, TABLE, PRESSE, ENCRIER, OUEST, ESPACE, FEUILLE, KIOSQUE, GOUTTIERES, depuis } from './plan.js';
import { respire } from '../../socle/respire.js';
/* Bande balayée le long du bord ; profil = [[vers le dehors, hauteur], …] */
function balayer(k, ile, PR, c, m = 'lisse', garde = () => true) {
  const n = allege() ? 130 : 220, cache = [], pt = (i, [d, dy]) => { const a = (i % n) / n * TAU, p = ile.bord(a), q = ile.bord(a + .03), o = ile.bord(a - .03), tx = q.x - o.x, tz = q.z - o.z, l = hypot(tx, tz), x = p.x + tz / l * d, z = p.z - tx / l * d; return [x, (d < 0 ? max(ile.hauteur(x, z), p.y) : p.y) + dy, z]; }, L = i => cache[i % n] ||= PR.map(q => pt(i, q)), ok = i => { const a = (i % n) / n * TAU, p = ile.bord(a); return !(abs(p.x) > 17 && abs(p.z) < 1.9) && ile.distEau(p.x * .96, p.z * .96) > .75 && garde(p); }, P = [];
  for (let i = 0; i < n; i++) { if (!ok(i) || !ok(i + 1)) continue; const A = L(i), C = L(i + 1); for (let j = 0; j + 1 < PR.length; j++) P.push(...A[j], ...C[j + 1], ...C[j], ...A[j], ...A[j + 1], ...C[j + 1]); } k.add(m, geo(P), c, { trait: 0 });
}
export async function marge(k, ile) { // des feuilles empilées qui débordent de la falaise, tranches visibles ; filet d'encre côté cases
  k.varie = 0; const e = k.eclat; k.eclat = 1; const F = (d, y, c) => { balayer(k, ile, [[d, y - .1], [d, y], [-.3, y + .02]], c); balayer(k, ile, [[d, y - .1], [d - .3, y - .13]].map(([u, v]) => [u, v]).reverse(), B.papier2); balayer(k, ile, [[d + .006, y - .1], [d + .006, y - .066]], '#cdb78c'); balayer(k, ile, [[d + .012, y - .03], [d + .012, y + .012], [d - .05, y + .012]], E, 'lumineux'); };
  F(.8, -.27, '#f0dfba'); F(.66, -.1, '#f7ebcf'); F(.5, .075, B.papier); await respire(); balayer(k, ile, [[-.28, .09], [-.5, .075]], B.papier); await respire(); balayer(k, ile, [[-.46, .098], [-.53, .098], [-.55, -.05]], E, 'lumineux'); k.eclat = e;
  /* repères d'imprimeur : croix de calage et pastilles cyan, magenta, jaune, noir */
  await respire(); for (const a of [1.86, 1.47, 2.3, .45]) { await respire(); const p = ile.bord(a), q = ile.bord(a + .03), t = atan2(-(q.z - p.z), q.x - p.x) + PI; if (ile.distEau(p.x, p.z) < 2) continue; const nx = q.z - p.z, nz = -(q.x - p.x), nl = hypot(nx, nz), d = -.02, X = p.x + nx / nl * d, Z = p.z + nz / nl * d; k.dans(X, mix(.075, max(ile.hauteur(p.x - nx / nl * .28, p.z - nz / nl * .28), p.y) - p.y + .09, .667) + p.y + .012, Z, t, 1, () => k.avec(0, () => { ['#1fb4ea', '#f0388f', '#ffdc2e', '#241d30'].forEach((c, i) => k.boite('lisse', c, .24, .012, .24, -.75 + i * .27, 0, .06)); k.tore('lisse', E, .13, .014, .75, .012, .06, { rx: PI / 2, n: 20 }); k.noir(.42, .012, .02, .75, .004, .06); k.noir(.02, .012, .42, .75, .004, .06); })); }
  k.varie = .03;
}
/* ---------- La grande feuille : trois enfants y dessinent au feutre ---------- */
export function grandeFeuille(k) {
  k.trait = .03; k.boite('lisse', B.blanc, 3.7, .04, 2.1, 0, .03, 0); k.trait = 0; const L = (P, w, c) => { const Q = []; trait(P.map(([x, y]) => [x, y]), w, Q); k.add('lisse', geo(Q), c, { rx: -PI / 2, y: .078 }); }, rond = (x, y, r, a = 0, b = TAU, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, b, i / n); return [x + r * cos(t), y + r * sin(t)]; });
  k.avec(0, () => { L(rond(-1.25, .5, .26), .06, B.orange); for (let i = 0; i < 9; i++) { const a = i * TAU / 9; L([[-1.25 + .34 * cos(a), .5 + .34 * sin(a)], [-1.25 + .5 * cos(a), .5 + .5 * sin(a)]], .05, B.orange); }
    L([[-1.7, -.75], [-1.1, -.62], [-.5, -.75], [.2, -.62], [.9, -.75], [1.7, -.62]], .06, B.vert2); // un dragon souriant
    L([[-.72, -.35], [-.5, .05], [-.15, .12], [.1, -.1], [.4, -.05], [.62, .3], [.9, .62], [1.3, .62], [1.42, .4], [1.2, .25], [.98, .2], [.85, -.2], [.5, -.42], [-.1, -.42], [-.45, -.3], [-.72, -.35]], .055, B.violet); L([[.0, .0], [-.1, .5], [.2, .32], [.35, .62], [.45, .05]], .05, B.rose); L(rond(1.08, .5, .035, 0, TAU, 8), .04, E); L(rond(1.22, .42, .1, 3.6, 5.6, 6), .03, E); for (const x of [-.05, .55]) L([[x, -.4], [x, -.62], [x + .13, -.62]], .05, B.violet); L([[1.5, .42], [1.7, .5], [1.62, .36], [1.78, .3]], .05, B.rouge); });
  k.trait = .018; const P = (x, z, ry, o) => perso(k, x, -.13, z, ry, { s: .8, j: 'assis', g: 'devant', d: 'devant', ...o }); P(-1.5, 1.02, 2.8, { p: 0, haut: B.rouge, bas: B.bleu, chev: '#e0a02c', coupe: 'couettes' }); P(.35, 1.15, 3.3, { p: 3, haut: B.vert, bas: '#5a4a7a', chev: E, coupe: 'afro' }); P(1.95, .1, -1.8, { p: 1, haut: B.jaune, bas: B.violet, chev: '#4a2a1c', coupe: 'pics' });
  k.trait = .016; for (const [x, z, a, c] of [[-.95, .82, .5, B.orange], [-.7, .9, 1.2, B.vert2], [.95, .9, -.4, B.violet], [1.6, .72, .9, B.rouge], [1.25, 1.2, 2, B.rose]]) k.dans(x, .1, z, a, 1, () => { k.cyl('lisse', B.blanc, .045, .045, .3, 8, 0, 0, 0, { rz: PI / 2 }); k.cyl('lisse', c, .05, .05, .12, 8, -.18, .09, 0, { rz: PI / 2 }); }); k.trait = 0;
}
/* Trois avions de papier font le tour de la grande planche ; quelques nuages au trait */
export function avions(k) { const T = new THREE.Group(), L = [0, 1, 2].map(i => { const q = mobile(50 + i, .02), g = new THREE.Group(), A = [0, 0, .62], G = [-.4, .08, -.38], D = [.4, .08, -.38], c = [0, .03, -.38], b = [0, -.16, -.34]; const P = []; for (const [a, d, e] of [[A, c, G], [A, D, c], [A, c, b], [A, b, c], [A, G, c], [A, c, D]]) P.push(...a, ...d, ...e); q.add('lisse', geo(P), [B.blanc, '#bff0ff', '#ffd3e6'][i], { trait: 0 }); q.avec(0, () => { for (const [a, b2] of [[A, G], [A, D], [G, c], [D, c], [A, b], [b, c]]) perche(q, E, a, b2, .014, .014, 'lumineux', 4); }); g.add(q.groupe()); T.add(g); return g; }); T.userData.vif = true; for (const g of L) g.rotation.order = 'YXZ';
  const at = (u, i) => [PLANCHE[0] + (9.3 - .5 * i) * cos(u), 6.6 + .7 * i + 1.3 * sin(u * 2 + i), PLANCHE[1] + .4 + (4.6 + .3 * i) * sin(u)]; return { groupe: T, maj(t) { L.forEach((g, i) => { const u = -t * .22 + i * .33, p = at(u, i), q = at(u - .03, i), x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2]; g.position.set(...p); g.rotation.set(-atan2(y, hypot(x, z)), atan2(x, z), .35 * sin(t * .7 + i) - .3); }); } }; }
export function nuages(k) { const T = new THREE.Group(), L = [[-21.2, 6.4, -6.5, 1.0], [-10.6, 9.2, -11.5, 1.15], [7.6, 11.2, -11, .95]].map(([x, y, z, s], i) => { const q = mobile(60 + i, .05), g = new THREE.Group(); for (const [a, b, c, r] of [[0, .1, 0, .75], [-.85, -.08, .05, .55], [.85, -.05, .05, .58], [.42, .38, -.1, .52], [-.42, .32, -.1, .5], [1.45, -.2, 0, .32], [-1.42, -.2, 0, .3]]) q.add('lisse', bouleG(14), '#fbf6ff', { x: a, y: b, z: c, sx: r, sy: r * .8, sz: r * .6 }); g.add(q.groupe({ ombre: false })); g.position.set(x, y, z); g.scale.setScalar(s); T.add(g); return g; }); T.userData.vif = true; const X = L.map(g => g.position.x); return { groupe: T, maj(t) { L.forEach((g, i) => { g.position.x = X[i] + .6 * sin(t * .12 + i * 2); }); } }; }
/* Coins cornés : la feuille du bord se roule et laisse voir la trame de la suivante */
export async function coins(k, ile, L) { await respire(); for (const [a, s, c] of L) { await respire(); const p = ile.bord(a), t = atan2(-(ile.bord(a + .04).z - ile.bord(a - .04).z), ile.bord(a + .04).x - ile.bord(a - .04).x) + PI; k.dans(p.x, p.y + .06, p.z, t, s, () => { k.trait = .03; const f = (u, v) => { const w = (u - .5) * 2 * (1 - .75 * v), a = v * 4.0, r = .26 - .03 * v; return [w * 1.05, .02 + r * (1 - cos(a)), -.75 + .55 * (1 - v) + r * sin(a) * .9 + .35 * v]; }; k.add('lisse', nappe(f, 10, 14, true), B.papier); k.add('trame', nappe((u, v) => { const q = f(u, v); return [q[0], q[1] - .02, q[2] - .0]; }, 10, 14), c); k.trait = 0; }); } }
/* Ruban posé au sol le long d'une ligne, entre les écarts a et b, y au-dessus du terrain */
function ruban(k, H, Q, a, b, y, m, c, S = 1) {
  const n = Q.length, P = [], at = (i, o) => { const p = Q[max(0, i - 1)], q = Q[min(n - 1, i + 1)], g = hypot(q[0] - p[0], q[1] - p[1]) || 1, x = Q[i][0] - (q[1] - p[1]) / g * o, z = Q[i][1] + (q[0] - p[0]) / g * o; return [x, H(x, z) + y, z]; };
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j < S; j++) { const u = mix(a, b, j / S), v = mix(a, b, (j + 1) / S), A = at(i, u), C = at(i, v), D = at(i + 1, v), F = at(i + 1, u); P.push(...A, ...C, ...D, ...A, ...D, ...F); }
  const e = k.eclat; k.eclat = 1; k.add(m, geo(P), c, { trait: 0 }); k.eclat = e;
}
export async function gouttieres(k, ile) {
  k.varie = 0; const H = ile.hauteur; await respire(); for (const { p, l } of GOUTTIERES) { await respire(); const Q = p.filter(([x, z]) => ile.route.dist(x, z) > 1.02 && ile.dedans(x, z) > .035); if (Q[0][1] > Q.at(-1)[1]) Q.reverse(); ruban(k, H, Q, -l / 2, l / 2, .062, 'lisse', B.papier, 4); for (const s of [-1, 1]) ruban(k, H, Q, s * l / 2 - .045, s * l / 2 + .045, .074, 'lumineux', E); } k.varie = .03;
}
/* ---------- Le fond des cases : de grands aplats à points, cernés d'encre, posés au sol entre route, gouttières et marge ---------- */
const enX = (i, z, s) => { const { p, l } = GOUTTIERES[i]; let q = p[0]; for (const a of p) if (abs(a[1] - z) < abs(q[1] - z)) q = a; return q[0] + s * (l / 2 + .02); };
const CASES = [ // [couleur, x gauche, x droite, limite côté fond, côté de la route : -1 derrière, 1 devant]
  ['#ffe08c', () => -20.6, z => enX(1, z, -1), -9.4, -1], ['#ffc0da', z => enX(1, z, 1), z => enX(2, z, -1), -6.4, -1], ['#9fe4dc', z => enX(2, z, 1), () => 20.8, -10.8, -1], ['#f6f3fa', () => -20.6, z => enX(3, z, -1), 12.5, 1]
];
let TAPIS = [];
export async function aplats(k, ile) {
  TAPIS = []; k.varie = 0; await respire(); const H = ile.hauteur, r = ile.route.dist, n = allege() ? 40 : 72, m = allege() ? 10 : 24;
  await respire(); for (const [c, xa, xb, zf, s] of CASES) {
    await respire(); const zr = s * 1.6, x0 = xa(zr), x1 = xb(zr), L = [], ok = (x, z) => r(x, z) > 1.2 && ile.dedans(x, z) > .045 && s * z > -2.6, bord = (x, u, v) => { for (let i = 0; i < 4; i++) { const w = (u + v) / 2; ok(x, w) ? u = w : v = w; } return u; }; // u dedans, v dehors
    for (let i = 0; i <= n; i++) { await respire(); const x = mix(x0, x1, i / n); let a = null, b = null; for (let z = -s * 2.6; s * (zf - z) > 0; z += s * .16) { const o = ok(x, z); if (a === null) { if (o && derriere(ile, x, z, s)) a = b = bord(x, z, z - s * .16); } else if (o) b = z; else { b = bord(x, b, z); break; } } if (a !== null && abs(b - a) > .15) L.push([x, a, b]); }
    if (L.length < 3) continue; TAPIS.push(L); const N = L.length, w = (i, v) => { const [x, a, b] = L[i], z = mix(a, b, v), g = i / (N - 1), X = x + (1 - g) * (L[0][0] === x0 ? xa(z) - x0 : 0) + g * (xb(z) - x1); return [X, H(X, z) + .045, z]; }, W = L.map((_, i) => Array.from({ length: m + 1 }, (_, j) => w(i, j / m))), P = [];
    for (let i = 0; i + 1 < N; i++) for (let j = 0; j < m; j++) { const A = W[i][j], C = W[i + 1][j], D = W[i + 1][j + 1], F = W[i][j + 1]; s > 0 ? P.push(...A, ...F, ...D, ...A, ...D, ...C) : P.push(...A, ...D, ...F, ...A, ...C, ...D); } k.add('trame', geo(P), c, { trait: 0 });
    for (const j of [0, m]) ruban(k, H, W.map(q => [q[j][0], q[j][2]]), -.035, .035, .058, 'lumineux', E);
  }
  k.varie = .03;
}
const derriere = (ile, x, z, s) => { for (let u = z; abs(u - z) < 5; u += s * .4) if (ile.route.dist(x, u) < .9) return false; return true; }; // vrai si la route n'est plus devant soi
export const surAplat = (x, z) => TAPIS.some(L => { if (x < L[0][0] || x > L.at(-1)[0]) return false; const i = min(L.length - 1, max(0, Math.round((x - L[0][0]) / (L.at(-1)[0] - L[0][0]) * (L.length - 1)))), [, a, b] = L[i]; return z > min(a, b) - .12 && z < max(a, b) + .12; });
/* ---------- Bulles géantes : trois lots qui flottent chacun à son rythme ---------- */
export const BULLES = [
  [['pensee', 1.5, 1.15, 'buche', -19.45, 3.15, 5.6, { a: -.6 }], ['parole', 1.35, 1.05, 'note', -18.9, 5.1, -4.6, { a: -1.15 }]],
  [['parole', 1.4, 1.15, 'ampoule', 5.3, 3.05, 4.7, { a: -1.2 }], ['cri', 1.55, 1.35, 'cri', 10.6, 5.1, -3.2, {}]],
  [['parole', 1.7, 1.0, 'etoiles', -7.7, 3.15, 8.7, { a: -.9, hs: .5 }], ['parole', 1.35, 1.15, 'coeur', -9.9, 4.0, 4.2, { a: -2.1 }]]
];
export function bulles(k, L, i) { const g = new THREE.Group(), q = mobile(40 + i, .04); q.eclat = 1.1; for (const [t, l, h, s, x, y, z, o] of L) q.dans(x, y, z, x < -12 ? .12 : x > 8 ? -.12 : 0, 1, () => bulle(q, t, l, h, s, o)); g.add(q.groupe()); g.userData.vif = true; return { groupe: g, maj(t) { g.position.y = .09 * sin(t * (.8 + .13 * i) + i * 2); } }; }
/* ---------- Verdure ---------- */
const V = ['#57bf55', '#37a45c', '#9ade4e'], R = ['#ff9ccb', '#ffb7d8', '#ff86bd'];
export async function arbres(k, ile) {
  await respire(); const r = hasard(5), P = (x, z, s, c, v, t) => { if (ile.dedans(x, z) < .03) return; arbreBD(k, x, ile.hauteur(x, z) - .03, z, s, c, v, t, r(-.5, .5)); ile.reserver(x, z, .5 * s); };
  await respire(); for (const [x, z, s, v] of [[-19.9, -5.6, .95, 0], [-19.4, -7.3, 1.05, 1], [-9.3, -9.9, 1.15, 2], [-10.9, -10.6, 1.2, 0], [-13.2, -9.7, 1.1, 1], [-15.9, -9.3, 1.15, 2], [-8.2, -11.4, 1.0, 1], [6.6, -10.4, 1.1, 0], [8.7, -11.2, 1.0, 2], [5.9, -12.3, 1.15, 1], [-6.4, -12.2, 1.05, 0], [20.2, -3.6, .85, 1], [19.7, -5.4, .9, 0], [-20.5, -3.3, .75, 2]]) P(x, z, s, V[v], v);
  await respire(); for (const [x, z, s] of [[-17.8, -8.6, 1.0], [-12.1, -11.3, 1.1], [7.6, -12.5, 1.1], [11.4, -10.9, .95], [16.7, -9.6, .95], [18.5, -8.0, .85], [-7.6, -9.7, .9]]) P(x, z, s, '#2f9a6a', 0, 'flamme');
  await respire(); for (const [x, z, s, v] of [[-19.7, 2.2, .7, 0], [-10.9, 2.35, .66, 1], [-10.4, 9.0, .76, 2], [-15.3, 8.65, .72, 1]]) P(x, z, s, R[v], v); // les cerisiers
  await respire(); for (const [x, z, s, v] of [[-8.7, 10.2, .8, 0], [-8.6, 6.0, .66, 2], [20.3, 3.6, .6, 0]]) P(x, z, s, V[v], v);
}
export async function buissons(k, ile) {
  await respire(); for (const [x, z, s, c, f] of [[-6.6, -4.6, 1.1, 1, B.rose], [4.6, -4.4, 1.1, 0, B.jaune], [-7.9, -5.7, 1.2, 0, null], [6.3, -5.6, 1.2, 1, B.rose], [-3.4, 3.6, .9, 2, B.blanc], [-7.9, 3.8, .9, 0, B.rose], [9.3, 3.0, .8, 2, B.jaune], [-8.0, 11.9, 1.0, 1, B.jaune], [7.0, 11.8, .9, 1, B.rose], [15.3, 8.9, .9, 1, B.rose], [16.6, 8.7, .8, 2, null], [20.4, -1.9, .9, 0, B.jaune], [8.1, -3.9, .9, 2, B.rose], [-20.6, .9, .8, 0, B.blanc], [-19.0, -2.9, .8, 1, B.rose], [6.6, -8.3, 1.2, 2, B.blanc]]) { await respire(); if (ile.dedans(x, z) < .05 || ile.route.dist(x, z) < 1.45) continue; await buissonBD(k, x, ile.hauteur(x, z) - .02, z, s, V[c], f, x); ile.reserver(x, z, .45 * s); }
}
/* Un crayon planté, la mine allumée */
export async function lampes(k, ile) { const C = [B.cyan, B.rose, B.jaune, B.vert, B.orange]; await respire(); [[-19.3, -.9], [-11.4, -2.0], [-2.95, -1.0], [.5, -1.3], [9.3, -2.6], [16.2, .0], [20.6, 1.9], [13.3, 3.0], [-3.2, 4.0], [5.9, 1.3], [-10.6, 2.0], [-8.2, 3.2]].forEach(([x, z], i) => { if (ile.route.dist(x, z) < 1.3) return; const y = ile.hauteur(x, z); k.trait = .02; k.cyl('lisse', '#8b74e0', .17, .2, .12, 10, x, y - .02, z); perche(k, C[i % 5], [x, y + .08, z], [x, y + 1.22, z], .075, .075, 'lisse', 6); perche(k, '#f3cf9a', [x, y + 1.22, z], [x, y + 1.42, z], .075, .03, 'lisse', 6); k.boule('lumineux', '#ffe08a', .075, x, y + 1.47, z, { n: 9, sy: 1.25 }); k.trait = 0; ile.reserver(x, z, .3); }); }
export async function reserves(ile) {
  const r = (x, z, d) => ile.reserver(x, z, d), R = (P, u, v, d) => { const [x, z] = depuis(P, u, v); r(x, z, d); };
  r(KIOSQUE[0], KIOSQUE[1], 1.3); await respire(); for (const u of [-1.4, 0, 1.4]) r(FEUILLE[0] + u, FEUILLE[1], 1.15); await respire(); for (let u = -6; u <= 6; u += 1.5) R(PLANCHE, u, -.6 + .12 * abs(u), 1.7); await respire(); for (const [u, v] of [[-2.8, 1.3], [-4.4, 1.2], [3, 1.4], [5, 1.2], [0, 1.4]]) R(PLANCHE, u, v, 1.1); R(FESTIVAL, 0, 0, 1.9); await respire(); for (let u = -4.6; u <= 5; u += 1.6) for (let v = -3.4; v <= 2.6; v += 1.5) R(VILLE, u, v, 1.1); await respire(); for (let u = -4.8; u <= 5; u += 1.2) { await respire(); R(RUE, u, -1, 1.2); R(RUE, u, .9, 1.4); }
  await respire(); for (const [x, z, d] of [[-17.2, 5, 2.2], [-13.9, 4.9, 1.7], [-11.6, 4.0, 2.0], [-18, 7.4, .9], [-16, 7.5, .9], [-14, 7.5, .9], [-12, 7.5, .9], [-10.4, 7.2, .8]]) r(x, z, d); R(GAULOIS, 0, 0, 3.2); R(GAULOIS, -1.9, 2.7, .9); R(GAULOIS, 1.4, 2.2, 1.0); await respire(); for (const u of [-2.6, 0, 2.6]) for (const v of [-1.6, .4, 2]) R(TABLE, u, v, 1.6); await respire(); for (let u = -4.4; u <= 4.6; u += 1) R(PRESSE, u, 0, .75); R(ENCRIER, 0, 0, 1.3); R(OUEST, 0, 0, 2.6); R(OUEST, 2.8, 2.9, 1.0); R(OUEST, -2.2, 1.6, 1.2); R(ESPACE, 0, 0, 2.7);
  await respire(); for (const { p, l } of GOUTTIERES) for (const q of p) r(q[0], q[1], l * .5 + .08);
}
