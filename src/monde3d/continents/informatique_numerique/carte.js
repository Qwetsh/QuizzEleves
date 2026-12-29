/* LA CARTE MÈRE : la plaque verte découpée autour de la route, de la mer et des jardins, son liseré de cuivre, ses pistes, ses contacts dorés au bord avant,
   ses inscriptions blanches et ses petits composants. Tout est posé en volume : le sol de l'île reste celui du socle. */
import { THREE, Kit, T, une, geo, piste, bus, decale, via, serigraphie, condo, puce, bobine, quartz, resistance, cms, del, coul, allege, bruit, fbm, lisse, mix, min, max, abs, hypot, sin, cos, atan2, PI, TAU, distPolyligne, feuillage, semer, modele, hasard } from './communs.js';
import { S, dansMer, dansJardin, JARDINS, RIVIERE, CPU, RAM, DISQUE, PIXELS, PC, SOURIS, BOITE, HISTOIRE, TOUCHE, REGISTRE, BLOCS, TRI, RUBAN, FERME, MER, COFFRES, PAREFEU, PARABOLE, MAT, AIGUILLE } from './plan.js';
import { respire } from '../../socle/respire.js';
/* Distance au bord de la carte : > 0 dedans */
const marge = z => mix(.075, .038, lisse(3, 8, z));
export const champ = ile => (x, z) => { const r = RIVIERE, dr = z > 8 && abs(x - 10.6) < 3 ? distPolyligne(r, x, z)[0] - 1.35 : 9; return min(ile.route.dist(x, z) - 1.42, (ile.dedans(x, z) - marge(z)) * 13, -dansMer(x, z, .3), dr, -dansJardin(x, z)); };
/* Découpe une grille là où f > 0 : dessus (triangles) et contour (segments, dehors à droite) */
export function decoupe(f, [x0, x1, z0, z1], p) {
  const nx = Math.round((x1 - x0) / p), nz = Math.round((z1 - z0) / p), V = new Float32Array((nx + 1) * (nz + 1)), P = [], B = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) V[i * (nz + 1) + j] = f(x0 + i * p, z0 + j * p);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const C = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([a, b]) => [x0 + a * p, z0 + b * p, V[a * (nz + 1) + b]]); if (C.every(c => c[2] <= 0)) continue; const L = []; let sort = null, entre = null;
    for (let q = 0; q < 4; q++) { const a = C[q], b = C[(q + 1) % 4]; if (a[2] > 0) L.push(a); if (a[2] > 0 !== b[2] > 0) { const t = a[2] / (a[2] - b[2]), m = [mix(a[0], b[0], t), mix(a[1], b[1], t)]; L.push(m); if (a[2] > 0) sort = m; else entre = m; } }
    for (let q = 1; q + 1 < L.length; q++) P.push(L[0][0], 0, L[0][1], L[q][0], 0, L[q][1], L[q + 1][0], 0, L[q + 1][1]); if (sort && entre) B.push([sort, entre]); }
  return { P, B };
}
const mur = (B, y0, y1) => { const P = []; for (const [a, b] of B) P.push(a[0], y0, a[1], b[0], y1, b[1], b[0], y0, b[1], a[0], y0, a[1], a[0], y1, a[1], b[0], y1, b[1]); return geo(P); };
const CADRE = [-21.6, 21.6, -14.4, 14.4];
export async function plaque(k, ile) {
  await respire(); const f = champ(ile), p = allege() ? .6 : .36, { P, B } = decoupe(f, CADRE, p), A = coul(T.vert), D = coul(T.vert2), E = coul(T.masque), c = new THREE.Color();
  await respire(); k.peindre('lisse', geo(P), (x, y, z) => { const n = fbm(x * .16 + 4, z * .2 + 9, 2); return c.copy(A).lerp(D, .75 * lisse(.42, .5, n)).lerp(E, .32 * lisse(.62, .66, n)); }, { y: S }); // masses de cuivre sous le vernis : deux verts francs
  k.add('lisse', mur(B, S - .09, S), T.masque); await respire(); k.add('lisse', mur(B, S - .5, S - .09), T.fibre);
}
/* Liseré de cuivre qui suit tous les contours (le plan de masse) */
export async function lisere(k, ile) {
  await respire(); const { B } = decoupe(champ(ile), CADRE, allege() ? .6 : .36), P = [], N = new Map(), cle = p => p[0].toFixed(3) + '_' + p[1].toFixed(3), ajoute = (p, x, z) => { const c = cle(p), n = N.get(c) || [0, 0]; n[0] += x; n[1] += z; N.set(c, n); };
  await respire(); for (const [a, b] of B) { await respire(); const x = b[0] - a[0], z = b[1] - a[1], l = hypot(x, z) || 1; for (const p of [a, b]) ajoute(p, z / l, -x / l); } // normale moyenne en chaque point du contour, vers l'intérieur
  const q = (p, d) => { const [x, z] = N.get(cle(p)), l = hypot(x, z) || 1; return [p[0] + x / l * d, 0, p[1] + z / l * d]; }; await respire(); for (const [a, b] of B) P.push(...q(a, .16), ...q(b, .27), ...q(a, .27), ...q(a, .16), ...q(b, .16), ...q(b, .27));
  await respire(); k.add('lisse', geo(P), T.cuivre2, { y: S + .02 });
}
/* Contacts dorés du bord avant, comme au bord d'une carte à enficher */
export async function contacts(k, ile) {
  const L = []; await respire(); for (let x = -16.6; x < 8.6; x += .1) { await respire(); if (abs(x - 10.6) < 1.95) continue; let z = 15; while (z > 4 && ile.dedans(x, z) < marge(z)) z -= .04; if (dansMer(x, z) < -1.15) L.push([x, z]); }
  let d = 0, i = 0; await respire(); for (let q = 3; q + 3 < L.length; q++) { await respire(); const [x0, z0] = L[q - 1], [x, z] = L[q]; if (x - x0 > .2 || abs(z - z0) > .5) { d = 0; continue; } d += hypot(x - x0, z - z0); if (d < .5) continue; d = 0; i++; if (i % 14 === 0) continue; const t = atan2(-(L[q + 3][1] - L[q - 3][1]), L[q + 3][0] - L[q - 3][0]); if (abs(t) > 1) continue; k.boite('lisse', '#ffc534', .33, .05, .92, x - sin(t) * .48, S - .02, z - cos(t) * .48, t); k.boite('lisse', '#ffe08a', .33, .24, .03, x - sin(t) * .01, S - .22, z + .01, t); }
}
/* ---------- Le réseau de pistes ---------- */
/* Trajets du message : [points, …], en cuivre nu ; les autres courent sous le vernis, en vert clair */
export const TRAJETS = {
  touche: [[-12.7, 5.6], [-11.9, 5.6], [-10.9, 4.6], [-10.9, 2.75], [-10.5, 2.75]],
  calcul: [[-5.6, 1.55], [-5.6, -.6]], calcul2: [[-5.6, -4.0], [-5.6, -4.6]],
  memoire: [[-1.0, -7.6], [.7, -7.6]], disque: [[3.1, -6.6], [3.1, -5.4], [3.6, -4.9]],
  page: [[-.9, 2.75], [1.6, 4.0], [1.6, 5.7]], coffre: [[3.6, 9.5], [3.6, 10.1]],
  depart: [[6.1, 7.0], [6.6, 7.0]], arrivee: [[15.0, 6.6], [16.2, 6.2], [16.9, 5.5], [16.9, 4.9]], passe: [[16.9, .8], [16.9, -.2]], passe2: [[16.4, -3.5], [16.4, -4.2]]
};
export async function pistes(k) {
  await respire(); for (const L of Object.values(TRAJETS)) piste(k, 'metal', T.cuivre, L, .26, S, .05);
  await respire(); for (const [x, z] of [[-5.6, -.75], [-5.6, -3.85], [16.9, -.35], [16.4, -3.35], [1.6, 5.75], [3.6, 10.2]]) via(k, x, S, z, .24);
  const sous = (L, n = 4, pas = .24, w = .1) => { bus(k, 'lisse', T.vert3, L, n, pas, w, S + .006, .008); for (const e of [0, 1]) for (let i = 0; i < n; i++) { const q = decale(L, (i - (n - 1) / 2) * pas).at(e ? -1 : 0); k.cyl('metal', T.or, .085, .085, .02, 8, q[0], S, q[1]); } };
  await respire(); sous([[-.9, -9.6], [1.0, -9.6], [1.0, -9.6]].slice(0, 2), 5); await respire(); sous([[-8.5, -7.0], [-9.4, -7.0], [-10.6, -8.2], [-10.6, -9.0]], 4); await respire(); sous([[-8.5, -9.6], [-8.9, -9.6], [-9.0, -11.6], [-7.2, -12.6]], 3); await respire(); sous([[-2.5, -11.7], [-2.5, -12.1], [2.6, -12.1], [3.4, -11.3]], 4);
  await respire(); sous([[6.9, -9.2], [7.4, -9.2], [7.4, -10.6], [9.2, -11.6]], 4); await respire(); sous([[-14.0, .4], [-12.4, .4], [-11.4, -.6], [-9.6, -.6]].map(([x, z]) => [x, z - 1.6]), 3); await respire(); sous([[1.7, -3.6], [1.0, -2.9], [1.0, -1.6], [-1.4, -3.4]].slice(0, 3), 4);
  await respire(); sous([[-12.2, 7.2], [-11.6, 7.8], [-11.6, 8.6]], 3); await respire(); sous([[-13.6, 8.6], [-13.6, 9.4], [-14.4, 10.2]], 4); await respire(); sous([[-5.6, 4.0], [-5.6, 5.0], [-6.4, 5.8], [-7.3, 5.8]], 4); sous([[-3.4, 4.1], [-3.4, 5.6]], 5);
  sous([[-3.4, 9.1], [-3.4, 9.9]], 6); await respire(); sous([[-9.6, 9.8], [-9.6, 10.6], [-9.0, 11.2]], 3); await respire(); sous([[13.6, 9.9], [14.3, 9.9], [15.0, 9.2]].map(([x, z]) => [x, z + .6]), 3); await respire(); sous([[18.2, 4.6], [18.7, 5.1], [18.7, 6.2]], 3); await respire(); sous([[7.2, 10.9], [8.2, 10.9], [8.7, 10.4], [8.7, 9.9]], 3);
  await respire(); sous([[-17.6, 4.0], [-18.2, 4.6], [-18.2, 6.2]], 3);
}
/* ---------- Jardins : bacs découpés dans la carte ---------- */
export async function jardins(k, ile) {
  const r = hasard(41); await respire(); for (const [i, [x, z, l, p]] of JARDINS.entries()) { await respire(); const y = S; for (const [a, b, u, v] of [[0, -p, l + .1, .07], [0, p, l + .1, .07], [-l, 0, .07, p - .06], [l, 0, .07, p - .06]]) k.boite('lisse', T.creme, u * 2, .2, v * 2, x + a, y - .06, z + b); k.boite('terre', '#7a5136', l * 2 - .1, .1, p * 2 - .1, x, y - .06, z);
    for (let q = 0; q < 5; q++) { await respire(); const a = q * 2.4 + i, d = .75 * Math.sqrt((q + .4) / 5); feuillage(k, ['#4fae54', '#7cc04c', '#39976a'][(q + i) % 3], .3 + .1 * r(), x + cos(a) * d * l, y + .16, z + sin(a) * d * p, q + i, { leger: true }); }
    for (let q = 0; q < 9; q++) { await respire(); const a = q * 2.4 + i * 2, d = .8 * Math.sqrt((q + .5) / 9); k.boule('lisse', ['#ffcf4a', '#ffffff', '#ff8a5a'][(q + i) % 3], .055, x + cos(a) * d * l, y + .46 + .05 * sin(q * 5), z + sin(a) * d * p, { n: 5 }); } }
}
export async function arbres(ile) {
  await respire(); const r = hasard(12), pose = (V, L) => { const Q = L.map(([x, z, s = 1]) => ({ x, z, s, ry: r(0, 6) })); V.forEach((g, i) => semer(ile, g, Q.filter((_, j) => j % V.length === i), { enfonce: .08 })); Q.forEach(p => ile.reserver(p.x, p.z, .4 * p.s + .1)); }, m = (n, ...v) => v.map(i => modele(n, i));
  await respire(); pose(m('bouleau', 0, 1, 2), [[-9.75, -10.4, .95], [.35, -10.9, .9], [8.3, -8.4, .85], [-19.9, -3.2, .8], [19.9, -1.9, .7], [-12.9, -10.9, .9], [6.0, -12.7, .85]]);
  await respire(); pose(m('automne', 0, 1), [[-10.2, -3.1, .62], [-17.9, -8.4, .8], [16.6, -9.9, .8], [-6.5, -12.9, .75]]); await respire(); pose(m('sapin', 0, 1), [[-15.6, -9.9, .8], [-14.6, -10.9, .65], [10.2, -11.9, .8], [2.8, -13.3, .7], [-3.0, -13.2, .75], [19.6, -4.4, .5], [13.0, -11.8, .7]]);
}
/* ---------- Petits composants et lampadaires, là où il reste de la carte nue ---------- */
export async function composants(k) {
  const y = S; await respire(); for (const [x, z, r, h, c, f] of [[-9.55, -5.0, .55, 2.1, '#3f6fd0', 2], [-9.75, -8.3, .62, 2.7, T.noir3, 3], [.3, -6.3, .5, 1.7, '#d0704a', 1], [6.7, -10.9, .6, 2.4, '#3f6fd0', 2], [-11.9, -8.6, .5, 1.9, '#d0704a', 2]]) condo(k, x, y, z, r, h, c, { feux: f, porte: true });
  await respire(); for (const [x, z, R, ry] of [[-11.9, -10.2, .5, .3], [.7, -2.0, .42, 0], [14.6, 1.6, .42, 0]]) bobine(k, x, y, z, R, .19, { ry });
  await respire(); for (const [x, z, l, ry] of [[-7.3, -3.9 + .1, .9, 0], [-14.8, 9.2, .95, .4], [12.9, 10.5, .95, -.15], [18.1, .4, .85, .2]]) quartz(k, x, y, z, l, ry);
  await respire(); for (const [x, z, o, ry, l] of [[-11.7, -1.3, 220, .3, 1.1], [-8.0, .5, 330, 0, 1.15], [-1.9, 1.0, 4700, -.5, 1.1], [7.6, 3.6, 10000, -.3, 1.1], [14.4, -2.9, 1000, .1, 1.0], [-18.2, 8.0, 330, .9, 1.1], [.1, 10.0, 220, 0, 1.05]]) resistance(k, x, y, z, o, l, ry);
  await respire(); for (const [x, z, l, p, n] of [[-12.6, 1.9, 1.3, .8, 5], [-7.2, 10.2, 1.2, .75, 5], [10.2, -1.5, 1.2, .7, 5]]) puce(k, x, y, z, l, .3, p, { n, s: .55 });
  const r = hasard(8); await respire(); for (const [x, z, n, dx, dz] of [[-9.0, -3.4, 3, .42, 0], [1.5, -5.7, 3, .42, 0], [6.9, -6.3, 3, 0, .42], [-11.6, 6.4, 3, .42, 0], [-1.2, 8.6, 3, 0, .4], [6.3, 5.9, 2, 0, .4], [16.4, 8.0, 3, .4, 0], [12.0, .75, 4, .42, 0], [-10.8, .9, 3, .42, 0], [-13.0, 4.0, 3, 0, .4], [9.6, 10.6, 2, 0, .4], [-15.6, 2.7, 4, .42, 0]]) for (let i = 0; i < n; i++) cms(k, x + i * dx, y, z + i * dz, dz ? 0 : PI / 2, [T.beige3, T.noir3, '#c98a5a'][i % 3], r(.9, 1.1));
  await respire(); for (const [x, z, c] of [[-8.6, -3.75], [-1.0, -3.3], [2.5, -.2], [10.7, -1.2, '#5ff0e0'], [-12.3, -.35], [-18.8, 3.3, '#5ff0e0'], [-10.6, 1.2], [-1.0, 1.9, '#5ff0e0'], [2.4, 4.5], [8.3, 3.5, '#5ff0e0'], [13.6, .9], [19.4, 1.2, '#5ff0e0'], [8.0, 9.7]]) del(k, x, y, z, 1.45, c);
}
/* Contours blancs imprimés autour des composants : [x, z, largeur, profondeur, rotation, options] */
export const CADRES = [[RAM[0], RAM[1] + .05, 6.0, 4.4], [DISQUE[0], DISQUE[1], 3.8, 4.9, DISQUE[3]], [HISTOIRE[0] - .05, HISTOIRE[1] + .1, 9.7, 3.3, HISTOIRE[3]], [TRI[0], TRI[1], 5.8, 2.2, 0], [BLOCS[0], BLOCS[1], 4.2, 4.2, BLOCS[3], { repere: false }], [COFFRES[0], COFFRES[1], 5.3, 1.95, COFFRES[3], { repere: false }], [RUBAN[0], RUBAN[1], 10.9, 2.0, 0, { repere: false }]];
/* Tout ce que l'herbe, les fleurs et les cailloux doivent éviter : la carte entière et ce qui dépasse */
export function reserves(ile) { const f = champ(ile); for (let x = -21; x <= 21; x += .8) for (let z = -13.6; z <= 13.6; z += .8) if (f(x, z) > .1 || dansMer(x, z) > -1) ile.reserver(x, z, .52); }
export function inscriptions(k, L) { for (const [x, z, l, p, ry = 0, o] of L) serigraphie(k, x, z, l, p, S, ry, o); }
