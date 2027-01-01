/* CASQUE LUNAIRE : coque blanche de sortie, calotte rapportée, grande visière au film d'or enchâssée dans un cadre vissé, joint de caoutchouc ; écouteurs, lampes frontales
   de chaque côté, antenne, filets orange et bleu sur le sommet, bague de verrouillage au cou.
   cosmonauteCasque({ blanc, orange, bleu, or, antenne, lampes })
   Repère des coiffes : le tour de tête (rayon ≈ .5) sur y = 0, le visage vers +z ; la bague du cou descend à y = -.68. Le casque est plein : il cache toute la tête. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, uni, oeuf, pas01, rgb, mele, fois, bruit3, finesse } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { COSMO, habillerCosmo, pieceCosmo, nappe, bague, vis, pousseAxe, ecusson } from './cosmonauteOutils.js';

const TAU = Math.PI * 2, PI2 = Math.PI / 2;

export function cosmonauteCasque(P = {}) {
  const o = { ...COSMO, antenne: true, lampes: true, ...P };
  const A = .6, B = .6, C = .61, YC = 0, a0 = 1.14, ec = -.05, eh = .55, N = 2.7;                    // coque ; ouverture de la visière : demi-angles et forme (superellipse)
  const pt = (a, e, d = 0) => { const X = Math.sin(a) * Math.cos(e), Y = Math.sin(e), Z = Math.cos(a) * Math.cos(e), n = [X / A, Y / B, Z / C], l = Math.hypot(...n); return [[A * X + n[0] / l * d, YC + B * Y + n[1] / l * d, C * Z + n[2] / l * d], n.map(v => v / l)]; };
  const S = (c, n = N) => Math.sign(c) * Math.abs(c) ** (2 / n), contour = (t, d) => [(a0 + d / .6) * S(Math.cos(t)), ec + (eh + d / .6) * S(Math.sin(t))];
  // distance au bord de la visière, le long de la coque (négative dedans)
  const bordV = (x, y, z) => { const X = x / A, Y = (y - YC) / B, Z = z / C, r = Math.hypot(X, Y, Z) || 1, e = Math.asin(Y / r), a = Math.atan2(X, Z), u = Math.abs(a / a0), v = Math.abs((e - ec) / eh), q = (u ** N + v ** N) ** (1 / N) || 1e-6, gu = (u / q) ** (N - 1) / a0 / Math.max(.3, Math.cos(e)), gv = (v / q) ** (N - 1) / eh; return (q - 1) * .6 / (Math.hypot(gu, gv) || 1); };
  const bulle = (x, y, z) => { const X = x / A, Y = (y - YC) / B, Z = z / C, k = Math.hypot(X, Y, Z), l = Math.hypot(X / A, Y / B, Z / C); return l < 1e-9 ? -A : k * (k - 1) / l; };
  const ext = (x, y, z) => uni(uni(bulle(x, y, z), Math.max(Math.hypot(x, z) - .43, Math.abs(y + .5) - .12), .09), oeuf(x, y + .475, z - .135, .385, .165, .385), .15);   // bulle, cou, mentonnière (les museaux y tiennent)
  const pose = (a, e, d) => { const [q, n] = pt(a, e); let t = 0; for (let i = 0; i < 6; i++) t -= ext(q[0] + n[0] * t, q[1] + n[1] * t, q[2] + n[2] * t); return [q.map((c, i) => c + n[i] * (t + d)), n]; };   // comme pt, mais sur la coque entière (mentonnière comprise)
  const ligne = z => .385 + (z - .47) * .42;                                                       // bord de la calotte rapportée : au-dessus de la visière, il descend vers la nuque
  const coque = (x, y, z) => { const e = ext(x, y, z), v = z > 0 ? bordV(x, y, z) : 9;
    const h = Math.max(.02 * pas01(-.014, .014, y - ligne(z)), .042 * pas01(.112, .082, v)) * pas01(-.014, .014, v) - .034 * pas01(.014, -.014, v);   // calotte, cadre vissé, logement de la visière : des marches douces, leurs arêtes sont couvertes par un jonc
    return Math.max((e - h) * .74, -.62 - y); };
  const W = rgb(o.blanc), W2 = rgb(o.creme), OM = rgb(o.ombre), G = rgb(o.gris);
  const teinte = (x, y, z, nx, ny) => { const v = z > 0 ? bordV(x, y, z) : 9; if (v < .012) return rgb(o.noir); if (ny < -.9 && y < -.6) return rgb(o.noir);
    let c = mele(W, OM, .3 * bruit3(x * 5, y * 5, z * 5)); if (v < .088) c = mele(c, G, .22); return mele(c, W2, .5 * Math.max(0, ny)); };
  const g = new THREE.Group();
  g.add(pieceCosmo('cosmoCoque', sculpte(coque, [-.68, -.66, -.7, .68, .68, .72], .0148, { couleur: teinte, ombre: .6 })));

  // visière : calotte d'or en grille polaire ; le film renvoie le ciel noir, l'horizon clair et le sol lunaire
  const OR = rgb(o.or), clair = rgb('#ffd772'), brun = rgb('#8a4708'), sol = rgb('#b9771c'), nr = finesse(44, 18), nt = finesse(112, 48);
  g.add(pieceCosmo('cosmoVisiere', nappe(nr, nt, (r, t) => { const th = t * TAU, a = a0 * r * S(Math.cos(th)), e = ec + eh * r * S(Math.sin(th)), [p] = pt(a, e, .012 - .03 * r ** 10);
    const hz = -.2 - .05 * a * a + .022 * Math.sin(a * 5 + .6), h = e - hz; let c = mele(mele(sol, brun, pas01(0, -.34, h)), mele(clair, OR, pas01(0, .24, h)), pas01(-.018, .018, h)); if (h > 0) c = mele(c, brun, .45 * pas01(.35, .75, h)); return [p, c]; })));

  // la Terre, qui se reflète en petit au-dessus de l'horizon
  { const at = .42, et = .27, rt = .05; g.add(pieceCosmo('cosmoTerre', nappe(finesse(18, 8), finesse(48, 20), (r, t) => { const th = t * TAU, u = Math.cos(th) * r, v = Math.sin(th) * r, [p] = pt(at + u * rt / .6, et + v * rt / .6, .0155 - .004 * r ** 6);
    const nuage = bruit3(u * 1.6 + v * 1.8 + 7, v * 5.2 - u * 1.4, 3.3), terre = bruit3(u * 2.1 + 1, v * 2.1, 8), jour = pas01(-.55, .5, u * -.6 + v * .6 + .12);
    return [p, fois(mele(mele(rgb('#0b4cc0'), rgb('#4c8a4a'), pas01(.6, .68, terre)), [.95, .97, 1], .9 * pas01(.58, .72, nuage) + .35 * pas01(.8, 1, r)), .06 + 1.05 * jour)]; }))); }

  const k = new Kit(71); k.varie = .02;
  const anneau = (d, off, n = 140) => Array.from({ length: n }, (_, i) => pose(...contour(i / n * TAU, d), off)[0]);
  k.tube('cosmoGomme', o.noir, anneau(.006, .026), .026, finesse(220, 110), 8, true);                   // joint de caoutchouc
  k.tube('argent', o.acier, anneau(.036, .043), .009, finesse(220, 110), 7, true);                       // jonc d'aluminium
  for (let i = 0; i < 18; i++) { const t = (i + .5) / 18 * TAU, [q, n] = pose(...contour(t, .06), .041), v = vers(n); k.pousse(...q, v.ry, 1, v.rx); vis(k, .0125); k.tire(); }
  k.tube('cosmoGomme', o.gris, anneau(.1, .02), .011, finesse(220, 110), 6, true);                       // arête du cadre
  { const j = []; for (let i = 0; i <= 120; i++) { const a = -Math.PI + i / 120 * TAU; let e = .6; for (let n = 0; n < 24; n++) { const [q] = pt(a, e); e += (ligne(q[2]) - q[1]) * 1.2; } j.push(pt(a, e, .009)[0]); } j.pop(); k.tube('cosmoGomme', o.gris, j, .0135, finesse(200, 100), 6, true); }   // arête de la calotte
  // filets du commandant : orange large, bleu fin de part et d'autre, du cadre à la nuque
  const filet = (x0, w, c, e) => { const R = rgb(c), f0 = .74, f1 = Math.PI - .02; g.add(pieceCosmo('cosmoCoque', nappe(finesse(64, 28), 4, (u, v) => { const x = x0 + w * (v * 2 - 1), f = f0 + (f1 - f0) * u, s = Math.sqrt(1 - (x / A) ** 2), y = YC + B * s * Math.sin(f), z = C * s * Math.cos(f), n = [x / A / A, y / B / B, z / C / C], l = Math.hypot(...n), d = (y > ligne(z) ? .02 : 0) + e - (Math.abs(v - .5) > .49 ? .006 : 0); return [[x + n[0] / l * d, y + n[1] / l * d, z + n[2] / l * d], R]; }, { retourne: true }))); };
  filet(0, .05, o.orange, .0035); for (const s of [1, -1]) filet(s * .084, .014, o.bleu, .0035);
  // vis au bord de la calotte
  for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const z = .42 - i * .12, y = ligne(z) + .035, r2 = 1 - ((y - YC) / B) ** 2 - (z / C) ** 2; if (r2 < .02) continue; const x = s * A * Math.sqrt(r2), n = [x / A / A, y / B / B, z / C / C], l = Math.hypot(...n); if (Math.abs(x) < .16) continue; const nn = n.map(q => q / l), v = vers(nn); k.pousse(x + nn[0] * .021, y + nn[1] * .021, z + nn[2] * .021, v.ry, 1, v.rx); vis(k, .011); k.tire(); }

  // écouteurs : un disque étagé de chaque côté, grille d'aération, capuchon orange
  for (const s of [1, -1]) { k.pousse(s * .575, -.06, -.1, s * (PI2 + .06)); const c = (m, q, r1, r0, h, z, n = 48) => k.cyl(m, q, r1, r0, h, n, 0, -h / 2, z, { rx: PI2 });
    c('cosmoGomme', o.grisF, .175, .18, .05, .02); c('cosmoCoque', o.blanc, .15, .165, .05, .06); k.tore('argent', o.acier, .155, .008, 0, 0, .08, { n: 48 }); c('cosmoCoque', o.gris, .112, .118, .03, .09); k.tore('cosmoCoque', o.bleu, .112, .01, 0, 0, .104, { n: 44 });
    for (let i = 0; i < 6; i++) { k.pousse(0, 0, .086, 0, 1, 0, i / 6 * TAU + .3); k.pousse(.134, 0, 0); vis(k, .0105); k.tire(); k.tire(); }
    for (let i = 0; i < 5; i++) k.boite('cosmoGomme', o.noir, .13 * Math.sqrt(1 - ((i - 2) / 3) ** 2) * 1.2, .011, .012, 0, (i - 2) * .027 - .0055, .106);
    k.tire(); }

  // lampes de sortie aux tempes : boîtier à ailettes sur un pied, lentille allumée
  if (o.lampes) for (const s of [1, -1]) { k.pousse(s * .625, .235, .06, s * .1, 1, .03); const c = (m, q, r1, r0, h, z, n = 36, t = {}) => k.cyl(m, q, r1, r0, h, n, 0, -h / 2, z, { rx: PI2, ...t });
    k.boite('cosmoCoque', o.grisF, .1, .07, .12, -s * .06, -.035, -.02);
    c('cosmoCoque', o.blanc, .078, .062, .18, .03); c('cosmoCoque', o.orange, .0795, .0772, .02, .083); c('argent', o.acier, .087, .08, .03, .128); k.tore('argent', o.acier, .079, .011, 0, 0, .145, { n: 36 });
    for (let i = 0; i < 4; i++) c('cosmoCoque', o.grisF, .066 - i * .006, .066 - i * .006, .01, -.07 - i * .019, 28); c('cosmoCoque', o.grisF, .044, .044, .08, -.095, 20);
    c('cosmoLampe', '#9fc4ee', .074, .074, .008, .143); c('cosmoLampe', '#e6f1ff', .058, .058, .008, .146, 32); k.boule('cosmoLampe', '#fffdf4', .04, 0, 0, .147, { n: 16, sz: .4 }); k.tire(); }

  // antenne : embase, ressort, fouet et bille
  if (o.antenne) { const p = [.63, .03, -.17], d = [.2, 1, -.16]; pousseAxe(k, p, d);
    k.cyl('cosmoCoque', o.grisF, .03, .038, .08, 20, 0, 0, 0); k.cyl('argent', o.acier, .022, .03, .03, 20, 0, .08, 0); k.tube('acierFin', '#7e858f', Array.from({ length: 73 }, (_, i) => { const a = i / 72 * TAU * 6; return [Math.cos(a) * .017, .11 + i / 72 * .1, Math.sin(a) * .017]; }), .0055, 150, 6);
    k.cyl('argent', o.acier, .018, .018, .02, 16, 0, .208, 0); k.cyl('acierFin', o.grisF, .008, .013, .36, 10, 0, .225, 0); k.cyl('cosmoCoque', o.orange, .0145, .0145, .045, 14, 0, .42, 0); k.boule('cosmoCoque', o.orange, .036, 0, .61, 0, { n: 20 }); k.tire(); }

  { const [q, n] = pt(.86, .83, .024), v = vers(n); k.pousse(...q, v.ry, 1, v.rx, .1); ecusson(k, .085); k.tire(); }   // écusson de mission
  // bague du cou, joint, et prise d'air à l'arrière
  k.tore('cosmoGomme', o.noir, .435, .02, 0, -.605, 0, { rx: PI2, n: 64 }); k.pousse(0, -.655, 0); bague(k, .44, .085, { couleur: o.bleu, loquets: [.55, -.55, Math.PI], crans: 48, e: .036 }); k.tire();
  { const [q, n] = surface(ext, [0, -.28, -1], [0, 0, 1]), v = vers(n); k.pousse(...q, v.ry, 1, v.rx); k.cyl('argent', o.acier, .062, .07, .05, 32, 0, -.025, .015, { rx: PI2 }); k.cyl('cosmoCoque', o.orange, .05, .05, .05, 32, 0, -.025, .03, { rx: PI2 }); k.cyl('cosmoGomme', o.noir, .034, .034, .01, 24, 0, -.005, .056, { rx: PI2 }); k.tire(); }
  g.add(monter(k)); return habillerCosmo(g);
}
