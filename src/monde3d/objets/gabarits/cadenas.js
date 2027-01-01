/* CADENAS : gros corps de fer bombé (bandeaux d'acier en haut et en bas, rivets), anse d'acier épaisse, entrée de serrure,
   et un cercle de runes gravées qui luisent autour de la serrure.
   cadenas({ fer, acier, rune, runes: [noms], largeur, hauteur })
   Repère : posé sur y = 0, face vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, pave, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

/* runes : traits dans une case [0,1]² (x vers la droite, y vers le haut) */
const RUNES = {
  fehu: [[.3, 0, .3, 1], [.3, .55, .75, .82], [.3, .82, .72, 1]],
  raido: [[.3, 0, .3, 1], [.3, 1, .72, .78], [.72, .78, .3, .55], [.3, .55, .75, 0]],
  algiz: [[.5, 0, .5, 1], [.5, .5, .12, .95], [.5, .5, .88, .95]],
  thurisaz: [[.3, 0, .3, 1], [.3, .78, .72, .5], [.72, .5, .3, .22]],
  dagaz: [[.12, 0, .12, 1], [.88, 0, .88, 1], [.12, 1, .88, 0], [.12, 0, .88, 1]],
  othala: [[.5, 1, .82, .66], [.82, .66, .5, .34], [.5, .34, .18, .66], [.18, .66, .5, 1], [.5, .34, .15, 0], [.5, .34, .85, 0]],
  tiwaz: [[.5, 0, .5, 1], [.5, 1, .15, .65], [.5, 1, .85, .65]],
  sowilo: [[.25, 1, .6, .72], [.6, .72, .35, .32], [.35, .32, .72, 0]],
};

export function cadenas(P = {}) {
  const o = { fer: '#4c5260', acier: '#c3ccd8', rune: '#1450c8', runes: ['fehu', 'algiz', 'raido', 'othala', 'tiwaz', 'dagaz', 'thurisaz', 'sowilo'], largeur: .36, hauteur: .32, epaisseur: .15, ...P };
  const W = o.largeur / 2, Hc = o.hauteur, E = o.epaisseur / 2, F = rgb(o.fer), A = rgb(o.acier);
  const corps = (x, y, z) => { const yy = y - Hc / 2, bombe = .012 * Math.max(0, 1 - (x / W) ** 2 - (yy / (Hc / 2)) ** 2); return pave(x, yy, z, W, Hc / 2, E + bombe, .055) - .006 * (bruit3(x * 14, y * 14, z * 14) - .5); };
  const teinte = (x, y, z, nx, ny) => { const bande = y < .05 || y > Hc - .05; const c = bande ? mele(A, fois(A, .8), .5 * bruit3(x * 9, y * 9, z * 9)) : mele(F, fois(F, 1.3), .2 + .5 * bruit3(x * 8, y * 8, z * 8)); return mele(c, fois(c, 1.15), .3 * Math.max(0, ny)); };
  const g = new THREE.Group(); g.add(piece('acier', sculpte(corps, [-W - .02, -.02, -E - .03, W + .02, Hc + .02, E + .03], .007, { couleur: teinte, ombre: .55 })));
  const k = new Kit(53); k.varie = .03;
  // anse : un U épais qui sort du dessus
  const ra = W * .58, hA = .1, pts = [[-ra, Hc - .03, 0], [-ra, Hc + hA, 0]]; for (let i = 1; i < 12; i++) { const t = Math.PI - i / 12 * Math.PI; pts.push([Math.cos(t) * ra, Hc + hA + Math.sin(t) * ra, 0]); } pts.push([ra, Hc + hA, 0], [ra, Hc - .03, 0]);
  k.tube('acier', o.acier, pts, .034, 64, 14);
  for (const s of [-1, 1]) k.tore('acier', '#8f97a4', .04, .01, s * ra, Hc + .005, 0, { rx: Math.PI / 2, n: 20 });
  // bandeaux et rivets
  const zf = E + .002;
  for (const y of [.05, Hc - .05]) k.boite('acier', '#9aa3b0', W * 2 - .06, .012, .012, 0, y - .006, zf + .004);
  for (const sx of [-1, 1]) for (const y of [.025, Hc - .025]) k.boule('acier', o.acier, .014, sx * (W - .04), y, zf + .006, { n: 10, sz: .6 });
  // entrée de serrure : écusson rond, trou de serrure noir
  const yc = Hc * .5, z0 = E + .012;
  k.cyl('acier', o.acier, .045, .048, .012, 28, 0, yc, z0 - .002, { rx: Math.PI / 2 });
  k.plaque('email', '#0c0d12', [...Array.from({ length: 13 }, (_, i) => { const t = -Math.PI / 3 + i / 12 * Math.PI * 5 / 3; return [Math.cos(t) * .016, .008 + Math.sin(t) * .016]; }), [-.011, -.032], [.011, -.032]], .006, 0, yc, z0 + .007);
  // runes en cercle autour de la serrure, et un anneau lumineux
  const Rr = Math.min(W, Hc / 2) * .72, cs = .052, ep = .0075, n = o.runes.length;
  o.runes.forEach((nom, i) => {
    const t = Math.PI / 2 - i / n * Math.PI * 2, cxr = Math.cos(t) * Rr * 1.05, cyr = yc + Math.sin(t) * Rr * .86;
    for (const [x0, y0, x1, y1] of RUNES[nom]) { const ax = cxr + (x0 - .5) * cs * .8, ay = cyr + (y0 - .5) * cs, bx = cxr + (x1 - .5) * cs * .8, by = cyr + (y1 - .5) * cs, l = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
      k.plaque('lumineux', o.rune, [[0, -ep / 2], [l, -ep / 2], [l, ep / 2], [0, ep / 2]], .003, ax, ay, E + .0135, { rz: a }); k.boule('lumineux', o.rune, ep / 2, ax, ay, E + .0135, { n: 6 }); k.boule('lumineux', o.rune, ep / 2, bx, by, E + .0135, { n: 6 }); }
  });
  const pr = []; for (let i = 0; i < 48; i++) { const t = i / 48 * Math.PI * 2; pr.push([Math.cos(t) * Rr * 1.05 * .62, yc + Math.sin(t) * Rr * .86 * .62, E + .0135]); } k.tube('lumineux', o.rune, pr, .0035, 96, 5, true);
  g.add(monter(k)); return g;
}
