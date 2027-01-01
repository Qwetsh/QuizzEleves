/* CORSELET DU PHARAON : un corselet de plumes d'or et d'émail (motif « rishi » : rangs d'écailles de lapis, de turquoise et de cornaline cerclées d'or),
   un large collier ousekh en rangs de perles sur les épaules, une ceinture d'or à cartouche, un pagne de lin plissé (la shendyt) et son devanteau d'orfèvrerie.
   pharaonCorselet({ longueur, plis })   longueur : bas du pagne ; plis : nombre de plis du lin.
   Repère de torse.js : taille vers y = .25, épaules vers y = .85, poitrine vers +z. Sans manches : les bras du porteur restent nus. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, moins, rgb, mele, fois, pas01, finesse } from '../../menus/inventaire/sculpture.js';
import { piece } from '../matieres.js';
import { fusion, cadre } from '../garnitures.js';
import { corps, encolure } from './torse.js';
import { PHARAON, TAU, pierre, monterPharaon, nappe, suite, descend, rangPerles, goutte, cobra, ecaille } from './pharaonOutils.js';

/* écaille-plume : pointe arrondie vers -y, attache à l'origine ; l demi-largeur, h hauteur */
const plume = (l, h, n = 6) => { const p = [[-l, 0]]; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; p.push([-Math.cos(a) * l, -h * .5 - Math.sin(a) ** .85 * h * .5]); } p.push([l, 0]); return p; };

export function pharaonCorselet(P = {}) {
  const o = { longueur: -.4, plis: 46, ...PHARAON, ...P }, g = new THREE.Group(), k = new Kit(91); k.varie = .03;
  const OR = rgb(o.or), CL = rgb(o.orClair), OS = rgb(o.orSombre), LI = rgb(o.lin), LO = rgb(o.linOmbre);
  const buste = (x, y, z) => corps(x, y, z) - .026, YC = .26;                                   // YC : milieu de la ceinture
  // --- fond du corselet : étoffe lamée sombre, visible entre les écailles ---
  const fond = (x, y, z) => moins(Math.max(buste(x, y, z), .2 - y), encolure(x, y, z), .04);
  g.add(pierre('lame', sculpte(fond, [-.47, .18, -.32, .47, 1.04, .34], .025, { couleur: (x, y, z, nx, ny) => mele(OS, OR, .25 + .3 * Math.max(0, ny)), ombre: .6 })));
  // --- collier ousekh : rangs de perles, des épaules à la poitrine ---
  const NA = 96, LARG = a => .315 + .05 * Math.cos(a) ** 2, R0 = .172, lignes = [], M = 24;
  for (let i = 0; i < NA; i++) { const a = i / NA * TAU, p = [Math.sin(a) * R0, .95, .03 + Math.cos(a) * R0]; lignes.push(descend(buste, p, [Math.sin(a), -.85, Math.cos(a)], LARG(a) / M, M, .03)); }
  const sur = (t, w) => { const x = ((t % 1) + 1) % 1 * NA, i = Math.floor(x), f = x - i, y = Math.max(0, Math.min(1, w)) * M, j = Math.min(M - 1, Math.floor(y)), e = y - j, A = lignes[i % NA], B = lignes[(i + 1) % NA], m = (c, s) => (A[j][c][s] * (1 - e) + A[j + 1][c][s] * e) * (1 - f) + (B[j][c][s] * (1 - e) + B[j + 1][c][s] * e) * f; return [[m(0, 0), m(0, 1), m(0, 2)], [m(1, 0), m(1, 1), m(1, 2)]]; };
  const anneau = w => t => { const [q, n] = sur(t, w), [a] = sur(t - .004, w), [b] = sur(t + .004, w); return [q, b.map((v, i) => v - a[i]), n]; };
  const perim = w => { let s = 0, p = sur(0, w)[0]; for (let i = 1; i <= 60; i++) { const q = sur(i / 60, w)[0]; s += Math.hypot(...q.map((v, j) => v - p[j])); p = q; } return s; };
  g.add(piece('or', nappe((t, w) => sur(t, w)[0], suite(0, 1, finesse(96, 48)), suite(1, 0, finesse(12, 8)), () => mele(OS, OR, .35))));             // plaque d'or sous les perles
  const fil = (w, r, c = o.orClair, h = .004) => k.tube('or', c, suite(0, 1, 84).slice(0, 84).map(t => { const [q, n] = sur(t, w); return q.map((v, i) => v + n[i] * h); }), r, finesse(112, 80), 6, true);
  const rangs = [[.0, .155, [['emaux', o.turquoise]]], [.155, .33, [['lapis', o.lapis]]], [.33, .49, [['emaux', o.cornaline]]], [.49, .675, [['lapis', o.lapis], ['lapis', o.lapis], ['or', o.orClair]]]];
  for (const [w0, w1, cs] of rangs) { const w = (w0 + w1) / 2, n = Math.round(perim(w) / .0315 / cs.length) * cs.length; rangPerles(k, anneau(w), n, perim(w) / n * .47, (w1 - w0) * .5 * .33 - .0045, cs, .006); }
  fil(0, .017); for (const w of [.155, .33, .49]) fil(w, .0062); fil(.69, .0085);
  { // dernier rang : pétales de lotus en gouttes, bordés d'un fil d'or
    const n = Math.round(perim(.85) / .052), cs = [['lapis', o.lapis], ['emaux', o.turquoise], ['emaux', o.cornaline], ['emaux', o.turquoise]], nn = Math.round(n / 4) * 4, r = perim(.85) / nn * .44;
    for (let i = 0; i < nn; i++) { const [q, t, nr] = anneau(.715)((i + .5) / nn), [m, c] = cs[i % 4]; cadre(k, q, t, nr, .007); const e = k.M.at(-1).elements, haut = e[5] > 0 || Math.abs(e[5]) < 1e-6; k.pousse(0, 0, 0, 0, 1, 0, 0); goutte(k, 'or', o.orClair, r * 1.16, .088); goutte(k, m, c, r * .86, .074, 0, -.004, .009); k.tire(); k.tire(); }
    fil(1, .0095); }
  const bords = lignes.map(l => l.at(-1)[0]).map(q => [Math.atan2(q[0], q[2]), q[1]]), basCollier = a => { let m = 9, y = 0; for (const [b, h] of bords) { const d = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); if (d < m) { m = d; y = h; } } return y; };
  // --- écailles : rangs posés comme des tuiles, du bas vers le haut ---
  const L = .056, H = .125, N = 21, RANG = .067, email = ['lapis', 'emaux', 'lapis', 'emaux'], teintes = [o.lapis, o.turquoise, o.lapis, o.cornaline];
  const nb = finesse(11, 6), G1 = ecaille(plume(L, H, nb), .01, .005, .002), G2 = ecaille(plume(L * .74, H * .88, nb), .005, .004, .008), G3 = ecaille(plume(L * .27, H * .64, finesse(6, 4)), .004, .003, .003);
  for (let j = 0; j < 9; j++) { const y = YC + .1 + j * RANG;
    for (let i = 0; i < N; i++) { const a = (i + (j % 2) * .5) / N * TAU; if (y - .085 > basCollier(a)) continue;             // le reste est sous le collier
      const [q, n] = surface(buste, [Math.sin(a) * .9, y, Math.cos(a) * .9], [-Math.sin(a), 0, -Math.cos(a)]); if (Math.abs(q[1] - y) > .03 || n[1] > .6) continue;
      cadre(k, q, [Math.cos(a), 0, -Math.sin(a)], n, .006); k.pousse(0, .03, 0, 0, 1, -.13);
      const s = Math.hypot(q[0], q[2] * 1.3) / .36; k.add('or', G1, j % 2 ? o.or : o.orClair, { sx: s }); k.add(email[j % 4], G2, teintes[j % 4], { sx: s, z: .0105 }); k.add('or', G3, o.orClair, { sx: s, z: .0195 }); k.tire(); k.tire(); } }

  // --- pagne : lin plissé en deux pans croisés aux coins ronds, sur un tour de jupe plissé ---
  const r0 = y => .345 + .2 * Math.pow((YC + .03 - y), .9), bas = o.longueur;
  const tourJupe = (dr, np, prof) => (a, v) => { const y = YC + .02 + (bas - YC - .02) * v, t = a / TAU * np, f = t - Math.floor(t), pl = (f < .78 ? f / .78 : (1 - f) / .22) - .5, r = r0(Math.min(y, YC + .02)) + dr + prof * (.35 + .65 * v) * pl; return [Math.sin(a) * r, y, Math.cos(a) * r / 1.28]; };
  const plisse = (np, prof, C1, C2) => a => { const t = a / TAU * np, f = t - Math.floor(t); return mele(fois(C2, .82), C1, pas01(0, .4, f) * pas01(1.04, .8, f)); };
  const jupe = tourJupe(0, o.plis, .026), nu = o.plis * finesse(7, 5);
  g.add(pierre('lin', nappe(jupe, suite(0, TAU, nu), suite(1, 0, finesse(12, 6)), (a, v) => mele(plisse(o.plis, 0, LI, LO)(a), LO, .25 * (1 - v)))));
  g.add(pierre('envers', nappe((a, v) => { const q = tourJupe(-.02, 1, 0)(a, v); return q; }, suite(TAU, 0, finesse(48, 24)), suite(1, 0, 4), () => fois(LO, .35))));
  const ourlet = (f, c, r) => k.tube('or', c, f, r, finesse(140, 80), 6, true);
  ourlet(suite(0, TAU, 120).slice(0, 120).map(a => { const q = tourJupe(.004, 1, 0)(a, .985); return q; }), o.orClair, .0085);
  // pans croisés : chacun part d'une hanche et vient mourir au milieu, son bord bas remonte en rond
  for (const c of [1, -1]) {
    const pan = (u, v) => { // u : 0 à la hanche, 1 au milieu ; v : 0 à la ceinture, 1 au bord
      const a = c * (1.75 - 1.65 * u), fin = .95 - .62 * Math.pow(Math.max(0, (u - .3) / .7), 2.4), y = YC + .02 + (bas - YC - .02) * v * fin, np = 15, t = u * np + v * u * 1.5, f = t - Math.floor(t), pl = (f < .78 ? f / .78 : (1 - f) / .22) - .5;
      const r = r0(y) + .01 + .02 * v + (c > 0 ? .01 : 0) + .02 * (.3 + .7 * v) * pl; return [Math.sin(a) * r, y, Math.cos(a) * r / 1.28]; };
    const U = suite(0, 1, 15 * finesse(7, 5)), Vp = suite(0, 1, finesse(14, 7));
    g.add(pierre('lin', nappe(pan, U, c > 0 ? Vp : Vp.slice().reverse(), (u, v) => { const t = u * 15 + v * u * 1.5, f = t - Math.floor(t); return mele(fois(LO, .78), LI, pas01(0, .35, f) * pas01(1.04, .8, f)); })));
    k.tube('or', o.orClair, suite(0, 1, 40).map(u => pan(Math.round(u * 15 * 7) / 105 + .005, 1)).map(q => [q[0], q[1], q[2] + .004]), .0085, finesse(90, 45), 6);
  }

  // --- devanteau : un trapèze d'orfèvrerie, chevrons d'émail au milieu, raies de lapis et d'or sur les côtés, deux cobras au bas ---
  const DY = -.02, dev = (u, v) => { const w = .078 + .1 * v, y = YC - .03 + (bas + DY - YC + .03) * v; return [u * w, y, r0(y) / 1.28 + .064 - .05 * u * u + .045 * v]; };
  const bande = (u0, u1, v0, v1, m, C, h) => { const z = (u, v) => { const q = dev(u, v); return [q[0], q[1], q[2] + h]; }; g.add(pierre(m, nappe(z, suite(u0, u1, 4), suite(v1, v0, 2), () => C))); };
  const zones = { lame: [], lapis: [], emaux: [], or: [] }, poser = (m, f, U, V, C) => zones[m].push(nappe(f, U, V, () => C)), haut = h => (u, v) => { const q = dev(u, v); return [q[0], q[1], q[2] + h]; };
  poser('or', haut(0), suite(-1, 1, 10), suite(1, 0, 12), mele(OR, OS, .25)); poser('envers' in zones ? 'envers' : 'lame', haut(-.016), suite(1, -1, 10), suite(1, 0, 6), OS);
  const cols = [[o.lapis, 'lapis'], [o.turquoise, 'emaux'], [o.lapis, 'lapis'], [o.cornaline, 'emaux']], nc = 14;
  for (let i = 0; i < nc; i++) { const v0 = .05 + i * .064, v1 = v0 + .045, [c, m] = cols[i % 4]; // chevrons du panneau central
    for (const s of [1, -1]) { const f = (u, v) => { const q = dev(u, v + .045 * Math.abs(u) / .34); return [q[0], q[1], q[2] + .007]; }; poser(m, f, s > 0 ? suite(.02, .33, 3) : suite(-.33, -.02, 3), suite(v1, v0, 1), rgb(c)); } }
  for (const s of [1, -1]) for (const [a, b, c, m] of [[.42, .58, o.lapis, 'lapis'], [.64, .8, o.turquoise, 'emaux']]) for (let i = 0; i < 9; i++) { const v0 = .04 + i * .1, v1 = v0 + .088; poser(m, haut(.007), s > 0 ? suite(a, b, 2) : suite(-b, -a, 2), suite(v1, v0, 1), rgb((i + (m === 'emaux')) % 3 === 2 ? o.cornaline : c)); }
  for (const [m, l] of Object.entries(zones)) if (l.length) g.add(m === 'or' ? piece('or', fusion(l)) : pierre(m, fusion(l)));
  const cadreD = [...suite(0, 1, 10).map(v => dev(-1, v)), ...suite(-.8, .8, 6).map(u => dev(u, 1)), ...suite(1, 0, 10).map(v => dev(1, v))]; k.tube('or', o.orClair, cadreD, .0125, finesse(90, 45), 7);
  for (const s of [-.375, .375]) k.tube('or', o.orClair, suite(0, 1, 10).map(v => { const q = dev(s, v); return [q[0], q[1], q[2] + .005]; }), .0065, 30, 6);
  for (const s of [1, -1]) { const q = dev(s * .82, .93); k.pousse(q[0], q[1], q[2] + .012, 0); cobra(k, g, .34, { pas: .0042 }); k.tire(); }
  for (const u of suite(-.84, .84, 8)) { const q = dev(u, 1); goutte(k, 'lapis', o.lapis, .015, .05, q[0], q[1] - .012, q[2]); }

  // --- ceinture d'or : deux bords perlés, un rang d'émaux, le cartouche devant ---
  const taille = a => [Math.sin(a) * .402, YC, .006 + Math.cos(a) * .318];
  const cein = (a, v) => { const q = taille(a), b = .012 * (1 - v ** 4), l = Math.hypot(q[0], q[2]); return [q[0] * (1 + b / l), YC + v * .047, q[2] * (1 + b / l)]; };
  g.add(piece('or', nappe(cein, suite(0, TAU, finesse(96, 48)), suite(-1, 1, 8), () => mele(OR, CL, .2))));
  for (const v of [-1, 1]) k.tube('or', o.orClair, suite(0, TAU, 72).slice(0, 72).map(a => cein(a, v)), .0115, finesse(112, 72), 6, true);
  rangPerles(k, t => { const a = t * TAU, q = cein(a, 0); return [q, [Math.cos(a), 0, -Math.sin(a) / 1.28], [Math.sin(a), 0, Math.cos(a) * 1.28]]; }, 76, .0125, .027, [['lapis', o.lapis], ['lapis', o.lapis], ['emaux', o.turquoise], ['emaux', o.cornaline], ['emaux', o.turquoise]], .002);

  { // cartouche : ovale de lapis cerclé d'une corde d'or ; dedans, le disque solaire de cornaline et la croix de vie
    const q = cein(0, 0), ov = (a, b, n = 36) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, c = Math.cos(t), s = Math.sin(t); return [Math.sign(s) * Math.abs(s) ** .8 * a, Math.sign(c) * Math.abs(c) ** .8 * b]; });
    k.pousse(0, YC, q[2] + .02); k.plaque('or', o.or, ov(.078, .098), .022, 0, 0, 0, { bord: .005 }); k.tube('or', o.orClair, ov(.075, .095).map(([x, y]) => [x, y, .016]), .011, 72, 7, true); k.plaque('lapis', o.lapis, ov(.063, .083), .008, 0, 0, .014, { bord: .002 });
    k.dome('cornaline', o.cornaline, .021, 0, .047, .018, { rx: Math.PI / 2, sy: .6, n: 18 }); k.tore('or', o.orClair, .022, .0045, 0, .047, .02, { n: 24 });
    k.tore('or', o.orClair, .0165, .0055, 0, -.004, .024, { n: 20, sy: 1.25 }); k.boite('or', o.orClair, .011, .046, .009, 0, -.072, .024); k.boite('or', o.orClair, .048, .011, .009, 0, -.034, .024); k.tire(); }
  g.add(monterPharaon(k)); return g;
}
