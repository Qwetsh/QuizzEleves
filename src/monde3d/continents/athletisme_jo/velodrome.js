/* VÉLODROME : anneau de bois relevé dans les virages (42°), lignes bleue, noire, rouge ; six pistards qui tournent corde à gauche. */
import { lisse, mix } from '../../socle/index.js';
import { sin, cos, PI, atan2, nappe, bandeOvale, ovale, courir, rect, trait, tige, pli, BLANC, BLANC2, GRIS, NUIT, JAUNE, ORANGE, ROUGE, BLEU, CYAN, VERT, PELOUSE, PELOUSE2, VIOLET, ROSE } from './communs.js';
import { sportif, troupe, velo } from './sportifs.js';
export const VELO = { x: -15.35, z: 5.65, y: .16, L: 1.25, r: .98, w: .95 };
const { L, r: R0, w: W } = VELO, PMAX = 42 * PI / 180, PMIN = 13 * PI / 180;
/* Tour de piste : N points, chacun avec sa pente ; v = 0 à la corde, 1 en haut */
const N = 72, base = i => { const D = 2 * L, C = PI * R0, T = 2 * D + 2 * C, [x, z, ry] = courir(L, R0, i / N * T), a = ry - PI / 2, nx = sin(ry - PI / 2 + PI) * -1, q = x > L ? 1 : x < -L ? 1 : 0; const dx = x > L ? (x - L) / R0 : x < -L ? (x + L) / R0 : 0, dz = Math.sqrt(Math.max(0, 1 - dx * dx)) * Math.sign(z); return { x, z, dx, dz, p: mix(PMIN, PMAX, lisse(.05, .85, Math.abs(dx))) }; };
export const TOUR = Array.from({ length: N + 1 }, (_, i) => base(i % N)), pos = (b, v) => { const d = v * W; return [b.x + b.dx * d * cos(b.p), .06 + d * sin(b.p), b.z + b.dz * d * cos(b.p)]; };
export function velodrome(k, F, ile) {
  const { x: X, y: Y, z: Z } = VELO, G = ile.groupe, ligne = v => TOUR.map(b => pos(b, v));
  k.dans(X, Y, Z, 0, 1, () => {
    nappe(k, 'lisse', '#e3b478', [ligne(0), ligne(.33)]); nappe(k, 'lisse', '#dcab6e', [ligne(.33), ligne(.66)]); nappe(k, 'lisse', '#e3b478', [ligne(.66), ligne(1)]);
    /* lames de bois, bande bleue de la corde, lignes de mesure (noire), des sprinteurs (rouge), des stayers (bleue) */
    const trL = (v, w, c, d = .006) => { const f = q => TOUR.map(b => { const p = pos(b, q); return [p[0] - b.dx * sin(b.p) * d, p[1] + cos(b.p) * d, p[2] - b.dz * sin(b.p) * d]; }); nappe(k, 'lisse', c, [f(v - w / 2), f(v + w / 2)]); }; for (let i = 1; i < 12; i++) trL(i / 12, .008, '#c49355', .003); nappe(k, 'lisse', '#4fa8dc', [TOUR.map(b => [b.x - b.dx * .17, .05, b.z - b.dz * .17]), ligne(0)]); trL(.09, .025, '#1f2030'); trL(.24, .025, ROUGE); trL(.56, .025, '#2468d8');
    for (const [i, c] of [[7, '#1f2030'], [43, ROUGE]]) { const a = TOUR[i], b = TOUR[i + 1], f = q => [0, .4, 1].map(v => { const p = pos(a, v), s = pos(b, v); return [mix(p[0], s[0], q), mix(p[1], s[1], q) + .012, mix(p[2], s[2], q)]; }); nappe(k, 'lisse', '#f4f2ea', [f(0), f(.6)]); nappe(k, 'lisse', c, [f(.2), f(.4)]); }
    /* rambarde, mur extérieur à panneaux, talus */
    const h = ligne(1), ext = TOUR.map(b => [b.x + b.dx * (W * cos(b.p) + .16), 0, b.z + b.dz * (W * cos(b.p) + .16)]), dehors = (x, y, z) => { const q = x > L ? x - L : x < -L ? x + L : 0; return [q, 0, z]; }, hautE = ext.map((p, i) => [p[0], h[i][1] + .05, p[2]]); nappe(k, 'lisse', BLANC, [h.map(p => [p[0], p[1] + .05, p[2]]), hautE]); nappe(k, 'lisse', BLANC, [hautE, ext.map(p => [p[0], -.6, p[2]])], dehors); nappe(k, 'lisse', BLANC, [h, h.map(p => [p[0], p[1] + .05, p[2]])], (x, y, z) => dehors(x, y, z).map(v => -v));
    for (let i = 0; i < N; i += 3) { const a = ext[i], b = ext[i + 2], y = hautE[i + 1][1], u = 1.006; if (y > .3) nappe(k, 'lisse', [CYAN, ORANGE, JAUNE, VERT, ROSE, BLEU][i / 3 % 6], [[[a[0] * u, y - .1, a[2] * u], [b[0] * u, y - .1, b[2] * u]], [[a[0] * u, .06, a[2] * u], [b[0] * u, .06, b[2] * u]]], dehors); }
    const hr = h.map((p, i) => [p[0] + TOUR[i].dx * .08, p[1] + .3, p[2] + TOUR[i].dz * .08]); pli(k, 'lisse', '#dfe3ec', hr, .016, 5); for (let i = 0; i < N; i += 3) tige(k, 'lisse', '#dfe3ec', [hr[i][0], hr[i][1] - .27, hr[i][2]], hr[i], .012, .012, 4);
    /* plateau central : bandes, stands des équipes, vélos rangés */
    const Q = TOUR.map(b => [b.x - b.dx * .16, .052, b.z - b.dz * .16]); nappe(k, 'lisse', '#d9d6ce', [Q.map(p => [p[0] * .0 + Math.max(-L, Math.min(L, p[0])), .052, 0]), Q]); k.boite('lisse', '#2f7fc4', 1.9, .012, .9, 0, .05, 0); k.boite('lisse', '#f4f2ea', .03, .014, .9, 0, .05, 0);
    for (const [x, c] of [[-.62, ORANGE], [.62, VERT]]) { for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl('lisse', '#dfe3ec', .014, .014, .52, 5, x + a * .26, .05, b * .2 - .1); k.cone('tissu', c, .42, .24, 4, x, .55, -.1, { ry: PI / 4 }); k.boite('lisse', BLANC, .4, .16, .16, x, .05, -.18); }
    for (let i = 0; i < 3; i++) k.dans(-.25 + i * .24, .06, .3, .25, .5, () => velo(k, [CYAN, ROSE, JAUNE][i])); k.dans(.75, .06, .28, -.5, .5, () => sportif(k, { maillot: NUIT, short: NUIT, pose: 'salut', style: 1 }));
    for (const a of [-1, 1]) { const x = a * (L + .2); F.mat(k, x, .05, 0, 1.55, .5, .32, a < 0 ? [ORANGE, '#f4f2ea'] : [CYAN, '#f4f2ea'], { motif: (u, w) => (u * 4 | 0) + (w * 3 | 0) }); }
  });
  const E = [[.1, BLEU, 0], [.12, BLEU, .045], [.11, BLEU, .09], [.1, ORANGE, .5], [.13, ORANGE, .545], [.36, VERT, .72]], peau = ['#f3cba6', '#7d4b30', '#e2a97c', '#b97a50', '#5c3826', '#eebd94'], T = troupe(G, k => { k.dans(0, 0, -.12, 0, 1, () => sportif(k, { pose: 'pedale', casque: true, balance: .35, tete: .75 })); const n = k.lots.lisse.p.length / 3; k.dans(0, 0, 0, 0, 1, () => velo(k, '#f4f2ea')); k.marques.push([n, k.lots.lisse.p.length / 3, 0, 0, 0, 0, 0]); }, E.map(([, m], i) => ({ maillot: m, short: NUIT, peau: peau[i], phase: i })), { vitesse: 8, mobile: true, graine: 19 });
  return t => { E.forEach(([v, , d], i) => { const u = (((t * .082 * (i === 5 ? .9 : 1) + d) % 1) + 1) % 1 * N, j = u | 0, f = u - j, vv = v + .05 * sin(t * .3 + i), a = pos(TOUR[j], vv), b = pos(TOUR[j + 1], vv), p = mix(TOUR[j].p, TOUR[j + 1].p, f), c = b[0] - a[0], e = b[2] - a[2]; T.placer(i, X + mix(a[0], b[0], f), Y + mix(a[1], b[1], f), Z + mix(a[2], b[2], f), atan2(c, e), 0, -p * .95, .56); }); T.pret(); };
}
