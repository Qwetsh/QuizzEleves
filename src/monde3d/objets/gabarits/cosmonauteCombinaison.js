/* COMBINAISON DE SORTIE : scaphandre de toile blanche matelassée, gonflé par la pression, sur le porteur invisible de torse.js.
   Boudins aux épaules et aux coudes, bagues d'aluminium au cou, à la taille et aux poignets, boîtier de commande sanglé sur la poitrine, deux tuyaux annelés
   qui partent vers le sac dorsal (oxygène, batterie, radio), bandes orange / blanc / bleu, écusson de mission, poche de cuisse.
   cosmonauteCombinaison({ blanc, orange, bleu, sac, manche: { L, a } })
   Repère : bas des cuissards vers y = -.26, épaules vers y = .9, poitrine vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, uni, moins, inter, oeuf, os2, pave, pas01, rgb, mele, fois, bruit3, finesse } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { corps, manche, ceinturer } from './torse.js';
import { COSMO, habillerCosmo, pieceCosmo, nappe, sangle, tisse, annele, bague, vis, pousseAxe, ecusson } from './cosmonauteOutils.js';

const TAU = Math.PI * 2, PI2 = Math.PI / 2;

export function cosmonauteCombinaison(P = {}) {
  const o = { ...COSMO, sac: true, manche: {}, ...P };
  const M = [1, -1].map(s => manche(s, { L: .7, a: .45, av: .14, r0: .142, r1: .118, plis: .35, ...o.manche }));
  const cuisse = (x, y, z) => os2(Math.abs(x), y, z * .8, [.19, .06, 0], [.235, -.42, .005], .21, .218);          // assez large pour que les cuisses du héros tiennent dedans
  const nu = (x, y, z) => { let d = corps(x, y, z) - .042; d = uni(d, oeuf(x, y - .04, z, .4, .27, .31), .1); return uni(d, cuisse(x, y, z), .05); };   // buste gonflé, bassin, cuissards
  /* matelassage : rangs de boudins à la taille et aux hanches, pincés par une piqûre ; poitrine plus lisse, un empiècement à l'épaule et deux coutures verticales */
  const RANG = .098, rang = y => { const u = (y - .03) / RANG; return u - Math.floor(u); };
  const pince = (x, y, z) => { if (y < -.2 || y > .9) return 0; const r = y < .375 ? Math.sin(rang(y) * Math.PI) * RANG / Math.PI * 1.05 : Math.min(Math.abs(y - .422), Math.abs(y - .84 + .1 * Math.abs(x))), v = y > .34 ? Math.abs(Math.abs(x) - .3 + .07 * pas01(.8, .4, y)) : 9;
    return (.021 * Math.exp(-((r / .0165) ** 2)) + .014 * Math.exp(-((v / .016) ** 2)) * pas01(.84, .8, y)) * pas01(-.2, -.15, y); };
  const buste = (x, y, z) => { let d = nu(x, y, z) + pince(x, y, z) - .005 * (bruit3(x * 9, y * 9, z * 9) - .5);
    d = Math.max(d, -.34 - y); d = moins(d, Math.max(cuisse(x, y, z) + .035, y + .2), .012);           // cuissards creux
    return moins(d, Math.max(Math.hypot(x, z - .015) - .252, .955 - y), .02); };                            // encolure, cachée sous la bague
  /* manches : trois gros boudins au biceps, soufflet au coude, poignet lisse */
  const anneaux = t => t < .5 ? .021 * (Math.sqrt(Math.sin((t - .08) / .14 * Math.PI) ** 2 + .04) - .45) * pas01(.02, .1, t) : t > .64 && t < .9 ? .014 * (Math.sqrt(Math.sin((t - .64) / .0867 * Math.PI) ** 2 + .05) - .4) : 0;
  const bras = (m, x, y, z) => { const t = m.t(x, y, z); return Math.max(m.f(x, y, z) - .012 - anneaux(t), (t - 1.01) * m.L); };
  const f = (x, y, z) => uni(buste(x, y, z), Math.min(bras(M[0], x, y, z), bras(M[1], x, y, z)), .04);
  const W = rgb(o.blanc), W2 = rgb(o.creme), OM = rgb(o.ombre), OR = rgb(o.orange), BL = rgb(o.bleu), N = rgb(o.noir), G = rgb(o.gris), PO = rgb('#6d6a66');
  const teinte = (x, y, z, nx, ny, nz) => {
    const m = M[x > 0 ? 0 : 1], t = m.t(x, y, z), dans = (c, k = .3) => mele(c, fois(c, 1.18), k * Math.max(0, ny));
    if (bras(m, x, y, z) < buste(x, y, z) - .004) {
      const r = Math.hypot(x - m.P[0] - m.D[0] * t * m.L, y - m.P[1] - m.D[1] * t * m.L, z - m.P[2] - m.D[2] * t * m.L);
      if (t > .9 && r < .102) return N;
      const pl = t < .5 ? Math.abs(Math.sin((t - .08) / .14 * Math.PI)) : t > .64 && t < .9 ? Math.abs(Math.sin((t - .64) / .0867 * Math.PI)) : 1;
      return dans(mele(mele(W, OM, .25 * bruit3(x * 7, y * 7, z * 7)), G, .4 * (1 - pas01(0, .3, pl)))); }
    if (y < -.19 && cuisse(x, y, z) < -.012) return N;                                                  // dedans des cuissards
    return mele(dans(mele(mele(W, OM, .28 * bruit3(x * 6, y * 6, z * 6)), G, Math.min(1, pince(x, y, z) * 26))), PO, .5 * pas01(-.05, -.34, y) * bruit3(x * 13, y * 13, z * 13));   // poussière de Lune au bas des cuissards
  };
  const g = new THREE.Group(); g.userData.manches = M.map(m => ({ ...m, r0: m.r0 + .025, r1: m.r1 + .025 }));
  g.add(pieceCosmo('cosmoToile', sculpte(f, [-.9, -.37, -.42, .9, 1.08, .46], .0155, { couleur: teinte, ombre: .7 })));
  const k = new Kit(83); k.varie = .02;
  const sur = (x, y, z = .7, F = nu) => surface(F, [x, y, z], [0, 0, -Math.sign(z)]), cote = (s, y, z = 0) => surface(nu, [s * .8, y, z], [-s, 0, 0]);
  const pose = ([q, n], h, fn, rz = 0) => { const v = vers(n); k.pousse(q[0] + n[0] * h, q[1] + n[1] * h, q[2] + n[2] * h, v.ry, 1, v.rx, rz); fn(); k.tire(); };
  const ruban = (pts, w, c, lis = null, e = .009, leve = .002) => g.add(pieceCosmo('cosmoToile', sangle(pts, w, e, tisse(c, lis), { leve })));

  // bague du cou (où se verrouille le casque), un peu basculée vers l'avant
  k.pousse(0, 1.02, .015, 0, 1, .06); k.tore('cosmoGomme', o.noir, .222, .024, 0, -.046, 0, { rx: PI2, n: 56 }); bague(k, .205, .08, { couleur: o.bleu, loquets: [0, 2.1, -2.1], crans: 30, e: .03 }); k.tour('cosmoGomme', o.noir, [[.15, -.05], [.178, -.05], [.178, .03]], 48); k.tire();
  // bandes de couleur cousues autour des bras et des cuissards (et du sac)
  const brassard = (F, P0, D, t0, t1, c, loin = .3) => { const d = new THREE.Vector3(...D), u = new THREE.Vector3(0, 0, 1).cross(d).normalize(), w = d.clone().cross(u), C = rgb(c), n = finesse(56, 28); g.add(pieceCosmo('cosmoToile', nappe(n, 5, (a, v) => { const th = a * TAU, r = u.clone().multiplyScalar(Math.cos(th)).addScaledVector(w, Math.sin(th)), t = t0 + (t1 - t0) * Math.min(1, Math.max(0, (v * 5 - .5) / 4)), q = P0.map((z, i) => z + D[i] * t + r.getComponent(i) * loin), [p, nn] = surface(F, q, [-r.x, -r.y, -r.z]), e = v === 0 || v === 1 ? -.006 : .006; return [p.map((z, i) => z + nn[i] * e), C]; }))); };
  for (const m of M) { const F = (x, y, z) => m.f(x, y, z) - .014; brassard(F, m.P, m.D, .505 * m.L, .57 * m.L, o.orange); brassard(F, m.P, m.D, .59 * m.L, .615 * m.L, o.bleu); }
  for (const s of [1, -1]) { const D = [s * .045, -.48, .005], l = Math.hypot(...D), F = (x, y, z) => x * s > .004 ? cuisse(x, y, z) : Math.max(cuisse(x, y, z), .004 - x * s); brassard(F, [s * .19, .06, 0], D.map(q => q / l), .285, .33, o.orange, .45); brassard(F, [s * .19, .06, 0], D.map(q => q / l), .347, .363, o.bleu, .45); }
  // bague de taille
  { const yc = .165; g.add(pieceCosmo('cosmoCoque', sculpte(ceinturer(nu, [0, 1, 0], yc, .021, .013, .008), [-.46, yc - .05, -.38, .46, yc + .05, .4], .0095, { couleur: () => BL, ombre: .2 })));
    for (const dy of [.024, -.024]) { const pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, [q, n] = surface(nu, [Math.sin(a) * .7, yc + dy, Math.cos(a) * .7], [-Math.sin(a), 0, -Math.cos(a)]); pts.push([q[0] + n[0] * .016, yc + dy, q[2] + n[2] * .016]); } k.tube('argent', o.acier, pts, .0125, finesse(130, 70), 7, true); }
    pose(sur(0, yc), .024, () => { k.boite('argent', o.acier, .1, .074, .02, 0, -.037, 0); k.boite('cosmoCoque', o.orange, .05, .044, .016, 0, -.022, .012, 0, -.12); for (const a of [-.037, .037]) for (const b of [-.024, .024]) { k.pousse(a, b, .011); vis(k, .0065); k.tire(); } }); }
  // bagues des poignets, et passepoil d'épaule
  for (const m of M) { pousseAxe(k, m.P.map((q, i) => q + m.D[i] * m.L * .985), m.D); bague(k, .126, .062, { couleur: m.P[0] > 0 ? o.orange : o.bleu, loquets: [], crans: 22, e: .022 }); k.tire(); }

  // sac dorsal
  if (o.sac) { const SX = .265, SY = .33, SZ = .115, c = [0, .6, -.42], sac = (x, y, z) => { const Y = y - c[1], Z = z - c[2]; let d = pave(x, Y, Z, SX, SY, SZ, .05); d = uni(d, pave(x, Y - .3, Z + .01, .2, .085, .095, .04), .03); const gr = Math.min(Math.abs(Y - .12), Math.abs(Y + .17)); d += .009 * Math.exp(-((gr / .008) ** 2)); return d + .008 * Math.exp(-(((Math.abs(x) - .17) / .008) ** 2)) * pas01(.1, .13, Y + .0) * 0; };
    g.add(pieceCosmo('cosmoToile', sculpte(sac, [-.32, .22, -.58, .32, 1.06, -.24], .019, { couleur: (x, y, z, nx, ny) => { const Y = y - c[1], gr = Math.min(Math.abs(Y - .12), Math.abs(Y + .17)); return mele(gr < .012 ? fois(W, .5) : mele(W, OM, .3 * bruit3(x * 6, y * 6, z * 6)), W2, .35 * Math.max(0, ny)); }, ombre: .45 })));
    brassard(sac, c, [0, -1, 0], .197, .25, o.orange, .5); brassard(sac, c, [0, -1, 0], .268, .283, o.bleu, .5);
    k.pousse(0, .6, -.538, Math.PI); k.boite('cosmoCoque', o.gris, .3, .17, .014, 0, -.1, 0); for (let i = 0; i < 6; i++) k.boite('cosmoGomme', o.noir, .24, .011, .012, 0, -.078 + i * .024, .006); for (const a of [-.135, .135]) for (const b of [-.085, .055]) { k.pousse(a, b, .009); vis(k, .009); k.tire(); } k.pousse(0, .205, .004); ecusson(k, .07); k.tire(); k.tire();
    k.tube('cosmoGomme', o.grisF, [[-.08, .97, -.43], [-.07, 1.02, -.43], [0, 1.035, -.43], [.07, 1.02, -.43], [.08, .97, -.43]], .013, 24, 8);                     // poignée
    for (const s of [1, -1]) { k.cyl('argent', o.acier, .042, .046, .05, 28, s * .275, .36, -.4, { rz: -s * PI2 }); k.cyl('cosmoCoque', s > 0 ? o.orange : o.bleu, .046, .046, .016, 28, s * .285, .377, -.4, { rz: -s * PI2 }); }
    // bretelles du sac : par-dessus les épaules, jusqu'au boîtier
    for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = -1.1 + 1.8 * t; pts.push(surface(nu, [s * (.245 - .125 * pas01(.35, 1, t)), .72 + Math.cos(a) * .7, .01 + Math.sin(a) * .7], [0, -Math.cos(a), -Math.sin(a)])); } for (const y of [.68, .6]) pts.push(sur(s * .115, y)); ruban(pts, .027, o.grisF, o.gris, .012, .003); }
  }

  // boîtier de commande
  pose(sur(0, .485, .7, (x, y, z) => corps(x, y, z) - .042), .03, () => { k.pousse(0, 0, 0, 0, 1.12);
    k.boite('cosmoGomme', o.grisF, .34, .235, .05, 0, -.1175, -.012); k.boite('cosmoCoque', o.blanc, .316, .212, .09, 0, -.106, .03); k.boite('cosmoCoque', o.grisF, .272, .168, .012, 0, -.084, .074);
    const Z = .081;
    k.boite('cosmoGomme', o.noir, .132, .078, .01, -.06, -.006, Z); k.boite('cosmoLampe', '#0d2c3c', .116, .062, .004, -.06, .002, Z + .005);                          // écran et son tracé
    k.tube('cosmoLampe', '#6ff2e2', Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [-.114 + .108 * u, .032 + .018 * Math.exp(-(((u - .42) / .05) ** 2)) - .012 * Math.exp(-(((u - .52) / .04) ** 2)) + .004 * Math.sin(u * 9), Z + .009]; }), .0024, 60, 5); for (let i = 0; i < 4; i++) k.boite('cosmoLampe', i < 3 ? '#ff9a3a' : '#274654', .014, .006, .003, -.104 + i * .02, .01, Z + .008);
    k.cyl('argent', o.acier, .044, .046, .014, 32, .07, .033 - .007, Z + .003, { rx: PI2 }); k.cyl('email', '#f4f0e2', .037, .037, .012, 32, .07, .033 - .006, Z + .008, { rx: PI2 });               // manomètre
    for (let i = 0; i < 9; i++) { const a = -2.2 + 4.4 * i / 8; k.boite('email', i > 6 ? o.orange : o.noir, .0035, .0085, .002, .07 + Math.sin(a) * .03, .033 + Math.cos(a) * .03 - .004, Z + .0145, 0, 0, -a); } k.plaque('email', o.orange, [[-.004, -.008], [.004, -.008], [0, .03]], .003, .07, .033, Z + .017, { rz: .7 }); k.cyl('acierFin', o.noir, .005, .005, .006, 12, .07, .03, Z + .018, { rx: PI2 });
    [['#d8300f', 0], [o.or, 1], [o.bleuC, 2]].forEach(([c, i]) => { const x = -.1 + i * .044; k.cyl('argent', o.acier, .0175, .0185, .01, 22, x, -.05 - .005, Z + .002, { rx: PI2 }); k.dome('cosmoLampe', c, .0125, x, -.05, Z + .006, { rx: PI2, sy: .7, n: 16 }); });       // trois poussoirs
    for (const x of [.042, .078, .112]) { k.cyl('argent', o.acier, .0105, .0115, .008, 6, x, -.05 - .004, Z + .002, { rx: PI2 }); k.cyl('argent', '#e4e8ec', .0055, .0035, .032, 10, x, -.05 - .016 + .007, Z + .018, { rx: PI2 - .5 }); }                       // interrupteurs
    for (const a of [-.143, .143]) for (const b of [-.09, .09]) { k.pousse(a, b, .076); vis(k, .0075); k.tire(); }
    for (const x of [-.09, .02]) { k.cyl('cosmoCoque', x < 0 ? o.orange : o.bleu, .024, .026, .03, 24, x, .104, .03); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.boite('cosmoGomme', o.noir, .005, .024, .004, x + Math.sin(a) * .0255, .107, .03 + Math.cos(a) * .0255, a); } } k.tire();       // molettes du dessus
  });
  // tuyaux annelés : du bas du boîtier au sac, en passant sous les bras
  for (const s of [1, -1]) { const col = s > 0 ? o.orange : o.bleu, [q, n] = sur(s * .215, .33), D = new THREE.Vector3(n[0] + s * .55, n[1] - .25, n[2]).normalize(), d = [D.x, D.y, D.z], p = e => q.map((z, i) => z + d[i] * e);
    pousseAxe(k, p(-.01), d); k.cyl('argent', o.acier, .054, .062, .035, 32, 0, 0, 0); k.cyl('cosmoCoque', col, .049, .049, .034, 32, 0, .034, 0); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; k.boite('cosmoCoque', col, .009, .028, .008, Math.sin(a) * .049, .037, Math.cos(a) * .049, a); } k.cyl('argent', o.acier, .04, .044, .022, 28, 0, .066, 0); k.tire();
    const a1 = cote(s, .25, .06), a2 = cote(s, .25, -.08), loin = ([c, m], e) => c.map((z, i) => z + m[i] * e);
    g.add(pieceCosmo('cosmoGomme', annele([p(.07), p(.13), loin(surface(nu, [s * .6, .265, .42], [-s, 0, -.7]), .09), loin(a1, .05), loin(a2, .047), [s * .375, .31, -.27], [s * .36, .36, -.39], [s * .31, .36, -.4]], .037, { couleur: '#7d848f', fond: '#1e2127', pas: .031 }))); }

  // passepoil de l'empiècement
  { const z = .7, pts = []; for (let i = 0; i <= 24; i++) { const x = -.37 + .74 * i / 24, [q, n] = sur(x, .84 - .1 * Math.abs(x), z, buste); pts.push(q.map((c, j) => c + n[j] * .006)); } k.tube('cosmoGomme', o.bleu, pts, .008, finesse(60, 30), 6); }
  // écusson de mission sur le cœur, fanion de mission sur l'épaule, fermeture à glissière
  pose(sur(.232, .71), .008, () => ecusson(k, .08), -.06);
  { const pts = [.86, .82, .78, .74, .7, .66, .62].map(y => sur(0, y)); ruban(pts, .021, o.gris, o.grisF, .006); for (let i = 0; i < 20; i++) { const [q, n] = sur(0, .855 - i * .0125); pose([q, n], .0095, () => k.boite('argent', o.acier, .014, .005, .005, 0, -.0025, 0)); } pose(sur(0, .84), .016, () => { k.boite('argent', o.acier, .022, .028, .008, 0, -.014, 0); k.plaque('cosmoToile', o.orange, [[-.009, 0], [.009, 0], [.011, -.06], [-.011, -.06]], .005, 0, -.012, .006, { rx: -.1 }); }); }
  // étiquette de poitrine (trois filets du set) à droite
  pose(sur(-.24, .705), .007, () => { k.plaque('drap', '#eceadf', [[-.07, -.036], [.07, -.036], [.07, .036], [-.07, .036]], .006, 0, 0, 0, { bord: .003 }); k.boite('drap', o.orange, .128, .022, .005, 0, .007, .006); k.boite('drap', o.bleu, .128, .014, .005, 0, -.024, .006); }, .06);
  // poche de cuisse à rabat, stylo
  pose(sur(-.19, -.035), -.004, () => { k.boite('cosmoToile', o.ombre, .145, .11, .03, 0, -.065, .002); k.boite('cosmoToile', o.blanc, .156, .046, .036, 0, .018, .004, 0, -.08); k.boite('drap', o.orange, .03, .036, .008, 0, .004, .027); k.cyl('argent', o.acier, .007, .007, .075, 12, .042, .022, .03); k.cyl('cosmoCoque', o.bleu, .0075, .0075, .02, 12, .042, .09, .03); }, 0);
  g.add(monter(k)); return habillerCosmo(g);
}
