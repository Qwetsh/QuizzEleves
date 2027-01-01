/* CROC ACÉRÉ (ingrédient) : grand croc courbe en croissant, émail ivoire-ambre lisse qui pâlit vers la pointe aiguisée, racine plus
   sombre et mate, une lanière de cuir enroulée autour de la racine dont un bout pend, perle d'argent (rare : le détail précieux).
   ingCroc({ email, pointe, racine, racineSombre, cuir, perle, longueur, rayon })
   Repère : croc dans le plan xy, racine en bas près de l'origine, pointe en haut à droite (courbe vers +x), section aplatie en z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

export function ingCroc(P = {}) {
  const o = { email: '#d0923e', pointe: '#f4e2be', racine: '#a87240', racineSombre: '#6e4420', cuir: '#4e2c14', perle: '#d6dde8', longueur: .46, rayon: .048, ...P };
  const Lc = o.longueur, R = o.rayon, N = 28, plat = .74, tg = .2;   // tg : collet (limite racine / émail)
  // courbe de Bézier : racine (0, 0) → pointe, en croissant
  const B0 = [0, 0], B1 = [-.01, Lc * .72], B2 = [Lc * .4, Lc * .94];
  const bez = t => { const u = 1 - t; return [u * u * B0[0] + 2 * u * t * B1[0] + t * t * B2[0], u * u * B0[1] + 2 * u * t * B1[1] + t * t * B2[1]]; };
  const ray = t => t < tg ? R * (.3 + .7 * Math.sqrt(pas01(-tg * .15, tg, t))) : R * Math.pow(1 - (t - tg) / (1 - tg), .62) + .0012;
  const P0 = Array.from({ length: N + 1 }, (_, i) => bez(i / N));
  // distance au croc : point le plus proche sur la courbe (paramètre continu), moins le rayon à cet endroit (surface lisse, sans bourrelets aux raccords)
  const proche = (x, y) => { let m = 9, b = 0; for (let i = 0; i < N; i++) { const [ax, ay] = P0[i], ux = P0[i + 1][0] - ax, uy = P0[i + 1][1] - ay; let u = ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy); u = u < 0 ? 0 : u > 1 ? 1 : u;
    const d = Math.hypot(x - ax - ux * u, y - ay - uy * u); if (d < m) { m = d; b = (i + u) / N; } } return [m, b]; };
  const f = (x, y, z) => { const [m, t] = proche(x, y); return (Math.hypot(m, z / plat) - ray(t)) * plat; };
  // plan du collet
  const G = bez(tg), G2 = bez(tg + .01), T = [G2[0] - G[0], G2[1] - G[1]], lt = Math.hypot(...T); T[0] /= lt; T[1] /= lt;
  const cote = (x, y) => (x - G[0]) * T[0] + (y - G[1]) * T[1];
  // position le long du croc
  const tDe = (x, y) => proche(x, y)[1];
  const EM = rgb(o.email), PO = rgb(o.pointe), RA = rgb(o.racine), RS = rgb(o.racineSombre);
  const teinteEmail = (x, y, z) => { const t = tDe(x, y); let c = mele(EM, PO, pas01(.68, .98, t)); c = mele(c, fois(c, .9), .5 * bruit3(x * 40, y * 8, z * 40)); return mele(fois(EM, .86), c, pas01(tg, tg + .08, t)); };
  const teinteRacine = (x, y, z) => { const t = tDe(x, y); return mele(mele(RS, RA, pas01(0, tg, t)), fois(RA, .8), .4 * bruit3(x * 30, y * 30, z * 30)); };
  const bo = [-R * 1.6, -R * 1.2, -R, B2[0] + .03, B2[1] + .03, R];
  const g = new THREE.Group();
  g.add(piece('email', sculpte((x, y, z) => Math.max(f(x, y, z), -cote(x, y)), bo, .0032, { couleur: teinteEmail, ombre: .35 })));
  g.add(piece('os', sculpte((x, y, z) => Math.max(f(x, y, z), cote(x, y) - .001), bo, .0032, { couleur: teinteRacine, ombre: .5 })));
  // lanière de cuir : trois tours serrés autour de la racine, un bout qui pend avec une perle d'argent
  const k = new Kit(29); k.varie = .03;
  const tr = tg - .035, C = bez(tr), C2 = bez(tr + .01), ang = Math.atan2(C2[1] - C[1], C2[0] - C[0]) - Math.PI / 2, rr = ray(tr) * 1.02;
  k.pousse(C[0], C[1], 0, 0, 1, 0, ang);
  const spire = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2 * 2 - .4, h = -.008 + .014 * i / 48; spire.push([Math.cos(a) * rr * 1.03, h, Math.sin(a) * rr * plat * 1.1]); }
  k.tube('cuir', o.cuir, spire, .0052, 96, 8);
  const fin = spire.at(-1);
  k.tube('cuir', o.cuir, [fin, [fin[0] + .03, fin[1] - .012, fin[2] + .02], [fin[0] + .06, fin[1] - .06, fin[2] + .03], [fin[0] + .062, fin[1] - .11, fin[2] + .02]], .005, 24, 8);
  k.boule('argent', o.perle, .017, fin[0] + .062, fin[1] - .125, fin[2] + .02, { n: 16 });
  k.tore('argent', o.perle, .009, .0035, fin[0] + .061, fin[1] - .104, fin[2] + .02, { rx: Math.PI / 2, n: 14 });
  k.tire();
  g.add(monter(k)); return g;
}
