/* SOLS GÉOMÉTRIQUES : allées d'hexagones, spirale de Fibonacci, pavage de Penrose, parterre de Pythagore. Tout est compté. */
import { THREE } from '../../socle/index.js';
import { C, PI, TAU, dalle, barre, tourne } from './communs.js';
/* Allée pavée d'hexagones réguliers de rayon r ; dans(x,z) dit où paver */
export function hexagones(k, boite, r, dans, sol, teinte) { const [x0, x1, z0, z1] = boite, dx = Math.sqrt(3) * r, dz = 1.5 * r; for (let j = Math.floor(z0 / dz); j <= z1 / dz; j++) for (let i = Math.floor(x0 / dx) - 1; i <= x1 / dx; i++) { const x = (i + (j & 1) / 2) * dx, z = j * dz; if (!dans(x, z)) continue; dalle(k, 'lisse', teinte(i, j, x, z), Array.from({ length: 6 }, (_, q) => [x + Math.sin(q * PI / 3) * r, z + Math.cos(q * PI / 3) * r]), sol, { e: .045, joint: .018, bas: .05, biseau: .014 }); } }
/* SPIRALE DE FIBONACCI : carrés de côtés 1, 1, 2, 3, 5, 8, 13, chacun pavé de n × n dalles (273 en tout, soit 13 × 21).
   Rend les carrés [{x, z, n, cx, cz, a}] dans un rectangle de 21 (x) sur 13 (z), centré ; un quart de cercle par carré. */
export const SUITE = [1, 1, 2, 3, 5, 8, 13];
export function carresFibonacci() {
  let x0 = 0, x1 = 1, y0 = 0, y1 = 1; const L = [{ x: 0, y: 0, n: 1, s: 3 }]; SUITE.slice(1).forEach((n, i) => { const s = i % 4; let x, y; if (s === 0) { x = x1; y = y0; x1 += n; } else if (s === 1) { x = x0; y = y1; y1 += n; } else if (s === 2) { x = x0 - n; y = y0; x0 -= n; } else { x = x0; y = y0 - n; y0 -= n; } L.push({ x, y, n, s }); });
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; return L.map(({ x, y, n, s }) => { const [cx, cy, a] = [[x, y + n, -PI / 2], [x, y, 0], [x + n, y, PI / 2], [x + n, y + n, PI]][s]; return { x: x - mx, y: y - my, n, cx: cx - mx, cy: cy - my, a }; }).map(q => ({ n: q.n, x: q.y, z: q.x, cx: q.cy, cz: q.cx, a: q.a })); // on échange x et y : 21 en largeur, 13 en profondeur
}
export function fibonacci(k, u, sol) {
  const T = { 1: ['#f3ead2', '#2f7fd0'], 2: ['#d9432b'], 3: ['#86bf3c'], 5: ['#f2761d'], 8: ['#ffc21f'], 13: ['#27aab4'] }; // une teinte franche par carré, l'arc sombre tranche sur toutes
  let total = 0, un = 0; k.varie = .07;
  const F = carresFibonacci(); for (const q of F) { const c = q.n === 1 ? T[1][un++] : T[q.n][0]; for (let i = 0; i < q.n; i++) for (let j = 0; j < q.n; j++) { const x = (q.x + i) * u, z = (q.z + j) * u; dalle(k, 'lisse', c, [[x, z], [x + u, z], [x + u, z + u], [x, z + u]], sol, { e: .06, joint: .012 }); total++; } }
  k.varie = .03; const pt = (q, f, d = 0) => { const a = q.a + f * PI / 2, r = q.n * u + d; return [q.cx * u + Math.sin(a) * r, q.cz * u + Math.cos(a) * r]; };
  for (const q of F) { const n = Math.max(3, Math.round(q.n * 2.6)); const g = F.indexOf(q), w = f => .035 + .085 * Math.min(1, (g + f) / 5); for (let i = 0; i < n; i++) dalle(k, 'lisse', C.nuit, [pt(q, i / n, -w(i / n)), pt(q, (i + 1) / n, -w((i + 1) / n)), pt(q, (i + 1) / n, w((i + 1) / n)), pt(q, i / n, w(i / n))], sol, { e: .095, joint: 0, biseau: 0 }); const X = q.x * u, Z = q.z * u, s = q.n * u, e = .022; for (const [a, b, c, d] of [[X, Z, X + s, Z], [X, Z, X, Z + s], [X + s, Z, X + s, Z + s], [X, Z + s, X + s, Z + s]]) dalle(k, 'metal', C.laitonF, a === c ? [[a - e, b], [a + e, b], [a + e, d], [a - e, d]] : [[a, b - e], [c, b - e], [c, b + e], [a, b + e]], sol, { e: .072, joint: 0, biseau: .005 }); }
  return total;
}
/* PAVAGE DE PENROSE à losanges (angles 72° et 36°), par la méthode des cinq grilles de De Bruijn : il ne se répète jamais et tourne autour d'un centre à cinq branches. */
export function losangesPenrose(R, c) { // c : côté des losanges
  const E = Array.from({ length: 5 }, (_, j) => [Math.sin(j * TAU / 5), -Math.cos(j * TAU / 5)]), g = .2, N = Math.ceil(R / c / 2) + 2, L = [];
  for (let r = 0; r < 5; r++) for (let s = r + 1; s < 5; s++) for (let kr = -N; kr <= N; kr++) for (let ks = -N; ks <= N; ks++) { const d = E[r][0] * E[s][1] - E[r][1] * E[s][0], a = kr - g, b = ks - g, x = (a * E[s][1] - b * E[r][1]) / d, y = (E[r][0] * b - E[s][0] * a) / d, K = E.map((e, j) => j === r ? kr : j === s ? ks : Math.ceil(e[0] * x + e[1] * y + g)); const P = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => { const q = [...K]; q[r] += i; q[s] += j; return [q.reduce((t, v, m) => t + v * E[m][0], 0) * c, q.reduce((t, v, m) => t + v * E[m][1], 0) * c]; }); L.push({ P, large: (s - r) % 5 === 1 || s - r === 4 }); }
  const cx = L.reduce((m, l) => m, 0); return L.filter(l => l.P.every(p => Math.hypot(p[0] - cx, p[1]) < R));
}
export function penrose(k, R, c, sol, libre = () => true) { k.varie = .06; const L = losangesPenrose(R, c).filter(l => libre(l.P)); for (const { P, large } of L) { const d = Math.hypot(P.reduce((t, p) => t + p[0], 0), P.reduce((t, p) => t + p[1], 0)) / 4; dalle(k, 'lisse', large ? d < c * 1.2 ? C.orange : C.blanc : d < R * .5 ? C.jaune : C.canard, P, sol, { e: .06, joint: .012 }); } k.varie = .04; return L; }
/* THÉORÈME DE PYTHAGORE : triangle rectangle 3-4-5, et sur chaque côté son carré de 9, 16 et 25 dalles (9 + 16 = 25). u = côté d'une dalle. */
export const PYTHAGORE = [{ o: [0, 0], a: [.6, .8], b: [-.8, .6], n: 3, c: C.jaune }, { o: [1.8, 2.4], a: [.8, -.6], b: [.6, .8], n: 4, c: C.canard }, { o: [5, 0], a: [-1, 0], b: [0, -1], n: 5, c: C.orange }]; // coin, côté du triangle, sens du dehors (y vers le fond)
export function pythagore(k, u, sol) {
  const P = (x, y) => [(x - 2.5) * u, -(y - .3) * u]; let total = []; k.varie = .06; // hypoténuse face au joueur
  for (const { o, a, b, n, c } of PYTHAGORE) { let t = 0; const at = (i, j) => P(o[0] + a[0] * i + b[0] * j, o[1] + a[1] * i + b[1] * j), g = .13 / u * .5; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { dalle(k, 'lisse', (i + j) % 2 ? c : new THREE.Color(c).lerp(new THREE.Color('#fff4dc'), .28), [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], sol, { e: .11, joint: .014 }); t++; } total.push(t); for (const [A, B] of [[at(-g, -0), at(-g, n + g)], [at(n + g, 0), at(n + g, n + g)], [at(-g, n + g), at(n + g, n + g)]]) barre(k, 'lisse', C.blanc, [A[0], sol(...A) + .08, A[1]], [B[0], sol(...B) + .08, B[1]], .055, 4); }
  const T = [P(0, 0), P(5, 0), P(1.8, 2.4)]; dalle(k, 'marbre', C.blanc, T, sol, { e: .2, joint: .05, biseau: .03 }); for (let i = 0; i < 3; i++) { const [A, B] = [T[i], T[(i + 1) % 3]]; barre(k, 'metal', C.laiton, [A[0], sol(...A) + .18, A[1]], [B[0], sol(...B) + .18, B[1]], .05, 6); k.boule('metal', C.laiton, .1, A[0], sol(...A) + .2, A[1], { n: 10 }); }
  { const q = .42, c = [1.8, 2.4], a = [-.6, -.8], b = [.8, -.6], A = P(c[0] + a[0] * q, c[1] + a[1] * q), B = P(c[0] + (a[0] + b[0]) * q, c[1] + (a[1] + b[1]) * q), D = P(c[0] + b[0] * q, c[1] + b[1] * q); for (const [m, n] of [[A, B], [B, D]]) barre(k, 'metal', C.laiton, [m[0], sol(...m) + .22, m[1]], [n[0], sol(...n) + .22, n[1]], .025, 5); } // marque de l'angle droit
  return total;
}
