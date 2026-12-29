/* L'ÉCHANGE. La balle obéit à la pesanteur : chaque coup part du point d'impact, vise un point du terrain (ou un mur) atteint au temps d1, rebondit (elle garde e de sa vitesse verticale et f de l'horizontale) et arrive au point d'impact suivant au temps D.
   Les points d'impact ne sont donc pas inventés : ils se déduisent du coup précédent, et l'échange boucle sur lui-même. Le joueur, lui, court se placer pour que le centre de son tamis soit à cet endroit à cet instant.
   echange({ depart, coups: [{ j, vers: [x, z] | mur: [x, y, z], d1, D, genre }], g, r, y0 sol, e, f, murs, frein }) → { T, balle(t) → [x,y,z], vitesse(t), impacts: [{ t, j, c, genre }], rebonds: [{ t, p }] }
   arret: z (ou arretX: x) remplace D quand la balle revient d'un mur : le coup suivant a lieu à cet endroit.
   Volant : frein > 0 (résistance de l'air) et vers = [x, y, z] du prochain impact, sans rebond. */
import { THREE, sin, cos, abs, max, min, hypot, atan2, mix, lisse, borne, PI, TAU } from './base.js';
import { TAMIS } from './base.js';
const mod = (a, b) => ((a % b) + b) % b;
/* Vol d'une balle pendant D : liste d'arcs { t0, p, v, sur } */
function voler(p, v, D, { g, r, y0, e, f, murs }) {
  const L = []; let t = 0; p = [...p]; v = [...v];
  for (let n = 0; n < 9; n++) { let s = D - t, ev = null; const di = v[1] * v[1] + 2 * g * (p[1] - y0 - r); if (di >= 0) { const q = (v[1] + Math.sqrt(di)) / g; if (q > 1e-4 && q < s) { s = q; ev = 'sol'; } } for (const m of murs) { const w = v[m.i] * m.s; if (w <= 0) continue; const q = (m.a - m.s * r - p[m.i]) / v[m.i]; if (q > 1e-4 && q < s) { s = q; ev = m; } }
    L.push({ t0: t, p: [...p], v: [...v], ev }); p = [p[0] + v[0] * s, p[1] + v[1] * s - g * s * s / 2, p[2] + v[2] * s]; v = [v[0], v[1] - g * s, v[2]]; t += s; if (!ev) break; if (ev === 'sol') { p[1] = y0 + r; v = [v[0] * f, -v[1] * e, v[2] * f]; } else { v[ev.i] *= -(ev.e ?? .8); v[1] *= ev.f ?? .95; } }
  return { L, p, v };
}
/* Instant où la balle, après son rebond au sol, passe à z = a (squash : elle revient du mur) */
const arret = ({ L }, a, g, x = 2) => { const k = L.findIndex(q => q.ev === 'sol') + 1, s = L[k]; return s.t0 + max(.12, (a - s.p[x]) / (s.v[x] || 1e-6)); };
export function echange({ depart, coups, g = 5, r = .05, y0 = 0, e = .74, f = .74, murs = [], frein = 0 }) {
  const n = coups.length, C = coups.map((_, i) => i ? null : [...depart]), V = []; let vols = [];
  if (frein) coups.forEach((c, i) => { C[(i + 1) % n] = [...c.vers]; });
  for (let tour = 0; tour < (frein ? 1 : 16); tour++) for (let i = 0; i < n; i++) { const c = coups[i], p = C[i], o = { g, r, y0, e, f, murs };
    if (frein) { const D = c.D, q = c.vers, k = frein, a = (1 - Math.exp(-k * D)) / k, vt = g / k; V[i] = [(q[0] - p[0]) / a, (q[1] - p[1] + vt * D) / a - vt, (q[2] - p[2]) / a]; continue; }
    if (c.x !== undefined) c.mur[0] = p[0] + (c.x - p[0]) / 2.19; const b = c.mur || [c.vers[0], y0 + r, c.vers[1]], d = c.d1; V[i] = [(b[0] - p[0]) / d, (b[1] - p[1]) / d + g * d / 2, (b[2] - p[2]) / d]; if (c.arret !== undefined) c.D = arret(voler(p, V[i], 4, o), c.arret, o.g); if (c.arretX !== undefined) c.D = arret(voler(p, V[i], 4, o), c.arretX, o.g, 0); vols[i] = voler(p, V[i], c.D, o); C[(i + 1) % n] = vols[i].p;}
  const deb = []; let T = 0; for (const c of coups) { deb.push(T); T += c.D; } const quel = t => { t = mod(t, T); let i = n - 1; while (deb[i] > t + 1e-9) i--; return [i, t - deb[i]]; };
  const lire = t => { const [i, u] = quel(t), p = C[i], v = V[i]; if (frein) { const k = frein, q = Math.exp(-k * u), a = (1 - q) / k, vt = g / k; return [[p[0] + v[0] * a, p[1] + (v[1] + vt) * a - vt * u, p[2] + v[2] * a], [v[0] * q, (v[1] + vt) * q - vt, v[2] * q]]; } const L = vols[i].L; let j = L.length - 1; while (j && L[j].t0 > u) j--; const s = L[j], w = u - s.t0; return [[s.p[0] + s.v[0] * w, s.p[1] + s.v[1] * w - g * w * w / 2, s.p[2] + s.v[2] * w], [s.v[0], s.v[1] - g * w, s.v[2]]]; };
  return { T, balle: t => lire(t)[0], vitesse: t => lire(t)[1], impacts: coups.map((c, i) => ({ t: deb[i], j: c.j, c: C[i], genre: c.genre, v: V[i] })), rebonds: vols.flatMap((v, i) => v.L.slice(1).map((s, k) => ({ t: deb[i] + s.t0, p: s.p, sur: v.L[k].ev === 'sol' ? 'sol' : 'mur' }))) };
}
/* ---------- Gestes : clés [temps autour de l'impact, main droite, axe de la raquette, torsion, main gauche] ; repère du joueur, qui regarde le filet (+z), droite = -x ---------- */
const PRET = { m: [-.05, .52, .25], d: [.45, .75, .3], w: 0, g: [.06, .55, .27] };
const GESTES = {
  droit: (H, d) => [[-.62, PRET], [-.36, { m: [-.3, .62, -.12], d: [-.35, .55, -.75], w: -1.05, g: [.02, .56, .27] }], [-.13, { m: [-.37, max(.24, H[1] - .12), -.03], d: [-.7, -.32, -.62], w: -.8, g: [.12, .6, .24] }], [0, { m: H, d, w: -.12, g: [.2, .56, .1] }], [.14, { m: [-.06, .66, .36], d: [.35, .55, .75], w: .45, g: [.22, .56, .04] }], [.34, { m: [.17, .74, .18], d: [.55, .1, -.8], w: .75, g: [.2, .62, .1] }], [.72, PRET]],
  revers: (H, d) => [[-.62, PRET], [-.36, { m: [.22, .56, -.02], d: [.4, .5, -.76], w: 1.15, g: [.25, .6, -.06] }], [-.13, { m: [.3, max(.24, H[1] - .12), .02], d: [.7, -.3, -.6], w: .95, g: null }], [0, { m: H, d, w: .3, g: null }], [.14, { m: [.0, .62, .38], d: [-.3, .5, .8], w: -.3, g: null }], [.34, { m: [-.16, .74, .18], d: [-.55, .25, -.75], w: -.6, g: [.05, .6, .25] }], [.72, PRET]],
  smash: (H, d) => [[-.7, PRET], [-.4, { m: [-.26, .7, -.06], d: [.1, .85, -.4], w: -.75, g: [.1, .9, .16] }], [-.14, { m: [-.2, .74, -.1], d: [.25, -.65, -.7], w: -.4, g: [.12, .8, .2] }], [0, { m: H, d, w: .15, g: [.12, .5, .14] }], [.15, { m: [.05, .5, .34], d: [.35, -.55, .75], w: .55, g: [.14, .46, .08] }], [.34, { m: [.16, .34, .16], d: [.5, -.7, -.3], w: .6, g: [.16, .48, .05] }], [.75, PRET]]
};
const lerp3 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
/* Interpolation souple (Catmull-Rom à pas inégaux) d'une liste de clés */
function souple(K, t, lire) { const n = K.length; if (t <= K[0][0]) return lire(K[0][1]); if (t >= K[n - 1][0]) return lire(K[n - 1][1]); let i = 0; while (K[i + 1][0] < t) i++; const a = K[i][0], b = K[i + 1][0], h = b - a, u = (t - a) / h, A = lire(K[i][1]), B = lire(K[i + 1][1]), p = lire(K[max(0, i - 1)][1]), q = lire(K[min(n - 1, i + 2)][1]), da = b - (i ? K[i - 1][0] : a), db = (i + 2 < n ? K[i + 2][0] : b) - a, u2 = u * u, u3 = u2 * u; return A.map((x, j) => { const m0 = i ? (B[j] - p[j]) / da * h : 0, m1 = i + 2 < n ? (q[j] - x) / db * h : 0; return (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * B[j] + (u3 - u2) * m1; }); }
/* Le jeu de jambes et de bras d'un joueur j de l'échange E. o : { home: [x, z], face: angle (0 = +z, PI/2 = +x), s échelle, y0 sol, type raquette, cote: 'droit' | 'revers' forcé, fixe: 1 sans course }.
   rend pose(t) → { p: [x, y, z], ry, pose } */
export function jeu(E, j, { home, face, s = 1.1, y0 = 0, type = 'tennis', fixe = 0, haut = .86, gliss = 0, lat = .06 }) {
  const c = cos(face), n = sin(face), L = TAMIS[type] * 1, mond = (a, b) => [a * c + b * n, -a * n + b * c], loc = (x, z) => [x * c - z * n, x * n + z * c];
  const I = E.impacts.filter(i => i.j === j).map(i => { const h = (i.c[1] - y0) / s, q = loc(i.c[0] - home[0], i.c[2] - home[1])[0] / s, g = i.genre || (h > haut ? 'smash' : q <= lat ? 'droit' : 'revers'); let H, d; // H main, d axe : le centre du tamis tombe exactement sur la balle
    if (g === 'smash') { const y = min(.92, h - L * .9), dy = borne((h - y) / L, -.98, .98); H = [-.13, y, .16]; d = [-Math.sqrt(1 - dy * dy) * .35, dy, Math.sqrt(1 - dy * dy) * .94]; } else { const y = borne(h, .34, .68), dy = borne((h - y) / L, -.97, .97), k = Math.sqrt(1 - dy * dy), v = g === 'droit' ? -1 : 1; H = [v * (g === 'droit' ? .33 : .25), y, .2]; d = [v * k * .97, dy, k * .24]; }
    const C = [H[0] + d[0] * L, H[2] + d[2] * L], P = mond(C[0] * s, C[1] * s); return { t: i.t, g, P: [i.c[0] - P[0], i.c[2] - P[1]], K: GESTES[g](H, d), h }; }), T = E.T, m = I.length, ordre = E.impacts;
  const rel = (a, b) => mod(a - b, T); // temps écoulé de b à a
  const etapes = I.map((a, i) => { const b = I[(i + 1) % m], d = m === 1 ? T : rel(b.t, a.t) || T, autres = ordre.filter(o => o.j !== j && rel(o.t, a.t) < d).map(o => rel(o.t, a.t)), to = autres.length ? autres.at(-1) : d * .5, R = fixe ? lerp3([...a.P, 0], [...b.P, 0], .5) : [mix(a.P[0], home[0], .72), mix(a.P[1], home[1], .72)], l1 = hypot(R[0] - a.P[0], R[1] - a.P[1]), l2 = hypot(b.P[0] - R[0], b.P[1] - R[1]); return { a, b, d, to, R, l1, l2 }; });
  let cum = 0; for (const e of etapes) { e.cum = cum; cum += e.l1 + e.l2; } const S = .3 * s, tours = max(1, Math.round(cum / (2 * S))), foulee = max(.02, cum / tours / 2); // un nombre entier de foulées par boucle : les pieds se raccordent
  const ou = t => { let e = etapes[0], u = 0; for (const x of etapes) { u = rel(t, x.a.t); if (u < x.d) { e = x; break; } } const t1 = .16, t2 = max(t1 + .12, min(e.to + .04, e.d - .3)), k1 = lisse(t1, t2, u), t3 = max(t2, min(e.to + .1, e.d - .3)), k2 = lisse(t3, e.d - .07, u), A = lerp3([...e.a.P, 0], [...e.R, 0], k1), B = lerp3([...A], [...e.b.P, 0], k2); return { e, u, x: B[0], z: B[1], dist: e.cum + e.l1 * k1 + e.l2 * k2, saut: max(0, sin(borne((u - e.to + .12) / .26) * PI)) * (fixe ? 0 : 1) }; };
  return t => {
    const a = ou(t), b = ou(t + .03), z = ou(t - .03), vx = (b.x - z.x) / .06, vz = (b.z - z.z) / .06, vit = hypot(vx, vz) / s, { e, u } = a, A = lisse(.12, .7, vit), av = u < e.d / 2 ? u : u - e.d, q = av === u ? e.a : e.b, pres = lisse(.62, .3, abs(av)), dirL = vit > .01 ? loc(vx, vz).map(w => w / (vit * s)) : [0, 0], yaw = borne(dirL[0], -1, 1) * .6 * A * (1 - pres);
    const K = q.K, main = souple(K, av, w => w.m), ax = souple(K, av, w => w.d), tor = souple(K, av, w => [w.w])[0], la = hypot(...ax) || 1, D = ax.map(w => w / la), mg = souple(K, av, w => w.g || [w.m[0] + w.d[0] * .07, w.m[1] + w.d[1] * .07, w.m[2] + w.d[2] * .07 + .005]), cy = cos(-yaw), sy = sin(-yaw), rot = w => [w[0] * cy + w[2] * sy, w[1], -w[0] * sy + w[2] * cy]; // la course tourne le corps ; près de l'impact, il revient face au filet
    const bas = q.h < .42 ? (.42 - q.h) * lisse(.3, 0, abs(av)) : 0, sm = q.g === 'smash' ? lisse(.3, .02, abs(av)) : 0, h = .335 - .02 * A - bas * .35 - .025 * lisse(.5, .1, abs(av)) * (1 - sm) + .008 * sin(t * 7) * (1 - A), dl = rot([dirL[0], 0, dirL[1]]);
    const pied = (v, ph) => { const w = mod(a.dist / (2 * foulee) + ph, 1), so = foulee / s, of = w < .5 ? so / 2 - so * w * 2 : -so / 2 + so * lisse(.5, 1, w), le = w < .5 ? 0 : .1 * sin((w - .5) * TAU), g = q.g === 'revers' ? 1 : -1, pas = lisse(.4, .06, abs(av)), P = [v * .115 + (v !== g ? 0 : v * .05) * pas, 0, (v === g ? -.1 : .09) * pas * (gliss ? 1.7 : 1)]; return [mix(P[0], v * .06 + dl[0] * of, A), .045 + le * A + (v === g ? 0 : 0), mix(P[2], dl[2] * of, A), le * A * 6 * (dl[2] < 0 ? -.3 : 1) * .9, .25 * (1 - A)]; };
    const ba = E.balle(t), bl = loc(ba[0] - a.x, ba[2] - a.z), vise = rot([bl[0] / s, (ba[1] - y0) / s, bl[1] / s]), saut = (a.saut * .035 + sm * .05) * s;
    return { p: [a.x, y0 + saut, a.z], ry: face + yaw, u: av, pose: { h, pen: .16 + .08 * A + bas * 1.3 - sm * .16, vr: tor - yaw * .3, ro: 0, bx: 0, md: rot(main), mg: rot(mg), libre: 1, od: { d: rot(D), n: rot(Math.abs(D[2]) > .9 ? [1, 0, 0] : [0, 0, 1]) }, pd: pied(-1, 0), pg: pied(1, .5), vise } };
  };
}
/* Pose l'acteur au temps t */
export const jouer = (ac, J, t) => { const { p, ry, pose } = J(t); ac.g.position.set(...p); ac.g.rotation.y = ry; return ac.place(pose); };
