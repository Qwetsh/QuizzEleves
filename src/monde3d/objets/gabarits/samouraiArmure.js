/* ARMURE LAQUÉE (tosei gusoku) : dō en lames laquées lacées de soie, plaque de poitrine au mon du set, grandes épaulières rectangulaires (sode),
   ceinture de soie nouée, jupe kusazuri en sept panneaux, manches d'étoffe bardées d'attelles laquées (kote).
   samouraiArmure({ laque, noir, or, clair, soie, orange, nuit, a (écart des bras) })
   Repère des armures (torse.js) : taille y = .25, épaules y = .85, poitrine vers +z ; les panneaux descendent vers y = -.42. */
import { Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { finesse, sculpte, surface, rgb, mele, fois, moins, pas01, bruit3, vers } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { corps, encolure, manche } from './torse.js';
import { SAMOURAI as T, samouraiEtabli, samouraiPeau, samouraiLame, samouraiBord, samouraiMon, samouraiNoeud } from './samouraiOutils.js';

const TAU = Math.PI * 2;
/* rayon du buste autour de l'axe, dans la direction a (0 = devant), relevé une fois */
const NA = 96, Y1 = -.05, PY = .025, NY = 42; let table = null;
function rayon(a, y) {
  if (!table) { table = new Float32Array(NA * NY); for (let i = 0; i < NA; i++) for (let j = 0; j < NY; j++) { const s = Math.sin(i / NA * TAU), c = Math.cos(i / NA * TAU), yy = Y1 + j * PY; let b = 0, h = .8; for (let n = 0; n < 16; n++) { const m = (b + h) / 2; if (corps(s * m, yy, c * m) < 0) b = m; else h = m; } table[i * NY + j] = b; } }
  const u = ((a / TAU) % 1 + 1) % 1 * NA, i = Math.floor(u), f = u - i, v = Math.max(0, Math.min(NY - 1.001, (y - Y1) / PY)), j = Math.floor(v), g = v - j, q = (p, r) => table[(p % NA) * NY + r];
  return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g;
}

export function samouraiArmure(P = {}) {
  const o = { laque: T.rouge, noir: T.noir, or: T.or, clair: T.clair, soie: T.soie, orange: T.orange, nuit: T.nuit, a: .62, ...P };
  const E = samouraiEtabli(), k = new Kit(72); k.varie = .03; const KN = rgb(o.nuit), KL = rgb(o.laque), KO = rgb(o.orange);
  const mur = (a, y, h) => { const r = rayon(a, y) + h; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  // --- dessous : étoffe bleu nuit qui ferme le buste, col croisé
  const dessous = (x, y, z) => Math.max(moins(corps(x, y, z) - .012, encolure(x, y, z), .03), .5 - y);
  const G = samouraiEtabli(), tissu = piece('tissu', sculpte(dessous, [-.5, .47, -.32, .5, 1.02, .34], .021, { couleur: (x, y, z, nx, ny) => mele(KN, fois(KN, 1.5), .5 * Math.max(0, ny)), ombre: .5 }));
  // --- dō : lames du tour (nakagawa), puis devant et dos (tateage)
  const H = .122, pasL = .096, lame = (y, a0, a1, h, op) => { const S = (u, v) => mur(a0 + (a1 - a0) * u, y - H * v, h - .008 + .024 * v); const boucle = a1 - a0 > 6.2, ym = y - H / 2, W = (a1 - a0) * (boucle ? .375 : .345) * (1 + (ym - .3) * .2); samouraiLame(E, S, { W, H, laque: o.laque, soie: o.soie, sens: -1, boucle, vs: .56, filet: o.or, parLacet: 2, ...op });
    if (!boucle) for (const u of [.001, .999]) k.tube('or', o.or, samouraiBord(S, -1, [0, .2, .4, .6, .8, 1].map(v => [u, v]), .004), .0095, 8, 5); return S; };
  for (let i = 0; i < 4; i++) lame(.285 + i * pasL, 0, TAU, .038);
  { const y = .285 + 3 * pasL; E.nappe('email', finesse(90), [0, .2, .5, .8, 1], (u, v) => [mur(u * TAU, y + .016 - .034 * v, .03 + .016 * Math.sin(Math.PI * v) ** .5), KL], { sens: -1, boucle: true }); for (const d of [.016, -.018]) k.tube('or', o.or, Array.from({ length: 64 }, (_, i) => mur(i / 64 * TAU, y + d, .042)), .0075, finesse(80), 5, true); }
  for (const c of [0, Math.PI]) for (const [i, w] of [[4, .86], [5, .76]]) lame(.285 + i * pasL, c - w, c + w, .036);
  // plaques du haut, pleines : poitrine (muna-ita) et dos (oshitsuke), bord roulé d'or
  for (const [c, w, y, h] of [[0, .69, .85, .118], [Math.PI, .78, .89, .155]]) { const S = (u, v) => { const x = u * 2 - 1; return mur(c + w * x, y - .035 * (1 - x * x) - .02 * x ** 4 - (h - .035 * (1 - x * x)) * v, .034 + .01 * v); };
    samouraiLame(E, S, { W: w * .62, H: h, laque: o.laque, soie: null, sens: -1, pas: .2, e: .008, mu: 24, mv: 2 }); const t = []; for (let i = 0; i <= 14; i++) t.push([i / 14, 0]); for (let i = 1; i <= 4; i++) t.push([1, i / 4]); for (let i = 13; i >= 0; i--) t.push([i / 14, 1]); for (let i = 3; i >= 1; i--) t.push([0, i / 4]); k.tube('or', o.or, samouraiBord(S, -1, t, .006), .011, finesse(64), 5, true);
    const Q = samouraiPeau(S, -1); for (const u of c ? [.12, .31, .5, .69, .88] : [.1, .24, .76, .9]) { const p = Q(u, .55, .012), v = vers(p[3]); k.pousse(p[0], p[1], p[2], v.ry, 1, v.rx); k.plaque('or', o.or, etoile(.021, .012, 8), .005, 0, 0, 0, { bord: .002 }); k.boule('or', o.clair, .008, 0, 0, .004, { n: 8 }); k.tire(); } }
  { const q = mur(0, .735, .062), p = mur(0, .755, .062), m = mur(0, .715, .062), n = [0, m[2] - p[2], .04], l = Math.hypot(...n), v = vers(n.map(x => x / l)); k.pousse(q[0], q[1], q[2] + .004, v.ry, 1, v.rx); samouraiMon(k, .098, { or: o.or, clair: o.clair }); k.tire(); }
  // bretelles (watagami) : laque sur les épaules, boutons et boucles de soie devant
  for (const s of [1, -1]) { const ch = []; { const L = []; for (let i = 0; i <= 60; i++) { const [q, n] = surface(dessous, [s * .235, 1.3, .24 - .48 * i / 60], [0, -1, 0]); if (q[1] > .64) L.push([q, n]); } for (let i = 0; i <= 16; i++) ch.push(L[Math.round(i / 16 * (L.length - 1))]); }
    const S = (u, v) => { const q = Math.max(0, Math.min(.9999, v)) * 16, i = Math.floor(q), f = q - i, [a, na] = ch[i], [b, nb] = ch[i + 1], x = (u * 2 - 1) * s, y = a[1] + (b[1] - a[1]) * f; return [a[0] + x * .056, y + .016 * (na[1] + (nb[1] - na[1]) * f) - .008 * x * x - .012 * x * s, a[2] + (b[2] - a[2]) * f + .016 * (na[2] + (nb[2] - na[2]) * f)]; };
    samouraiLame(E, S, { W: .11, H: .45, laque: o.noir, soie: null, sens: s, pas: .2, e: .009, mu: 6, mv: 9 });
    for (const u of [0, 1]) k.tube('or', o.or, samouraiBord(S, s, Array.from({ length: 13 }, (_, i) => [u, i / 12]), .004), .009, 20, 5);
    const q = mur(s * .62, .79, .06), t = samouraiPeau(S, s)(.5, .06, .012); E.corde('plume', o.orange, [[t[0], t[1], t[2]], [(t[0] + q[0]) / 2, (t[1] + q[1]) / 2, Math.max(t[2], q[2]) + .012], q], .011, { maille: 3 }); k.boule('or', o.clair, .019, q[0], q[1], q[2], { n: 12, sx: 1.5 }); k.boule('or', o.clair, .017, t[0], t[1], t[2], { n: 12 }); }
  // col : deux pans d'étoffe orangée croisés sous le cou
  { const tour = (r, dy) => Array.from({ length: 32 }, (_, i) => { const a = i / 32 * TAU, x = Math.sin(a) * r, z = .03 + Math.cos(a) * r, [q] = surface(dessous, [x, 1.3, z], [0, -1, 0]); return [x, Math.max(.84, q[1]) + dy, z]; });
    for (const [c, r0, r1, h] of [[o.orange, .234, .226, .034], [o.clair, .21, .203, .05]]) { const A = tour(r0, 0), K = rgb(c), pt = (u, v) => { const q = (u % 1) * 32, i = Math.floor(q), f = q - i, a = A[i], b = A[(i + 1) % 32], m = (r0 + (r1 - r0) * v) / r0, x = a[0] + (b[0] - a[0]) * f, z = a[2] + (b[2] - a[2]) * f - .03; return [x * m, a[1] + (b[1] - a[1]) * f - .012 + h * v, .03 + z * m]; };
      E.nappe('plume', finesse(48), 2, (u, v) => [pt(u, v), fois(K, .8 + .3 * v)], { sens: -1, boucle: true }); E.nappe('plume', finesse(48), 1, (u, v) => { const p = pt(u, v); return [[p[0] * .97, p[1], .03 + (p[2] - .03) * .97], fois(K, .6)]; }, { boucle: true }); k.tube('plume', c, Array.from({ length: 32 }, (_, i) => { const p = pt(i / 32, 1); return [p[0] * .985, p[1], .03 + (p[2] - .03) * .985]; }), .0065, finesse(48), 5, true); } }
  // --- jupe d'étoffe (haidate) plissée sous les panneaux, puis les kusazuri
  const ell = (a, y, h) => { const t = Math.max(0, .2 - y), rx = .372 + .36 * t + h, rz = .272 + .36 * t + h, r = 1 / Math.hypot(Math.sin(a) / rx, Math.cos(a) / rz); return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  for (const [h, sens, f] of [[-.03, -1, 1], [-.045, 1, .5]]) E.nappe('plume', finesse(112), 3, (u, v) => { const pli = Math.sin(u * TAU * 28); return [ell(u * TAU, .2 - .5 * v, h + .013 * pli * v), fois(KN, f * (.8 + .35 * pli))]; }, { sens, boucle: true });
  const NP = 7, HK = .116, pk = .098;
  for (let j = 0; j < NP; j++) { const c = j * TAU / NP;
    for (let i = 0; i < 4; i++) { const y = .085 - i * pk, w = .385 + .008 * i, S = (u, v) => ell(c + w * (u * 2 - 1), y - HK * v, .004 + .024 * v), der = i === 3;
      samouraiLame(E, S, { W: w * 2 * (.36 + .035 * i), H: HK, laque: der ? o.noir : o.laque, soie: der ? null : o.soie, croix: der ? o.orange : null, sens: -1, vs: .58, filet: o.or, rangsCroix: 2, parLacet: 2 });
      if (der) { const t = []; for (let q = 0; q <= 6; q++) t.push([0, q / 6]); for (let q = 1; q <= 8; q++) t.push([q / 8, 1]); for (let q = 5; q >= 0; q--) t.push([1, q / 6]); k.tube('or', o.or, samouraiBord(S, -1, t, .005), .009, finesse(28), 5); } }
    for (let q = 0; q < 6; q++) { const a = c + .3 * (q / 2.5 - 1); E.corde('plume', o.orange, [ell(a, .175, .04), ell(a, .12, .034), ell(a, .05, .012)], .0092, { maille: 2.5, brins: 2, lobe: 3 }); } }
  // --- ceinture de soie (uwa-obi) : trois plis, nœud et pans devant
  E.nappe('plume', finesse(80), 12, (u, v) => { const a = u * TAU, y = .232 - .078 * v, pl = Math.abs(Math.sin(v * Math.PI * 3 + .5 * Math.sin(a * 3))); return [mur(a, y, .052 + .02 * Math.sin(Math.PI * v) ** .5 + .009 * pl), fois(KO, .6 + .5 * pl)]; }, { sens: -1, boucle: true });
  { const q = mur(.0, .193, .085), nappe = (f, sens) => { E.nappe('plume', 12, 8, f(.005), { sens }); E.nappe('plume', 12, 8, f(-.005), { sens: -sens }); };
    for (const g of [1, -1]) { // coques bombées, un peu relevées, puis les pans
      for (const [f, sens] of [[1, -g], [-1, g]]) E.nappe('plume', 14, 14, (u, v) => { const x = .012 + .118 * u, w = (.016 + .038 * Math.sin(Math.PI * Math.min(1, u * .78)) ** .8) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - .8) / .2) ** 2)), c = v * 2 - 1, pl = Math.cos(c * 7) * (1 - u); return [[q[0] + g * x, q[1] + .004 + .03 * u + c * w, q[2] + .012 - .25 * x * x * 4 + f * (.006 + .026 * Math.sin(Math.PI * Math.min(1, u * 1.02)) * (1 - c * c)) + .004 * pl], fois(KO, (f > 0 ? 1 : .6) * (.78 + .3 * pl + .12 * u))]; }, { sens });
      nappe(h => (u, v) => { const x = g * (.012 + .075 * u + (v * 2 - 1) * (.018 + .014 * u)), pli = .005 * Math.sin(v * 12), y = -.01 - (.2 + .03 * v * g) * u; return [[q[0] + x, q[1] + y, ell(0, q[1] + y, .05)[2] + .012 + h + pli + .012 * Math.sin(u * 5)], fois(KO, u > .9 ? 1.5 : .85 + .25 * Math.sin(v * 12))]; }, g); }
    k.boule('plume', o.orange, .03, q[0], q[1], q[2] + .022, { n: 14, sx: .85, sy: 1.15, sz: .8 }); }
  // --- manches (kote) : étoffe bleu nuit, attelles laquées sur l'avant-bras, coudière d'or ; grandes épaulières (sode)
  const g = E.groupe(); const E2 = samouraiEtabli(); g.add(tissu);
  for (const s of [1, -1]) {
    const M = manche(s, { S: [.355, .83, -.01], a: o.a, av: .1, L: .64, r0: .128, r1: .088, plis: .7 }); (g.userData.manches ||= []).push({ ...M, r0: .135, r1: .066 });
    const coupe = (x, y, z) => Math.max(M.f(x, y, z), (M.t(x, y, z) - .985) * .64);
    g.add(piece('tissu', sculpte(coupe, [s > 0 ? .2 : -.84, .14, -.2, s > 0 ? .84 : -.2, .99, .24], .0195, { couleur: (x, y, z, nx, ny) => { const t = M.t(x, y, z); return mele(KN, fois(KN, t > .93 ? .6 : 1.6), .35 * Math.max(0, ny) + .3 * bruit3(x * 9, y * 9, z * 9)); }, ombre: .55 })));
    const D = M.D, O0 = [s * -D[1], s * D[0], 0], lo = Math.hypot(...O0), O = O0.map(q => q / lo), F = [D[1] * O[2] - D[2] * O[1], D[2] * O[0] - D[0] * O[2], D[0] * O[1] - D[1] * O[0]].map(q => q * s);   // D le long du bras, O vers l'extérieur, F vers l'avant
    const pt = (t, ou, f) => [0, 1, 2].map(i => M.P[i] + D[i] * t + O[i] * ou + F[i] * f), rM = t => .128 + (.088 - .128) * t / .64;
    // attelles de l'avant-bras, avec leurs attaches ; coudière
    for (let j = -3; j <= 3; j++) { const S = (u, v) => { const t = .365 + .215 * v, r = rM(t) + .008, a = j * .56 + (u * 2 - 1) * .24; return pt(t, Math.cos(a) * r, Math.sin(a) * r); }; samouraiLame(E2, S, { W: .044, H: .215, laque: o.laque, soie: null, sens: s, pas: .2, e: .008, mu: 6 }); for (const v of [.12, .88]) { const p = samouraiPeau(S, s)(.5, v, .009); k.boule('or', o.clair, .0085, p[0], p[1], p[2], { n: 6 }); } }
    { const A = Array.from({ length: 20 }, (_, i) => { const a = i / 20 * TAU; return pt(.627, Math.cos(a) * .09, Math.sin(a) * .09); }); k.tube('or', o.or, A, .0125, finesse(40), 7, true); }
    for (const t of [.42, .53]) E2.corde('plume', o.orange, Array.from({ length: 20 }, (_, i) => { const a = i / 20 * TAU, r = rM(t) + (Math.cos(a) > .4 ? .022 : .006); return pt(t, Math.cos(a) * r, Math.sin(a) * r); }), .0085, { ferme: true, maille: 2, lobe: 3, brins: 2 });
    { const p = pt(.3, rM(.3) + .004, 0), v = vers(O); k.pousse(p[0], p[1], p[2], v.ry, 1, v.rx); k.dome('email', o.laque, .058, 0, 0, 0, { rx: Math.PI / 2, sy: .45, n: 24 }); k.tore('or', o.or, .058, .009, 0, 0, .002, { n: 28 }); k.boule('or', o.clair, .014, 0, 0, .026, { n: 10 }); k.tire(); }
    // sode : plaque de tête pleine, cinq lames, la dernière cousue de croix
    const hs = .108, vs = .085, Rc = .34, demi = .232, off = .176, sode = (t, f, h) => { const b = f / Rc; return pt(t, off + h + .1 * Math.max(0, t) + Rc * (Math.cos(b) - 1), Rc * Math.sin(b)); };
    for (let i = 0; i < 6; i++) { const t0 = -.075 + i * vs, der = i === 5, tete = i === 0, S = (u, v) => sode(t0 + (tete ? .098 : hs) * v, (u * 2 - 1) * (demi + .004 * i), -.006 + .024 * v + (tete ? .02 * (1 - v) ** 3 : 0));
      samouraiLame(E2, S, { W: demi * 2, H: hs, laque: der ? o.noir : o.laque, soie: der || tete ? null : o.soie, croix: der ? o.orange : null, sens: s, vs: .56, filet: o.or, pas: tete ? .3 : .0275, mu: 10, rangsCroix: 1 });
      const t = tete ? [[0, 1], [0, .5], [0, 0], [.17, 0], [.33, 0], [.5, 0], [.67, 0], [.83, 0], [1, 0], [1, .5], [1, 1]] : der ? [[0, 0], [0, .5], [0, 1], [.17, 1], [.33, 1], [.5, 1], [.67, 1], [.83, 1], [1, 1], [1, .5], [1, 0]] : null;
      if (t) k.tube('or', o.or, samouraiBord(S, s, t, .005), .0115, finesse(36), 6); else for (const u of [0, 1]) k.tube('or', o.or, samouraiBord(S, s, [[u, 0], [u, .5], [u, 1]], .005), .0095, 4, 5);
      if (tete) for (const u of [.2, .5, .8]) { const p = samouraiPeau(S, s)(u, .52, .012), v = vers(p[3]); k.pousse(p[0], p[1], p[2], v.ry, 1, v.rx); k.plaque('or', o.or, etoile(.026, .015, 8), .006, 0, 0, 0, { bord: .003 }); k.boule('or', o.clair, .01, 0, 0, .006, { n: 10 }); k.tire(); } }
    { // cordons qui tiennent l'épaulière à la bretelle
      for (const f of [-.1, .1]) { const a = sode(-.06, f, .01), b = [s * .27, .985 - 1.1 * f * f, f * .9]; E2.corde('plume', o.orange, [b, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + .022, (a[2] + b[2]) / 2], a], .0105, { maille: 3 }); } }
  }
  // nœud de soie dans le dos (agemaki)
  { const p = mur(Math.PI, .74, .06); samouraiNoeud(E2, k, { c: o.orange, s: 1.5, r: .012, or: o.or, glands: o.orange, pan: .2, pose: (x, y, z) => { const w = mur(Math.PI, Math.max(.2, p[1] + y), .07); return [-x, p[1] + y, w[2] - z]; } }); }
  for (const q of [...E2.groupe().children]) g.add(q); g.add(monter(k)); return g;
}
