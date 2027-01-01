/* REDINGOTE DES SEPT MERS : long manteau de drap bleu nuit ouvert sur une chemise à jabot, larges revers et parements bordeaux galonnés
   d'or terni, brandebourgs et boutons dorés, doublure bordeaux, écharpe de taille rouge nouée, ceinturon à boucle au crâne, baudrier de cuir.
   pirateRedingote({ drap, drap2, revers, revers2, chemise, or, orClair, echarpe, echarpe2, cuir, cuir2, longueur, evase })
   Repère de torse.js : taille vers y = .3, épaules vers y = .85, poitrine vers +z ; userData.manches pour que les bras du héros les enfilent. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, uni, moins, inter, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { fusion, couture } from '../garnitures.js';
import { corps, encolure, jupe, manche } from './torse.js';
import { PIRATE as C, pirateNappe, pirateGalon, pirateCrane, pirateRuban, pirateBouton } from './pirateOutils.js';

const PI = Math.PI, TAU = PI * 2;

export function pirateRedingote(P = {}) {
  const o = { drap: C.nuit, drap2: C.nuit2, revers: C.bordeaux, revers2: C.bordeaux2, chemise: '#e0d8c4', chemise2: '#857c68', or: C.or, orClair: C.orClair, echarpe: C.rouge, echarpe2: C.rouge2, cuir: C.cuir, cuir2: C.cuir2, longueur: -.84, evase: .3, ...P };
  const yb = o.longueur, D1 = rgb(o.drap), D2 = rgb(o.drap2), V1 = rgb(o.revers), V2 = rgb(o.revers2), S1 = rgb(o.chemise), S2 = rgb(o.chemise2), E1 = rgb(o.echarpe), E2 = rgb(o.echarpe2), K1 = rgb(o.cuir), K2 = rgb(o.cuir2);
  const g = new THREE.Group(), k = new Kit(97); k.varie = .03;
  const M = [1, -1].map(s => manche(s, { L: .5, a: .56, av: .14, r0: .14, r1: .112 }));
  g.userData.manches = M.map(m => ({ ...m, L: .62, r1: .132 }));   // la dentelle dépasse de la manche
  /* le tronc plein (ouverture comprise) : il porte tout le reste */
  const tronc = (x, y, z) => { const pli = y < .25 ? (z < 0 ? .034 : .024) * Math.sin(Math.atan2(x, z) * 10 + 1.2) * pas01(.25, -.55, y) : 0; return uni(corps(x, y, z) - .035, jupe(x, y, z, .312, o.evase) - pli, .07); };
  const ouv = y => y > .3 ? .05 + .115 * pas01(.3, .95, y) : .05 + .29 * Math.pow((.3 - y) / (.3 - yb), 1.2);       // demi-ouverture du devant
    /* le corps du manteau et ses manches, sculptés jusqu'à la taille (le bas est caché par l'écharpe) */
  const buste = (x, y, z) => { let d = inter(tronc(x, y, z) - .006 * (bruit3(x * 6, y * 4, z * 6) - .5), .25 - y, .01); if (z > -.02) d = moins(d, Math.max(Math.abs(x) - ouv(y), -z), .012); return moins(d, encolure(x, y, z), .03); };
  const f = (x, y, z) => uni(buste(x, y, z), Math.min(M[0].f(x, y, z), M[1].f(x, y, z)), .045);
  const teinte = (x, y, z, nx, ny) => encolure(x, y, z) < .012 ? mele(V1, V2, .6) : mele(mele(D1, D2, .2 + .6 * bruit3(x * 4, y * 3, z * 4)), fois(D1, 1.35), .3 * Math.max(0, ny));
  g.add(piece('tissu', sculpte(f, [-.8, .22, -.42, .8, 1.02, .42], .0195, { couleur: teinte, ombre: .6 })));
  const surT = (x, y, h = 0) => { const [q, n] = surface(tronc, [x, y, .95], [0, 0, -1]); return [q.map((v, i) => v + n[i] * h), n]; };
  /* les basques : une nappe d'un bord à l'autre de l'ouverture, à plis creux, drap dehors et doublure bordeaux dedans */
  const basque = (u, v, h = 0) => { const y = .3 + (yb - .3) * v, [q0] = surT(ouv(y), y), a0 = Math.atan2(q0[0], q0[2]), a = a0 + (TAU - 2 * a0) * u, e = y + (v > .5 ? .014 * Math.sin(a * 10 + .4) * (v - .5) * 2 : 0), [q, n] = surface(tronc, [Math.sin(a) * 1.1, e, Math.cos(a) * 1.1], [-Math.sin(a), 0, -Math.cos(a)]); return [q.map((x, i) => x + n[i] * h), n]; };
  const etoffes = [pirateNappe((u, v) => basque(1 - u, v)[0], 108, 18, { ep: .022, couleur: (u, v, s, p) => s > 0 ? mele(mele(D1, D2, .2 + .6 * bruit3(p.x * 4, p.y * 3, p.z * 4)), D2, .35 * (.5 - .5 * Math.sin(Math.atan2(p.x, p.z) * 10 + 1.2)) * v) : mele(V1, V2, .25 + .5 * bruit3(p.x * 5, p.y * 5, p.z * 5) + .2 * (1 - v)) })];

  /* chemise d'écume sous le manteau, col à bande */
  const chemise = (x, y, z) => { let d = moins(corps(x, y, z) - .012 - .005 * Math.sin(x * 62 + 3 * bruit3(x * 4, y * 3, z * 4)) * pas01(.95, .5, y), encolure(x, y, z), .02); d = inter(d, Math.max(Math.abs(x) - .2, .07 - z, .25 - y), .01);
    const rc = Math.hypot(x, (z - .03) * 1.02), a = Math.atan2(x, z); return uni(d, inter(Math.abs(rc - .172 - .2 * (y - .9) - .005 * Math.sin(y * 120 + a * 2)) - .018, Math.abs(y - .925) - .05, .015), .02); };
  g.add(piece('tissu', sculpte(chemise, [-.24, .22, -.22, .24, 1.0, .33], .018, { couleur: (x, y, z, nx, ny) => mele(S1, S2, .15 + .35 * bruit3(x * 9, y * 5, z * 9) + .3 * Math.max(0, -ny)), ombre: .6 })));
  const Zc = y => surface(chemise, [0, y, .8], [0, 0, -1])[0][2];
  const volants = []; for (let i = 0; i < 4; i++) { const y0 = .9 - i * .084, w0 = [.082, .094, .096, .078][i], zc = Zc(y0 - .05) + .01, ph = [0, 2.2, .7, 3][i], F = 3;   // jabot : quatre volants froncés bordés de dentelle
    volants.push(pirateNappe((u, v) => { const X = (u - .5) * 2, x = X * w0 * (.7 + .5 * v), w = u * TAU * F + ph, y = y0 - .145 * v * (1 - .3 * X * X) + .004 * v * Math.sin(w); return [x + .012 * v * Math.cos(w), y, zc - 1.2 * x * x + .006 + .05 * Math.pow(v, .8) + .021 * v * Math.sin(w)]; }, 54, 9, { ep: .007,
      couleur: (u, v) => mele(S1, S2, .12 + .55 * pas01(.35, 0, v) + .42 * v * (.5 - .5 * Math.sin(u * TAU * F + ph)) + (v > .84 ? .3 * (Math.floor(u * 54) % 2) : 0)) })); }
  // dentelle aux poignets
  const axes = M.map(m => { const d = new THREE.Vector3(...m.D), U = new THREE.Vector3(0, 0, 1).addScaledVector(d, -d.z).normalize(), W = new THREE.Vector3().crossVectors(U, d).normalize(); return { m, d, U, W, at: (t, a, r) => [0, 1, 2].map(i => m.P[i] + d.getComponent(i) * t + (U.getComponent(i) * Math.cos(a) + W.getComponent(i) * Math.sin(a)) * r), no: a => [0, 1, 2].map(i => U.getComponent(i) * Math.cos(a) + W.getComponent(i) * Math.sin(a)) }; });
  for (const A of axes) for (const [t0, l, r0, ph] of [[.575, .115, .09, 0], [.565, .075, .1, 1]]) volants.push(pirateNappe((u, v) => A.at(t0 + l * v + .007 * v * Math.cos(u * TAU * 18), u * TAU, r0 + .03 * v + .011 * v * Math.sin(u * TAU * 9 + ph)), 66, 4, { ep: .006, ferme: true, couleur: (u, v) => mele(S1, S2, .1 + .4 * (1 - v) - .25 * Math.sin(u * TAU * 9 + ph) * v) }));
  g.add(piece('tissu', fusion(volants)));

  /* revers : une seule bande d'étoffe bordeaux retournée, du col à l'ourlet, large et pointue sur la poitrine */
  const lrg = y => y > .3 ? .055 + .1 * pas01(.34, .74, y) : .055 + .035 * pas01(.3, yb, y);
  const hautR = s => .8 + .62 * s;
  const surR = (s, d, y, h = 0) => { const w = lrg(y), e = d / w; return surT(s * (ouv(y) + d), y, .022 + .022 * pas01(0, 1, e) * pas01(.28, .5, y) + h); };   // un point du revers, à d du bord de l'ouverture
  for (const s of [1, -1]) etoffes.push(pirateNappe((u, v) => { const y0 = yb - .004; let y = .5, d = 0; for (let i = 0; i < 5; i++) { d = -.012 + (lrg(y) + .012) * v; y = y0 + (hautR(Math.max(0, d)) - y0) * u; } return surR(s, d, y)[0]; }, 64, 6, { ep: .021, couleur: (u, v, q, p) => mele(V1, V2, .1 + .55 * bruit3(p.x * 6, p.y * 4, p.z * 6)) }));
  const gal = [];
  const serie = (n, h) => Array.from({ length: n + 1 }, (_, i) => h(i / n));
  for (const s of [1, -1]) {
    const bord = (d, y0, y1, n) => serie(n, t => { const y = y0 + (y1 - y0) * t; return surR(s, d > 0 ? d : lrg(y) + d, y, .0105); });
    const wH = lrg(.86); // le galon suit l'ouverture, le dehors du revers, puis son bord du haut
    gal.push(pirateGalon(bord(-.016, yb + .02, .27, 26), .024, o.or, { motif: .022 }), pirateGalon(bord(-.018, .34, hautR(wH) - .03, 16), .024, o.or, { motif: .022 }));
    gal.push(pirateGalon(serie(7, t => { const q = (wH - .018) * (1 - t) + .008 * t, y = hautR(q) - .02; return surR(s, q, y, .0105); }), .024, o.or, { motif: .022 }));
    // brandebourgs : trois brins de galon et un bouton doré au bout
    for (let i = 0; i < 5; i++) { const y = .44 + i * .078, w = lrg(y), x0 = .012, x1 = w - .04; if (x1 - x0 < .03) continue; gal.push(pirateGalon(serie(6, t => surR(s, x0 + (x1 - x0) * t, y, .0105)), .014, o.orClair, { motif: .012, pas: .005 }));
      const [q, n] = surR(s, x1, y, .0105), v = vers(n); k.pousse(q[0] + n[0] * .004, q[1] + n[1] * .004, q[2] + n[2] * .004, v.ry, 1, v.rx); pirateBouton(k, .0185, o.or, o.orClair); k.tire(); }
    for (let i = 0; i < 6; i++) { const y = .16 - i * .155, [q, n] = surR(s, .026, y, .0105), v = vers(n); k.pousse(q[0] + n[0] * .003, q[1] + n[1] * .003, q[2] + n[2] * .003, v.ry, 1, v.rx); pirateBouton(k, .019, o.or, o.orClair); k.tire(); }
  }
  /* grand col dressé, ouvert devant */
  const col = (a, v, h = 0) => { const A = Math.min(a, TAU - a), ht = 1.05 - .055 * pas01(1.5, .7, A), y = .85 + (ht - .85) * v, r = .212 + .07 * v + .075 * v * v + h; return [Math.sin(a) * r, y - .02 * v * v, Math.cos(a) * r / 1.04]; }, aC = t => .74 + (TAU - 1.48) * t;
  etoffes.push(pirateNappe((u, v) => col(aC(u) + (.5 - u) * .22 * (1 - v), v), 52, 6, { ep: .022, couleur: (u, v, q, p) => mele(V1, V2, (q > 0 ? .35 : .1) + .5 * bruit3(p.x * 6, p.y * 6, p.z * 6)) }));
  for (const sg of [1, -1]) gal.push(pirateGalon(serie(40, t => { const a = aC(sg > 0 ? t : 1 - t), q = col(a, .93, sg * .0125); return [q, [Math.sin(a) * sg * .9, -.4 * sg, Math.cos(a) * sg * .9]]; }), .024, o.or, { motif: .022 }));
  /* parements : le bas de la manche retourné, évasé vers le coude */
  const t0 = .385, t1 = .6, Rp = t => .163 + (.126 - .163) * (t - t0) / (t1 - t0);
  for (const A of axes) { const prof = v => v < .12 ? [t1, .102 + .02 * v / .12] : [t1 - (t1 - t0) * (v - .12) / .88, Rp(t1 - (t1 - t0) * (v - .12) / .88)];
    etoffes.push(pirateNappe((u, v) => A.at(prof(v)[0], u * TAU, prof(v)[1]), 44, 7, { ep: .024, ferme: true, couleur: (u, v, q, p) => mele(V1, V2, .1 + .55 * bruit3(p.x * 6, p.y * 6, p.z * 6)) }));
    const su = (t, a) => [A.at(t, a, Rp(t) + .0125), A.no(a)];
    gal.push(pirateGalon(serie(40, t => su(t0 + .026, t * TAU)).slice(0, -1), .026, o.or, { ferme: true, motif: .022 }));
    const sens = A.m.P[0] > 0 ? 1 : -1; for (let i = 0; i < 3; i++) { const a = -sens * (.15 + i * .62), [q, n] = su(.515, a), v = vers(n); gal.push(pirateGalon([su(.43, a), su(.46, a), su(.5, a)], .014, o.orClair, { motif: .012, pas: .005 })); k.pousse(q[0] + n[0] * .003, q[1] + n[1] * .003, q[2] + n[2] * .003, v.ry, 1, v.rx); pirateBouton(k, .0195, o.or, o.orClair); k.tire(); } }
  /* poches : rabats à trois pointes posés sur les basques, galon et boutons */
  const autour = (a, y) => { const [q, n] = surface(tronc, [Math.sin(a) * 1.1, y, Math.cos(a) * 1.1], [-Math.sin(a), 0, -Math.cos(a)]); return [q.map((x, i) => x + n[i] * .011), n]; };
  for (const s of [1, -1]) { const a0 = s * .98, larg = .5, hR = u => .085 + .022 * Math.abs(Math.cos(u * PI * 1.5 + PI / 4 - PI / 4)) + .014 * Math.sin(u * PI);
    const pt = (u, v, h = .018) => { const [q, n] = autour(a0 + (u - .5) * larg, .04 - hR(u) * v); return [q.map((x, i) => x + n[i] * h), n]; };
    etoffes.push(pirateNappe((u, v) => pt(u, v)[0], 22, 5, { ep: .014, couleur: (u, v, q, p) => mele(D1, D2, .1 + .4 * bruit3(p.x * 6, p.y * 6, p.z * 6)) }));
    gal.push(pirateGalon([...serie(3, t => pt(.03, .02 + .86 * t, .026)), ...serie(18, t => pt(.06 + .88 * t, .86, .026)), ...serie(3, t => pt(.97, .88 - .86 * t, .026))], .018, o.or, { motif: .018 }));
    for (const u of [.14, .5, .86]) { const [q, n] = autour(a0 + (u - .5) * larg, .04 - hR(u) - .028), v = vers(n); k.pousse(q[0] + n[0] * .004, q[1] + n[1] * .004, q[2] + n[2] * .004, v.ry, 1, v.rx); pirateBouton(k, .018, o.or, o.orClair); k.tire(); } }
  // galon d'ourlet, et deux boutons dans le dos, à la taille
  gal.push(pirateGalon(serie(90, t => basque(.02 + .96 * t, .968, .0115)), .03, o.or, { motif: .026, pas: .011 }));
  for (const s of [1, -1]) gal.push(pirateGalon(serie(24, t => autour(PI + s * .09, .2 + (yb + .03 - .2) * t)), .022, o.or, { motif: .022, pas: .011 }));   // fente du dos, galonnée
  for (const s of [1, -1]) { const [q, n] = autour(PI + s * .32, .2), v = vers(n); k.pousse(q[0], q[1], q[2], v.ry, 1, v.rx); pirateBouton(k, .022, o.or, o.orClair); k.tire(); }

  /* écharpe de taille, plis en biais, nœud et deux pans à franges ; ceinturon et sa boucle au crâne */
  const yc = .3, ceint = (a, y, h) => { const [q, n] = surface(tronc, [Math.sin(a) * .8, y, Math.cos(a) * .8], [-Math.sin(a), 0, -Math.cos(a)]); return [q.map((v, i) => v + n[i] * h), n]; };
  const echarpe = (a, y) => .05 + .013 * Math.sin((y + .02 * Math.sin(a * 2 + 1) + .008 * Math.sin(a * 5)) * 118);
  etoffes.push(pirateNappe((u, v) => { const a = u * TAU, V = v * 2 - 1, y = yc - .074 * V - .012 * Math.sin(a + .5); return ceint(a, y, Math.abs(V) > .97 ? .03 : echarpe(a, y))[0]; }, 84, 16, { ep: .012, ferme: true, couleur: (u, v, q, p) => mele(E1, E2, .25 - .5 * (echarpe(u * TAU, p.y) - .05) / .013 * .6 + .25 * bruit3(p.x * 5, p.y * 14, p.z * 5)) }));
  const aN = -.62, [qN, nN] = ceint(aN, yc, .05), cN = qN.map((x, i) => x + nN[i] * .03);
  const noeud = (x, y, z) => { const X = x - cN[0], Y = y - cN[1], Z = z - cN[2]; return Math.hypot(X * .95, Y * .8, Z * 1.1) - .058 - .007 * Math.sin(Y * 75 + X * 40); };
  g.add(piece('tissu', sculpte(noeud, [cN[0] - .1, cN[1] - .11, cN[2] - .1, cN[0] + .1, cN[1] + .11, cN[2] + .1], .012, { couleur: (x, y, z, nx, ny) => mele(E1, E2, .2 + .4 * Math.max(0, -ny)), ombre: .5 })));
  const pans = [], dir = [Math.cos(aN), 0, -Math.sin(aN)];
  for (const [dx, L, ph] of [[-.055, .44, .4], [.045, .36, 2]]) {
    const pts = serie(5, t => { const y = yc - .03 - L * t, x = cN[0] + dx * (.3 + 1.1 * t), [q, n] = surface(tronc, [x, y, .95], [0, 0, -1]); const h = .035 + .022 * Math.sin(t * PI); return [q[0] + n[0] * h, y, q[2] + n[2] * h]; });
    pans.push(pirateRuban(pts, t => .055 + .065 * Math.pow(t, .7), dir, o.echarpe, o.echarpe2, { plis: 1.5, creux: .016, biais: 0, phase: ph, n: 20, m: 14 }));
    const fin = pts.at(-1); for (let i = 0; i < 13; i++) { const w = (i / 12 - .5) * .116, x = fin[0] + dir[0] * w, z = fin[2] + dir[2] * w + .012 * Math.sin(w * 80 + ph); k.tube('orTerni', i % 2 ? o.or : o.orClair, [[x, fin[1] + .006, z], [x + .003 * Math.sin(i * 3), fin[1] - .035, z + .004], [x + .006 * Math.sin(i * 5), fin[1] - .068, z]], .0046, 5, 5); }
    gal.push(pirateGalon(serie(6, t => { const w = (t - .5) * .118; return [[fin[0] + dir[0] * w, fin[1] + .012, fin[2] + dir[2] * w + .016], nN]; }), .02, o.or, { motif: .018 }));
  }
  g.add(piece('tissu', fusion(pans)));
  g.add(piece('cuirFin', pirateNappe((u, v) => ceint(u * TAU, yc + .03 - .06 * v, .077)[0], 72, 4, { ep: .014, ferme: true, couleur: (u, v, q, p) => mele(K1, K2, .1 + .4 * bruit3(p.x * 9, p.y * 9, p.z * 9)) })));
  const [qB] = ceint(0, yc, .082); k.pousse(qB[0], qB[1], qB[2] + .012, 0, 1);
  const ov = (a, b) => Array.from({ length: 48 }, (_, i) => { const t = i / 48 * TAU; return [Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), .7) * a, Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), .7) * b]; });
  k.plaque('orTerni', '#8a5f22', ov(.084, .066), .014, 0, 0, 0, { bord: .004 }); k.tube('orTerni', o.orClair, ov(.084, .066).map(([x, y]) => [x, y, .01]), .0085, 120, 8, true);
  g.add(piece('orTerni', pirateCrane({ pas: .032, clair: o.orClair, sombre: '#1d1006', portee: .62 }).applyMatrix4(new THREE.Matrix4().makeScale(.1, .1, .09)).applyMatrix4(new THREE.Matrix4().makeTranslation(0, .006, .012)).applyMatrix4(k.M.at(-1)))); k.tire();
  /* baudrier : de l'épaule droite à la hanche gauche, passé sous l'écharpe ; piqûres, clous, large boucle */
  const Nb = [-.735, -.678], cb = -.335, baud = (p, d, h) => { const c = [Nb[0] * (cb + d) - .305, Nb[1] * (cb + d) + .331, 0], D = [.678 * Math.sin(p), -.735 * Math.sin(p), Math.cos(p)], [q, n] = surface(tronc, c.map((x, i) => x + D[i] * .75), D.map(x => -x)); return [q.map((x, i) => x + n[i] * h), n]; };   // p : tour dans le plan de la sangle, 0 devant, -PI / 2 sur l'épaule
  g.add(piece('cuirFin', pirateNappe((u, v) => { const p = .88 - (PI + 1.76) * u; return baud(p, (v - .5) * .092, .062 - .006 * pas01(-.95, -1.45, p) - .05 * pas01(.84, .93, Math.abs(2 * u - 1)) * (p < 0 ? .5 : 1))[0]; }, 84, 4, { ep: .02, couleur: (u, v, s, p) => mele(K1, K2, .15 + .6 * bruit3(p.x * 8, p.y * 8, p.z * 8)) })));
  const ligne = (d, h = .073) => serie(22, t => baud(.62 - 1.75 * t, d, h));
  for (const d of [-.034, .034]) couture(k, ligne(d), '#c9a877', { pas: .02, r: .004 });
  ligne(0).filter((_, i) => i % 4 === 1 && i !== 9).forEach(([q, n]) => { const v = vers(n); k.pousse(q[0], q[1], q[2], v.ry, 1, v.rx); k.dome('or', o.or, .013, 0, 0, 0, { rx: PI / 2, sy: .6, n: 12 }); k.tire(); });
  { const [q, n] = ligne(0)[9], v = vers(n); k.pousse(q[0] + n[0] * .01, q[1] + n[1] * .01, q[2] + n[2] * .01, v.ry, 1, v.rx, .825); // boucle carrée à ardillon, perpendiculaire à la sangle
    const c = (a, b) => [[-a, -b], [a, -b], [a, b], [-a, b]]; k.plaque('or', o.or, c(.064, .05), .014, 0, 0, 0, { trous: [c(.044, .03)], bord: .005 }); k.boite('or', o.orClair, .012, .078, .012, 0, -.039, .008); k.tire(); }
  g.add(piece('tissu', fusion(etoffes))); g.add(piece('orTerni', fusion(gal))); g.add(monter(k)); return g;
}
