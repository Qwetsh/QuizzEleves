/* MIROIR À MAIN : glace ovale bombée dans un cadre roulé, couronne de flammes (or et cœur incandescent) ou de perles,
   manche tourné serti de gemmes, braises qui s'envolent.
   miroirMain({ metal, metalNom, clair, glace, lueurGlace, flammes: { coeur, n } | null, gemmes, braises, a, b })
   Repère : glace face à +z, manche vers le bas, bout du manche en y = 0. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { ovale } from './livre.js';

const glaces = {};
const matGlace = (em) => glaces[em] ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .85, roughness: .06, clearcoat: 1, emissive: em, emissiveIntensity: 1 });
/* langue de feu : base large, pointe qui ondule ; le long de +y, longueur L, demi-largeur w, s = sens de l'ondulation */
const flamme = (L, w, s = 1, n = 10) => { const d = [], g = []; for (let i = 0; i <= n; i++) { const t = i / n, l = w * Math.sin(Math.PI * (.5 + .5 * t)) ** .7 * (1 - t * .15), o = s * w * .9 * Math.sin(t * Math.PI * 1.1) * t; d.push([o + l, t * L]); g.push([o - l, t * L]); } return [...d.slice(0, -1), [s * w * .2 + 0, L * 1.08], ...g.slice(0, -1).reverse()]; };

export function miroirMain(P = {}) {
  const o = { metal: '#e0ae48', metalNom: 'or', clair: '#f6dc8a', glace: '#ff5030', lueurGlace: '#8a1404', flammes: { coeur: '#c43a08', pointe: '#d8780c', n: 13 }, gemmes: '#d0102a', braises: true, a: .17, b: .22, ...P };
  const k = new Kit(59); k.varie = .03;
  const a = o.a, b = o.b, Lm = .3, yc = Lm + .05 + b, M = o.metalNom, mc = o.metal, cl = o.clair;
  // flammes autour du cadre (sauf en bas, vers le manche)
  if (o.flammes) { const F = o.flammes, n = F.n;
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1) - .5) * Math.PI * 1.55, grand = i % 2 === 0, L = (grand ? .21 : .14) * (1 - .2 * Math.abs(t) / 2.4), w = grand ? .055 : .04, s = t < 0 ? -1 : 1;
      const x = Math.sin(t) * (a + .01), y = yc + Math.cos(t) * (b + .01);
      k.pousse(x, y, -.01 - (grand ? 0 : .006), 0, 1, 0, -Math.atan2(Math.sin(t) * b, Math.cos(t) * a));
      k.plaque(M, grand ? mc : cl, flamme(L, w, s), .02, 0, -.02, 0, { bord: .005 });
      k.plaque('lumineux', grand ? F.coeur : F.pointe, flamme(L * .62, w * .5, s), .006, 0, -.005, .014, {});
      k.tire();
    }
  }
  // cadre roulé, filet, grènetis
  k.plaque(M, mc, ovale(a + .03, b + .03), .04, 0, yc, -.02, { bord: .008 });
  k.tube(M, mc, ovale(a + .016, b + .016, 72).map(([x, y]) => [x, yc + y, .026]), .03, 120, 12, true);
  k.tube(M, cl, ovale(a - .012, b - .012, 72).map(([x, y]) => [x, yc + y, .04]), .009, 120, 8, true);
  // glace bombée qui rougeoie, reflets
  k.dome('miroir', o.glace, 1, 0, yc, .022, { sx: a, sy: .05, sz: b, rx: Math.PI / 2, n: 48 });
  const bombe = (x, y) => .022 + .05 * Math.sqrt(Math.max(0, 1 - (x / a) ** 2 - (y / b) ** 2)) + .005;
  const trait = (x0, y0, x1, y1, r) => k.tube('lumineux', '#ffd9a8', Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; return [x, yc + y, bombe(x, y)]; }), r, 16, 6);
  trait(-a * .7, b * .1, -a * .2, b * .7, .012); trait(-a * .62, -b * .15, -a * .45, b * .05, .009);
  k.plaque('lumineux', '#ffffff', etoile(.04, .008, 4), .004, a * .4, yc - b * .38, bombe(a * .4, -b * .38));
  // gemmes : une grosse en haut, deux sur les flancs
  const serti = (x, y, r) => { k.tore(M, cl, r * 1.2, r * .3, x, y, .045, { n: 18 }); k.boule('gemme', o.gemmes, r, x, y, .05, { n: 7, sz: .62 }); };
  serti(0, yc + b + .045, .038); serti(-(a + .04), yc, .024); serti(a + .04, yc, .024);
  // manche : col, bagues serties, poire, bouton
  k.tour(M, mc, [[.0, 0], [.032, .004], [.042, .03], [.036, .06], [.028, .1], [.026, .16], [.032, .22], [.04, .26], [.032, .29], [.04, Lm], [.058, Lm + .04], [.036, Lm + .07]], 28);
  for (const y of [.1, .22]) { k.tore(M, cl, .032, .009, 0, y, 0, { rx: Math.PI / 2, n: 20 }); k.boule('gemme', o.gemmes, .016, 0, y, .036, { n: 6, sz: .6 }); }
  k.boule(M, cl, .026, 0, -.01, 0, { n: 14 }); k.boule('gemme', o.gemmes, .016, 0, -.034, 0, { n: 6 });
  if (o.braises) for (const [x, y, z, r] of [[-.24, yc + .2, .04, .014], [.25, yc + .26, .02, .011], [.05, yc + b + .2, .03, .012], [-.13, yc + b + .17, -.01, .009], [.18, yc + b + .12, .05, .008], [-.26, yc - .02, .06, .009]])
    k.boule('lumineux', o.flammes?.pointe || '#d8780c', r, x, y, z, { n: 10 });
  const g = monter(k); for (const m of g.children) if (m.name === 'miroir') m.material = matGlace(o.lueurGlace);
  return g;
}
