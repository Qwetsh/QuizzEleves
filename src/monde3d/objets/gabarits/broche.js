/* BROCHE EN FLEUR : rose héraldique à deux rangs de pétales émaillés (rose des Tudor : rouge dehors, blanche dedans), cœur d'or grenu,
   sépales verts entre les pétales, épingle d'acier qui dépasse derrière.
   broche({ exterieur, interieur, coeur, sepales, metal, couleur, clair, n, pierre })
   Repère : fleur face à +z, centrée en (0, 0) ; l'épingle court derrière, selon x. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, uni, moins, pas01, rgb, mele, fois } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { PI, galbe, taille } from './joaillerie.js';

/* rang de pétales : n disques autour du centre, chacun échancré au bout (le cœur héraldique) */
const rang = (n, d, r, a0) => (x, y) => {
  let v = Math.hypot(x, y) - d * .9;
  for (let i = 0; i < n; i++) { const a = a0 + i / n * PI * 2, cx = Math.cos(a) * d, cy = Math.sin(a) * d; v = uni(v, Math.hypot(x - cx, y - cy) - r, r * .25); v = moins(v, Math.hypot(x - Math.cos(a) * (d + r * 1.12), y - Math.sin(a) * (d + r * 1.12)) - r * .3, r * .12); }
  return v;
};

export function broche(P = {}) {
  const o = { exterieur: '#b81a28', interieur: '#f4eee6', coeur: '#e2b54a', clairCoeur: '#f8dc8c', sepales: '#2f7a2c', metal: 'argent', couleur: '#c3cbd5', clair: '#eef2f7', n: 5, pierre: null, ...P };
  const n = o.n, a0 = PI / 2, g = new THREE.Group();
  const R1 = rgb(o.exterieur), R2 = rgb(o.interieur), rose2 = mele(rgb(o.interieur), rgb('#e8a0a8'), .5);
  const f1 = rang(n, .19, .15, a0), f2 = rang(n, .1, .088, a0 + PI / n);
  // pétales du dehors : un peu creusés en coupe (les bords remontent)
  const v1 = (x, y, z) => { const r = Math.hypot(x, y); return galbe(f1(x, y), z - .035 * pas01(.06, .34, r), .026, .022); };
  g.add(piece('email', sculpte(v1, [-.38, -.38, -.04, .38, .38, .08], .0045, { ombre: .7, couleur: (x, y, z, nx, ny) => { const r = Math.hypot(x, y); return mele(fois(R1, .62), mele(R1, fois(R1, 1.2), .3 * Math.max(0, ny)), pas01(.06, .2, r)); } })));
  const v2 = (x, y, z) => { const r = Math.hypot(x, y); return galbe(f2(x, y), z - .05 - .025 * pas01(.04, .2, r), .022, .02); };
  g.add(piece('email', sculpte(v2, [-.22, -.22, .0, .22, .22, .12], .004, { ombre: .7, couleur: (x, y, z, nx, ny) => { const r = Math.hypot(x, y); return mele(rose2, R2, pas01(.04, .13, r)); } })));
  const k = new Kit(91); k.varie = .03;
  // sépales verts qui pointent entre les pétales du dehors
  for (let i = 0; i < n; i++) { const a = a0 + (i + .5) / n * PI * 2; k.pousse(Math.cos(a) * .2, Math.sin(a) * .2, -.005, 0, 1, 0, a - PI / 2); k.plaque('email', o.sepales, [[-.05, 0], [-.035, .08], [0, .17], [.035, .08], [.05, 0]], .014, 0, 0, 0, { bord: .005 }); k.tire(); }
  // cœur d'or grenu
  k.dome('or', o.coeur, 1, 0, 0, .075, { sx: .062, sy: .03, sz: .062, rx: PI / 2, n: 18 });
  if (o.pierre) taille(k, o.pierre, .036, .036, 7, { z: .1, rx: PI / 2 });
  else k.boule('or', o.clairCoeur, .016, 0, 0, .104, { n: 10 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.boule('or', o.clairCoeur, .013, Math.cos(a) * .042, Math.sin(a) * .042, .097, { n: 8 }); }
  // dos d'argent, épingle et fermoir
  k.plaque(o.metal, o.couleur, Array.from({ length: 40 }, (_, i) => { const t = i / 40 * PI * 2; return [Math.cos(t) * .2, Math.sin(t) * .2]; }), .016, 0, 0, -.04, { bord: .005 });
  k.tube('acier', '#b4bcc6', [[-.4, -.03, -.06], [.42, -.03, -.06]], .008, 2, 6); k.boule('acier', '#b4bcc6', .009, .43, -.03, -.06, { sx: 2.4, n: 8 });
  k.tore(o.metal, o.clair, .025, .008, -.4, -.03, -.06, { ry: PI / 2, n: 14 });
  k.tube(o.metal, o.couleur, [[.36, -.06, -.05], [.43, -.06, -.07], [.45, -.02, -.07], [.4, .0, -.06]], .01, 10, 6);
  g.add(monter(k)); return g;
}
