/* LE SECOND REPÈRE : la guitare-tour. Une électrique dressée sur son pied, escalier de bois qui l'enroule, terrasse au talon du manche, cordes qui vibrent.
   Repère : centre du socle, +z vers la route. Chevalet en (0, YC, ZC), longueur vibrante LV. */
import { THREE, Kit, M, TOUT, une, geo, revG, barre, perche, tourne, disque, extrude, guirlande, cable, mobile, mat, coul, mix, lisse, allege, seg, PI, TAU, sin, cos, hypot, atan2, max, min, abs, round, noteK, rev } from './communs.js';
import { perso } from './corps.js';
import { guitare, TYPES, xCorde } from './instruments.js';
export const LV = 5.35, YC = 1.95, ZC = 0, GROS = 1.4, LARGE = 1.42, EP = .19; // EP en part de LV
export const PENTE = -.045; // la guitare s'appuie un peu en arrière
export function socle(k) {
  k.cyl('pierre', '#cdb3c6', 2.95, 3.05, .3, 40, 0, -.12, 0); k.cyl('lisse', M.rose2, 2.98, 2.98, .05, 40, 0, .17, 0); k.cyl('pierre', '#dcc4d2', 2.35, 2.45, .28, 36, 0, .18, 0);
  for (let i = 0; i < 3; i++) k.boite('pierre', '#e2cdd8', 1.7 - i * .1, .15, .32, 0, -.1 + i * .15, 3.15 - i * .27);
  /* pied de guitare : berceau à deux bras gainés, dosseret */
  for (const v of [-1, 1]) { perche(k, M.noir, [v * .75, .4, -.6], [v * .75, .55, .75], .09, .09, 'metal', 8); k.tube('metal', M.noir, [[v * .8, .5, .6], [v * .9, .6, .84], [v * .95, .95, .9]], .085, 10, 8); k.boule('lisse', M.or, .12, v * .95, .98, .9, { n: 9 }); perche(k, M.noir, [v * .75, .45, -.6], [v * .2, 3.6, -1.0], .08, .06, 'metal', 8); }
  /* fleurs en couronne au pied */
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; if (abs(a - PI / 2) < .42) continue; k.boule('feuille', '#5f9a3c', .15, cos(a) * 2.66, .24, sin(a) * 2.66, { n: 6, sy: .8 }); for (let j = 0; j < 3; j++) k.boule('lisse', ['#ff62a8', '#ffc548', '#c9a8f5'][(i + j) % 3], .06, cos(a + j * .05 - .05) * 2.68, .36 + .03 * (j % 2), sin(a + j * .05 - .05) * 2.68 + (j - 1) * .05, { n: 5 }); }
}
/* L'instrument lui-même */
export function corps(k) { k.pousse(0, YC, ZC, 0, 1, PENTE); const I = guitare(k, 'electrique', { L: LV, fin: true, gros: GROS, large: LARGE, ep: EP, cordes: false, c: '#e0452f', c2: '#ffb84a', plaque: '#fff3df', manche: '#e9c083', touche: '#5a3426' });
  /* fenêtres chaudes sur la tranche, porte au pied, prise du câble */
  const e = I.e / 2; for (const [x, y, w] of [[-1.02, 1.8, 0], [-1.12, .42, 0], [-1.3, -.35, 0], [.95, 1.5, 0]]) { k.boite('bois', M.boisF, .34, .44, .06, x, y - .22, e + .02); k.boite('lumineux', '#ffcf86', .26, .36, .03, x, y - .18, e + .045); k.boite('bois', M.boisF, .025, .36, .05, x, y - .18, e + .045); k.boite('bois', M.boisF, .26, .025, .05, x, y - .01, e + .045); k.boite('bois', M.boisC, .44, .05, .14, x, y - .27, e + .05); }
  k.tore('metal', M.or, .13, .035, 1.2, -.72, e - .02, { n: 16 }); k.tire(); return I; }
/* Escalier de bois qui tourne derrière la caisse, terrasse en fer à cheval au talon du manche */
export const TERRASSE = YC + LV * .47;
export function escalier(k) {
  const n = allege() ? 26 : 40, y0 = .45, y1 = TERRASSE - .12, at = i => { const t = i / n, a = mix(-.35, -PI + .12, t); return [cos(a) * mix(2.4, 1.95, t), mix(y0, y1, t), sin(a) * mix(1.75, 1.35, t) - .1, a]; };
  for (let i = 0; i <= n; i++) { const [x, y, z, a] = at(i); k.boite('bois', i % 2 ? M.bois : M.boisC, .72, .06, .3, x, y, z, -a); if (i % 3 === 0 && i < n - 1) { const q = 1.16; perche(k, M.boisF, [x * q, y, z * q], [x * q, y + .42, z * q], .018, .018, 'bois', 5); } if (i % 8 === 4) perche(k, M.boisF, [x, y, z], [x * .9, .3, z * .9], .05, .06, 'bois', 6); }
  const R = []; for (let i = 0; i <= n; i += 2) { const [x, y, z] = at(i); R.push([x * 1.16, y + .43, z * 1.16]); } k.tube('bois', M.boisF, R, .024, allege() ? 20 : 44, 5);
}
export function terrasse(k) {
  k.pousse(0, 0, 0, 0, 1); const Y = TERRASSE, ex = () => { const P = []; for (let i = 0; i <= 18; i++) { const a = PI + i / 18 * PI; P.push([cos(a) * 1.75, sin(a) * 1.55]); } return [...P.map(([x, z]) => [x, -z + .0]), [1.75, -.42], [.5, -.42], [.5, .22], [-.5, .22], [-.5, -.42], [-1.75, -.42]]; };
  k.add('planches', extrude('gt-terr', ex, .1), M.boisC, { y: Y, z: -.05, rx: -PI / 2 }); k.add('lisse', extrude('gt-terr2', () => ex().map(([x, y]) => [x * 1.03, y * 1.03]), .06), M.boisF, { y: Y - .08, z: -.05, rx: -PI / 2 });
  for (const v of [-1, 1]) for (const [x, z] of [[1.4, .3], [1.15, -.9]]) perche(k, M.boisF, [v * x, Y - .1, z], [v * x * .55, Y - 1.0, z * .5 - .1], .05, .05, 'bois', 6);
  const bord = []; for (let i = 0; i <= 16; i++) { const a = PI + i / 16 * PI; bord.push([cos(a) * 1.68, sin(a) * 1.48 - .05]); } const av = [[-1.68, .34], ...bord, [1.68, .34]], pot = (x, z) => perche(k, M.creme, [x, Y, z], [x, Y + .4, z], .02, .02, 'bois', 5); for (const [x, z] of av) pot(x, z); k.tube('bois', M.creme, av.map(([x, z]) => [x, Y + .41, z]), .028, 40, 5); for (const v of [-1, 1]) { k.boite('bois', M.creme, 1.15, .04, .04, v * 1.1, Y + .39, .34); k.boite('bois', M.creme, 1.15, .03, .03, v * 1.1, Y + .2, .34); for (const x of [.55, .85, 1.15, 1.42]) pot(v * x, .34); }
  /* deux parasols, une table, des visiteurs qui saluent */
  for (const [v, c, d] of [[-1, M.turq, M.creme], [1, M.or, M.rose]]) { perche(k, M.creme, [v * 1.1, Y, -.55], [v * 1.1, Y + 1.0, -.55], .022, .022, 'bois', 5); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = (i + 1) / 8 * TAU; k.add('tissu', geo([0, .22, 0, cos(b) * .62, 0, sin(b) * .62, cos(a) * .62, 0, sin(a) * .62]), i % 2 ? c : d, { x: v * 1.1, y: Y + .86, z: -.55 }); } k.cyl('bois', M.boisC, .22, .22, .03, 12, v * 1.1, Y + .26, -.55); perche(k, M.boisF, [v * 1.1, Y, -.55], [v * 1.1, Y + .27, -.55], .03, .02, 'bois', 5); }
  perso(k, -1.2, Y + .03, .05, .1, { s: .8, peau: 5, coiffe: 'chapeau', haut: '#fbf2e2', mg: [.17, .82, .06] }); perso(k, -.82, Y + .03, .08, -.1, { s: .62, peau: 5, chev: 3, coiffe: 'tresses', haut: '#ff62a8', robe: true, md: [-.14, .5, .12], mg: [.14, .5, .12] }); perso(k, 1.05, Y + .03, .06, .2, { s: .82, peau: 0, coiffe: 'long', chev: 4, haut: '#27b8bd', md: [-.12, .5, .14], mg: [.12, .5, .14] });
  k.tire();
}
/* Six cordes, pincées l'une après l'autre : chacune se gonfle en fuseau et s'apaise. Un seul maillage, mis à jour sur place */
export function cordes(k) {
  const T = TYPES.electrique, N = 22, C = 4, hm = (EP / 2 + .012) * LV + .06, ny = 6, S = [], P = [], I = []; for (let i = 0; i < ny; i++) S.push({ x0: xCorde(T, i, 0) * GROS * LV, x1: xCorde(T, i, 1) * GROS * LV, r: mix(.026, .013, i / 5) });
  const pos = new Float32Array(ny * (N + 1) * C * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length), a = coul('#fff1cc'); for (let i = 0; i < ny; i++) for (let j = 0; j <= N; j++) for (let q = 0; q < C; q++) { const v = (i * (N + 1) + j) * C + q, w = q / C * TAU + PI / 4; nor.set([cos(w), 0, sin(w)], v * 3); col.set([a.r * 1.1, a.g * 1.1, a.b * 1.1], v * 3); if (j < N) { const b = (i * (N + 1) + j) * C + (q + 1) % C; I.push(v, v + C, b, b, v + C, b + C); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(I); const o = new THREE.Mesh(g, mat('lisse')), G = new THREE.Group(); o.frustumCulled = false; o.castShadow = false; o.name = 'cordes'; o.userData.vif = true; k.pousse(0, YC, ZC, 0, 1, PENTE); k.M.at(-1).decompose(G.position, G.quaternion, G.scale); k.tire(); G.add(o); G.userData.vif = true;
  const maj = t => { for (let i = 0; i < ny; i++) { const s = S[i], d = ((t * .55 - i * .5) % 4.2 + 4.2) % 4.2, A = .085 * Math.exp(-d * .85) * min(1, d * 12) * sin(d * (13 + i * 1.6)); for (let j = 0; j <= N; j++) { const u = j / N, x = mix(s.x0, s.x1, u) + A * sin(PI * u), y = u * LV; for (let q = 0; q < C; q++) { const v = ((i * (N + 1) + j) * C + q) * 3; pos[v] = x + nor[v] * s.r; pos[v + 1] = y; pos[v + 2] = hm + nor[v + 2] * s.r; } } } g.attributes.position.needsUpdate = true; }; maj(0);
  return { groupe: G, maj, nombre: ny };
}
