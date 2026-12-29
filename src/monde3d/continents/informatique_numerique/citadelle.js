/* LE PROCESSEUR-CITADELLE : un boîtier noir à pattes dorées ; dessus, une cour où quatre porteurs rangent les zéros à gauche et les uns à droite,
   et trois tours qui sont des dissipateurs de chaleur : ailettes d'aluminium, tuyaux de cuivre, ventilateur lent. Repère : centre du boîtier, y = 0 sur la carte. */
import { THREE, Kit, T, une, geo, revG, nappe, pattes, patte, piste, bus, troupe, mobileIci, Voyants, Voiles, zero, un, robot, gens, perche, barre, plaqueG, formeG, rondi, coul, allege, hach, borne, lisse, mix, phase, PI, TAU, sin, cos, hypot, atan2, min, max, abs, round } from './communs.js';
const SOL = .66; // dessus du boîtier
export function boitier(k) {
  k.boite('lisse', T.noir2, 7.0, .16, 7.0, 0, .08, 0); k.boite('lisse', T.noir, 7.2, .46, 7.2, 0, .2, 0); for (let q = 0; q < 4; q++) pattes(k, 12, 6.9, sin(q * PI / 2) * 3.55, .0, cos(q * PI / 2) * 3.55, q * PI / 2, 1.55);
  k.boite('metal', T.or, 6.1, .05, 6.1, 0, SOL - .025, 0); k.boite('lisse', T.noir3, 5.9, .05, 5.9, 0, SOL - .012, 0); k.cyl('lisse', T.creme, .15, .15, .03, 16, -3.25, SOL, 3.25);
  // la cour : la mosaïque du silicium, blocs de cuivre et de verre
  const C = ['#4a6fd0', '#2aa9b8', '#7a62c8', '#e08a50', '#3f8f9a', '#c9a24a']; let i = 0; for (const [x, z, l, p] of [[-2.35, 2.1, 1.0, 1.3], [-2.35, .75, 1.0, 1.2], [-1.35, 2.35, .8, .8], [-1.35, 1.35, .8, 1.0], [-1.35, .45, .8, .6], [1.35, 2.35, .8, .8], [1.35, 1.35, .8, 1.0], [1.35, .45, .8, .6], [2.35, 2.1, 1.0, 1.3], [2.35, .75, 1.0, 1.2]]) { k.boite('lisse', coul(C[i % 6]).clone().lerp(coul('#3b4254'), .32), l, .05, p, x, SOL + .01, z); for (let q = 1; q < 4; q++) k.boite('lisse', C[i % 6], l * .8, .012, .035, x, SOL + .06, z - p / 2 + p * q / 4); i++; }
  bus(k, 'metal', T.cuivre, [[0, 3.95], [0, .3]], 8, .17, .085, SOL + .012, .02); // huit fils : un octet entre d'un coup
}
/* Rempart bas, tourelles d'angle, porte et marches */
export function rempart(k) {
  const mur = (x0, z0, x1, z1) => { const l = hypot(x1 - x0, z1 - z0), a = atan2(-(z1 - z0), x1 - x0); k.boite('lisse', T.creme, l, .34, .22, (x0 + x1) / 2, SOL, (z0 + z1) / 2, a); const n = round(l / .42); for (let i = 0; i < n; i++) { const t = (i + .5) / n; k.boite('lisse', i % 2 ? T.creme : T.or, .24, .2, .24, mix(x0, x1, t), SOL + .34, mix(z0, z1, t), a); } };
  mur(-2.75, 3.3, -1.0, 3.3); mur(1.0, 3.3, 2.75, 3.3); for (const s of [-1, 1]) { mur(s * 3.3, 2.75, s * 3.3, .1); k.boite('lisse', T.creme, .32, .95, .32, s * 1.0, SOL, 3.3); k.boite('lisse', T.or, .4, .08, .4, s * 1.0, SOL + .95, 3.3); k.boule('lumineux', T.ambre, .13, s * 1.0, SOL + 1.14, 3.3, { n: 12 }); }
  for (const [x, z, h] of [[-3.1, 3.1, 1.9], [3.1, 3.1, 1.9], [-3.1, -3.1, 3.3], [3.1, -3.1, 3.3]]) tourelle(k, x, z, h);
  for (let i = 0; i < 3; i++) k.boite('lisse', T.creme, 1.9 + .3 * i, .2 * (3 - i), .24, 0, 0, 3.72 + .2 * i);
}
/* Radiateur rond : disques empilés sur une âme claire, coiffe de cuivre */
function tourelle(k, x, z, h) {
  k.cyl('lisse', T.creme, .34, .36, h, 14, x, SOL, z); for (let y = .25; y < h - .1; y += .22) k.cyl('metal', T.alu, .5, .5, .05, 18, x, SOL + y, z); k.cyl('lisse', T.or, .54, .5, .1, 18, x, SOL + h, z); k.add('metal', revG([[.5, 0], [.44, .2], [.26, .42], [.07, .56], [.05, .78], [0, .8]], 18), T.cuivre, { x, y: SOL + h + .1, z }); k.boule('lisse', T.or, .08, x, SOL + h + .95, z, { n: 8 });
}
/* Pile d'ailettes horizontales */
const ailettes = (k, l, p, y0, y1, pas, x, z, f = 2.6) => { if (allege()) pas *= 1.8; for (let y = y0, i = 0; y < y1; y += pas, i++) k.boite('metal', i % 5 === 4 ? T.or : T.alu, l + (i % 5 === 4 ? .12 : 0), .06, p + (i % 5 === 4 ? .1 : 0), x, y, z); };
export function grandeTour(k) {
  const Z = -1.95, L = 3.5, P = 2.5; k.boite('lisse', T.creme, L + .3, 1.5, P + .2, 0, SOL, Z); k.boite('lisse', T.or, L + .5, .14, P + .4, 0, SOL + 1.5, Z); // le pied : la semelle posée sur la puce
  k.add('lisse', une('arcade', () => plaqueArc(1.5, 1.2)), T.or, { y: SOL, z: Z + P / 2 + .12 }); k.add('lisse', une('arcade2', () => plaqueArc(1.16, 1.03)), T.nuit, { y: SOL, z: Z + P / 2 + .16 }); k.add('lumineux', une('arcade3', () => plaqueArc(.86, .86)), '#ffcf86', { y: SOL, z: Z + P / 2 + .18 });
  for (const s of [-1, 1]) for (const x of [1.05, 1.5]) { k.boite('lisse', T.nuit, .24, .62, .04, s * x, SOL + .45, Z + P / 2 + .11); k.boite('lumineux', x > 1.2 ? '#6fe8de' : '#ffc870', .15, .5, .04, s * x, SOL + .51, Z + P / 2 + .125); }
  k.boite('lisse', T.noir3, L - .55, 6.1, P - .5, 0, SOL + 1.6, Z); ailettes(k, L, P, SOL + 1.78, SOL + 7.35, .178, 0, Z);
  for (const s of [-1, 1]) for (let e = 0; e < 11; e++) for (const z of [-.62, 0, .62]) if (hach(e, z * 7 + s, 3) > .35) k.boite('lumineux', hach(e, z, s) > .4 ? '#ffc870' : '#6fe8de', .05, .11, .3, s * ((L - .55) / 2 + .02), SOL + 2.05 + e * .5, Z + z);
  k.boite('lisse', T.creme, L + .16, .2, P + .16, 0, SOL + 7.42, Z); k.boite('lisse', T.or, L + .3, .08, P + .3, 0, SOL + 7.62, Z); for (const x of [-1.2, -.4, .4, 1.2]) for (const z of [-.55, .55]) { k.cyl('metal', T.cuivre, .15, .15, .3, 12, x, SOL + 7.68, Z + z); k.boule('metal', T.cuivre, .15, x, SOL + 7.98, Z + z, { n: 12 }); } // bouts des caloducs
  k.cyl('lisse', T.creme, .16, .22, .5, 12, 0, SOL + 7.7, Z); k.cyl('metal', T.or, .035, .05, .75, 8, 0, SOL + 8.2, Z);
}
const plaqueArc = (l, h) => { const r = l / 2, P = [[-r, 0], [r, 0], [r, h - r * .8]]; for (let i = 1; i < 10; i++) { const a = PI * i / 10; P.push([cos(a) * r, h - r * .8 + sin(a) * r * .8]); } P.push([-r, h - r * .8]); return new THREE.ShapeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(...p)))).toNonIndexed(); };
/* Deux tours d'ailettes verticales, plus hautes au milieu, et leurs caloducs de cuivre */
export function ailes(k) {
  for (const [s, H] of [[-1, 4.3], [1, 5.2]]) { const X = s * 2.62, Z = -1.75, P = 2.1; k.boite('lisse', T.creme, 1.45, .7, P + .2, X, SOL, Z); k.boite('metal', T.cuivre, 1.5, .14, P + .25, X, SOL + .7, Z); const n = 7; for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / ((n - 1) / 2), h = H - .84 - .75 * abs(u) ** 1.5 * 1.3; k.boite('metal', T.alu, .07, h, P, X + u * .62, SOL + .84, Z); if (i < n - 1) for (let e = 0; e < 5; e++) if (hach(i, e, s + 5) > .42) k.boite('lumineux', hach(e, i, s) > .45 ? '#ffc870' : '#6fe8de', .1, .26, .03, X + (u + 1 / (n - 1)) * .62, SOL + 1.15 + e * .55, Z + P / 2 - .12); } k.boite('lisse', T.noir3, 1.2, H - 1.75, P - .3, X, SOL + .84, Z);
    for (const z of [-.6, .1]) k.tube('metal', T.cuivre, [[s * 1.55, SOL + 1.35, Z + z], [X - s * .1, SOL + 1.2, Z + z], [X + s * .9, SOL + 1.6, Z + z], [X + s * .98, SOL + 2.5, Z + z], [X + s * .98, SOL + H - 1.1, Z + z], [X + s * .7, SOL + H - .55, Z + z], [X, SOL + H - .5, Z + z]], .1, 26, 8); }
  // étagères de la cour : à gauche les zéros, à droite les uns
  for (const s of [-1, 1]) k.dans(s * 2.62, SOL + .06, .95, -s * PI / 2, 1, () => { k.boite('lisse', T.creme, 2.3, .08, .5, 0, 0, 0); k.boite('lisse', T.creme, 2.3, .06, .42, 0, .72, -.02); for (const x of [-1.15, 0, 1.15]) k.boite('lisse', T.beige2, .07, 1.36, .46, x, 0, 0); for (let i = 0; i < 4; i++) for (const e of [0, 1]) if (!(i === 3 && e)) (s < 0 ? bloc0 : bloc1)(k, -.84 + i * .56, .08 + e * .7, 0); });
}
/* Un bit : tuile bleu-vert marquée 0, tuile ambre marquée 1 (mêmes couleurs dans toute l'île) */
const bloc = (k, c, f) => (x, y, z) => { k.boite('lisse', c, .44, .52, .2, x, y, z); for (const s of [1, -1]) f(k, T.blanc, .42, x, y + .26, z + s * .105, { ry: s > 0 ? 0 : PI }); };
export const bloc0 = (k, x, y, z) => bloc(k, T.turq2, zero)(x, y, z), bloc1 = (k, x, y, z) => bloc(k, T.ambre2, un)(x, y, z);
export function cadreVentilateur(k) {
  k.dans(0, SOL + 4.6, -.55, 0, 1, () => { k.add('lisse', une('cadreV', () => { const s = new THREE.Shape(rondi(3.7, 3.7, .35).map(p => new THREE.Vector2(...p))), t = new THREE.Path(); t.absarc(0, 0, 1.62, 0, TAU, true); s.holes.push(t); return new THREE.ExtrudeGeometry(s, { depth: .42, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 1, curveSegments: allege() ? 14 : 24 }).translate(0, 0, -.21); }), T.noir); k.tore('lisse', T.or, 1.64, .055, 0, 0, .25, { n: 44 }); for (const x of [-1, 1]) for (const y of [-1, 1]) k.cyl('lisse', T.or, .13, .13, .06, 10, x * 1.52, y * 1.52 - .03, .25, { rx: PI / 2 }); for (const a of [.785, 2.356, 3.927, 5.498]) perche(k, T.noir3, [cos(a) * .3, sin(a) * .3, -.2], [cos(a) * 1.65, sin(a) * 1.65, -.2], .06); });
}
export function vie(k) {
  // le ventilateur : sept pales qui aspirent l'air frais vers les ailettes
  const V = mobileIci(k, q => { const pale = nappe((u, v) => { const r = mix(.36, 1.52, u), a = (v - .5) * mix(1.05, .66, u) + .35 * u; return [cos(a) * r, sin(a) * r, .17 * (v - .5) * -mix(2.0, 1.2, u)]; }, 6, 4), dos = nappe((u, v) => { const r = mix(.36, 1.52, u), a = (v - .5) * mix(1.05, .66, u) + .35 * u; return [cos(a) * r, sin(a) * r, .17 * (v - .5) * -mix(2.0, 1.2, u) - .02]; }, 6, 4, true); for (let i = 0; i < 7; i++) { q.add('lisse', pale, T.creme, { rz: i / 7 * TAU }); q.add('lisse', dos, T.beige, { rz: i / 7 * TAU }); } q.cyl('lisse', T.turq, .42, .42, .3, 24, 0, -.15, 0, { rx: PI / 2 }); q.cyl('lisse', T.creme, .27, .27, .34, 20, 0, -.17, 0, { rx: PI / 2 }); q.cyl('lisse', T.ambre, .1, .1, .37, 12, .12, -.185, 0, { rx: PI / 2 }); });
  V.position.add(new THREE.Vector3(0, SOL + 4.6, -.5));
  const phare = new Voyants(), b = phare.lampe(q => { q.boule('lumineux', '#ffffff', .2, 0, SOL + 9.0, -1.95, { n: 14 }); }); phare.fini(k);
  // la cour : un bit arrive toutes les deux secondes, un porteur le range du bon côté
  const N = 4, D = 2.2, R = troupe(k, N, q => robot(q, 0, 0, 0), {}), B0 = troupe(k, 5, q => bloc0(q, 0, 0, 0)), B1 = troupe(k, 5, q => bloc1(q, 0, 0, 0)), vaut = n => hach(n, 17, 3) > .5 ? 1 : 0, P0 = [0, 1.0], y = SOL + .06;
  const fait = t => { V.rotation.z = -t * .85; phare.regle(b, '#7ff5e6', 1.05 + .45 * sin(t * 1.6)); // l'horloge du processeur : un battement lent
    const n = Math.floor(t / D), f = t / D - n; let i0 = 0, i1 = 0; const pose = (v, ...a) => v ? B1.pose(i1++, ...a) : B0.pose(i0++, ...a);
    for (let j = 1; j <= 3; j++) pose(vaut(n + j), 0, y + .02, P0[1] + .35 + (j - f) * .95); // la file sur les huit fils
    for (let r = 0; r < N; r++) { const m = n - ((n - r) % N + N) % N, a = t / D - m, v = vaut(m), s = v ? 1 : -1, c = [s * 1.95, .25 + .36 * (((m >> 2) % 4 + 4) % 4)], q = [s * .75, .15]; // aller, dépôt, retour derrière la file
      const va = phase(a, .25, 1.35), re = phase(a, 1.75, 2.9), at = (A, C, u) => [mix(A[0], C[0], u), mix(A[1], C[1], u)], w = r % 2 ? 1 : -1, att = [w * .52, .25 - .3 * (r >> 1)], pris = [w * .02, P0[1] - .3]; let p, ry;
      if (a < .25) { p = at(att, pris, phase(a, 0, .22)); ry = 0; } else if (a < 1.75) { p = at(pris, c, va); ry = atan2(c[0] - pris[0], c[1] - pris[1]); } else { p = at(c, att, re); ry = a < 2.95 ? atan2(att[0] - c[0], att[1] - c[1]) : 0; }
      R.pose(r, p[0], y, p[1], ry, .92); if (a >= .2 && a < 1.45) pose(v, p[0] + sin(ry) * .3, y + .34, p[1] + cos(ry) * .3, ry, .85); else if (a >= 1.45 && a < 1.9) pose(v, p[0] + s * mix(.3, .6, phase(a, 1.45, 1.85)), y + .34, p[1], ry, .85); }
    for (; i0 < 5; i0++) B0.cache(i0); for (; i1 < 5; i1++) B1.cache(i1); };
  const G = new THREE.Group(); G.add(V, phare.groupe, R.groupe, B0.groupe, B1.groupe); return { groupe: G, maj: fait };
}
export function fanions(v, k) { for (const [x, z, h, i] of [[-3.1, -3.1, 3.3, 0], [3.1, -3.1, 3.3, 1], [-3.1, 3.1, 1.9, 2], [3.1, 3.1, 1.9, 3]]) { k.cyl('metal', T.or, .02, .025, .95, 6, x, SOL + h + .9, z); v.fanion(k, x, SOL + h + 1.7, z, .72, .34, i % 2 ? T.ambre : T.turq, T.creme, i); } }
