/* Outils de l'île : ceux de « Villes et monuments », plus ce qui est propre au Nord : orgues de basalte, coques retournées, volutes de proue, habitants en cape. */
export * from '../villes_monuments/communs.js';
import { THREE, Kit, geo, coul, hasard, hach, mix, lisse, borne, fbm, bruit, barre, perche, tronc, gens, une, allege, memoireNord } from './base.js';
import { colonne, rocher } from '../../socle/index.js';
export { memoireNord };
const { PI, sin, cos, hypot, abs, max, min } = Math;
export const N = { bois: '#7d4e30', boisC: '#a8713f', boisF: '#54331f', boisR: '#8e4a2c', bard: '#6d4634', bard2: '#8a5a3c', basalte: '#7f8899', basalte2: '#525d78', granit: '#a4abb6', granit2: '#868fa0', neige: '#f2f6ff', bronze: '#c98a45', cuivre: '#d07a4a', cuivreV: '#5fae9c', or: '#ffc04d', feu: '#ff9a3c', sarcelle: '#1f8f93', ocre: '#dd8a32', bruyere: '#a86aa8', laine: '#efe4cf', cuir: '#8a5634', nuit: '#2d3553' };
export const ici = (k, [x, z, y, ry = 0], f, s = 1) => k.dans(x, y, z, ry, s, () => f(k));
/* Petites formes répétées : une touffe de brins (cœur sombre, pointes claires ; 70 triangles) et un caillou taillé (180), bien plus légers que ceux du socle */
const HOUPPE = i => { const r = hasard(i * 5 + 2), P = [], Nn = [], T = [], n = 27, v = (p, q, f) => { P.push(...p); Nn.push(...q); T.push(f); }; for (let j = 0; j < n; j++) { const y = (j + .5) / n, h = Math.sqrt(1 - y * y), a = j * 2.39996 + r(-.2, .2), d = [cos(a) * h, y * .92 + .08, sin(a) * h], l = r(.82, 1.15), w = .21, s = [-sin(a) * w, 0, cos(a) * w], u = [d[0] * .25, d[1] * .16, d[2] * .25], m = d.map((q, e) => q * l * .62 + (e === 1 ? .05 : 0)), t = d.map(q => q * l), A = m.map((q, e) => q - s[e]), B = m.map((q, e) => q + s[e]), N1 = [d[0] * .7, d[1] * .7 + .45, d[2] * .7]; v(u, N1, .42); v(B, N1, .85); v(A, N1, .85); v(A, N1, .85); v(B, N1, .85); v(t, N1, 1.25); }
  return { g: geo(P, Nn), T }; };
export function touffette(k, c, r, x, y, z, q = 0, sy = .8, bas = null) {
  const { g, T } = une('hp' + ((q | 0) % 3), () => HOUPPE((q | 0) % 3)), a = k.lots.feuille?.c.length || 0; k.add('feuille', g, c, { x, y: y - r * sy * .45, z, ry: q * 1.7, sx: r * 1.1, sy: r * sy * 1.35, sz: r * 1.1 }); const C = k.lots.feuille.c, o = bas && coul(bas);
  for (let j = 0; j < T.length; j++) for (let e = 0; e < 3; e++) { const i = a + j * 3 + e; if (o) C[i] = mix(o.toArray()[e], C[i], lisse(.5, 1.0, T[j])); C[i] *= T[j]; } return k;
}
export const caillou = (k, m, c, r, x, y, z, g = 1, t = {}) => { const q = (g | 0) % 5; return k.add(m, une('cai' + q, () => rocher(q + 1, allege() ? 2 : 2)), c, { ...t, x, y, z, ry: t.ry ?? g, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? .8), sz: r * (t.sz ?? 1) }); };
/* Rangée de colonnes de basalte : P = [[x, z, haut, bas, rayon], …], dessus enneigé ou non */
export function orgues(k, P, { neige = 0, c1 = N.basalte, c2 = N.basalte2, bloc = .55, graine = 3 } = {}) {
  const L = { p: [], n: [], c: [] }, r = hasard(graine), a = coul(c1), b = coul(c2), w = coul(N.neige), m = coul('#96a05a'), c = new THREE.Color();
  for (const [x, z, h, y, R] of P) { const id = r(); colonne(L, r, { x, z, haut: h, bas: y, rayon: R, bloc, cotes: r() < .7 ? 6 : 5, effile: 1.06, decale: .025, biseau: .045, simple: R < .2, teint: (yy, q, joint, dessus) => { c.copy(a).lerp(b, borne(.25 + .5 * (id - .3) + .3 * hach(q, id * 9))).multiplyScalar((.86 + .26 * hach(q, id * 31)) * (joint ? .66 : 1)); return dessus ? c.lerp(neige > id ? w : m, neige > id ? .95 : .4 * hach(id, 3)) : c; } }); }
  const d = k.lots.roche?.c.length || 0, va = k.varie; k.varie = 0; k.add('roche', geo(L.p, L.n), '#ffffff'); k.varie = va; const C = k.lots.roche.c; for (let i = 0; i < L.c.length; i++) C[d + i] = L.c[i]; return k;
}
/* Volute de proue : une pointe qui monte puis s'enroule vers l'intérieur. dir : sens (±1) le long de x */
export function volute(k, c, x, y, z, R, dir = 1, { r = .1, tours = 1.35, ry = 0, monte = 1.2, matiere = 'bois' } = {}) {
  k.pousse(x, y, z, ry); const P = [[-.55 * dir * R, -.75 * R, 0], [0, -.1 * R, 0]], n = 15, cx = -.62 * dir * R, cy = monte * R; for (let i = 0; i <= n; i++) { const t = i / n, a = -.25 + t * tours * 2 * PI, q = R * mix(.92, .16, t ** .8); P.push([cx + dir * cos(a) * q * (1 - .0), cy + sin(a) * q, 0]); }
  tronc(k, c, P, r, r * .34, { n: 34, cotes: 7, matiere }); const f = P.at(-1); k.boule('metal', N.bronze, r * .75, f[0], f[1], 0, { n: 8 }); return k.tire();
}
/* COQUE RETOURNÉE : le toit de la halle est un navire quille en l'air, bordé à clins. Axe le long de x, y = 0 à l'égout.
   L longueur, W demi-largeur, H hauteur, rel = relevé des bouts, clins = nombre de virures, neige = part enneigée (0..1) */
export function coque(k, { L, W, H, rel = .4, clins = 12, nu = 36, c = N.bard, c2 = N.bard2, neige = .35, ep = .05, graine = 1, quille = N.boisF, bout = 3.0 } = {}) {
  if (allege()) { nu = Math.round(nu * .55); clins = Math.round(clins * .65); } const A = coul(c), B = coul(c2), Bo = { P: [], N: [], C: [] }, Ne = { P: [], N: [], C: [] }, t = new THREE.Color();
  const pt = (u, s, e, v) => { const a = abs(u), w = W * (1 - a ** bout) ** .72, h = H * (1 + rel * a ** 3.2), b = H * (rel + .42) * a ** 5.5; return [u * L / 2, b + (h - b) * s, v * (w * (1 - s ** 1.5) + e * (.25 + .75 * min(1, w / W * 2)))]; };
  const quad = (S, a, b, d, e, col) => { const n = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(e[0] - a[0], e[1] - a[1], e[2] - a[2])); if (n.lengthSq() < 1e-12) n.set(d[0] - a[0], d[1] - a[1], d[2] - a[2]).cross(new THREE.Vector3(e[0] - a[0], e[1] - a[1], e[2] - a[2])); n.normalize(); for (const q of [a, b, d, a, d, e]) { S.P.push(...q); S.N.push(n.x, n.y, n.z); S.C.push(col.r, col.g, col.b); } };
  for (const v of [-1, 1]) for (let i = 0; i < clins; i++) for (let j = 0; j < nu; j++) {
    const s0 = i / clins, s1 = (i + 1) / clins, u0 = -1 + 2 * j / nu, u1 = u0 + 2 / nu, um = (u0 + u1) / 2, pl = Math.floor((um * L * .5 + 40 + (i % 3) * .55) / 1.65), id = hach(pl, i + graine * 7, v), S = Bo, sn = false;
    t.copy(A).lerp(B, id).multiplyScalar(.86 + .3 * hach(pl, i, 5)); const o = 0, a = pt(u0, s0, ep + o, v), b = pt(u1, s0, ep + o, v), d = pt(u1, s1, .012 + o, v), e = pt(u0, s1, .012 + o, v); v > 0 ? quad(S, a, b, d, e, t) : quad(S, b, a, e, d, t);
    const a2 = pt(u0, s0, -.02, v), b2 = pt(u1, s0, -.02, v); t.multiplyScalar(.5); v > 0 ? quad(Bo, a2, b2, b, a, t) : quad(Bo, b2, a2, a, b, t);
  }
  const NV = 5, bordN = (u, v) => borne(1 - neige * (v > 0 ? 1 : 1.3) * (1.05 + .9 * (fbm(u * L * .55 + graine * 3, v * 4) - .5)) - .07 * abs(sin(u * L * 2.1 + graine)) ** 3), nap = (u, r, v) => { const s = mix(bordN(u, v), 1, r / NV), q = pt(u, s, ep + (r ? .085 : .0) * min(1, (1 - abs(u)) * 9), v); return r === NV ? [q[0], q[1] + .09, 0] : q; };
  if (neige > 0) { t.set(N.neige); for (const v of [-1, 1]) for (let j = 0; j < nu * 2; j++) for (let r = 0; r < NV; r++) { const u0 = -.985 + 1.97 * j / nu / 2, u1 = u0 + 1.97 / nu / 2, q = [nap(u0, r, v), nap(u1, r, v), nap(u1, r + 1, v), nap(u0, r + 1, v)]; v > 0 ? quad(Ne, ...q, t) : quad(Ne, q[1], q[0], q[3], q[2], t); } }
  const verse = (m, S) => { if (!S.P.length) return; const d = k.lots[m]?.c.length || 0, va = k.varie; k.varie = 0; k.add(m, geo(S.P, S.N), '#ffffff'); k.varie = va; const C = k.lots[m].c; for (let i = 0; i < S.C.length; i++) C[d + i] = S.C[i]; }; verse('bois', Bo); verse('neige', Ne);
  const cr = Array.from({ length: 13 }, (_, i) => { const p = pt(-1 + i / 6, 1, 0, 1); return [p[0], p[1] + .02, 0]; }); k.tube('bois', quille, cr, .075 * Math.sqrt(W / 1.6), 40, 7);
  for (const v of [-1, 1]) { const eg = Array.from({ length: 15 }, (_, i) => pt(-1 + i / 7, 0, .02, v)); k.tube('bois', quille, eg, .055 * Math.sqrt(W / 1.6), 40, 6); }
  return { faite: u => pt(u, 1, 0, 1), rive: (u, s = 0, v = 1) => pt(u, s, 0, v) };
}
/* Habitant du Nord : tunique, cape de laine agrafée, col de fourrure, tresses ou barbe */
export function nordique(k, x, y, z, ry = 0, { s = 1.02, cape = null, barbe = false, tresse = false, bonnet = null, fourrure = '#cdb79a', ...o } = {}) {
  gens(k, x, y, z, ry, { s, long: true, ...o }); const cv = ['#2a1c18', '#5a3620', '#a8682c', '#6b4a34', '#d2a552', '#cfc8bf'][(o.ch ?? 0) % 6];
  k.dans(x, y, z, ry, s * (o.enfant ? .74 : 1), () => { const dy = o.assis ? -.18 : 0; k.pousse(0, dy, 0);
    if (cape) k.add('tissu', une('cape', () => { const P = [], C = 7, q = (i, j) => { const a = PI * (.62 + .76 * i / C) + PI / 2 + PI * 0, u = j / 4, r = mix(.09, .2, u) + .02 * sin(i * 2.6) * u; return [sin(a - PI / 2 + PI) * -r * .95, .6 - .5 * u, cos(a - PI / 2 + PI) * r * .8]; }; for (let i = 0; i < C; i++) for (let j = 0; j < 4; j++) { const A = q(i, j), B = q(i + 1, j), D = q(i + 1, j + 1), E = q(i, j + 1); P.push(...A, ...D, ...B, ...A, ...E, ...D); } return geo(P); }), cape);
    if (cape || o.col) k.tore('tissu', fourrure, .082, .034, 0, .59, -.006, { rx: PI / 2, n: 9 }); if (cape) k.boule('metal', N.or, .018, .055, .565, .085, { n: 5 });
    if (bonnet) { k.dome('tissu', bonnet, .118, 0, .725, -.012, { n: 10, sy: 1.15 }); k.tore('tissu', coul(bonnet).clone().multiplyScalar(.72), .104, .026, 0, .742, -.008, { rx: PI / 2, n: 11 }); k.boule('tissu', fourrure, .036, 0, .875, -.012, { n: 6 }); }
    if (barbe) { k.boule('lisse', cv, .062, 0, .655, .058, { n: 7, sy: 1.15, sz: .7 }); k.cone('lisse', cv, .04, .1, 6, 0, .545, .075, { rx: PI + .12 }); } if (tresse) for (const v of [-1, 1]) for (let i = 0; i < 4; i++) k.boule('lisse', cv, .026 - .003 * i, v * (.085 + .004 * i), .66 - .045 * i, .03 + .008 * i, { n: 5 }); k.tire(); });
}
/* Brasero de fer sur trépied : la flamme est lumineuse, l'animation est ajoutée par feux() */
export function brasero(k, x, y, z, s = 1) { k.dans(x, y, z, 0, s, () => { for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; barre(k, 'metal', '#3f4350', [cos(a) * .3, 0, sin(a) * .3], [cos(a) * .12, .55, sin(a) * .12], .05); } k.tour('metal', '#4a4d5a', [[.02, .45], [.18, .5], [.31, .62], [.36, .78], [.33, .78], [.27, .66]], 14); k.tore('metal', N.bronze, .35, .025, 0, .78, 0, { rx: PI / 2, n: 14 }); for (let i = 0; i < 5; i++) k.cyl('ecorce', '#5a3a28', .04, .05, .42, 5, cos(i * 1.3) * .1, .64, sin(i * 1.3) * .1, { rz: PI / 2.4, ry: i * 1.3 }); flamme(k, 0, .72, 0, .8); }); }
export function flamme(k, x, y, z, s = 1) { const e = k.eclat; k.eclat = 1.5; k.boule('lumineux', '#ff8a2a', .2 * s, x, y + .12 * s, z, { n: 8, sy: 1.15 }); k.cone('lumineux', '#ff9c34', .17 * s, .55 * s, 7, x, y + .14 * s, z, { rz: .08 }); k.cone('lumineux', '#ffc45a', .1 * s, .42 * s, 6, x + .09 * s, y + .1 * s, z + .05 * s, { rz: -.16 }); k.cone('lumineux', '#ffb044', .1 * s, .36 * s, 6, x - .1 * s, y + .1 * s, z - .02 * s, { rz: .22 }); k.eclat = e; }
/* Flocon à six branches : l'emblème de la province, dessiné pour elle */
export function flocon(k, m, c, R, x, y, z, e = .03, t = {}) { k.penche(x, y, z, t.rx || 0, t.ry || 0, t.rz || 0, () => { for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6, p = q => [cos(a) * R * q, sin(a) * R * q, 0]; barre(k, m, c, p(0), p(1), R * .11, e); for (const v of [-1, 1]) for (const q of [.45, .72]) { const b = a + v * 1.0, l = R * (q === .45 ? .34 : .22), A = p(q); barre(k, m, c, A, [A[0] + cos(b) * l, A[1] + sin(b) * l, 0], R * .085, e); } } k.cyl(m, c, R * .16, R * .16, e * 1.3, 6, 0, -e * .65, 0, { rx: PI / 2 }); }); }
