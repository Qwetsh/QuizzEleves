/* CACHE-POUSSIÈRE : long manteau de toile des cavaliers, pèlerine sur les épaules, col rabattu de velours côtelé, poches à rabat, martingale et fente
   dans le dos pour monter à cheval. Il s'ouvre sur un gilet de laine rayée, une chemise, une chaîne de montre, un ceinturon à boucle ovale ;
   foulard à fleurettes noué au cou. Aucune arme.
   sherifCachePoussiere({ toile, toile2, poussiere, doublure, gilet, chemise, foulard, col, cuir, fil, longueur })
   Manteau, manches, pèlerine, col et pans du foulard sont des nappes (grilles de points, sherifOutils.js) : bords nets, peu de triangles ; gilet et nœud sont sculptés.
   Repère : ourlet vers y = longueur, épaules vers y = .9, poitrine vers +z (porteur invisible de torse.js). */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, uni, moins, os2, oeuf, pas01, rgb, mele, fois, bruit3, finesse } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { corps, encolure, manche, ceinturer, poser } from './torse.js';
import { SHERIF as C, TAU, piqure, bandana, laine, toileCiree, pieceDe, concho, boucle, lame, nappe, applique, densifie } from './sherifOutils.js';

export function sherifCachePoussiere(P = {}) {
  const o = { toile: C.toile, toile2: C.toile2, poussiere: C.poussiere, doublure: C.doublure, gilet: '#37231a', chemise: '#d8c8a6', foulard: C.brique, col: '#4a2c17', cuir: C.cuir, fil: '#ead8ab', longueur: -.86, ...P };
  const T1 = rgb(o.toile), T2 = rgb(o.toile2), PO = rgb(o.poussiere), DO = rgb(o.doublure), GI = rgb(o.gilet), CH = rgb(o.chemise), CO = rgb(o.col), CU = rgb(o.cuir), CC = rgb(C.cuirClair), BQ = rgb(o.foulard), B0 = o.longueur;
  const M = [1, -1].map(s => manche(s, { L: .62, a: .41, av: .13, r0: .142, r1: .112, evase: .012, plis: .9 })), g = new THREE.Group(); g.userData.manches = M.map(m => ({ ...m, r0: .205 }));   // plus large en haut que la manche : la pèlerine suit le bras du héros avec elle
  const k = new Kit(61); k.varie = .03; const devant = [0, 0, -1], ecarte = ([q, n], h) => [q.map((v, j) => v + n[j] * h), n];
  const toile = (x, y, z, ny) => { let c = mele(T1, T2, .1 + .7 * bruit3(x * 4, y * 3, z * 4)); c = mele(c, fois(T1, 1.15), .3 * Math.max(0, ny)); return mele(c, PO, .8 * pas01(B0 + .55, B0, y + .25 * (bruit3(x * 6, y * 5, z * 6) - .5))); };

  const cousu = { P: [], N: [], C: [] }, coud = (geo, f) => { // pièce de la même toile (poches, martingale, pattes), toutes réunies en un maillage
    const q = geo.index ? geo.toNonIndexed() : geo, A = q.attributes.position, B = q.attributes.normal; for (let i = 0; i < A.count; i++) { const p = [A.getX(i), A.getY(i), A.getZ(i)], n = [B.getX(i), B.getY(i), B.getZ(i)]; cousu.P.push(...p); cousu.N.push(...n); cousu.C.push(...fois(toile(...p, n[1]), f)); } };

  /* --- le manteau : deux pans, du bord du devant à la couture du dos, fendue sous y = -.15 --- */
  const w = y => y > .1 ? .112 + .118 * pas01(.95, .25, y) : .23 + .1 * (.1 - y);                     // demi-ouverture du devant
  const S = (x, y, z) => { const a = Math.atan2(x, z), v = pas01(.25, -.6, y); return uni(corps(x, y, z) - .068, Math.max((Math.hypot(x, z * (1.24 - .1 * v)) - .355 - .215 * Math.max(0, .35 - y)) * .93, y - .36), .1) - (.036 + .014 * Math.sin(a * 3 + 1)) * Math.sin(a * 8 + 1.6 * bruit3(x * 3, y * 2, z * 3)) * v - .014 * (bruit3(x * 5, y * 4, z * 5) - .5); };
  const auS = (a, y, h = 0) => ecarte(surface(S, [Math.sin(a) * 1.15, y, Math.cos(a) * 1.15], [-Math.sin(a), 0, -Math.cos(a)]), h);
  const a0 = []; for (let i = 0; i <= 40; i++) { const y = B0 + (.86 - B0) * i / 40, [q] = surface(S, [w(y), y, 1.1], devant, 1.3); a0.push(Math.atan2(q[0], q[2])); }
  const bordA = y => { const t = Math.max(0, Math.min(39.999, (y - B0) / (.86 - B0) * 40)), i = t | 0; return a0[i] + (a0[i + 1] - a0[i]) * (t - i); };
  const basP = (x, z) => .45 + .175 * pas01(.1, .56, Math.abs(x)) + .03 * pas01(.0, -.3, z), nu = finesse(50, 24), nv = finesse(44, 22);
  const auPan = (s, a, y) => { const d = (a - bordA(y)) * .45, [q, n] = auS(s * a, y); return ecarte([q, n], .022 * Math.exp(-((d / .1) ** 2)) * pas01(.5, .1, y)); };   // le bord du devant se retourne un peu
  for (const s of [1, -1]) {
    const G = Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv + 1 }, (_, j) => { const u = i / nu, a1 = bordA(.2), y = .86 + (B0 + .016 * Math.sin((a1 + (Math.PI - a1) * u) * 8 + (s > 0 ? 0 : 2)) - .86) * (j / nv), A = bordA(y), fin = Math.PI - .004 - .17 * Math.max(0, -.15 - y); return auPan(s, A + (fin - A) * Math.pow(u, 1.12), y)[0]; }));
    g.add(pieceDe(toileCiree(), 'toile', nappe(G, .026, (p, n, i, j, envers) => { const [x, y, z] = p; if (envers) return i < 2 ? fois(toile(x, y, z, 0), .9) : fois(DO, (.7 + .5 * bruit3(x * 5, y * 5, z * 5)) * (1 - .3 * pas01(.1, .5, y))); const c = fois(toile(x, y, z, n[1]), 1 - .55 * pas01(.14, 0, basP(x, z) - y)); return j === nv || i === 0 ? fois(c, .82) : c; }, { sens: -s })));
    /* poche à rabat : carré de toile cousu, rabat en accolade, concho */
    const ap = .96, yp = -.1, rp = .44, place = (u, v) => auS(s * (ap + u / rp), yp + v), rect = (l, b, h) => densifie([[-l, b], [l, b], [l, h], [-l, h]], 7), rabat = densifie([[-.115, .125], [.115, .125], [.115, .055], [.06, .028], [0, .01], [-.06, .028], [-.115, .055]], 4);
    coud(applique(place, rect(.102, -.185, .1), .01, 6), .86); coud(applique((u, v) => ecarte(place(u, v), .009), rabat, .012, 6), 1.04);
    piqure(k, densifie([[-.09, .09], [-.09, -.173], [.09, -.173], [.09, .09]], 9).slice(0, 27).map(([u, v]) => ecarte(place(u, v), .0102)), o.fil, { pas: .022, r: .0036 });
    piqure(k, densifie([[-.103, .115], [-.103, .062], [-.055, .04], [0, .024], [.055, .04], [.103, .062], [.103, .115]], 5).slice(0, 31).map(([u, v]) => ecarte(place(u, v), .0212)), o.fil, { pas: .02, r: .0036 });
    { const [q, n] = place(0, .047); k.pousse(...q.map((v, j) => v + n[j] * .021), Math.atan2(n[0], n[2]), 1, -Math.asin(n[1])); concho(k, .023, { lobes: 8 }); k.tire(); }
    piqure(k, Array.from({ length: 30 }, (_, i) => { const y = .4 - (.34 - B0) * i / 29; return auPan(s, bordA(y) + .07, y); }), o.fil, { pas: .026, r: .0042 });
    piqure(k, Array.from({ length: 40 }, (_, i) => { const u = .04 + .92 * i / 39, y = B0 + .05, A = bordA(y), fin = Math.PI - .17 * (-.15 - y); return auPan(s, A + (fin - A) * u, y); }), o.fil, { pas: .028, r: .0042 });
    /* boutons d'argent d'un côté, boutonnières de l'autre ; martingale dans le dos */
    for (let i = 0; i < 5; i++) { const y = .34 - i * .215, [q, n] = auPan(s, bordA(y) + .15, y); k.pousse(...q, Math.atan2(n[0], n[2]), 1, -Math.asin(n[1])); if (s > 0) { k.cyl('acier', C.argent, .021, .023, .009, 16, 0, -.004, .004, { rx: Math.PI / 2 }); k.tore('acier', C.argentClair, .017, .0038, 0, 0, .009, { n: 14 }); k.boule('acier', C.argentSombre, .006, 0, 0, .009, { n: 6, sz: .5 }); } else k.boite('drap', '#3d2a15', .05, .008, .004, 0, -.004, 0); k.tire(); }
    coud(lame(Array.from({ length: 9 }, (_, i) => auS(s * (Math.PI - .75 * i / 8), .27, .002)), .042, .012), .84); { const [q, n] = auS(s * (Math.PI - .6), .27, .016); k.pousse(...q, Math.atan2(n[0], n[2]), 1, -Math.asin(n[1])); concho(k, .025, { lobes: 8 }); k.tire(); }
  }
  /* --- les manches : plis au coude, patte de serrage, double piqûre --- */
  for (const m of M) {
    const U = new THREE.Vector3(...m.D), A = new THREE.Vector3(0, 0, 1).addScaledVector(U, -U.z).normalize(), B = new THREE.Vector3().crossVectors(U, A), rond = (t, a, h = 0) => { // point de la manche : plis en accordéon au coude, revers un peu plus large
      const d = A.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)), c = m.P.map((v, j) => v + m.D[j] * m.L * t), b = bruit3(c[0] * 5 + d.x * .8, c[1] * 5 + d.y * .8, c[2] * 5 + d.z * .8), r = m.r0 + (m.r1 - m.r0) * t + .013 * Math.sin(t * 26 + 5 * b + Math.cos(a) * 1.2) * pas01(.3, .5, t) * pas01(.78, .68, t) + .008 * pas01(.765, .785, t) - .03 * pas01(.5, .25, t) + h; return [c.map((v, j) => v + d.getComponent(j) * r), d.toArray()]; };
    const na = finesse(44, 20), nt = finesse(28, 14);
    g.add(pieceDe(toileCiree(), 'toile', nappe(Array.from({ length: na }, (_, i) => Array.from({ length: nt + 1 }, (_, j) => rond(.06 + .96 * j / nt, TAU * i / na)[0])), .018, (p, n, i, j, envers) => { const t = .06 + .96 * j / nt, c = toile(...p, n[1]); return envers ? fois(DO, .8) : fois(c, (t > .78 ? .86 : 1) * (1 - .6 * pas01(.62, .4, t)) * (Math.abs(t - .775) < .017 ? .7 : 1)); }, { ferme: true })));
    for (const t of [.755, .97]) piqure(k, Array.from({ length: 31 }, (_, i) => rond(t, TAU * i / 30, .001)), o.fil, { pas: .024, r: .0038 });
    coud(lame(Array.from({ length: 9 }, (_, i) => rond(.885, -.9 + 1.5 * i / 8, .001)), .024, .009), .8);
    { const [q, n] = rond(.885, .42, .011); k.pousse(...q, Math.atan2(n[0], n[2]), 1, -Math.asin(n[1])); k.cyl('acier', C.argent, .015, .017, .008, 14, 0, -.004, .002, { rx: Math.PI / 2 }); k.tore('acier', C.argentClair, .012, .003, 0, 0, .006, { n: 12 }); k.tire(); }
  }
  /* --- la pèlerine : à chaque angle, le profil descend du cou à l'ourlet par-dessus l'épaule et le haut du bras --- */
  const pel = (x, y, z) => { const d = uni(corps(x, y, z) - .086, Math.min(...M.map(m => os2(x, y, z, m.P, [m.P[0] + m.D[0] * .5, m.P[1] + m.D[1] * .5, m.P[2] + m.D[2] * .5], .16, .186))), .15); return d - .022 * pas01(.8, .42, y) - .024 * Math.sin(Math.atan2(x, z) * 11 + 2 * bruit3(x * 3, 1, z * 3)) * pas01(.78, .42, y) * (1 - .8 * pas01(.24, .4, Math.abs(x))); };
  const descente = a => { const L = []; for (let i = 0; i <= 26; i++) { const f = 1.42 - 1.85 * i / 26, c = Math.cos(f), d = [Math.sin(a) * c, Math.sin(f), Math.cos(a) * c], [p] = surface(pel, [d[0] * 1.3, .62 + d[1] * 1.3, d[2] * 1.3], d.map(v => -v)); const r = Math.hypot(p[0], p[2]), b = basP(p[0], p[2]); if (r < .17) { L[0] = p; continue; } if (p[1] < b && L.length) { const e = L.at(-1), t = Math.max(0, Math.min(1, (e[1] - b) / (e[1] - p[1] || 1))); L.push(e.map((v, j) => v + (p[j] - v) * t)); break; } L.push(p); }
    const l = [0]; for (let i = 1; i < L.length; i++) l.push(l[i - 1] + Math.hypot(...L[i].map((v, j) => v - L[i - 1][j]))); return { long: l.at(-1), a: s => { let i = 0; while (i < L.length - 2 && l[i + 1] < s) i++; const t = (s - l[i]) / (l[i + 1] - l[i] || 1); return L[i].map((v, c) => v + (L[i + 1][c] - v) * t); } }; };
  const profil = (a, q) => { const D = descente(a); return Array.from({ length: q + 1 }, (_, j) => D.a(D.long * j / q)); };
  const np = finesse(100, 44), mp = finesse(18, 9), angleP = (i, t) => { const A = .5 + .16 * t; return A + (TAU - 2 * A) * i; };
  const colonnes = Array.from({ length: np + 1 }, (_, i) => { const p = [0, 1].map(t => profil(angleP(i / np, t), mp)); return p[0].map((q, j) => q.map((v, c) => v + (p[1][j][c] - v) * (j / mp))); });
  g.add(pieceDe(toileCiree(), 'toile', nappe(colonnes, .02, (p, n, i, j, envers) => envers ? fois(DO, .9) : fois(mele(mele(T1, T2, .05 + .6 * bruit3(p[0] * 4 + 2, p[1] * 3, p[2] * 4)), mele(fois(T1, 1.16), PO, .2), .35 * Math.max(0, n[1])), j === mp || i === 0 || i === np ? .8 : 1), { sens: -1 })));
  { const pt = (i, j) => { const a = Math.max(1, Math.min(np - 1, i)), b = Math.max(1, Math.min(mp - 1, j)), u = new THREE.Vector3(...colonnes[a + 1][b]).sub(new THREE.Vector3(...colonnes[a - 1][b])), v = new THREE.Vector3(...colonnes[a][b + 1]).sub(new THREE.Vector3(...colonnes[a][b - 1])); return u.cross(v).normalize().toArray(); };
    const entre = (i, j, t, di, dj) => colonnes[i][j].map((v, c) => v + (colonnes[i + di][j + dj][c] - v) * t);
    piqure(k, [...Array.from({ length: mp - 3 }, (_, j) => [entre(0, j + 3, .6, 1, 0), pt(0, j + 3)]), ...Array.from({ length: np - 1 }, (_, i) => [entre(i + 1, mp, .9, 0, -1), pt(i + 1, mp)]), ...Array.from({ length: mp - 3 }, (_, j) => [entre(np, mp - j, .6, -1, 0), pt(np, mp - j)])], o.fil, { pas: .026, r: .0042 }); }
  /* --- le gilet de laine rayée, la chemise dans son V --- */
  const V = y => .125 * (y - .5) / .42, nu0 = (x, y, z) => uni(corps(x, y, z) - .02, Math.max((Math.hypot(x, z * 1.24) - .292 - .16 * Math.max(0, .1 - y)) * .92, y - .16, -.3 - y), .05), basG = x => -.045 - .075 * Math.exp(-(((Math.abs(x) - .08) / .055) ** 2)) + .05 * pas01(.14, .3, Math.abs(x)), gilet = (x, y, z) => { let d = nu0(x, y, z); if (z > 0) { d = moins(d, Math.max((Math.abs(x) - V(y)) * .9, .5 - y), .008); d += .005 * Math.exp(-((x / .006) ** 2)) * pas01(.5, .47, y); } return Math.max(moins(d, encolure(x, y, z), .03), basG(x) - y, -.1 - z); };
  g.add(pieceDe(laine(), 'laine', sculpte(gilet, [-.36, -.15, -.12, .36, 1, .36], .0195, { ombre: .5, couleur: (x, y, z) => fois(GI, (1 - .4 * pas01(.1, .24, Math.abs(x))) * (1 - .5 * pas01(.06, .03, y) * pas01(-.01, .03, y))) })));
  const plastron = (x, y, z) => Math.max(moins(corps(x, y, z) - .008 + .004 * Math.exp(-((x / .005) ** 2)), encolure(x, y, z), .03), Math.abs(x) - .16, .44 - y, .05 - z);
  g.add(piece('drap', sculpte(plastron, [-.18, .42, .03, .18, .98, .32], .019, { ombre: .5, couleur: (x, y, z) => mele(CH, fois(CH, .75), .3 * bruit3(x * 9, y * 9, z * 9)) })));
  const sur = (f, x, y, h = 0) => ecarte(surface(f, [x, y, .9], devant), h);
  for (const s of [1, -1]) { // revers gansés du V, poches passepoilées
    k.add('veloursFin', lame(Array.from({ length: 13 }, (_, i) => { const y = .485 + .4 * i / 12; return sur(nu0, s * (Math.max(0, V(y)) + .016), y, .001); }), .018, .007), o.col);
    k.add('veloursFin', lame(Array.from({ length: 6 }, (_, i) => sur(nu0, s * (.1 + .1 * i / 5), .355 + .012 * i / 5, .001)), .012, .005), o.col);
  }
  /* boutons d'argent, montre : deux guirlandes de maillons, un cachet de laiton au milieu */
  for (let i = 0; i < 4; i++) { poser(k, nu0, [0, .45 - i * .08, .9], devant, .002); k.cyl('acier', C.argent, .016, .018, .008, 16, 0, -.004, .003, { rx: Math.PI / 2 }); k.tore('acier', C.argentClair, .0125, .003, 0, 0, .008, { n: 14 }); k.tire(); }
  const guirlande = (x0, y0, x1, y1, f, n) => { const p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return sur(nu0, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - f * Math.sin(Math.PI * t), .012)[0]; }); for (let i = 0; i < n; i++) { const a = p[i], b = p[i + 1], m = a.map((v, j) => (v + b[j]) / 2), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; k.pousse(...m, Math.atan2(-dz, dx), 1, 0, Math.atan2(dy, Math.hypot(dx, dz))); k.tore('acier', i % 2 ? C.argent : C.argentClair, .0125, .0036, 0, 0, 0, { n: 8, rx: i % 2 ? 1.2 : 0 }); k.tire(); } };
  for (const s of [1, -1]) guirlande(0, .37, s * .15, .358, .07, 11);
  { const p = sur(nu0, 0, .33, .014)[0]; k.cyl('acier', C.argent, .003, .003, .035, 6, p[0], p[1] - .005, p[2]); k.pousse(p[0], p[1] - .024, p[2], 0, 1); k.plaque('bronze', C.laitonClair, Array.from({ length: 16 }, (_, i) => [Math.cos(TAU * i / 16) * .016, Math.sin(TAU * i / 16) * .02]), .006, 0, 0, 0, { bord: .002 }); k.tire(); }
  /* --- le ceinturon : cuir ciré, deux piqûres, passants, boucle ovale à l'étoile --- */
  const yc = .1, hc = .046, ceint = ceinturer(nu0, [0, 1, 0], yc, hc, .011, .014);
  g.add(piece('cuirFin', sculpte((x, y, z) => Math.max(ceint(x, y, z), -.12 - z), [-.38, yc - .06, -.14, .38, yc + .06, .33], .0105, { ombre: .35, couleur: (x, y, z) => mele(CU, CC, (Math.abs(y - yc) > hc - .01 ? 0 : .2) + .4 * bruit3(x * 8, y * 8, z * 8)) })));
  for (const s of [1, -1]) piqure(k, Array.from({ length: 31 }, (_, i) => sur(ceint, -.27 + .54 * i / 30, yc + s * (hc - .013))), o.fil, { pas: .019, r: .0036 });
  for (const s of [1, -1]) k.add('cuirFin', lame(Array.from({ length: 7 }, (_, i) => sur(nu0, s * .165, yc - .056 + .112 * i / 6, .0255)), .015, .007), C.cuirSombre);
  poser(k, ceint, [0, yc, .9], devant, .002); boucle(k, .09, .062); k.tire();
  /* --- le col rabattu : velours côtelé, il monte au cou puis retombe sur la pèlerine, pointes écartées --- */
  const ncol = finesse(124, 60);
  g.add(piece('veloursFin', nappe(Array.from({ length: ncol + 1 }, (_, i) => { const A = .5, a = A + (TAU - 2 * A) * i / ncol, t = pas01(1.3, .5, Math.min(a, TAU - a)), D = descente(a), [x0, y0, z0] = D.a(0), r0 = Math.hypot(x0, z0), ca = x0 / r0, cb = z0 / r0, m = (r, y) => [ca * r, y0 + y, cb * r];
    return [m(.168, -.03), m(.17, .02), m(.176, .052), m(.192, .068), m(.212, .064), ...[.06, .1, .135, .17].map((s, j) => { const q = D.a(s + t * .075 * (j + 1) / 4), h = [.042, .034, .029, .024][j]; return [q[0] + ca * h * .6, q[1] + h * .8, q[2] + cb * h * .6]; })]; }), .015, (p, n, i) => fois(CO, i % 2 ? 1.5 : .62), { sens: -1 })));
  /* --- le foulard : un tour de cou roulé, un nœud, deux pans pointus et plissés --- */
  const rouge = (x, y, z, ny) => mele(mele(BQ, fois(BQ, .6), .6 * bruit3(x * 9, y * 9, z * 9)), fois(BQ, 1.3), .3 * Math.max(0, ny));
  const tourF = (x, y, z) => { const a = Math.atan2(x, z); return (Math.hypot(Math.hypot(x, (z - .012) * 1.0) - .162, (y - .985 + .1 * Math.max(0, Math.cos(a)) ** 1.5) * .8) - .05 - .009 * Math.sin(a * 5 + y * 46)) * .88; };
  const noeud = (x, y, z) => oeuf(x, y - .84, z - .262, .054, .048, .05) - .006 * Math.sin(x * 80 + y * 50);
  g.add(pieceDe(bandana(), 'bandana', sculpte((x, y, z) => uni(tourF(x, y, z), noeud(x, y, z), .02), [-.26, .76, -.25, .26, 1.1, .36], .0115, { ombre: .7, couleur: (x, y, z, nx, ny) => rouge(x, y, z, ny) })));
  for (const [s, dx, dy, ph] of [[1, .15, -.26, .4], [-1, .11, -.33, 1.9]]) { const nt = finesse(20, 10), ns = finesse(16, 8), l = Math.hypot(dx, dy);
    g.add(pieceDe(bandana(), 'bandana', nappe(Array.from({ length: nt + 1 }, (_, i) => Array.from({ length: ns + 1 }, (_, j) => { const t = i / nt, v = j / ns * 2 - 1, L = t < .62 ? .024 + .1 * pas01(-.1, .62, t) : .124 * Math.max(.02, (1 - t) / .38), b = v * L + .02 * Math.sin(t * 3), x = s * (.01 + dx * t) + s * -dy / l * b, y = .835 + dy * t + dx / l * b * .9; const z = surface(nu0, [x, Math.min(y, .84), .9], devant)[0][2]; return [x, y, Math.max(z + .022, .285 - .1 * t) + .016 * Math.sin(v * 5.5 + ph) * (1 - .45 * t) + .012 * t]; })), .009, (p, n, i, j) => fois(rouge(...p, n[1]), .8 + .3 * Math.sin((j / ns * 2 - 1) * 5.5 + ph) * (1 - .5 * i / nt) + .1), { sens: s }))); }
  const q = new THREE.BufferGeometry(); for (const [n, v] of [['position', cousu.P], ['normal', cousu.N], ['color', cousu.C]]) q.setAttribute(n, new THREE.Float32BufferAttribute(v, 3));
  g.add(pieceDe(toileCiree(), 'toile', q), monter(k)); return g;
}
