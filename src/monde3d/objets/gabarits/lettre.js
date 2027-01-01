/* LETTRE SCELLÉE : enveloppe de parchemin (rabat en pointe, plis en creux), un ruban qui la ceinture, fermée par un gros cachet de cire
   à l'emblème en relief ; une pile de pièces posée devant.
   lettre({ papier, bord, largeur, hauteur, cire, embleme, ruban, pieces, or, clair })
   Exporte aussi, pour les autres gabarits de la famille grimoires :
     cachet({ cire, rayon, embleme, rubans, graine }) → groupe : cachet de cire coulé, empreinte en creux et emblème en relief
       (embleme : 'eclair' brisé, 'chut' doigt sur les lèvres, 'epees' croisées, 'question'), deux pans de ruban dessous ; face vers +z, centre à l'origine.
     pile(k, x, y, z, n, { or, clair, rayon, penche }) : n pièces empilées un peu de travers, posées sur y.
     embleme2d(nom) → (u, v) ↦ distance signée (négative dedans) d'un emblème dessiné dans le disque unité.
   Repère : enveloppe debout sur y = 0, face vers +z, centrée en x. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, inter, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { ruban, dalle } from './livre.js';

/* --- dessin 2D : distance à un segment, à une ligne brisée --- */
export const seg2 = (x, y, ax, ay, bx, by) => { const ux = bx - ax, uy = by - ay; let t = ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy); t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - ax - ux * t, y - ay - uy * t); };
export const brisee = (x, y, pts) => { let m = 9; for (let i = 0; i < pts.length - 1; i++) m = Math.min(m, seg2(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])); return m; };
/* point d'interrogation dans le disque unité : crosse (arc), tige, point */
export const pointQuestion = (n = 24) => { const pts = []; for (let i = 0; i <= n; i++) { const a = Math.PI * .95 - i / n * Math.PI * 1.45; pts.push([Math.cos(a) * .36, .34 + Math.sin(a) * .36]); } pts.push([0, -.12], [0, -.3]); return pts; };

export function embleme2d(nom) {
  if (nom === 'eclair') { // éclair brisé en deux : on renonce à ses pouvoirs
    const z = [[.3, .9], [-.22, .12], [.16, .06], [-.3, -.88]];
    return (u, v) => { const d = brisee(u, v, z) - .15, coupe = .075 - Math.abs(v + .55 * u - .06); return Math.max(d, coupe); };
  }
  if (nom === 'chut') { // doigt posé sur les lèvres closes : le vœu de silence
    return (u, v) => { const yl = v + .3 - .1 * u * u, levres = Math.max((Math.hypot(u / .86, yl / .34) - 1) * .3, .03 - Math.abs(yl + .02 * Math.cos(u * 5)), .2 - Math.abs(u)), doigt = seg2(u, v, 0, -.78, 0, .7) - .13; return Math.min(levres, doigt); };
  }
  if (nom === 'epees') { // deux épées croisées, lames vers le haut
    return (u, v) => { let m = 9; for (const s of [-1, 1]) { const ax = s * .62, ay = -.62, bx = -s * .6, by = .66; m = Math.min(m, seg2(u, v, ax * .7 + bx * .3, ay * .7 + by * .3, bx, by) - .085, seg2(u, v, ax, ay, ax * .7 + bx * .3, ay * .7 + by * .3) - .07, seg2(u, v, ax * .72 + bx * .28 + s * .17, ay * .72 + by * .28 - .17, ax * .72 + bx * .28 - s * .17, ay * .72 + by * .28 + .17) - .06, Math.hypot(u - ax, v - ay) - .11); } return m; };
  }
  if (nom === 'question') { const q = pointQuestion(); return (u, v) => Math.min(brisee(u, v, q) - .11, Math.hypot(u, v + .58) - .13); }
  return () => 9;
}

/* CACHET DE CIRE */
export function cachet(P = {}) {
  const o = { cire: '#a01818', rayon: .125, embleme: null, rubans: null, graine: 47, ...P };
  const s = o.rayon / .125, C = rgb(o.cire), E = embleme2d(o.embleme), ri = .075;
  const Re = a => s * (.125 + .01 * Math.sin(5 * a) + .007 * Math.sin(9 * a + 1) + .005 * Math.sin(13 * a + 2));
  const relief = (x, y) => { const r = Math.hypot(x, y) / s; return .0075 * pas01(.035, -.035, E(x / (ri * s), y / (ri * s))) * pas01(.085, .075, r); };
  const haut = (x, y) => { const r = Math.hypot(x, y) / s; return s * (.016 - .007 * pas01(.094, .084, r) + .005 * Math.exp(-(((r - .094) / .006) ** 2))) + s * relief(x, y); };
  const cire = (x, y, z) => { const e = Math.hypot(x, y) - Re(Math.atan2(y, x)); return inter(inter(e, z - haut(x, y), .008 * s), -z - .012 * s, .006 * s); };
  const teinte = (x, y, z, nx, ny, nz) => { const r = Math.hypot(x, y) / s; let c = mele(C, fois(C, 1.25), .2 + .4 * bruit3(x * 20 / s, y * 20 / s, z * 20 / s));
    if (nz > .5 && r < .086) c = relief(x, y) > .002 ? fois(C, 1.5) : fois(C, .72);
    return mele(c, fois(C, .7), .5 * pas01(.09, .1, r) * (nz < .5 ? 1 : 0)); };
  const g = new THREE.Group(); g.add(piece('email', sculpte(cire, [-.16 * s, -.16 * s, -.02 * s, .16 * s, .16 * s, .04 * s], Math.max(.0026, .0042 * s), { couleur: teinte, ombre: .6 })));
  if (o.rubans) {
    const kr = new Kit(o.graine); kr.varie = .03; const L = o.rubans.long ?? .27, w = o.rubans.large ?? .05;
    for (const sg of [-1, 1]) ruban(kr, 'velours', o.rubans.couleur, [[sg * .02 * s, -.06 * s, -.016 * s], [sg * .05 * s, -L * .5 * s, -.012 * s], [sg * .075 * s, -L * .8 * s, -.006 * s], [sg * .085 * s, -L * s, -.004 * s]], w * s, [0, 0, 1], .007 * s, 16);
    for (const sg of [-1, 1]) for (const f of [-1, 1]) ruban(kr, 'velours', o.rubans.couleur, [[sg * .085 * s + f * .008 * s, -(L - .005) * s, -.004 * s], [sg * .085 * s + f * .022 * s, -(L + .03) * s, -.002 * s]], .022 * s, [0, 0, 1], .007 * s, 4);
    g.add(monter(kr));
  }
  return g;
}

/* PILE DE PIÈCES : n pièces d'or un peu de travers, la première posée sur y */
export function pile(k, x, y, z, n, P = {}) {
  const o = { or: '#e0ae48', clair: '#f6dc8a', rayon: .042, ep: .013, penche: 0, ...P }, r = k.r;
  for (let i = 0; i < n; i++) {
    const dx = (r() - .5) * .012, dz = (r() - .5) * .012, yy = y + i * o.ep * 1.02;
    k.pousse(x + dx + o.penche * i * .004, yy, z + dz, r() * 6, 1, (r() - .5) * .05, (r() - .5) * .05);
    k.cyl('or', i % 2 ? o.or : o.clair, o.rayon, o.rayon, o.ep * .96, 26, 0, 0, 0);
    k.tore('or', o.clair, o.rayon * .82, o.ep * .2, 0, o.ep * .96, 0, { rx: Math.PI / 2, n: 26 });
    k.tire();
  }
}

/* ENVELOPPE SCELLÉE */
export function lettre(P = {}) {
  const o = { papier: '#a27a44', bord: '#5a3414', largeur: .5, hauteur: .34, cire: '#2a2a90', embleme: 'chut', ruban: '#1c2a78', pieces: 5, or: '#e0ae48', clair: '#f6dc8a', ...P };
  const W = o.largeur, H = o.hauteur, T = .024, yp = H * .36, PA = rgb(o.papier), BO = rgb(o.bord);
  const rabat = (x, y) => (yp + (H - yp) * Math.abs(x) / (W / 2)) - y;                 // < 0 dans le rabat (triangle du haut)
  const coussin = (x, y) => .006 * Math.max(0, 1 - (2 * x / W) ** 2) * Math.max(0, 1 - ((2 * y - H) / H) ** 2);
  const env = (x, y, z) => dalle(x, y - H / 2, z, W / 2, H / 2, T / 2 + coussin(x, y) * (z > 0 ? 1 : 0), .012, .006) - .0035 * pas01(.003, -.003, rabat(x, y)) * pas01(0, T / 2, z);
  const teinte = (x, y, z, nx, ny, nz) => {
    let c = mele(PA, fois(PA, 1.15), .25 + .5 * bruit3(x * 14, y * 14, z * 14));
    const bordure = Math.min(W / 2 - Math.abs(x), H / 2 - Math.abs(y - H / 2)); c = mele(c, BO, .55 * pas01(.05, 0, bordure));
    if (nz > .3) {
      const r = rabat(x, y); if (r > 0 && r < .012) c = fois(c, .62 + .38 * r / .012);          // ombre du rabat
      const pl = Math.abs(y - (H * .5) * (1 - Math.abs(x) / (W / 2)));                       // plis du bas, des coins vers le centre
      if (r > 0 && pl < .004) c = fois(c, .78);
    }
    return c;
  };
  const g = new THREE.Group(); g.add(piece('papier', sculpte(env, [-W / 2 - .01, -.01, -T / 2 - .01, W / 2 + .01, H + .01, T / 2 + .02], .0045, { couleur: teinte, ombre: .5 })));
  const k = new Kit(71); k.varie = .03;
  if (o.ruban) { // ruban qui ceinture l'enveloppe à la hauteur du cachet
    const yr = yp + .01, pts = [], hx = W / 2 + .003, hz = T / 2 + .004, p = .12;
    for (let i = 0; i < 120; i++) { const t = i / 120 * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t); pts.push([hx * Math.sign(c) * Math.abs(c) ** p, yr, (hz + (c > -.2 && sn > 0 ? .006 : 0)) * Math.sign(sn) * Math.abs(sn) ** p]); }
    ruban(k, 'velours', o.ruban, pts, .05, (q) => { const l = Math.hypot(q.x / hx, q.z / hz) || 1; return [q.x / hx / l, 0, q.z / hz / l]; }, .006, 160, true);
  }
  if (o.pieces) { pile(k, W * .36, 0, T / 2 + .07, o.pieces, { or: o.or, clair: o.clair }); pile(k, W * .36 - .085, 0, T / 2 + .1, Math.max(1, o.pieces - 3), { or: o.or, clair: o.clair }); }
  g.add(monter(k));
  const c = cachet({ cire: o.cire, rayon: .09, embleme: o.embleme }); c.position.set(0, yp, T / 2 + .006); g.add(c);
  return g;
}
