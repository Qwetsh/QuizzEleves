/* ARTÉFACT : relique antique, un scarabée ailé. Corps bombé de lapis (élytres séparées par un sillon, corselet, tête), mouchetures d'or,
   liserés de métal, six pattes ; les pattes avant brandissent un disque solaire (cabochon) ; ailes déployées en trois rangs de plumes émaillées.
   artefact({ corps, moucheture, metal, metalNom, clair, soleil, ailes: [rang du haut, rang du milieu, grandes plumes] | null, echelle })
   Repère : relique dressée face à +z, tête et soleil vers +y, centrée vers (0, 0) ; le dos plat en z = 0. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, uni, moins, oeuf, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

const TAU = Math.PI * 2;

/* aile droite (côté +x) : bord d'attaque qui monte vers la pointe, bord de fuite festonné (une plume par feston) ; r0 = racine, s = échelle du rang */
function aile(s, n, dy = 0) {
  const haut = [], bas = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; haut.push([.07 + .37 * s * t, .07 + dy + .1 * s * Math.sin(t * Math.PI * .62) - .03 * t * t]); }
  const xt = haut.at(-1)[0], yt = haut.at(-1)[1];
  for (let i = 0; i <= n; i++) { const t = i / n, x = xt - (xt - .08) * t, y = yt - .05 - (.12 * s + dy * .3) * Math.sin(t * Math.PI * .5) + .02 * t; bas.push([x, y]); if (i < n) { const t2 = (i + .5) / n, x2 = xt - (xt - .08) * t2, y2 = yt - .05 - (.12 * s + dy * .3) * Math.sin(t2 * Math.PI * .5) + .02 * t2; bas.push([x2 + .006, y2 - .028 * s]); } }
  return [...haut, ...bas];
}

export function artefact(P = {}) {
  const o = { corps: '#1b3a8e', moucheture: '#c8962a', metal: '#c99a40', metalNom: 'bronze', clair: '#ecc874', soleil: '#c8321a',
    ailes: ['#e8b850', '#1f8fa0', '#1b3a8e'], ...P };
  const M = o.metalNom, mc = o.metal, cl = o.clair;
  // ---- corps sculpté : élytres, corselet, tête ; sillon entre les élytres ----
  const Ea = .135, Eb = .17, Ec = .09, Ey = -.07, Ta = .12, Tb = .07, Tc = .072, Ty = .115, Hy = .2;
  const zt = (y) => Ec * Math.sqrt(Math.max(0, 1 - ((y - Ey) / Eb) ** 2));
  const f = (x, y, z) => {
    let d = Math.min(oeuf(x, y - Ey, z, Ea, Eb, Ec), oeuf(x, y - Ty, z, Ta, Tb, Tc));
    d = uni(d, oeuf(x, y - Hy, z, .07, .045, .04), .012);
    d = Math.max(d, -z - .004);                                                          // dos plat
    if (y < Ey + Eb * .78) d = moins(d, Math.hypot(x, z - zt(y)) - .0075, .004);           // sillon des élytres
    return d;
  };
  const CO = rgb(o.corps), MO = rgb(o.moucheture);
  const teinte = (x, y, z, nx, ny, nz) => { const m = bruit3(x * 170, y * 170, z * 170), c = mele(CO, fois(CO, 1.35), .3 * bruit3(x * 14, y * 14, z * 14)); return m > .88 ? mele(c, MO, Math.min(.85, (m - .88) * 12)) : c; };
  const g = new THREE.Group(); g.add(piece('email', sculpte(f, [-Ea - .02, Ey - Eb - .02, -.02, Ea + .02, Hy + .07, Ec + .02], .0045, { couleur: teinte, ombre: .55 })));
  const k = new Kit(109); k.varie = .03;
  // ---- liserés de métal : tour des élytres, du corselet, front ----
  const tour = (a, b, c, y0, q, n = 72, ouvert = null) => { const pts = []; for (let i = 0; i < n; i++) { const t = i / n * TAU; if (ouvert && ouvert(t)) continue; pts.push([Math.sin(t) * a * q, y0 + Math.cos(t) * b * q, c * Math.sqrt(1 - q * q) + .003]); } return pts; };
  k.tube(M, mc, tour(Ea, Eb, Ec, Ey, .95, 72), .009, 120, 8, true);
  k.tube(M, mc, tour(Ta, Tb, Tc, Ty, .94, 60), .008, 100, 8, true);
  k.tube(M, cl, tour(.07, .045, .04, Hy, .9, 40), .006, 60, 6, true);
  // ---- disque solaire brandi au-dessus de la tête ----
  const ys = Hy + .125, rs = .07;
  k.tore(M, mc, rs + .006, .011, 0, ys, .03, { n: 40 });
  k.dome('gemme', o.soleil, rs, 0, ys, .03, { rx: Math.PI / 2, sy: .45, n: 18 });
  k.cyl(M, mc, rs + .004, rs + .004, .02, 32, 0, ys - .01, .016, { rx: Math.PI / 2 });
  // ---- pattes : avant (tiennent le soleil), milieu, arrière ----
  const patte = (pts, r = .015) => { for (const s of [-1, 1]) { const q = pts.map(([x, y, z]) => [s * x, y, z]); k.tube(M, mc, q, r, 24, 7); k.boule(M, cl, r * 1.25, ...q[Math.floor(q.length / 2)], { n: 10 }); k.boule(M, mc, r * .9, ...q.at(-1), { n: 8 }); } };
  patte([[.08, Ty + .02, .035], [.13, Ty + .08, .045], [.1, ys - .02, .05], [.07, ys, .05]]);
  patte([[.1, Ty - .04, .03], [.19, Ty - .03, .04], [.22, Ey - .02, .04], [.25, Ey - .07, .035]]);
  patte([[.11, Ey - .06, .03], [.17, Ey - .14, .04], [.15, Ey - .2, .04], [.18, Ey - .24, .035]]);
  // ---- ailes déployées derrière le corps : trois rangs de plumes, liseré d'or ----
  if (o.ailes) for (const s of [-1, 1]) {
    const rangs = [[1, 7, .0, o.ailes[2], -.03], [.84, 6, .02, o.ailes[1], -.02], [.6, 5, .045, o.ailes[0], -.01]];
    for (const [sc, n, dy, c, z] of rangs) {
      const p = aile(sc, n, dy).map(([x, y]) => [s * x, y]);
      k.plaque('email', c, s > 0 ? p : p.slice().reverse(), .012, 0, 0, z, { bord: .003 });
    }
    const bord = aile(1, 7, 0).slice(0, 17).map(([x, y]) => [s * x, y + .004, -.018]);
    k.tube(M, cl, bord, .007, 40, 6);
  }
  g.add(monter(k)); return g;
}
