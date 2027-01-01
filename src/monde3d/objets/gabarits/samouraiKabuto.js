/* KABUTO (casque de samouraï) : bombe à côtes cerclées d'or et rangs de rivets, rosace au sommet, visière, grandes lames d'or fourchues (kuwagata)
   autour d'un soleil de laque, couvre-nuque (shikoro) en lames laquées lacées de soie, revers (fukigaeshi) ornés du mon du set, nœud de soie derrière.
   samouraiKabuto({ bombe, laque, or, clair, soie, orange, cotes, lames, cimier })
   Repère des coiffes : le bord du front sur y = 0 (tour de tête de rayon ≈ .5), la calotte vers +y, le visage vers +z ; le couvre-nuque descend vers y = -.46. */
import { Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { finesse, rgb, mele, fois, pas01, bruit3, vers } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { SAMOURAI as T, samouraiEtabli, samouraiPeau, samouraiLame, samouraiBord, samouraiMon, samouraiNoeud } from './samouraiOutils.js';

const TAU = Math.PI * 2;

export function samouraiKabuto(P = {}) {
  const o = { bombe: T.noir, laque: T.rouge, or: T.or, clair: T.clair, soie: T.soie, orange: T.orange, dedans: '#1a0c0c', cotes: 24, lames: 4, cimier: 1, ...P };
  const A = .545, B = .5, C = .585, Y0 = .03, N = o.cotes, E = samouraiEtabli(), k = new Kit(71); k.varie = .03;
  // --- bombe : a angle (0 = devant, + vers sa gauche), t de 0 (bord) à 1 (sommet), h décollement
  const dome = (a, t, h = 0) => { const f = t * Math.PI / 2, r = Math.cos(f) ** .8, s = Math.sin(f), x = Math.sin(a) * A * r, z = Math.cos(a) * C * r - .02 * s, y = Y0 + B * s, n = [x / A / A, (y - Y0) / B / B * .9, z / C / C], l = Math.hypot(...n) || 1; return [x + n[0] / l * h, y + n[1] / l * h, z + n[2] / l * h, n.map(q => q / l)]; };
  const KB = rgb(o.bombe), KD = rgb(o.dedans), SS = finesse(6) < 6 ? [0, .5, .8, .9] : [0, .3, .6, .8, .88, .94], US = []; for (let i = 0; i < N; i++) for (const s of SS) US.push((i + s) / N); US.push(1);
  E.nappe('email', US, finesse(18, 9), (u, t0) => { const q = u * N, s = q - Math.floor(q + 1e-6), t = t0 * .97, h = (.003 + .009 * s * s + .011 * Math.exp(-(((s - .88) / .05) ** 2))) * pas01(1, .8, t), p = dome((u + .5 / N) * TAU, t, h); return [p, mele(KB, fois(KB, 2.2), .1 + .5 * bruit3(p[0] * 6, p[1] * 6, p[2] * 6) * pas01(.2, .9, t))]; }, { boucle: true });
  E.nappe('drap', finesse(40), 8, (u, t) => [dome(u * TAU, t * .98, -.03), KD], { sens: -1, boucle: true });
  for (let i = 0; i < N; i++) { const a = (i + .88 + .5) / N * TAU; k.tube('or', o.or, Array.from({ length: 9 }, (_, j) => dome(a, .075 + .805 * j / 8, .0165 * pas01(1.02, .8, .075 + .805 * j / 8) + .001).slice(0, 3)), .0048, finesse(14, 7), 5); }
  for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) { const t = .13 + .135 * j, p = dome((i + .42 + .5) / N * TAU, t, .007); k.boule('bronze', o.clair, .0145 * (1 - .5 * t), p[0], p[1], p[2], { n: 8 }); }
  // quatre flèches d'or (shinodare) qui descendent du sommet
  for (let j = 0; j < 4; j++) { const a0 = j * TAU / 4, bas = .34, n = 14; E.nappe('or', n, finesse(6, 4), (u, v) => { const t = .95 - (.95 - bas) * u, w = .034 * Math.min(1, (1 - u) * 4.5) * (.75 + .5 * u), x = v * 2 - 1, r = Math.max(.05, Math.cos(t * Math.PI / 2) ** .8 * .56); return [dome(a0 + x * w / r, t, .016 + .011 * (1 - Math.abs(x) ** 1.6) * Math.min(1, (1 - u) * 6)), rgb(o.clair)]; });
    const p = dome(a0, .5, .03); k.boule('gemme', T.soleil, .014, p[0], p[1], p[2], { n: 8 }); }
  // rosace du sommet (tehen no kanamono)
  { const y = Y0 + B - .012, fleur = (R, n, c) => Array.from({ length: n * 10 }, (_, i) => { const a = i / (n * 10) * TAU, q = R * (.84 + .16 * Math.abs(Math.cos(a * n / 2)) ** .6) * c; return [Math.cos(a) * q, Math.sin(a) * q]; }); k.pousse(0, y, -.02, 0, 1, -Math.PI / 2);
    k.plaque('or', o.or, fleur(.135, 10, 1), .014, 0, 0, .006, { bord: .005 }); k.plaque('email', o.laque, fleur(.095, 10, 1), .012, 0, 0, .02, { bord: .004 }); k.plaque('or', o.clair, fleur(.068, 8, 1), .012, 0, 0, .032, { bord: .004 }); k.tore('or', o.or, .036, .013, 0, 0, .044, { n: 24 }); k.dome('or', o.clair, .03, 0, 0, .042, { rx: Math.PI / 2, n: 18 }); k.tire(); }
  // --- bandeau (koshimaki) : laque rouge entre deux cordes d'or, rivets
  const band = (a, y, h = 0) => [Math.sin(a) * (A + .014 + h), y, Math.cos(a) * (C + .014 + h)], KL = rgb(o.laque);
  E.nappe('email', finesse(72), [0, .1, .25, .75, .9, 1], (u, v) => [band(u * TAU, .065 - .125 * v, .008 * Math.sin(Math.PI * v) ** .4), KL], { sens: -1, boucle: true });
  E.nappe('drap', finesse(48), 1, (u, v) => [band(u * TAU, .065 - .125 * v, -.045), KD], { boucle: true });
  E.nappe('email', finesse(48), 1, (u, v) => [band(u * TAU, -.06, -.045 * v), fois(KL, .5)], { sens: -1, boucle: true });
  E.corde('or', o.or, Array.from({ length: 48 }, (_, i) => band(i / 48 * TAU, .07, .008)), .0125, { ferme: true, pas: .07, brins: 2 });
  for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * TAU, p = band(a, .005, .01); k.boule('or', o.clair, .012, ...p, { n: 10 }); }
  // --- visière (mabizashi) : laque rouge, ourlet d'or, trois clous
  const av = 1.0, vis = (u, v) => { const a = (u * 2 - 1) * av, l = .2 * Math.max(0, Math.cos(a * 1.42)) ** .62 * v, r = 1 + l / .56; return [Math.sin(a) * (A + .02) * r, .012 - .125 * v * (.45 + .55 * Math.cos(a)) - .03 * v * v, Math.cos(a) * (C + .02) * r]; };
  { const q = samouraiPeau(vis, 1); E.nappe('email', finesse(44), 6, (u, v) => [q(.002 + u * .996, v, -.008), KL], { sens: -1 }); E.nappe('email', finesse(44), 4, (u, v) => [q(.002 + u * .996, v, .008), fois(KL, .55)], {});
    k.tube('or', o.or, Array.from({ length: 41 }, (_, i) => vis(.01 + .98 * i / 40, 1)), .0125, finesse(80), 8);
    k.tube('or', o.clair, Array.from({ length: 33 }, (_, i) => q(.05 + .9 * i / 32, .8, -.0095).slice(0, 3)), .0042, finesse(64), 5);
    for (const u of [.22, .36, .64, .78]) { const p = q(u, .5, -.012), v = vers(p[3].map(x => -x)); k.pousse(p[0], p[1], p[2], v.ry, 1, v.rx); k.plaque('or', o.or, etoile(.03, .017, 8), .006, 0, 0, 0, { bord: .003 }); k.boule('or', o.clair, .0125, 0, 0, .006, { n: 10, sz: .7 }); k.tire(); } }
  // --- couvre-nuque (shikoro) : lames lacées, la dernière cousue de croix
  const nl = o.lames, HT = .43, ds = 1 / nl, ouv = s => 1.02 + .2 * s;
  const cone = (a, s, h) => { const q = Math.max(0, s), rx = .566 + .285 * q ** .92 + h, rz = .605 + .285 * q ** .92 + h; return [Math.sin(a) * rx, -.02 - HT * s - .03 * Math.cos(a) * q, Math.cos(a) * rz]; };
  for (let i = 0; i < nl; i++) { const S = (u, v) => { const s = (i - .28 + 1.28 * v) * ds, a0 = ouv(Math.max(0, s)), a = a0 + (TAU - 2 * a0) * u; return cone(a, s, -.012 + .03 * v); }, der = i === nl - 1, W = (.6 + .28 * (i + .5) * ds) * (TAU - 2 * ouv(i * ds));
    samouraiLame(E, S, { W, H: 1.28 * ds * .5, laque: der ? o.bombe : o.laque, soie: der ? null : o.soie, croix: der ? o.orange : null, vs: .66, sens: -1, filet: o.or, pas: .03 });
    for (const u of [.0015, .9985]) k.tube('or', o.or, samouraiBord(S, -1, [0, .25, .5, .75, 1].map(v => [u, v]), .004), .0095, 10, 6);
    if (der) k.tube('or', o.or, samouraiBord(S, -1, Array.from({ length: 41 }, (_, j) => [.002 + .996 * j / 40, 1]), .004), .011, finesse(90), 7); }
  // --- revers (fukigaeshi) : la première lame se retourne de chaque côté du visage ; fond de laque, ourlet d'or, mon
  for (const g of [1, -1]) {
    const a0 = ouv(0) + .03, e0 = cone(a0, .12, .006), nO = [Math.sin(a0), Math.cos(a0)], tF = [-Math.cos(a0), Math.sin(a0)], ch = [[0, 0]]; let psi = 0; const M = 24, L = .3;
    for (let i = 0; i < M; i++) { psi = 1.98 * pas01(0, .42, (i + .5) / M) - .25 * pas01(.5, 1, i / M); const q = ch.at(-1), d = L / M; ch.push([q[0] + d * (Math.cos(psi) * tF[0] + Math.sin(psi) * nO[0]), q[1] + d * (Math.cos(psi) * tF[1] + Math.sin(psi) * nO[1])]); }
    const S = (u, v) => { const l = 1 - .22 * v, q = Math.max(0, Math.min(.9999, u * l)) * M, i = Math.floor(q), t = q - i, x = ch[i][0] + (ch[i + 1][0] - ch[i][0]) * t, z = ch[i][1] + (ch[i + 1][1] - ch[i][1]) * t, arr = .05 * pas01(.55, 1, u) ** 2;
      return [g * (e0[0] + x + .05 * v * u), .035 - arr - (.3 - arr * 1.9) * v, e0[2] + z]; }, Q = samouraiPeau(S, -g);
    E.nappe('email', finesse(20), 8, (u, v) => { const p = Q(u, v, .007); return [p, mele(KL, fois(KL, .6), .5 * bruit3(p[0] * 9, p[1] * 9, p[2] * 9))]; }, { sens: -g }); E.nappe('email', finesse(20), 6, (u, v) => [Q(u, v, -.007), rgb(o.bombe)], { sens: g });
    const tour = []; for (let i = 0; i <= 12; i++) tour.push([i / 12, 0]); for (let i = 1; i <= 8; i++) tour.push([1, i / 8]); for (let i = 11; i >= 0; i--) tour.push([i / 12, 1]);
    k.tube('or', o.or, tour.map(([u, v]) => S(u, v)), .0125, finesse(70), 8);
    k.tube('or', o.clair, tour.map(([u, v]) => Q(.12 + .76 * u, .12 + .76 * v, .009).slice(0, 3)), .0038, finesse(60), 5);
    const p = Q(.56, .47, .016), v = vers(p[3]); k.pousse(p[0], p[1], p[2], v.ry, 1, v.rx); samouraiMon(k, .083, { or: o.or, clair: o.clair, soleil: T.soleil }); k.tire();
  }
  // --- cimier (maedate) : deux grandes lames d'or fourchues, un soleil de laque rouge sur sa gloire d'or
  if (o.cimier) { const s0 = o.cimier, O = [0, .09, C + .055], ch = [[.03, -.01], [.14, .03], [.3, .14], [.44, .34], [.52, .59], [.53, .83]], cat = t => { const q = Math.min(.9999, Math.max(0, t)) * (ch.length - 1), i = Math.floor(q), f = q - i, p = j => ch[Math.max(0, Math.min(ch.length - 1, j))], r = a => { const [A, B, C, D] = [p(i - 1)[a], p(i)[a], p(i + 1)[a], p(i + 2)[a]]; return .5 * (2 * B + (C - A) * f + (2 * A - 5 * B + 4 * C - D) * f * f + (3 * B - A - 3 * C + D) * f * f * f); }, v = [r(0), r(1)]; return t > 1 ? [v[0] + (ch.at(-1)[0] - ch.at(-2)[0]) * (t - 1) * 4, v[1] + (ch.at(-1)[1] - ch.at(-2)[1]) * (t - 1) * 4] : v; };
    for (const g of [1, -1]) for (const f of [1, -1]) E.nappe('or', finesse(34, 20), finesse(20, 12), (u, v) => {
      const x = v * 2 - 1, ax = Math.abs(x), t = u * (.97 + .05 * Math.exp(-(((ax - .62) / .3) ** 2)) - .085 * Math.exp(-((x / .2) ** 2)) - .02 * ax ** 6), a = cat(t), b = cat(t + .01), tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, w = .032 + .085 * pas01(.08, .95, t);
      const ep = .0035 + (.0045 * (1 - ax ** 2) + .007 * pas01(.68, .78, ax) * pas01(1, .9, ax) + .005 * Math.exp(-((x / .1) ** 2)) * pas01(.9, .7, u)) * Math.min(1, (1 - u) * 14), X = a[0] - ty / l * w * x, Y = a[1] + tx / l * w * x;
      return [[g * X * s0, O[1] + Y * s0 * .985, O[2] + f * ep - .16 * Y * Y + .02 + .1 * X * X], rgb(ax > .7 ? o.clair : o.or)]; }, { sens: -g * f });
    // socle ajouré, puis le disque
    k.pousse(O[0], O[1], O[2], 0, 1, -.1);
    const so = [[-.17, .0], [-.15, -.055], [-.07, -.075], [0, -.095], [.07, -.075], [.15, -.055], [.17, 0], [.1, .05], [0, .075], [-.1, .05]]; k.plaque('bronze', o.or, so, .014, 0, 0, .012, { bord: .005 }); k.tube('or', o.clair, so.map(([x, y]) => [x * .96, y * .93, .024]), .0045, 60, 5, true); for (const g of [1, -1]) { k.boule('or', o.clair, .012, g * .135, -.012, .024, { n: 10 }); k.boule('or', o.clair, .009, g * .1, -.04, .024, { n: 8 }); }
    k.plaque('or', o.clair, Array.from({ length: 96 }, (_, i) => { const a = i / 96 * TAU, q = .125 + (i % 6 === 0 ? .052 : i % 3 === 0 ? .03 : 0); return [Math.cos(a) * q, Math.sin(a) * q]; }), .012, 0, .125, .018, { bord: .003 }); k.cyl('or', o.or, .112, .118, .018, 48, 0, .116, .032, { rx: Math.PI / 2 }); k.tore('or', o.clair, .104, .0105, 0, .125, .044, { n: 44 }); k.dome('email', T.soleil, .096, 0, .125, .038, { rx: Math.PI / 2, sy: .16, n: 40 }); k.tire(); }
  // --- nœud de soie derrière (agemaki), à l'anneau de la bombe
  { const p = dome(Math.PI, .2, .02); k.tore('or', o.or, .028, .008, p[0], p[1], p[2] - .008, { n: 18 }); k.plaque('or', o.clair, etoile(.04, .024, 8), .01, p[0], p[1] + .03, p[2] + .004, { bord: .003 }); samouraiNoeud(E, k, { c: o.orange, s: 1.35, r: .012, glands: o.orange, or: o.or, pan: .2, pose: (x, y, z) => [-x, p[1] - .03 + y, p[2] - .03 - z - .5 * Math.max(0, -y - .03)] }); }
  const g = E.groupe(); g.add(monter(k)); return g;
}
