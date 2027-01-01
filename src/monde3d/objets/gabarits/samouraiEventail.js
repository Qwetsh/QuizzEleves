/* ÉVENTAIL DE GUERRE (tessen, gunsen) : brins de fer laqués noirs, maîtres-brins damasquinés d'or, feuille d'or plissée au soleil rouge levé sur les vagues
   (au dos, la lune d'argent sur la nuit), rivet en fleur, cordon de soie et glands.
   samouraiEventail({ or, clair, soleil, nuit, laque, orange, soie, plis, ouverture, incline, porte })
   Repère : le rivet à l'origine, l'éventail ouvert vers +y, le soleil vers +z. porte : pendu par son rivet (la feuille en bas, le cordon remonte vers la ceinture). */
import { THREE, Kit } from '../../socle/index.js';
import { finesse, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { SAMOURAI as T, samouraiEtabli, samouraiGland, samouraiNoeud } from './samouraiOutils.js';

const TAU = Math.PI * 2;

export function samouraiEventail(P = {}) {
  const o = { or: T.or, clair: T.clair, feuille: '#d9a032', soleil: T.soleil, nuit: T.nuit, laque: T.rouge, noir: T.noir, orange: T.orange, soie: T.soie, plis: 16, ouverture: 2.3, incline: -.16, porte: false, ...P };
  const E = samouraiEtabli(), k = new Kit(75); k.varie = .03; const N = o.plis, W = o.ouverture, a0 = -W / 2, da = W / N, r0 = .4, R = 1;
  const KF = rgb(o.feuille), KS = rgb(o.soleil), KN = rgb(o.nuit), KA = rgb('#cfd6de');
  // feuille plissée : z en dents de scie, droite le long de chaque rayon
  const creux = .034, pli = a => { const q = (a - a0) / da, i = Math.floor(q), f = q - i; return i % 2 ? 1 - f : f; }, feuille = (a, r, h = 0) => [Math.sin(a) * r, Math.cos(a) * r, (pli(a) - .5) * 2 * creux * r + h];
  const pans = (mat, r1, r2, c, h, sens, n = 3, m = 6) => { for (let i = 0; i < N; i++) E.nappe(mat, n, m, (u, v) => { const a = a0 + da * (i + 1e-5 + .99998 * u), r = r1 + (r2 - r1) * v; return [feuille(a, r, h), c(a, r, i)]; }, { sens }); };
  const grainOr = (a, r, i) => mele(KF, fois(KF, 1.35), .55 * bruit3(a * 22, r * 16, i * .01) + (i % 2 ? .0 : .18));
  pans('bronze', r0, R, grainOr, .003, 1, 3, 9); pans('email', r0, R, () => KN, -.003, -1);
  // disque (soleil devant, lune derrière) : colonnes serrées vers ses bords, et une à chaque pli
  const disque = (mat, K, yc, rd, h, sens) => { const am = Math.asin(rd / yc), L = []; for (let i = 0; i <= 40; i++) L.push(Math.sin((i / 40 - .5) * Math.PI) * am); for (let i = 0; i <= N; i++) { const a = a0 + da * i; if (Math.abs(a) < am) L.push(a - 1e-5, a + 1e-5); } L.sort((x, y) => x - y);
    for (let i = 0; i < N; i++) { const b0 = a0 + da * i, b1 = b0 + da, U = L.filter(a => a > b0 && a < b1); if (U.length < 2) continue; E.nappe(mat, U, 2, (a, v) => { const q = Math.sqrt(Math.max(0, rd * rd - (yc * Math.sin(a)) ** 2)), r = yc * Math.cos(a) + q * (v * 2 - 1); return [feuille(a, r, h), K]; }, { sens }); }
    return Array.from({ length: 97 }, (_, i) => { const t = i / 96 * TAU, x = Math.cos(t) * rd, y = yc + Math.sin(t) * rd; return [Math.atan2(x, y), Math.hypot(x, y)]; }); };
  const YC = .77, RS = .192, tour = disque('email', KS, YC, RS, .006, 1); k.tube('or', o.clair, tour.map(([a, r]) => feuille(a, r, .007)), .005, finesse(150), 5); disque('argent', KA, YC, RS * .9, -.006, -1);
  // vagues (seigaiha) au bas de la feuille : fond de nuit, arcs d'or
  const rv = .565; for (let i = 0; i < N; i++) { const c = a0 + da * (i + .5); E.nappe('email', finesse(8, 6), 2, (u, v) => { const a = c + da * (u - .5) * .99998, x = u * 2 - 1, h = rv - .01 + .062 * Math.sqrt(Math.max(0, 1 - x * x)); return [feuille(a, r0 + (h - r0) * v, .0125), KN]; }, { sens: 1 });
    for (const [e, hh, y] of [[1, .062, rv - .01], [.66, .042, rv - .012], [.32, .022, rv - .014]]) k.tube('or', o.clair, Array.from({ length: 11 }, (_, j) => { const t = Math.PI * j / 10; return feuille(c + da * .497 * e * Math.cos(t), y + hh * Math.sin(t), .0145); }), .0042, finesse(16, 10), 5); }
  for (let i = 0; i <= N; i++) { const c = a0 + da * i; for (const [e, hh] of [[.9, .056], [.55, .034]]) { const L = []; for (let j = 0; j <= 10; j++) { const t = Math.PI * j / 10, a = c + da * .497 * e * Math.cos(t); if (a >= a0 && a <= -a0) L.push(feuille(a, .47 + hh * Math.sin(t), .0145)); } if (L.length > 3) k.tube('or', o.or, L, .0038, finesse(14, 8), 5); } }
  // ourlets de la feuille : laque noire en haut, filet d'or en bas
  for (const [r, c, e, m] of [[R, o.noir, .0115, 'email'], [r0, o.or, .0085, 'or'], [R - .03, o.laque, .005, 'email']]) for (let i = 0; i < N; i++) k.tube(m, c, [feuille(a0 + da * (i + 1e-5), r, r === R ? 0 : .01), feuille(a0 + da * (i + .5), r, r === R ? 0 : .006), feuille(a0 + da * (i + .99999), r, r === R ? 0 : .006)], e, 3, 6);
  // brins de fer laqués : un par pli ; les maîtres-brins, plus larges, montent jusqu'au bout
  const brin = (a, r1, w0, w1, z, e, maitre) => { const s = Math.sin(a), c = Math.cos(a), K = rgb(maitre ? o.laque : o.noir); for (const f of [1, -1]) E.nappe('email', maitre ? 24 : 9, 6, (u, v) => { const r = -.055 + (r1 + .055) * u, x = (v * 2 - 1), bt = Math.min(1, Math.min(u * (r1 + .055) / .03, (1 - u) * (r1 + .055) / .03)), w = (w0 + (w1 - w0) * u) * Math.sqrt(Math.max(.0, 1 - (1 - bt) ** 2)), X = x * w; return [[s * r + c * X, c * r - s * X, z + f * e * (1 - Math.abs(x) ** 4) * Math.min(1, bt + .15)], mele(K, fois(K, 1.8), .35 * (1 - Math.abs(x)))]; }, { sens: -f }); };
  for (let i = 1; i < N; i++) { const a = a0 + da * i, z = (i % 2 ? 1 : -1) * creux * .3 - .004 + .0016 * (i - N / 2); brin(a, r0 + .03, .019, .0165, z, .005); if (i % 2) for (const r of [.2, .29]) k.boule('or', o.clair, .0062, Math.sin(a) * r, Math.cos(a) * r, z + .005, { n: 8 }); }
  for (const g of [-1, 1]) { const a = g * W / 2, z = g > 0 ? .024 : .012; brin(a, R + .02, .036, .03, z, .013, true); const s = Math.sin(a), c = Math.cos(a), p = (r, x) => [s * r + c * x, c * r - s * x, z + .0125];
    k.tube('or', o.or, Array.from({ length: 13 }, (_, i) => p(.1 + .86 * i / 12, -.021)), .004, 20, 5); k.tube('or', o.or, Array.from({ length: 13 }, (_, i) => p(.1 + .86 * i / 12, .021)), .004, 20, 5);
    for (let i = 0; i < 9; i++) { const r = .16 + .095 * i; k.boule('or', o.clair, i % 2 ? .0075 : .0115, ...p(r, 0), { n: 10, sz: .7 }); } }
  // rivet (kaname) en fleur
  k.plaque('or', o.or, Array.from({ length: 60 }, (_, i) => { const a = i / 60 * TAU, q = .052 * (.82 + .18 * Math.abs(Math.cos(a * 3)) ** .6); return [Math.cos(a) * q, Math.sin(a) * q]; }), .012, 0, 0, .044, { bord: .004 }); k.dome('email', o.soleil, .02, 0, 0, .052, { rx: Math.PI / 2, sy: .6, n: 18 }); k.tore('or', o.clair, .022, .005, 0, 0, .053, { n: 22 }); k.cyl('or', o.or, .03, .03, .09, 18, 0, -.045, 0, { rx: Math.PI / 2 });
  const corps = E.groupe(); corps.add(monter(k));
  const g = new THREE.Group(), tourne = new THREE.Group(); tourne.add(...[...corps.children]); tourne.rotation.z = o.porte ? Math.PI : o.incline; g.add(tourne);
  // --- cordon : anneau au rivet, nœud, deux glands (ils pendent droit, quel que soit l'éventail)
  const F = samouraiEtabli(), q = new Kit(76); q.varie = .03;
  if (o.porte) { q.tore('or', o.or, .045, .009, 0, .06, .03, { n: 20 }); F.corde('plume', o.orange, [[0, .1, .03], [-.03, .2, .03], [0, .3, .02], [.03, .2, .03], [0, .1, .03]], .016, { maille: 3 }); samouraiNoeud(F, q, { c: o.orange, s: 1.5, r: .0125, coque: .1, pan: .11, ecart: .075, glands: o.soie, or: o.or, pose: (x, y, z) => [x, .05 + y, .075 + z] }); }
  else { q.tore('or', o.or, .034, .008, 0, -.067, .03, { n: 20 }); F.corde('plume', o.orange, [[0, -.08, .03], [-.03, -.13, .04], [-.008, -.2, .04]], .0155, { maille: 3 }); F.corde('plume', o.orange, [[0, -.08, .02], [.035, -.13, .03], [.008, -.2, .035]], .0155, { maille: 3 });
    samouraiNoeud(F, q, { c: o.orange, s: 1.75, r: .0115, coque: .115, pan: .15, ecart: .06, pose: (x, y, z) => [x, -.215 + y, .04 + z] }); for (const s of [1, -1]) samouraiGland(F, q, s * .11, -.488, .05, { c: o.soie, or: o.or, l: .25, r: .046 }); }
  for (const x of [...F.groupe().children]) g.add(x); g.add(monter(q)); return g;
}
