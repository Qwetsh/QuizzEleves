/* LORICA SEGMENTATA : la cuirasse articulée des légions (type de Corbridge). Six cerceaux d'acier autour du ventre, chacun débordant sur le suivant,
   fendus devant et lacés par des crochets de laiton ; plaques de poitrine et de col à charnières lobées et boucles ; six lames par épaule qui suivent
   le bras, rivetées sur leurs courroies ; dessous, la tunique de laine rouge (manches courtes, jupe à plis) ; au cou, le foulard focale noué ;
   à la taille, le cingulum à plaques ciselées et son tablier de lanières cloutées. Pas de ptéruges : c'est l'armure du soldat, non la cuirasse du général.
   legionSegmentata({ acier, acierSombre, laiton, laitonClair, rouge, rougeSombre, rougeClair, cuir, cuirClair, longueur: bas de la tunique })
   Bâtie sur le porteur invisible de torse.js ; les manches sont dans userData.manches. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, uni, moins, inter, os2, pas01, mele, fois, bruit3, finesse } from '../../menus/inventaire/sculpture.js';
import { corps, encolure, manche } from './torse.js';
import { couture } from '../garnitures.js';
import { LEGION, TAU, tenir, teintes, legionRosette, legionCharniere, legionBoucle, legionNappe, legionFondre, legionPiece as piece, legionMonter as monter } from './legionOutils.js';

const Y0 = .085, N = 6, H = .088, YP = .575;          // bas des cerceaux, leur nombre, leur hauteur ; bas des plaques de poitrine
const OX = .345, OY = .835, RE = .182, AB = .42, FI = Math.PI / 2 - AB, SX = Math.sin(AB), CX = Math.cos(AB);   // épaule : centre, rayon, angle du bras
const ZE = -.01, PL = .1, S0 = -.175;                 // lames d'épaule : largeur, départ vers le cou

export function legionSegmentata(P = {}) {
  const o = { ...LEGION, longueur: -.37, ...P }, T = teintes(o), g = new THREE.Group();
  const acier = (x, y, z, ny) => { const c = mele(T.acier, T.acierSombre, .08 + .38 * bruit3(x * 5, y * 5, z * 5) + .2 * pas01(.64, .8, bruit3(x * 21, y * 21, z * 21))); return mele(c, fois(T.acier, 1.25), .35 * Math.max(0, ny)); };
  /* ---- plaques de poitrine et de col : pleines jusqu'à l'âme de cuir, le bas débordant sur les cerceaux ---- */
  const nu = (x, y, z) => corps(x, y, z) - .03, yp = x => YP + .05 * x * x, HP = H * 1.22;
  const tole = (e, c0, d2) => inter(e - c0 - .0085, d2, .011);
  const colX = (x, y) => Math.abs(x) - .185 - .3 * (y - .7);                                        // la charnière de col, oblique
  const plastron = (x, y, z) => {
    const e = nu(x, y, z), c = colX(x, y); let d = Math.min(tole(e, .046, Math.max(c + .0065, yp(x) - y)), tole(e, .039, Math.max(.0055 - c, yp(x) + .018 - y)));
    d = Math.max(d, .0095 - Math.abs(x));                                                          // fendues devant et dans le dos
    d = Math.min(d, e - .002);
    d = moins(d, encolure(x, y - .02, z) - .014, .02);
    for (const s of [1, -1]) d = moins(d, Math.hypot(x - s * .56, (y - .7) * .8, z * .9) - .155, .04);
    return Math.max(d, .545 - y);
  };
  g.add(piece('acierFin', sculpte(plastron, [-.5, .53, -.36, .5, 1.06, .38], .0143, { ombre: .7, couleur: (x, y, z, nx, ny) => nu(x, y, z) < .007 || ny < -.8 ? fois(T.cuirSombre, .7) : acier(x, y, z, ny) })));

  /* ---- cerceaux : chaque demi-lame va de la fente de devant à celle du dos ; elle glisse sous la suivante, son bord du bas est roulé ---- */
  const surNu = (a, y) => surface(nu, [Math.sin(a) * .7, y, Math.cos(a) * .7], [-Math.sin(a), 0, -Math.cos(a)]);
  const PROFIL = [[.0, .002], [-.02, .014], [-.035, .024], [-.02, .0335], [.04, .0365], [.1, .035], [.3, .0305], [.55, .026], [.76, .0215], [.86, .019], [1, .016]];   // [part de la hauteur, décollement]
  const lames = [], na = finesse(46), colonnes = [0, .004, .012, ...Array.from({ length: na - 1 }, (_, i) => .012 + .976 * (i + 1) / na), .988, .996, 1];
  for (let j = 0; j < N; j++) for (const s of [1, -1]) lames.push(legionNappe(colonnes, PROFIL.map((_, i) => i), (u, i) => {
    const [t, e] = PROFIL[i], y = Math.max(Y0, Y0 + H * j + t * HP), f = .03, aa = s * (f + (Math.PI - 2 * f) * u), [q, n] = surNu(aa, y), h = u === 0 || u === 1 ? 0 : u < .01 || u > .99 ? e - .005 : e;
    return [[q[0] + n[0] * h, y, q[2] + n[2] * h], fois(acier(q[0], y, q[2], .1), (1 - .62 * pas01(.66, .84, t)) * (i < 2 ? .4 : 1) * (u < .01 || u > .99 ? .6 : 1))]; }, { sens: s }));
  lames.push(legionNappe(2, 8, (u, v) => { const [q, n] = surNu((u - .5) * .16, Y0 + .54 * v); return [q.map((w, i) => w + n[i] * .006), fois(T.cuirSombre, .6)]; }), legionNappe(2, 8, (u, v) => { const [q, n] = surNu(Math.PI + (u - .5) * .16, Y0 + .54 * v); return [q.map((w, i) => w + n[i] * .006), fois(T.cuirSombre, .6)]; }));   // l'âme de cuir, au fond des fentes
  g.add(piece('acierFin', legionFondre(lames)));

  /* ---- lames d'épaule : s court du cou vers le bras, par-dessus l'épaule ; chaque lame déborde sur la suivante ---- */
  const epaule = (x, y, z) => { // distance à l'épaule nue
    const X = Math.abs(x) - OX, Y = y - OY, Z = z - ZE, t = X * SX - Y * CX;
    if (X < 0 && Y > -.2) { let d = Math.hypot(Y + .1 * X, Z) - RE; return d + (uni(d, nu(x, y, z) - .06, .07) - d) * pas01(.0, -.07, X); }   // près du cou, la lame s'étale sur la poitrine et le dos
    return t < 0 ? Math.hypot(X, Y, Z) - RE : Math.hypot(X * CX + Y * SX, Z) - RE + .06 * t; };
  const NL = 6, LP = PL * 1.2, surE = (s, sm, b, h) => { // point de la lame à l'abscisse sm, à l'angle b autour de l'épaule (0 = le dessus), à h de l'épaule nue
    const f = Math.min(FI, Math.max(0, sm / RE)), t = Math.max(0, sm - FI * RE), c = [OX + Math.min(0, sm) + t * SX, OY - t * CX], n0 = [Math.sin(f) * Math.cos(b), Math.cos(f) * Math.cos(b), Math.sin(b)];
    const [q, n] = surface(epaule, [s * (c[0] + n0[0] * .34), c[1] + n0[1] * .34, ZE + n0[2] * .34], [-s * n0[0], -n0[1], -n0[2]], .6); return [q.map((v, i) => v + n[i] * h), n]; };
  const PROFIL2 = [[0, .009], [.14, .012], [.24, .0145], [.45, .0195], [.7, .026], [.9, .031], [.965, .032], [1.02, .0285], [1.035, .019], [1.02, .008], [1.0, -.004]];
  const ep = [], nb = finesse(30), cols = [0, .012, .03, ...Array.from({ length: nb - 1 }, (_, i) => .03 + .94 * (i + 1) / nb), .97, .988, 1];
  for (const s of [1, -1]) { for (let j = 0; j < NL; j++) ep.push(legionNappe(cols, PROFIL2.map((_, i) => i), (u, i) => {
    const [t, e] = PROFIL2[i], sm = S0 + PL * j + LP * t, bm = 1.74 + .2 * pas01(.06, -.07, sm) - .05 * (2 * Math.min(1, t) - 1) ** 2, [q, n] = surE(s, sm, (2 * u - 1) * bm, u === 0 || u === 1 ? -.004 : !j && i < 2 ? (i ? e - .004 : -.008) : u < .02 || u > .98 ? e - .006 : e);
    return [q, fois(acier(q[0], q[1], q[2], n[1]), (1 - .62 * (j ? pas01(.34, .16, t) : 0)) * (i > 8 ? .35 : 1))]; }, { sens: s }));
    ep.push(legionNappe(finesse(20), finesse(10), (u, v) => { const sm = S0 + (NL * PL + .018) * v, [q] = surE(s, sm, (2 * u - 1) * (1.72 + .2 * pas01(.06, -.07, sm)), -.008); return [q, fois(T.acierSombre, .4)]; }, { sens: -s })); }   // le dedans, sombre
  g.add(piece('acierFin', legionFondre(ep)));

  /* ---- tunique de laine : manches courtes et jupe à plis ---- */
  const laine = (x, y, z, ny) => mele(mele(T.rougeSombre, T.rouge, .45 + .6 * bruit3(x * 6, y * 5, z * 6)), T.rougeClair, .18 * Math.max(0, ny));
  for (const s of [1, -1]) { const M = manche(s, { S: [OX + .01, .8, ZE], a: AB, av: .1, L: .46, r0: .135, r1: .152, plis: 0 }); (g.userData.manches ||= []).push({ ...M, r0: .17, r1: .18 });
    const D = new THREE.Vector3(...M.D), V = new THREE.Vector3(0, 0, 1).addScaledVector(D, -D.z).normalize(), U = new THREE.Vector3().crossVectors(V, D), vs = [.1, .25, .36, .46, .56, .66, .75, .83, .9, .95, .985, 1, .995, .97, .93, .9, .89];
    g.add(piece('laine', legionNappe(44, vs.map((_, i) => i), (u, i) => { const t = vs[i], dans = i > 11, a = u * TAU, pl = .011 * Math.sin(a * 5 + 3 * t + s) * pas01(.3, 1, t) + .006 * Math.sin(a * 11 - 4 * t) * pas01(.5, 1, t) + .006 * Math.sin(t * 24 + 2 * Math.sin(a + s)), r = i > 15 ? .03 : .142 + .026 * t + pl * .8 - (dans ? .015 : i === 11 ? .006 : 0);   // le dernier rang ferme le fond : le bras coupé net au coude ne se voit pas
     
      const q = [0, 1, 2].map(k => M.P[k] + D.getComponent(k) * t * M.L + (Math.cos(a) * U.getComponent(k) + Math.sin(a) * V.getComponent(k)) * r); return [q, dans ? fois(T.rougeSombre, .8) : fois(laine(...q, 0), (1 - .5 * Math.exp(-(((t - .9) / .02) ** 2))) * (1 + 14 * Math.min(0, pl)))]; }, { ferme: true }))); }
  const rj = y => .315 + .27 * Math.max(0, .12 - y), plis = (a, y) => (.024 * Math.sin(a * 13 + 1.6 * Math.sin(a * 3)) + .008 * Math.sin(a * 29 + 2)) * pas01(.12, -.3, y);
  { const ys = [Y0 + .05, .07, .02, -.03, -.08, -.13, -.18, -.23, -.28, -.32, -.345, -.362, -.37, -.368, -.35, -.3, -.2, -.05].map(y => y > -.3 ? y : y * o.longueur / -.37);
    g.add(piece('laine', legionNappe(finesse(190), ys.map((_, i) => i), (u, i) => { const a = u * TAU, dans = i > 12, pl = plis(a, ys[i]), y = ys[i] + .012 * Math.sin(a * 13 + 1.6 * Math.sin(a * 3)) * pas01(-.25, -.37, ys[i]), r = rj(ys[i]) + pl + (dans ? -.013 : i === 12 ? 0 : .012), q = [Math.sin(a) * r, y, Math.cos(a) * r / 1.28];
      return [q, dans ? fois(T.rougeSombre, .7) : mele(fois(laine(...q, 0), 1 - .45 * pas01(.02, Y0, y)), T.rougeSombre, .6 * pas01(.25, -.95, pl / .03))]; }, { ferme: true, sens: -1 }))); }

  /* ---- focale : foulard de laine tourné deux fois autour du cou, noué devant ---- */
  const tourF = (x, y, z) => { const a = Math.atan2(x, z - .02), r = Math.hypot(x, (z - .02) * 1.02), yc = .985 - .06 * Math.cos(a) + .01 * Math.sin(a * 2 + .6), u = Math.atan2(y - yc, r - .178); return (Math.hypot(r - .178, (y - yc) * .8) - .052 - .0125 * Math.sin(u * 3 + a * 4 + 2.5 * bruit3(x * 8, y * 8, z * 8))) * .85; };
  const noeud = (x, y, z) => os2(x, y, z, [-.03, .87, .262], [.03, .884, .262], .038, .034) - .006 * Math.sin(x * 120 + y * 70);
  g.add(piece('laine', sculpte((x, y, z) => uni(tourF(x, y, z), noeud(x, y, z), .02), [-.27, .8, -.24, .27, 1.1, .38], .0136, { ombre: .75, couleur: (x, y, z, nx, ny) => mele(mele(T.rougeSombre, T.rouge, .6 + .5 * bruit3(x * 9, y * 9, z * 9)), T.rougeClair, .1 + .45 * Math.max(0, ny)) })));
  for (const [s, x1, y1] of [[-1, -.088, .645], [1, .07, .605]]) { const tr = [...Array.from({ length: 9 }, (_, i) => [i / 4 - 1, 1]), ...Array.from({ length: 5 }, (_, i) => [1 - i / 2, -1])];   // les deux pans, qui tombent sur la cuirasse
    g.add(piece('laine', legionNappe([...tr.map((_, i) => i), tr.length], 14, (i, t) => { const [w, f] = tr[i % tr.length], y = .872 + (y1 - .872 + .045 * w * s) * t, x = s * .014 + (x1 - s * .014) * t + w * (.02 + .034 * t), [q, n] = surface((x, y, z) => nu(x, y, z) - .0545, [x, y, .6], [0, 0, -1]);
      const pli = .011 * Math.sin(w * 4.2 + 2.2 * t + s), h = f > 0 ? .024 + .016 * (1 - t) ** 2 + pli + .004 * Math.cos(w * Math.PI) : .004, c = mele(mele(T.rouge, T.rougeClair, .3), T.rougeSombre, .75 * pas01(.004, -.011, pli) + .35 * pas01(.12, 0, t));
      return [[q[0], q[1], q[2] + h / Math.max(.6, n[2])], f > 0 ? c : T.rougeSombre]; }, { ferme: true, sens: -1 }))); }

  /* ---- quincaillerie ---- */
  const k = new Kit(173); k.varie = .035;
  const lisse = (x, y, z) => nu(x, y, z) - (y > YP ? .0545 : .034), devant = (x, y, sz = 1) => surface(lisse, [x, y, sz * .8], [0, 0, -sz]), tour = (a, y) => surface(lisse, [Math.sin(a) * .9, y, Math.cos(a) * .9], [-Math.sin(a), 0, -Math.cos(a)]);
  for (let i = 0; i < N; i++) {
    const y = Y0 + H * (i + .42); if (i === 0) continue;
    for (const s of [1, -1]) { // crochets de part et d'autre de la fente, et le lacet de cuir qui les tire l'un vers l'autre
      const [q, n] = devant(s * .05, y); tenir(k, q, n, .004); k.plaque('laiton', o.laiton, [[-.021, -.021], [.021, -.021], [.021, .021], [-.021, .021]], .006, s * .006, 0, 0, { bord: .002 }); k.tore('laiton', o.laitonClair, .014, .005, -s * .01, 0, .012, { rx: .5, n: 10 }); k.tire(); }
    const A = devant(-.04, y)[0], B = devant(.04, y)[0]; for (const e of [.006, -.008]) k.tube('sangle', e > 0 ? o.cuirClair : o.cuir, [[A[0], A[1] + e, A[2] + .012], [0, y - e, Math.max(A[2], B[2]) + .02], [B[0], B[1] + e, B[2] + .012]], .006, 8, 6);
    for (const a of [-2.75, -2.1, -1.35, -.72, .72, 1.35, 2.1, 2.75]) { const [q, n] = tour(a, y + .012); tenir(k, q, n, .002); k.boule('laiton', o.laitonClair, .0125, 0, 0, 0, { n: 8, sz: .7 }); k.tire(); }   // rivets des courroies intérieures
  }
  for (const s of [1, -1]) {
    { const [q, n] = devant(s * .177, .672); tenir(k, q, n, .006, -s * .29); legionCharniere(k, o.laiton, o.laitonClair, .078, .088); k.tire(); }       // charnière de col, devant
    { const [q, n] = devant(s * .177, .672, -1); tenir(k, q, n, .006, s * .29); legionCharniere(k, o.laiton, o.laitonClair, .078, .088); k.tire(); }     // et dans le dos
    { const [q, n] = devant(s * .15, yp(.15) + .02); tenir(k, q, n, .006); legionBoucle(k, o, .046, .105); k.tire(); }                                 // sangle qui suspend les cerceaux aux plaques
    { const [q, n] = devant(s * .15, yp(.15) + .02, -1); tenir(k, q, n, .006); legionBoucle(k, o, .046, .105); k.tire(); }
    for (const [x, y] of [[.045, .62], [.1, .69], [.245, .64]]) { const [q, n] = devant(s * x, y); tenir(k, q, n, .003); k.boule('laiton', o.laitonClair, .013, 0, 0, 0, { n: 8, sz: .7 }); k.tire(); }
    // épaules : trois files de rivets et, au sommet de la première lame, une charnière
    for (let i = 0; i < NL; i++) for (const b of [-1.05, 0, 1.05]) { const [q, n] = surE(s, S0 + PL * (i + .62), b, .022); tenir(k, q, n, .002); if (b === 0 && i % 2 === 1) legionRosette(k, o.laiton, o.laitonClair, .027, 6); else k.boule('laiton', o.laitonClair, .0125, 0, 0, 0, { n: 8, sz: .7 }); k.tire(); }
  }
  /* ---- cingulum : ceinture de cuir à plaques ciselées, boucle à volutes, tablier de lanières cloutées ---- */
  const YC = .118, ceint = (x, y, z) => inter(Math.abs(nu(x, Y0 + .03, z) - .046) - .009, Math.abs(y - YC) - .04, .007);
  { const bande = [[-.04, .034], [-.041, .05], [-.036, .0545], [-.029, .055], [-.024, .0555], [.024, .0555], [.029, .055], [.036, .0545], [.041, .05], [.04, .034]];
    g.add(piece('sangle', legionNappe(finesse(72), bande.map((_, i) => i), (u, i) => { const a = u * TAU, [q, n] = surface((x, y, z) => nu(x, Y0 + .03, z), [Math.sin(a) * .8, YC, Math.cos(a) * .8], [-Math.sin(a), 0, -Math.cos(a)]), [dy, h] = bande[i]; return [[q[0] + n[0] * h, YC + dy, q[2] + n[2] * h], i > 2 && i < 7 ? T.cuir : T.cuirSombre]; }, { ferme: true }))); }
  const surC = a => surface(ceint, [Math.sin(a) * .9, YC, Math.cos(a) * .9], [-Math.sin(a), 0, -Math.cos(a)]), CA = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 1; i < 16; i++) { const a = i / 16 * TAU, [q, n] = surC(a); tenir(k, q, n, .002); k.plaque('laiton', o.laiton, CA.map(([x, y]) => [x * .047, y * .032]), .007, 0, 0, 0, { bord: .0025 }); k.tore('laiton', o.laitonClair, .021, .004, 0, 0, .006, { n: 14 }); k.boule('laiton', o.laitonClair, .0115, 0, 0, .005, { n: 9, sz: .7 }); for (const [x, y] of CA) k.boule('laiton', o.laitonClair, .0055, x * .038, y * .024, .006, { n: 6 }); k.tire(); }
  { const [q, n] = surC(0); tenir(k, q, n, .006); k.plaque('laiton', o.laiton, Array.from({ length: 32 }, (_, i) => { const t = i / 32 * TAU, c = Math.cos(t), s = Math.sin(t); return [Math.sign(c) * Math.abs(c) ** .6 * .062, Math.sign(s) * Math.abs(s) ** .6 * .052]; }), .012, 0, 0, 0, { trous: [Array.from({ length: 24 }, (_, i) => { const t = i / 24 * TAU; return [Math.cos(t) * .04, Math.sin(t) * .031]; })], bord: .0035 }); k.boite('laiton', o.laitonClair, .085, .011, .011, .004, -.0055, .012); k.boule('laiton', o.laitonClair, .013, .046, 0, .014, { n: 10 }); k.tire(); }
  for (let i = 0; i < 5; i++) { // tablier : cinq lanières posées sur la jupe, clous ronds, pendeloques en feuille
    const x0 = (i - 2) * .051, yb = -.2 - .022 * (2 - Math.abs(i - 2)), pts = []; for (let j = 0; j <= 8; j++) { const y = YC - .03 + (yb - YC + .03) * j / 8, q = [x0 * (1 + .25 * j / 8), y, 0]; q[2] = Math.sqrt(Math.max(0, (rj(y) + .024) ** 2 - q[0] ** 2)) / 1.28 + .012 * pas01(0, 3, j); pts.push(q); }
    const R = [], face = []; for (const [x, y, z] of pts) { R.push([x, y, z]); face.push(Math.atan2(x * .6, z)); }
    for (let j = 0; j < 8; j++) { const a = R[j], b = R[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); k.pousse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, face[j], 1, -Math.atan2(b[2] - a[2], a[1] - b[1]), Math.atan2(b[0] - a[0], a[1] - b[1]));
      k.boite('sangle', o.cuir, .039, l * 1.06, .009, 0, -l * .53, 0); k.boite('sangle', o.cuirSombre, .031, l * 1.06, .0105, 0, -l * .53, 0); if (j) { k.cyl('laiton', o.laitonClair, .0115, .0135, .006, 10, 0, -.003, .007, { rx: Math.PI / 2 }); k.boule('laiton', o.laitonClair, .006, 0, 0, .011, { n: 6 }); } k.tire(); }
    const [x, y, z] = R[8]; k.pousse(x, y, z + .002, face[8], 1, 0); k.boite('laiton', o.laiton, .043, .016, .014, 0, -.01, 0); k.tore('laiton', o.laitonClair, .0085, .003, 0, -.019, 0, { n: 12 }); k.plaque('laiton', o.laitonClair, [[0, 0], [.014, -.018], [.018, -.036], [.01, -.052], [0, -.068], [-.01, -.052], [-.018, -.036], [-.014, -.018]], .007, 0, -.024, 0, { bord: .002 }); k.tire();
  }
  { const pts = []; for (let i = 0; i <= finesse(120); i++) { const a = TAU * i / finesse(120), y = o.longueur + .035, r = rj(y) + plis(a, y) + .018; pts.push([[Math.sin(a) * r, y, Math.cos(a) * r / 1.28], [Math.sin(a), 0, Math.cos(a)]]); } couture(k, pts, '#d9a05a', { pas: .038, r: .0065, matiere: 'sangle' }); }   // ourlet piqué
  g.add(monter(k)); return g;
}
