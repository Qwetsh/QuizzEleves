/* OS DE DRAGON (ingrédient) : gros os massif à deux têtes noueuses (deux condyles à chaque bout), fût épais un peu arqué, ivoire
   ancien patiné de jaune dans les creux, une fêlure sombre près d'une tête, une rune gravée au milieu du fût dont le creux luit
   d'une lueur ambrée (rare : la lueur légère).
   ingOs({ ivoire, patine, felure, rune, longueur, epaisseur })
   Repère : os couché le long de x, centré à l'origine ; la rune sur la face +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, uni, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

const seg2 = (x, y, a, b) => { const ux = b[0] - a[0], uy = b[1] - a[1]; let t = ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy); t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - a[0] - ux * t, y - a[1] - uy * t); };

export function ingOs(P = {}) {
  const o = { ivoire: '#dcba74', patine: '#ac8444', felure: '#4a3018', rune: '#ff9a1a', longueur: .5, epaisseur: .046, ...P };
  const L = o.longueur / 2, E = o.epaisseur;
  const arc = x => .018 * (1 - (x / L) ** 2);
  const RUNE = [[[0, -.03], [0, .03]], [[0, .03], [-.02, .01]], [[0, .03], [.02, .01]], [[0, -.004], [-.017, -.024]], [[0, -.004], [.017, -.024]]].map(s => s.map(([x, y]) => [x - .01, y + .012]));
  const FEL = [[L * .5, .03], [L * .56, .012], [L * .52, -.004], [L * .6, -.02], [L * .57, -.036]];
  const runeD = (x, y) => { let m = 9; for (const [a, b] of RUNE) m = Math.min(m, seg2(x, y, a, b)); return m; };
  const felD = (x, y) => { let m = 9; for (let i = 0; i + 1 < FEL.length; i++) m = Math.min(m, seg2(x, y, FEL[i], FEL[i + 1])); return m; };
  const f = (x, y, z) => {
    const yy = y - arc(x), ax = Math.abs(x), rf = E * (1 + .32 * pas01(L * .45, L * .85, ax)) + .003 * (bruit3(x * 30, y * 30, z * 30) - .5);
    let d = Math.hypot(yy, z) - rf; d = Math.max(d, ax - L * .86);
    for (const s of [-1, 1]) for (const t of [-1, 1]) d = uni(d, Math.hypot(x - s * L * .9, yy - t * E * .78, z) - E * 1.22, E * .7);
    for (const s of [-1, 1]) d = uni(d, Math.hypot(x - s * L * .99, yy, z * 1.15) - E * .9, E * .5);   // bout entre les condyles
    if (z > 0 && d < .02) { d += .0055 * Math.exp(-((runeD(x, y) / .0042) ** 2)); d += .004 * Math.exp(-((felD(x, y) / .0026) ** 2)); }
    return d;
  };
  const IV = rgb(o.ivoire), PA = rgb(o.patine), FE = rgb(o.felure), RU = rgb(o.rune);
  const teinte = (x, y, z, nx, ny, nz) => {
    if (z > 0 && runeD(x, y) < .0052) return RU;
    if (z > 0 && felD(x, y) < .0034) return FE;
    let c = mele(IV, fois(IV, 1.05), bruit3(x * 20, y * 20, z * 20));
    c = mele(c, PA, .55 * pas01(.55, .8, bruit3(x * 9 + 4, y * 9, z * 9)) + .35 * pas01(L * .6, L * 1.05, Math.abs(x)) * (1 - Math.max(0, ny)));
    return c;
  };
  const g = new THREE.Group();
  g.add(piece('os', sculpte(f, [-L * 1.15, -E * 2.6, -E * 2.2, L * 1.15, E * 2.8, E * 2.2], .0034, { couleur: teinte, ombre: .7 })));
  // lueur au fond de la rune
  const k = new Kit(19); k.eclat = 1.9;
  for (const [a, b] of RUNE) {
    const pts = []; for (let i = 0; i <= 4; i++) { const t = i / 4, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; pts.push(surface(f, [x, y, .2], [0, 0, -1])[0]); }
    k.tube('lumineux', o.rune, pts.map(p => [p[0], p[1], p[2] - .0004]), .0032, 8, 6);
  }
  g.add(monter(k));
  return g;
}
