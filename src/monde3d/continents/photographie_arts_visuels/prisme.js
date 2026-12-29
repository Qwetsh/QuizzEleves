/* LE PRISME : un rai blanc entre par une fente, le prisme de verre le dévie et l'étale : le rouge est le moins dévié, le violet le plus. Trajets calculés avec la loi de la réfraction, étalement exagéré.
   Au bout, un écran où sept pigeons se sont installés, chacun à sa couleur. */
import { THREE, T, PI, TAU, sin, cos, mix, rev, tore, barre, perche, ancre, mobile, SPECTRE, voile, fonce, coul, tour, lisse } from './base.js';
import { personne, enMain } from './gens.js';
import { pigeon } from './betes.js';
const { asin } = Math, c3 = Math.sqrt(3), COTE = 1.5, Y = 1.12;
/* Vu de dessus : (x, z), triangle équilatéral de côté COTE centré à l'origine, pointe vers −z (le fond). La déviation se fait vers la base, donc vers le joueur (+z). */
const S = [[0, -COTE / c3], [COTE / 2, COTE / (2 * c3)], [-COTE / 2, COTE / (2 * c3)]];
const rot = ([x, z], a) => [x * cos(a) - z * sin(a), x * sin(a) + z * cos(a)], coupe = (P, d, A, B) => { const ex = B[0] - A[0], ez = B[1] - A[1], D = d[0] * ez - d[1] * ex, u = ((A[0] - P[0]) * ez - (A[1] - P[1]) * ex) / D; return [P[0] + d[0] * u, P[1] + d[1] * u]; };
function refracte(d, n, q) { let ci = -(d[0] * n[0] + d[1] * n[1]); if (ci < 0) { n = [-n[0], -n[1]]; ci = -ci; } const k = 1 - q * q * (1 - ci * ci); if (k < 0) return null; const s = q * ci - Math.sqrt(k); return [q * d[0] + s * n[0], q * d[1] + s * n[1]]; }
const norm = (A, B) => { const x = B[1] - A[1], z = -(B[0] - A[0]), l = Math.hypot(x, z); return [x / l, z / l]; };
/* Direction d'entrée : à peu près au minimum de déviation pour n = 1,5 (incidence 49°) */
const NG = [cos(PI + PI / 6), sin(PI + PI / 6)], ENTREE = rot([-NG[0], -NG[1]], -asin(1.5 * .5)), E0 = [mix(S[2][0], S[0][0], .5), mix(S[2][1], S[0][1], .5)];
export const trajet = n => { const g = norm(S[2], S[0]), d1 = refracte(ENTREE, g, 1 / n), P1 = coupe(E0, d1, S[0], S[1]), d2 = refracte(d1, norm(S[0], S[1]), n) || d1; return { P1, d2 }; };
const INDICES = [1.4, 1.434, 1.468, 1.502, 1.536, 1.57, 1.604, 1.638]; // bornes des sept bandes (étalement très exagéré : le vrai verre va de 1,51 à 1,53)
export const LONG = 5.0;
export function verrerie(k) {
  rev(k, 'pierre', T.pierre, [[1.15, 0], [1.15, .14], [.95, .2], [.9, .3], [.78, .36], [.78, .42], [0, .42]], 30); k.cyl('metal', T.noir, .98, 1.02, .08, 3, 0, .42, 0, { ry: PI }); const T3 = (m, c, s, y, h) => k.plaque(m, c, S.map(([x, z]) => [x * s, -z * s]), h, 0, y + h / 2, 0, { rx: -PI / 2, bord: .02 }); T3('metal', T.chrome, 1.1, .5, .07); T3('verre', '#d8f0ff', 1, .58, 1.42); T3('verre', '#ffffff', .8, .6, 1.38); T3('metal', T.chrome, 1.1, 2.02, .07); k.boule('metal', T.laiton, .12, 0, 2.2, 0, { n: 10 }); for (const [x, z] of S) perche(k, '#f4fbff', [x * .985, .56, z * .985], [x * .985, 2.05, z * .985], .025, .025, 'lisse', 5);
}
export function source(k) { // lampe et fente, dans l'axe du rai
  const d = ENTREE, L = 2.7, x = E0[0] - d[0] * L, z = E0[1] - d[1] * L; k.pousse(x, 0, z, Math.atan2(d[0], d[1])); k.boite('bois', T.boisF, .5, .1, .6, 0, 0, -.1); k.cyl('metal', T.noir, .06, .08, .85, 9, 0, .08, -.15); k.cyl('metal', T.noir, .3, .3, .72, 18, 0, Y - .36, -.2, { rx: PI / 2 }); k.cyl('metal', T.chrome, .34, .34, .1, 18, 0, Y - .05, .16, { rx: PI / 2 }); k.boite('lumineux', '#fffbe8', .09, .42, .03, 0, Y - .21, .215); for (let i = 0; i < 4; i++) k.boite('metal', T.chrome2, .34, .03, .05, 0, Y + .27, -.42 + i * .13); k.tire();
}
export const lumiere = k => {
  const g = ancre(k), h = .3, blanc = voile(q => { const d = ENTREE, L = 2.45, A = [E0[0] - d[0] * L, E0[1] - d[1] * L], n = [-d[1] * .05, d[0] * .05]; for (const y of [Y - h / 2, Y + h / 2]) quad(q, '#fffdf0', [A[0] - n[0], y, A[1] - n[1]], [A[0] + n[0], y, A[1] + n[1]], [E0[0] + n[0], y, E0[1] + n[1]], [E0[0] - n[0], y, E0[1] - n[1]]); for (const s of [-1, 1]) quad(q, '#fffdf0', [A[0] + s * n[0], Y - h / 2, A[1] + s * n[1]], [E0[0] + s * n[0], Y - h / 2, E0[1] + s * n[1]], [E0[0] + s * n[0], Y + h / 2, E0[1] + s * n[1]], [A[0] + s * n[0], Y + h / 2, A[1] + s * n[1]]); }, .8);
  const eventail = voile(q => { for (let i = 0; i < 7; i++) { const a = trajet(INDICES[i]), b = trajet(INDICES[i + 1]), f = r => [r.P1[0] + r.d2[0] * LONG, r.P1[1] + r.d2[1] * LONG], A = f(a), B = f(b); quad(q, SPECTRE[i], [E0[0], Y, E0[1]], [a.P1[0], Y, a.P1[1]], [b.P1[0], Y, b.P1[1]], [E0[0], Y, E0[1]]); for (const y of [Y]) quad(q, SPECTRE[i], [a.P1[0], y, a.P1[1]], [A[0], y, A[1]], [B[0], y, B[1]], [b.P1[0], y, b.P1[1]]); } }, .74);
  g.add(blanc, eventail); return g;
};
const quad = (q, c, A, B, C, D) => q.add('lumineux', new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...C, ...A, ...C, ...D], 3)), c);
export function ecran(k) { // l'écran blanc suit l'éventail ; une bande et un pigeon par couleur
  for (let i = 0; i < 7; i++) { const a = trajet(INDICES[i]), b = trajet(INDICES[i + 1]), f = (r, l) => [r.P1[0] + r.d2[0] * l, r.P1[1] + r.d2[1] * l], A = f(a, LONG + .06), B = f(b, LONG + .06), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], l = Math.hypot(B[0] - A[0], B[1] - A[1]), ry = Math.atan2(-(B[1] - A[1]), B[0] - A[0]); k.pousse(m[0], 0, m[1], ry); k.boite('lisse', '#fbf7f0', l + .02, 1.12, .08, 0, .3, -.06); k.boite('metal', T.noir, l + .02, .07, .14, 0, 1.42, -.06); k.boite('metal', T.noir, l + .02, .07, .14, 0, .25, -.06); const e = k.eclat; k.eclat = 1.1; k.boite('lumineux', SPECTRE[i], l * .98, .42, .02, 0, Y - .21, -.0); k.eclat = e; if (i === 0 || i === 6) for (const v of [i ? 1 : -1]) { k.boite('metal', T.noir, .1, 1.47, .12, v * l / 2, 0, -.06); k.boite('metal', T.noir, .16, .08, .8, v * l / 2, 0, -.06); }
    const L = k.fins, d = L.lots.lisse?.c.length || 0; pigeon(k, 0, 1.49, -.06, (i % 2 ? -.5 : -2.4), 1.05); const c = coul(SPECTRE[i]), C = L.lots.lisse.c; for (let j = d; j < C.length; j += 3) { const w = .24 * C[j] + .66 * C[j + 1] + .1 * C[j + 2]; C[j] = c.r * w * 1.9 + .02; C[j + 1] = c.g * w * 1.9 + .02; C[j + 2] = c.b * w * 1.9 + .02; } k.tire(); }
}
export function amateurs(k) {
  const p = trajet(1.5), f = (l, w) => [p.P1[0] + p.d2[0] * l - p.d2[1] * w, p.P1[1] + p.d2[1] * l + p.d2[0] * w], [x, z] = f(2.6, 1.55), [u, v] = f(1.3, 1.25); personne(k, x, 0, z, 2.6, { p: 3, coif: 'afro', cv: 'noir', enfant: true, c: '#ffffff', bas: '#ffffff', pieds: '#ffffff', d: 'pousse', g: 'haut', bouche: 'rit', yeux: 'ronds' }); personne(k, u, 0, v, 2.2, { p: 0, coif: 'boucles', cv: 'blanc', c: '#f6efe4', veste: '#6a4a3a', echarpe: '#fff', bas: '#4a3a34', d: 'poing', g: 'hanche', bouche: 'moue', sourcils: .5 });
}
void tore; void barre; void mobile; void TAU; void fonce; void tour; void lisse; void enMain;
