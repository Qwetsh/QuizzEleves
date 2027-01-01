/* PIERRE RUNIQUE : stèle de pierre levée, faces dressées, bords bosselés, une rune gravée en creux qui luit ; au-dessus, un petit nuage d'orage
   (boules fondues, ventre sombre) qui crache une pluie de gouttes lumineuses et un éclair ; quelques pièces perdues au pied.
   rune({ pierre, lueur, glyphe, largeur, hauteur, nuage: { couleur, clair, pluie, eclair, x } | null, pieces, or, clair })
   glyphe : nom d'une rune de RUNES_GRIMOIRE (grimoireEmbleme.js) : 'hagalaz' (la grêle), 'laguz' (l'eau), 'ansuz', 'kenaz', 'algiz'…
   Repère : posée sur y = 0, face gravée vers +z, centrée en x. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, oeuf, uni, inter, moins, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { RUNES_GRIMOIRE, traceRune } from './grimoireEmbleme.js';
import { seg2 } from './lettre.js';

export function rune(P = {}) {
  const o = { pierre: '#3e4250', lueur: '#b45aff', glyphe: 'hagalaz', largeur: .32, hauteur: .44, nuage: { couleur: '#2e2a3c', clair: '#6a6484', pluie: '#6a8aff', eclair: '#dcff5a' }, pieces: 0, or: '#e0ae48', clair: '#f6dc8a', ...P };
  const a = o.largeur / 2, b = o.hauteur, c = .08, zf = c * .7, cote = b * .52, ep = .026, yg = b * .5, PI = rgb(o.pierre);
  const traits = RUNES_GRIMOIRE[o.glyphe].map(([x0, y0, x1, y1]) => [(x0 - .5) * cote * .8, yg + (y0 - .5) * cote, (x1 - .5) * cote * .8, yg + (y1 - .5) * cote]);
  const sillon = (x, y) => { let m = 9; for (const [ax, ay, bx, by] of traits) m = Math.min(m, seg2(x, y, ax, ay, bx, by)); return m - ep / 2; };
  const stele = (x, y, z) => {
    let d = oeuf(x, y - b * .47, z, a * (1.06 - .14 * y / b), b * .56, c);
    d = inter(inter(d, Math.abs(z) - zf, .018), -y, .008);
    d += .007 * (bruit3(x * 16, y * 16, z * 16) - .5) + .012 * (bruit3(x * 5 + 3, y * 5, z * 5) - .5);
    return moins(d, Math.max(sillon(x, y), zf - .014 - z), .004);
  };
  const teinte = (x, y, z, nx, ny, nz) => { let col = mele(PI, fois(PI, 1.3), .2 + .55 * bruit3(x * 9, y * 9, z * 9)); col = mele(col, fois(PI, .72), .5 * pas01(.06, 0, y)); if (sillon(x, y) < .004 && z > 0) col = mele(col, rgb(o.lueur), .5); return col; };
  const g = new THREE.Group(); g.add(piece('roche', sculpte(stele, [-a * 1.1 - .02, -.01, -c - .02, a * 1.1 + .02, b * 1.06 + .02, c + .02], .0055, { couleur: teinte, ombre: .55 })));
  const k = new Kit(97); k.varie = .04;
  traceRune(k, 'lumineux', o.lueur, o.glyphe, 0, yg, zf - .008, cote, ep * .62, .006);
  if (o.nuage) { // nuage d'orage : sculpté à part, ventre plat et sombre, pluie et éclair
    const N = o.nuage, cx = N.x ?? a * .25, cy = b + .14, cz = .02, NC = rgb(N.couleur), CL = rgb(N.clair);
    const B = [[-.1, 0, 0, .066], [-.01, .04, 0, .088], [.09, .008, 0, .07], [.04, -.022, .035, .06], [-.055, -.026, .03, .056], [.0, -.01, -.035, .07], [.15, -.014, .0, .046]];
    const nu = (x, y, z) => { let d = 9; for (const [px, py, pz, r] of B) d = uni(d, Math.hypot(x - px, y - py, z - pz) - r, .035); return inter(d, -(y + .045), .02) + .005 * (bruit3(x * 22, y * 22, z * 22) - .5); };
    const tn = (x, y, z) => mele(NC, CL, pas01(-.04, .11, y) * (.75 + .25 * bruit3(x * 12, y * 12, z * 12)));
    const pn = piece('galet', sculpte(nu, [-.2, -.08, -.13, .23, .15, .12], .0055, { couleur: tn, ombre: .45 })); pn.position.set(cx, cy, cz); g.add(pn);
    const gouttes = [[-.11, -.08], [-.06, -.14], [-.01, -.075], [.04, -.13], [.09, -.07], [.13, -.15], [-.13, -.2], [.0, -.2], [.08, -.21], [.15, -.25], [-.08, -.27], [.05, -.29], [.12, -.33], [-.12, -.35]];
    for (const [x, y] of gouttes) { const px = cx + x + y * -.18, py = cy + y - .02; if (py < b * .92 && Math.abs(px) < a * .9) continue; k.boule('lumineux', N.pluie, .011, px, py, cz + .04 + (x * 37 % .05), { sy: 2.4, rz: -.18, n: 10 }); }
    const bolt = [[0, 0], [.034, 0], [.012, -.05], [.04, -.05], [-.012, -.135], [.002, -.072], [-.024, -.072]];
    k.plaque('lumineux', N.eclair, bolt, .008, cx - .075, cy - .04, cz + .07, { rz: -.12 });
  }
  if (o.pieces) for (let i = 0; i < o.pieces; i++) { const [x, z, rx, rz] = [[a * .95, c * 1.2, -.25, .5], [a * 1.25, c * .4, 1.2, .15], [-a * .9, c * 1.3, .2, -.4]][i % 3];
    k.pousse(x, .02, z, 0, 1, rx, rz); k.cyl('or', o.or, .036, .036, .011, 24, 0, -.0055, 0); k.tore('or', o.clair, .03, .0035, 0, .0055, 0, { rx: Math.PI / 2, n: 24 }); k.tire(); }
  g.add(monter(k)); return g;
}
