/* LE LABYRINTHE DE HAIES : 12 × 7 cases, tiré au hasard stable. C'est un arbre couvrant : entre l'entrée et la clairière du centre il n'existe qu'un seul chemin.
   Les lanternes jalonnent ce bon chemin. plan() est vérifié à part (captures/.tmp/film_horreur/labyrinthe.mjs). */
import { C, hasard, hach, lanterne, une, ancre, mobile } from './communs.js';
export const NX = 12, NZ = 7, PAS = .58, CENTRE = [6, 3], ENTREE = [0, 5];
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export function plan(graine = 26) {
  const r = hasard(graine), cle = (x, z) => z * NX + x, ouv = new Set(), vu = new Set([cle(...CENTRE)]), pile = [CENTRE]; // la clairière n'a qu'une porte : on part d'elle et on n'y revient pas
  const lie = (a, b) => ouv.add([cle(...a), cle(...b)].sort((x, y) => x - y).join());
  while (pile.length) { const c = pile.at(-1), L = DIR.map(([a, b]) => [c[0] + a, c[1] + b]).filter(([x, z]) => x >= 0 && z >= 0 && x < NX && z < NZ && !vu.has(cle(x, z))); if (!L.length || (c === CENTRE && pile.length === 1 && vu.size > 1)) { pile.pop(); continue; } const n = L[r() * L.length | 0]; vu.add(cle(...n)); lie(c, n); pile.push(n); }
  const ouvert = (a, b) => ouv.has([cle(...a), cle(...b)].sort((x, y) => x - y).join()); const pere = new Map([[cle(...ENTREE), null]]), file = [ENTREE]; // le bon chemin
  while (file.length) { const c = file.shift(); for (const [a, b] of DIR) { const n = [c[0] + a, c[1] + b]; if (n[0] < 0 || n[1] < 0 || n[0] >= NX || n[1] >= NZ || pere.has(cle(...n)) || !ouvert(c, n)) continue; pere.set(cle(...n), c); file.push(n); } }
  const chemin = []; for (let c = CENTRE; c; c = pere.get(cle(...c))) chemin.unshift(c); return { ouvert, chemin, ouv, vus: vu.size };
}
const X = i => (i - NX / 2) * PAS, Z = i => (i - NZ / 2) * PAS;
/* Murs : segments fusionnés de la grille [x0, z0, x1, z1] en unités de case */
export function murs({ ouvert }) {
  const L = [], file = (vert, n, m) => { for (let i = 0; i <= n; i++) { let d = -1; for (let j = 0; j <= m; j++) { const a = vert ? [i - 1, j] : [j, i - 1], b = vert ? [i, j] : [j, i], bord = i === 0 || i === n, entree = vert && i === 0 && j === ENTREE[1], plein = j < m && !entree && (bord || !ouvert(a, b)); if (plein && d < 0) d = j; if (!plein && d >= 0) { L.push(vert ? [i, d, i, j] : [d, i, j, i]); d = -1; } } } }; file(true, NX, NZ); file(false, NZ, NX); return L;
}
export function haies(k) {
  const P = plan(), H = .48, w = .2;
  for (const [a, b, c, d] of murs(P)) { const l = Math.abs(X(c) - X(a)) + Math.abs(Z(d) - Z(b)), v = a === c, x = (X(a) + X(c)) / 2, z = (Z(b) + Z(d)) / 2, h = H * (1 + .06 * (hach(a, b, c) - .5)); k.boite('mousse', hach(a, d) > .5 ? '#2f8f6c' : '#2a8062', v ? w : l + w, h, v ? l + w : w, x, -.05, z); k.boite('neige', C.neige, (v ? w : l + w) - .055, .05, (v ? l + w : w) - .055, x, h - .055, z); }
  /* la clairière : un cadran de pierre et sa flamme verte */
  const [cx, cz] = CENTRE, x = X(cx + .5), z = Z(cz + .5); k.cyl('pierre', C.pierre, .1, .14, .3, 8, x, 0, z); k.eclat = 2; k.boule('lumineux', C.acide, .1, x, .42, z, { n: 10, sy: 1.3 }); k.eclat = 1.35;
  P.chemin.forEach(([i, j], n) => { if (n % 3 === 1 && n < P.chemin.length - 1) lanterne(k, X(i + .5), .0, Z(j + .5), .62, '#ffc93e', 2.1); });
  for (const v of [0, 1]) { const zz = Z(ENTREE[1] + v), xx = X(0) - .12; k.boite('pierre', C.pierre, .26, .62, .26, xx, -.05, zz); k.boite('neige', C.neige, .3, .07, .3, xx, .55, zz); k.boule('neige', C.neige, .13, xx, .7, zz, { n: 9 }); }
  return P.chemin.map(([i, j]) => [X(i + .5), Z(j + .5)]);
}
/* Un petit bonnet rouge suit le bon chemin, puis revient : la preuve que l'on peut sortir */
export function promeneur(k, chemin) {
  const g = ancre(k), q = mobile(9); q.cyl('tissu', '#3f6fd0', .055, .09, .2, 8, 0, .02, 0); q.boule('lisse', '#e9b98c', .062, 0, .27, 0, { n: 8 }); q.cone('tissu', '#d8303f', .07, .13, 8, 0, .29, 0); q.boule('neige', C.neige, .024, 0, .42, 0, { n: 6 }); const o = q.groupe(); g.add(o); const n = chemin.length - 1;
  return { groupe: g, maj: t => { const u = t * .55 % (2 * n + 4), a = u < n ? u : u < n + 2 ? n : u < 2 * n + 2 ? 2 * n + 2 - u : 0, i = Math.min(n - 1, a | 0), f = a - i, A = chemin[i], B = chemin[i + 1]; o.position.set(A[0] + (B[0] - A[0]) * f, .03 * Math.abs(Math.sin(t * 5)), A[1] + (B[1] - A[1]) * f); const s = u > n + 1 ? -1 : 1; o.rotation.y = Math.atan2((B[0] - A[0]) * s, (B[1] - A[1]) * s); } };
}
