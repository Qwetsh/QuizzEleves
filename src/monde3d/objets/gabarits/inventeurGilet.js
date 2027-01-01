/* INVENTEUR, ARMURE : gilet de brocart prune à revers de velours sur une chemise aux manches retroussées (brassards de cuir), lavallière vert bouteille,
   harnais de cuir qui porte une machine : train d'engrenages sur la poitrine, manomètre, tuyaux de cuivre qui filent à la chaudière dorsale,
   ceinture d'outils (clé, pochette). Bâti sur le porteur de torse.js ; les manches sont dans userData.manches.
   inventeurGilet({ etoffe, chemise, lavalliere, harnais, chaudiere })
   Repère : bas du gilet vers y = -.1, épaules vers y = .9, poitrine vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, uni, moins, inter, os2, pas01, rgb, mele, fois, bruit3, finesse } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { cadre } from '../garnitures.js';
import { corps, encolure, jupe, manche } from './torse.js';
import { INV, TAU, cz, habiller, manometre, train, tuyau, roue, vis, ecrou, ruban, piqure, elaguer } from './inventeurOutils.js';

export function inventeurGilet(P = {}) {
  const o = { etoffe: INV.prune, revers: INV.pruneSombre, chemise: INV.chemise, lavalliere: INV.vert, harnais: INV.cuir, chaudiere: true, ...P };
  const E = rgb(o.etoffe), CH = rgb(o.chemise), LV = rgb(o.lavalliere);
  const M = [1, -1].map(s => manche(s, { L: .45, a: .66, av: .1, r0: .126, r1: .125, plis: 1.25 }));
  const yv = .575, demi = y => .175 * (y - yv) / (.97 - yv);                                                  // V du gilet
  const nu = (x, y, z) => uni(corps(x, y, z), jupe(x, y, z, .285, .2), .07);
  const basG = (x, z) => { const X = Math.abs(x); return -.035 - .075 * pas01(-.02, .1, z) * Math.exp(-(((X - .085) / .075) ** 2)) + .02 * pas01(.0, .2, z) * pas01(.16, .34, X); };      // deux pointes adoucies devant
  const plein = (x, y, z) => nu(x, y, z) - .036 - .005 * (bruit3(x * 5, y * 5, z * 5) - .5);              // dehors du gilet, sans ses ouvertures
  const emman = (x, y, z) => Math.min(os2(x, y, z, [.66, .72, -.01], [.41, .78, -.01], .225, .182), os2(x, y, z, [-.66, .72, -.01], [-.41, .78, -.01], .225, .182));
  const col = (x, y, z) => z > -.02 && y > yv - .05 ? (Math.abs(x) - demi(y)) * .93 : 1;
  const gilet = (x, y, z) => {
    let d = plein(x, y, z); if (d > .15) return d;
    d = moins(d, encolure(x, y, z) - .012, .02); d = moins(d, emman(x, y, z), .014); d = moins(d, Math.max(col(x, y, z), yv - y - .002, -.02 - z), .008);
    return Math.max(basG(x, z) - y, d - (z > 0 && y < yv ? .0045 * pas01(.0, .006, x - .03) : 0));   // croisure de la boutonnière
  };
  const g = new THREE.Group(); g.userData.manches = M;
  g.add(piece('invBrocart', sculpte(gilet, [-.48, -.16, -.34, .48, 1.06, .36], .0166, { ombre: .55, couleur: (x, y, z, nx, ny) => ny < -.75 ? fois(E, .35) : mele(E, fois(E, 1.25), .35 * Math.max(0, ny) + .2 * bruit3(x * 3, y * 3, z * 3)) })));
  // chemise : plastron plissé dans le V, manches bouffantes retroussées au-dessus du coude
  const chemise = (x, y, z) => {
    let d = Math.max(nu(x, y, z) - .018, .5 - y); d = moins(d, encolure(x, y, z), .03); if (z > 0 && Math.abs(x) < .16) d += .0035 * Math.cos(x * 210) * pas01(.15, .12, Math.abs(x));   // plis du plastron
    const bouf = m => { const t = m.t(x, y, z); return m.f(x, y, z) - .024 * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.05))); };
    d = uni(d, Math.min(bouf(M[0]), bouf(M[1])), .035);
    const g = plein(x, y, z); return g > .02 ? d : Math.max(d, Math.min(g + .012, .018 - g, emman(x, y, z) * 3 + .01));   // le long du gilet, la chemise reste dessous
  };
  g.add(piece('drap', elaguer(sculpte(chemise, [-.76, .36, -.32, .76, 1.03, .36], .0182, { ombre: .6, couleur: (x, y, z, nx, ny) => mele(mele(CH, fois(CH, .8), .5 * bruit3(x * 6, y * 6, z * 6)), fois(CH, 1.08), .4 * Math.max(0, ny)) }), (x, y, z) => gilet(x, y, z) < -.008 || y < .505 && Math.abs(x) < .36)));
  // col cassé empesé : un pied de col, et deux pointes rabattues devant
  const colC = (x, y, z) => { const R = Math.hypot(x, (z - .025) * 1.04), X = Math.abs(x), pied = Math.max(Math.abs(R - .183 - .06 * (y - .93)) - .008, Math.abs(y - .945) - .062, z > 0 ? .022 - X : -1), pt = Math.max(Math.abs(R - .2 - .12 * (.99 - y)) - .0075, y - 1.0, .9 + .55 * X - .03 - y, .03 - X + .35 * (y - .93), -z + .02); return uni(pied, pt, .012); };
  g.add(piece('drap', sculpte(colC, [-.26, .84, -.2, .26, 1.03, .28], .0098, { ombre: .6, couleur: (x, y, z, nx, ny) => mele(fois(CH, .92), fois(CH, 1.1), .5 * Math.max(0, ny) + .2 * bruit3(x * 9, y * 9, z * 9)) })));
  // revers de velours : bande qui longe le V, pointe et cran
  const largeur = y => .03 + .085 * pas01(yv - .02, .78, y) * (1 - .35 * pas01(.79, .83, y) - .3 * pas01(.86, .96, y)), lapel = (x, y, z) => { const X = Math.abs(x) - demi(y); return inter(Math.abs(plein(x, y, z) - .0125) - .008, Math.max(-X - .006, X - largeur(y), yv - .035 - y, y - .95, -z, -Math.max(Math.abs(y - .8 - .22 * (X - .06)) - .0045 - .16 * Math.max(0, X - .04), .034 - X)), .006); };
  g.add(piece('veloursFin', sculpte(lapel, [-.34, .5, -.02, .34, .97, .36], .0095, { ombre: .45, couleur: (x, y, z, nx, ny) => mele(fois(E, .8), fois(E, 1.5), .35 * Math.max(0, ny) + .25 * pas01(.012, .004, largeur(y) - Math.abs(x) + demi(y))) })));
  const k = new Kit(331); k.varie = .03;
  const sur = (x, y, e = 0) => { const [q, n] = surface(plein, [x, y, .7], [0, 0, -1]); return [[q[0] + n[0] * e, q[1] + n[1] * e, q[2] + n[2] * e], n]; }, autour = (a, y, e = 0) => { const [q, n] = surface(plein, [Math.sin(a) * .8, y, Math.cos(a) * .7], [-Math.sin(a), 0, -Math.cos(a) * .8]); return [[q[0] + n[0] * e, q[1] + n[1] * e, q[2] + n[2] * e], n]; };
  const face = (q, n, rz = 0) => { const v = vers(n); return k.pousse(q[0], q[1], q[2], v.ry, 1, v.rx, rz); };
  // nœud lavallière de soie : deux coques pincées, deux pans qui tombent, une petite roue pour épingle
  { const zc = surface(chemise, [0, .84, .7], [0, 0, -1])[0][2], zN = zc + .038, lav = (x, y, z) => { const X = Math.abs(x), Y = y - .862 + .22 * Math.max(0, X - .03) * 1.0, Z = z - zN + .22 * X;
      const t = Math.min(1, Math.max(0, (X - .012) / .125)), h = .024 + .05 * Math.sin(Math.PI * Math.min(1, .12 + t * .62)), pl = .0055 * Math.cos(Y / (h + .01) * 8) * pas01(1, .25, t);
      let d = Math.max((Math.hypot(Y / h, Z / (.022 + .014 * Math.sin(Math.PI * t))) - 1) * .024 - pl, X - .137); d = uni(d, Math.hypot(X / 1.05, (y - .862) / 1.15, (z - zN - .008) / .85) - .03, .008);
      for (const [s, L, a] of [[1, .15, .3], [-1, .185, .2]]) { const v = .85 - y, c = s * (.012 + a * v), w = .018 + .2 * v, q = x - c; d = uni(d, inter(inter(Math.abs(q) - w, Math.abs(z - zc - .024 + .05 * v - .006 * Math.cos(q * 90)) - .009, .008), Math.max(-v, v - L - .25 * q * s), .008), .006); }
      return d; };
    g.add(piece('invSoie', sculpte(lav, [-.16, .62, zc - .05, .16, .96, zc + .1], .009, { ombre: .65, couleur: (x, y, z, nx, ny) => mele(mele(LV, fois(LV, .6), .5 * bruit3(x * 12, y * 12, z * 12)), rgb(INV.vertClair), .6 * Math.max(0, ny)) })));
    k.pousse(0, .862, zN + .036, 0, 1, -.1); roue(k, 'or', INV.clair, 10, .0066, { ep: .007, bras: 0, vis: INV.rubis }); k.tire(); }
  // boutons dorés sur la croisure, sous la machine et au-dessus
  for (const y of [.55, .085, .0]) { const [q, n] = sur(.0, y, .008); face(q, n); k.dome('or', INV.laiton, .019, 0, 0, 0, { rx: Math.PI / 2, sy: .6, n: finesse(18) }); k.tore('or', INV.clair, .019, .0042, 0, 0, .001, { n: finesse(22) }); k.tire(); }
  // ganses : emmanchures et bas du gilet, un cordon de soie qui suit la couture
  for (const s of [1, -1]) { const pts = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; let q = [s * .36, .78 + .18 * Math.sin(a), .17 * Math.cos(a)]; for (let j = 0; j < 14; j++) for (const f of [plein, emman]) { const [d, e] = [f(...q), .003], G = [0, 1, 2].map(c => { const u = [...q]; u[c] += e; return (f(...u) - d) / e; }), l = G[0] ** 2 + G[1] ** 2 + G[2] ** 2 || 1; q = q.map((v, c) => v - G[c] * d / l * .9); } pts.push(q); } k.tube('invSoie', '#8a6530', pts, .0085, finesse(110), finesse(7, 5), true); }
  { const pts = []; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; let y = -.03, q = autour(a, y)[0]; for (let j = 0; j < 4; j++) { y = basG(q[0], q[2]) + .006; q = autour(a, y)[0]; } pts.push(q); } k.tube('invSoie', '#8a6530', pts, .009, finesse(180), finesse(7, 5), true); }
  // harnais : deux bretelles qui passent l'épaule et convergent vers la machine, une sangle sous la poitrine, la ceinture ; tout est piqué
  const bretelle = (s, e) => Array.from({ length: 41 }, (_, i) => { const t = i / 40, a = -.55 + t * (Math.PI + 1.1), C = .62, d = [0, Math.sin(a), Math.cos(a)]; let x = s * .18, r; for (let j = 0; j < 4; j++) { r = surface(plein, [x, C + d[1] * .8, d[2] * .8], [0, -d[1], -d[2]]); x = s * (.1 + .168 * pas01(.44, .95, r[0][1])) + e; } return r; });
  for (const s of [1, -1]) { ruban(k, 'invCuir', INV.cuirClair, bretelle(s, 0), .027, .015, { leve: .011 }); for (const e of [-.0195, .0195]) piqure(k, bretelle(s, e), INV.fil, { pas: .021, r: .0042, d: .0255 });
    const [q, nn] = sur(s * .2335, .8, .028); face(q, nn, -s * .3); k.plaque('bronze', INV.laiton, [[-.038, -.03], [.038, -.03], [.038, .03], [-.038, .03]], .01, 0, 0, 0, { trous: [[[-.025, -.018], [.025, -.018], [.025, .018], [-.025, .018]]], bord: .003 }); k.boite('bronze', INV.clair, .0065, .05, .008, 0, -.026, .006); k.tire(); }
  const yS = .43, yC = .165, tourne = (y, n) => Array.from({ length: n }, (_, i) => autour(i / n * TAU, y));
  for (const [y, w, e, l] of [[yC, .038, .019, .003], [yS, .026, .015, .002]]) { ruban(k, 'invCuir', INV.cuirClair, tourne(y, finesse(84)), w, e, { ferme: true, leve: l }); for (const d of [-w + .009, w - .009]) { const T = tourne(y + d, 60); piqure(k, [...T, T[0]], INV.fil, { pas: .0225, r: .0042, d: e + l } ); } }
  { const [q, n] = sur(0, yC, .036); face(q, n); k.plaque('bronze', INV.laiton, [[-.07, -.048], [.07, -.048], [.07, .048], [-.07, .048]], .014, 0, 0, 0, { trous: [[[-.048, -.03], [.048, -.03], [.048, .03], [-.048, .03]]], bord: .004 }); k.boite('bronze', INV.clair, .011, .08, .01, -.012, -.04, .009); for (const [x, y] of [[-.06, -.039], [.06, -.039], [.06, .039], [-.06, .039]]) k.boule('bronze', INV.clair, .0075, x, y, .012, { n: 8 }); k.tire(); }
  // la machine : platines de laiton, quatre roues engrenées, un pont d'acier, des vis
  { const [q] = sur(0, .42, .034), zM = q[2] + .008, yM = .4; k.pousse(0, yM, zM, 0, 1, -.06);
    k.plaque('bronze', INV.sombre, [[-.215, -.02], [-.19, -.09], [-.09, -.135], [.03, -.12], [.12, -.13], [.19, -.07], [.2, .01], [.16, .085], [.05, .12], [-.06, .145], [-.17, .1]], .014, 0, 0, 0, { bord: .005 });
    cz(k, 'bronze', INV.cuivre, .112, .118, .016, finesse(40), -.07, .01, .012); cz(k, 'invVerre', INV.ambre, .1, .1, .01, finesse(40), -.07, .01, .018);                  // la braise du foyer, derrière la grande roue
    const md = .0165, C = train(k, [{ n: 17, x: -.07, y: .01, a0: .05, c: INV.laiton, z: .045, bras: 6, ep: .02 }, { n: 10, angle: .32, c: INV.cuivre, clair: INV.cuivreClair, z: .045, bras: 4, ep: .02 }, { n: 8, angle: -1.72, c: INV.acier, clair: '#e6ebf0', z: .045, bras: 0, ep: .02 }], md);
    for (const c of C) cz(k, 'bronze', INV.sombre, .016, .02, .04, 14, c.x, c.y, .004);
    roue(k, 'bronze', INV.cuivre, 10, .0125, { x: -.07, y: .01, z: .072, ep: .016, bras: 0, clair: INV.cuivreClair, a0: .4 });                                 // pignon étagé sur la grande roue
    for (const [x, y] of [[-.19, .04], [-.06, -.115], [.165, -.06], [.03, .1], [.17, .045]]) vis(k, INV.acier, .0125, x, y, .01, x * 25);
    k.pousse(.16, .012, .0); cz(k, 'invVerre', INV.ambre, .02, .024, .03, 20, .008, -.015, .018); k.tore('bronze', INV.clair, .025, .0065, .008, 0, .018, { n: 24 }); k.tire();
    k.tire(); }
  // manomètre sur la bretelle gauche, lampe témoin ; tuyaux de cuivre : vers la machine, puis sous le bras vers la chaudière
  const mg = { x: .215, y: .65 }, [qg, ng] = sur(mg.x, mg.y, .03); { const m = [ng[0] * .7, ng[1] * .5, ng[2]], l = Math.hypot(...m); face(qg, m.map(v => v / l)); cz(k, 'bronze', INV.sombre, .05, .065, .03, finesse(24), 0, 0, -.018); manometre(k, .088, { z: .01, v: .78 }); k.tire(); }
  const P3 = (x, y, e) => sur(x, y, e)[0], A3 = (a, y, e) => autour(a, y, e)[0];
  tuyau(k, INV.cuivre, [P3(mg.x + .02, mg.y - .085, .045), P3(.262, .5, .06), P3(.255, .4, .065), P3(.185, .375, .07)], .0165, { brides: [1, 1], colliers: [.5], n: 36 });
  tuyau(k, INV.cuivre, [P3(-.2, .36, .055), P3(-.27, .34, .05), A3(-1.25, .325, .045), A3(-1.75, .33, .045), A3(-2.3, .36, .05), [-.1, .4, -.36]], .0185, { brides: [1, 0], colliers: [.25, .5, .75], n: 64 });
  tuyau(k, INV.cuivre, [P3(.2, .33, .055), P3(.28, .3, .05), A3(1.25, .285, .045), A3(1.75, .29, .045), A3(2.3, .33, .05), [.1, .38, -.36]], .0135, { brides: [1, 0], colliers: [.25, .5, .75], n: 64, clair: INV.clair });
  // manches retroussées : l'étoffe roulée deux fois au-dessus du coude, un peu de travers (à part : elle reste nette quand la pièce est sculptée plus lâche)
  for (const m of M) { const s = Math.sign(m.P[0]), R = .128, Q = [[R - .012, -.09], [R + .012, -.084], [R + .024, -.07], [R + .027, -.045], [R + .021, -.026], [R + .016, -.02], [R + .026, -.016], [R + .034, .0], [R + .034, .022], [R + .024, .036], [R + .008, .04], [R - .006, .03], [R - .012, .0], [R - .014, -.07]];
    const G = new THREE.LatheGeometry(Q.map(q => new THREE.Vector2(...q)), finesse(40)), A = G.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), a = Math.atan2(z, x), f = 1 + .018 * Math.sin(a * 3 + y * 30) + .012 * Math.sin(a * 7 - y * 60 + s); A.setXYZ(i, x * f, y + .007 * Math.sin(a + s) + .004 * Math.sin(a * 2 + 1), z * f); } G.computeVertexNormals();
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(...m.D)), 'YXZ'); k.pousse(...m.E, e.y, 1, e.x, e.z); k.add('drap', G, o.chemise); k.tire(); }
  // brassards de cuir à boucle, qui retiennent les manches
  for (const m of M) { const s = Math.sign(m.P[0]), D = new THREE.Vector3(...m.D), C0 = new THREE.Vector3(...m.P).addScaledVector(D, .2), U = new THREE.Vector3(s, 0, 0).addScaledVector(D, -s * D.x).normalize(), W = new THREE.Vector3().crossVectors(D, U), manch = (x, y, z) => m.f(x, y, z) - .02;
    const pt = (a, e) => { const d = U.clone().multiplyScalar(Math.cos(a)).addScaledVector(W, Math.sin(a)), c = C0.clone().addScaledVector(D, e); return surface(manch, c.clone().addScaledVector(d, .3).toArray(), d.clone().negate().toArray()); }, tr = e => Array.from({ length: 36 }, (_, i) => pt(i / 36 * TAU, e));
    ruban(k, 'invCuir', INV.cuirClair, tr(0), .022, .013, { ferme: true, leve: -.002 }); for (const e of [-.015, .015]) piqure(k, tr(e).slice(-14).concat(tr(e).slice(0, 14)), INV.fil, { pas: .021, r: .004, d: .0115 });
    let aB = 0, mx = -9; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, n = pt(a, 0)[1], v = n[2] + s * n[0] * .3; if (v > mx) { mx = v; aB = a; } } const [q, n] = pt(aB, 0); cadre(k, q, W.clone().multiplyScalar(-Math.sin(aB) * 0 + 1).toArray(), n, .013); k.plaque('bronze', INV.laiton, [[-.03, -.03], [.03, -.03], [.03, .03], [-.03, .03]], .008, 0, 0, 0, { trous: [[[-.019, -.019], [.019, -.019], [.019, .019], [-.019, .019]]], bord: .003 }); k.boite('bronze', INV.clair, .048, .0055, .007, 0, -.003, .005); k.tire(); }
  // ceinture d'outils : clé plate à gauche, pochette à rabat à droite
  { const [q, n] = autour(.86, yC - .005, .045); face(q, [n[0], 0, n[2]], .12); k.boite('invCuir', INV.cuirClair, .05, .05, .022, 0, -.02, .004); k.boule('bronze', INV.clair, .009, 0, .008, .018, { n: 10 });
    const cle = [[-.013, .05], [-.014, -.13], [-.036, -.155], [-.04, -.19], [-.024, -.215], [-.016, -.185], [.016, -.185], [.024, -.215], [.04, -.19], [.036, -.155], [.014, -.13], [.013, .05], [.03, .07], [.036, .1], [.02, .125], [.013, .095], [-.013, .095], [-.02, .125], [-.036, .1], [-.03, .07]]; k.plaque('acierFin', '#c9d0d8', cle, .012, 0, .0, -.008, { bord: .003 }); k.tire(); }
  { const [q, n] = autour(-.82, yC - .01, .045); face(q, [n[0], 0, n[2]]); k.boite('invCuir', INV.cuir, .13, .12, .05, 0, -.095, .012); k.plaque('invCuir', INV.cuirClair, [[-.072, .03], [.072, .03], [.07, -.02], [.03, -.05], [-.03, -.05], [-.07, -.02]], .012, 0, 0, .044, { bord: .004 }); k.tore('bronze', INV.clair, .012, .004, 0, -.032, .054, { n: 16 }); k.dome('bronze', INV.laiton, .011, 0, -.032, .052, { rx: Math.PI / 2, n: 12 }); k.tire(); }
  if (o.chaudiere) { // chaudière dorsale : corps de cuivre cerclé et riveté, dômes, hublot ambré, soupape et petite cheminée
    const zT = -.375, R = .125, y0 = .36, y1 = .74; k.pousse(0, 0, zT);
    k.tour('bronze', INV.cuivre, [[.0005, y0 - .06], [R * .5, y0 - .052], [R * .85, y0 - .026], [R, y0], [R, y1], [R * .85, y1 + .034], [R * .5, y1 + .06], [.0005, y1 + .068]], finesse(40));
    for (const y of [y0 + .015, (y0 + y1) / 2, y1 - .015]) { k.tour('bronze', INV.laiton, [[R - .002, y - .02], [R + .008, y - .017], [R + .008, y + .017], [R - .002, y + .02]], finesse(40)); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; k.boule('bronze', INV.clair, .0075, Math.cos(a) * (R + .009), y, Math.sin(a) * (R + .009), { n: 7 }); } }
    k.pousse(0, y0 + .1, -R, Math.PI); cz(k, 'bronze', INV.laiton, .05, .054, .024, finesse(28), 0, 0, -.006); k.dome('invVerre', INV.ambre, .038, 0, 0, .016, { rx: Math.PI / 2, sy: .4, n: finesse(24) }); k.tore('bronze', INV.clair, .041, .007, 0, 0, .02, { n: finesse(28) }); k.tire();
    k.tour('bronze', INV.laiton, [[.04, y1 + .05], [.034, y1 + .066], [.026, y1 + .07], [.026, y1 + .17], [.036, y1 + .186], [.036, y1 + .194], [.02, y1 + .18]], finesse(24), .035, 0, 0); k.cyl('bronze', INV.acier, .012, .012, .07, 12, -.045, y1 + .04, 0); ecrou(k, INV.laiton, .02, -.045, y1 + .075, .012);
    for (const s of [1, -1]) k.boite('invCuir', o.harnais, .04, .3, .07, s * .075, y0 + .04, .1); k.tire(); }
  g.add(monter(k)); return habiller(g);
}
