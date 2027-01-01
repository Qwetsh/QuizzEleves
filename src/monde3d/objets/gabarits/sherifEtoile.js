/* ÉTOILE DE SHÉRIF : insigne de laiton patiné à cinq branches, chacune finie par une boule ; branches taillées en biseau, bord perlé, rinceaux gravés ;
   en travers, une banderole où le mot SHERIFF est creusé lettre par lettre ; au dos, l'épingle et sa charnière.
   (Cinq branches, et non six : une étoile jaune à six branches épinglée sur la poitrine évoquerait tout autre chose.)
   sherifEtoile({ laiton, clair, sombre, texte, R })
   Repère : l'insigne face à +z, centré en (0, 0). */
import { THREE, Kit } from '../../socle/index.js';
import { pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { SHERIF as C, TAU, etoile5, facettes, geoDe, lettres } from './sherifOutils.js';

export function sherifEtoile(P = {}) {
  const o = { laiton: C.laiton, clair: C.laitonClair, sombre: C.laitonSombre, texte: 'SHERIFF', R: .5, ...P };
  const { R } = o, r = R * .47, L1 = rgb(o.laiton), L2 = rgb(o.clair), L0 = rgb(o.sombre), contour = etoile5(R, r), NB = contour.length;
  /* Toutes les arêtes d'une étoile régulière sont à la même distance du centre : son contour rentré est le même, en plus petit.
     Le relief tient donc en un profil (échelle du contour → hauteur) : listel arrondi, gorge, puis biseau qui monte jusqu'au centre. */
  const PROFIL = [[1, -.016], [1, .012], [.992, .022], [.97, .0295], [.935, .0305], [.9, .0275], [.885, .02], [.875, .011], [.86, .0085], [.845, .0125], [.835, .019], [0, .092]], RUPTURES = [7, 9, 11];   // rangs où l'arête reste vive
  const hauteur = e => { let i = PROFIL.length - 2; while (i > 1 && PROFIL[i][0] < e) i--; const [a, za] = PROFIL[i], [b, zb] = PROFIL[i + 1]; return za + (zb - za) * (a - e) / (a - b || 1); };
  const normales = contour.map((a, i) => { const b = contour[(i + 1) % NB], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), apo = contour[0][0] * normales[0][0] + contour[0][1] * normales[0][1];
  const echelle = (x, y) => { const q = ((Math.atan2(y, x) - Math.PI / 2) / TAU * NB % NB + NB) % NB | 0; return (x * normales[q][0] + y * normales[q][1]) / apo; };
  const coups = (x, y) => .0035 * (bruit3(x * 11, y * 11, 3) - .5) - .007 * Math.exp(-(((x + R * .22) / .03) ** 2 + ((y + R * .5) / .024) ** 2)) - .005 * Math.exp(-(((x - R * .5) / .022) ** 2 + ((y - R * .2) / .026) ** 2));   // le métal a vécu : bosselé, deux chocs
  const sur = (x, y, h = 0) => [x, y, hauteur(echelle(x, y)) + coups(x, y) + h];
  const teinte = (x, y, e) => { const n = bruit3(x * 9, y * 9, 1), m = pas01(.42, .75, bruit3(x * 5 + 4, y * 5, 2) * .7 + .3 * bruit3(x * 24, y * 24, 5)); if (e > .885) return mele(L2, L1, .1 + .5 * m); if (e > .838) return fois(L0, .9); return mele(mele(L1, L2, .15 + .4 * n), L0, Math.min(.92, .8 * pas01(.7, .84, e) + .5 * m)); };
  const g = new THREE.Group();
  for (let q = 0; q < NB; q++) { const A = contour[q], B = contour[(q + 1) % NB]; let d = 0; // un pan de métal par demi-branche, coupé aux arêtes vives
    for (const f of RUPTURES) { const rangs = PROFIL.slice(d, f + 1).flatMap(([e, z], i, T) => i && T[i - 1][0] - e > .2 ? Array.from({ length: 16 }, (_, j) => { const t = (j + 1) / 16, e0 = T[i - 1][0], z0 = T[i - 1][1]; return [e0 + (e - e0) * t, z0 + (z - z0) * t]; }) : [[e, z]]), P = [], CO = [], I = [], m = 12; d = f;
      for (const [e, z] of rangs) for (let j = 0; j <= m; j++) { const x = (A[0] + (B[0] - A[0]) * j / m) * e, y = (A[1] + (B[1] - A[1]) * j / m) * e; P.push(x, y, z + (e < 1 ? coups(x, y) : 0)); CO.push(...teinte(x, y, e)); }
      for (let i = 0; i < rangs.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
      g.add(piece('bronze', geoDe(P, I, CO))); } }
  const k = new Kit(31); k.varie = .03;
  k.plaque('bronze', '#6b4a1c', contour.map(([x, y]) => [x * .998, y * .998]), .004, 0, 0, -.016);
  for (let i = 0; i < 5; i++) { // boules au bout des branches, collier à leur pied
    const a = Math.PI / 2 + TAU * i / 5, c = Math.cos(a), s = Math.sin(a), q = R * 1.035; k.boule('bronze', o.clair, R * .098, c * q, s * q, .012, { n: 26 });
    k.pousse(c * (R * .925), s * (R * .925), .01, 0, 1, 0, a - Math.PI / 2); k.tore('bronze', o.laiton, R * .05, R * .018, 0, 0, 0, { rx: Math.PI / 2, n: 18 }); k.tore('bronze', o.sombre, R * .062, R * .007, 0, R * .022, 0, { rx: Math.PI / 2, n: 18 }); k.tire();
    // rinceau gravé : de la tige, sur l'arête, partent deux paires de volutes qui s'enroulent, une graine au cœur
    const place = (u, v) => sur(c * v - s * u, s * v + c * u, .0004);
    for (const m of [1, -1]) for (const [v0, e] of [[R * .45, .9], [R * .59, .55]]) { const cu = m * R * .078 * e, cv = v0 + R * .062 * e, d0 = Math.atan2(v0 - cv, -cu), r0 = Math.hypot(v0 - cv, cu), pts = []; for (let j = 0; j <= 30; j++) { const t = j / 30, an = d0 + m * t * 1.3 * TAU, q2 = r0 * (1 - .8 * t); pts.push(place(cu + Math.cos(an) * q2, cv + Math.sin(an) * q2)); } k.tube('bronze', o.sombre, pts, R * .0068 * (.5 + .5 * e), 40, 5); k.boule('bronze', o.sombre, R * .012 * e, ...pts.at(-1), { n: 7, sz: .5 });
      for (let j = 1; j <= 3; j++) k.boule('bronze', o.sombre, R * (.0105 - .002 * j) * (.4 + .6 * e), ...place(m * R * (.035 + .032 * j) * e, v0 - R * (.0 + .012 * j) * e), { n: 6, sz: .5 }); }
    k.tube('bronze', o.sombre, [.43, .5, .58, .66, .74, .79].map(v => place(0, R * v)), R * .0062, 12, 5); k.boule('bronze', o.sombre, R * .011, ...place(0, R * .8), { n: 7, sz: .5 });
  }
  for (let i = 0; i < NB; i++) { const a = contour[i], b = contour[(i + 1) % NB], l = Math.hypot(b[0] - a[0], b[1] - a[1]) * .935, m = Math.round(l / (R * .037)); for (let j = i % 2 ? 0 : 1; j < m + (i % 2 ? 0 : 0); j++) { const t = j / m, x = (a[0] + (b[0] - a[0]) * t) * .937, y = (a[1] + (b[1] - a[1]) * t) * .937; if (Math.hypot(x, y) > R * .86) continue; k.boule('bronze', o.clair, R * .0145, x, y, .031, { n: 7 }); } }
  /* banderole : plaque ajourée aux lettres, posée sur un fond noirci ; deux plis en queue d'aronde derrière */
  const h = R * .216, X = lettres(o.texte, h, .1), W = X.l / 2 + R * .07, Hb = R * .185, zb = .1, yc = R * .02, RA = R * 2.6;
  const courbe = Q => Q.map(([x, y]) => { const a = x / RA; return [Math.sin(a) * (RA + y), yc + Math.cos(a) * (RA + y) - RA]; });
  const barre = (w, hh, m = 24) => [...Array.from({ length: m + 1 }, (_, i) => [-w + 2 * w * i / m, -hh]), ...Array.from({ length: m + 1 }, (_, i) => [w - 2 * w * i / m, hh])];
  k.plaque('bronze', o.sombre, courbe(barre(W - .006, Hb - .006)), .03, 0, 0, zb - .014);
  k.plaque('bronze', o.clair, courbe(barre(W, Hb)), .012, 0, 0, zb + .012, { trous: X.trous.map(courbe), bord: .0025 });
  for (const q of X.ilots) k.plaque('bronze', o.clair, courbe(q), .012, 0, 0, zb + .012, { bord: .0015 });
  for (const s of [1, -1]) { const y = s * (Hb - R * .016); k.tube('bronze', o.laiton, courbe(Array.from({ length: 25 }, (_, i) => [-W + 2 * W * i / 24, y])).map(([a, b]) => [a, b, zb + .0205]), R * .0125, 40, 6); }
  for (const s of [1, -1]) { // plis et queues
    k.plaque('bronze', o.sombre, courbe(s > 0 ? [[W, -Hb], [W - R * .1, -Hb], [W - R * .1, -Hb - R * .07]] : [[-W, -Hb], [-W + R * .1, -Hb - R * .07], [-W + R * .1, -Hb]]), .012, 0, 0, zb - .012);
    const q = courbe([[W - R * .1, Hb - R * .07], [W + R * .2, Hb - R * .07], [W + R * .12, -R * .035], [W + R * .2, -Hb - R * .07], [W - R * .1, -Hb - R * .07]]).map(([x, y]) => [x * s, y]); k.plaque('bronze', o.laiton, s > 0 ? q.reverse() : q, .014, 0, 0, zb - .028, { bord: .003 });
    k.boule('bronze', o.clair, R * .022, s * (W + R * .075), yc - R * .115, zb - .018, { n: 10, sz: .6 });
  }
  k.add('bronze', facettes(R * .105, R * .045, R * .05, .01), o.clair, { y: R * .345, z: .075 }); k.add('bronze', facettes(R * .09, R * .038, R * .045, .01), o.clair, { y: -R * .27, z: .085 });
  // dos : épingle d'acier, charnière, crochet
  k.tube('acier', C.argent, [[-R * .5, R * .16, -.03], [R * .52, R * .16, -.03]], .007, 2, 6); k.cone('acier', C.argentClair, .007, .05, 8, R * .52, R * .16, -.03, { rz: -Math.PI / 2 });
  k.boite('bronze', o.laiton, .06, .05, .02, -R * .5, R * .16 - .025, -.024); k.tube('bronze', o.laiton, [[R * .44, R * .16 - .03, -.02], [R * .46, R * .16 - .035, -.034], [R * .46, R * .16 + .0, -.04], [R * .45, R * .16 + .012, -.03]], .007, 12, 6);
  g.add(monter(k)); return g;
}
