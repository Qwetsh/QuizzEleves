/* CHÂLE : grand châle de laine jeté sur des épaules invisibles, col roulé, pointe dans le dos, deux pans qui tombent devant,
   rayures tissées parallèles aux bords, franges, épingle.
   chale({ laine, laine2, rayure, rayure2, franges, epingle, metal })
   Repère : bas des pans vers y = 0, épaules vers y = .9, devant vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, uni, moins, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { corps, encolure, jupe } from './torse.js';

export function chale(P = {}) {
  const o = { laine: '#9a4a2c', laine2: '#6e2e1a', rayure: '#d8a24a', rayure2: '#3a2418', franges: '#d8a24a', epingle: '#8f8a80', metal: 'acier', ...P };
  const L1 = rgb(o.laine), L2 = rgb(o.laine2), R1 = rgb(o.rayure), R2 = rgb(o.rayure2);
  const S = (x, y, z) => uni(corps(x, y, z), Math.max(jupe(x, y, z, .3, .05), -.45 - y), .08) - .05 - .012 * Math.sin(Math.atan2(x, z) * 7 + y * 4) * pas01(.75, .3, y);   // dessus du châle, plis lâches
  const xi = y => .08 + .13 * Math.max(0, y + .15);                                     // bord intérieur des pans devant
  const bas = (x, z) => { const w = pas01(-.12, .12, z), X = Math.abs(x); return (.22 + .52 * X) * (1 - w) + (-.22 + 1.6 * Math.max(0, X - .27)) * w; };
  const f = (x, y, z) => {
    const s = S(x, y, z); let d = Math.max(s, -s - .026, bas(x, z) - y - .012 * Math.sin(x * 30));
    if (z > 0) d = moins(d, Math.max(Math.abs(x) - xi(y), -z), .02);
    d = moins(d, encolure(x, y, z) - .01, .03);
    const a = Math.atan2(x, z); d = uni(d, Math.hypot(Math.hypot(x, z * 1.1 + .02) - .215, (y - .94 + .03 * Math.cos(a)) * .95) - .055 - .006 * Math.sin(a * 14), .03);   // col roulé
    return d;
  };
  const teinte = (x, y, z, nx, ny) => {
    const e = y - bas(x, z), a = Math.atan2(x, z);
    let c = mele(L1, L2, .25 + .5 * bruit3(x * 9, y * 9, z * 9)); if (Math.sin(x * 70 + y * 20) > .6) c = fois(c, .9);   // grain de la laine
    if (y > .88 && Math.hypot(x, z * 1.1) < .3) c = mele(c, R2, .25);
    const zz = Math.abs(((x * 9 + (z > 0 ? 0 : 3)) % 1 + 1) % 1 - .5) * .09;   // chevrons
    if (e > .03 && e < .055) c = R2; else if (e > .07 + zz && e < .12 + zz) c = R1; else if (e > .135 && e < .155) c = R2; else if (e > .2 && e < .22) c = R1;
    if (z > 0 && y < .8) { const l = Math.abs(x) - xi(y); if (l > .03 && l < .05) c = R2; }
    return mele(c, fois(c, 1.2), .3 * Math.max(0, ny));
  };
  const g = new THREE.Group();
  g.add(piece('tissu', sculpte(f, [-.56, -.26, -.4, .56, 1.04, .42], .0095, { couleur: teinte, ombre: .65 })));
  const k = new Kit(131); k.varie = .08;
  const frange = (x, z0, dz) => { const y = bas(x, z0 > 0 ? 1 : -1) + .01, [q, n] = surface(f, [x, y, z0], [0, 0, dz]); if (Math.abs(q[1] - y) > .06 || Math.abs(f(...q)) > .01) return; const l = .09 + .02 * k.r(); k.boite('tissu', o.franges, .018, l, .016, q[0] + n[0] * .004, q[1] - l, q[2] + n[2] * .004, Math.atan2(n[0], n[2])); };
  for (let x = -.5; x <= .5; x += .03) frange(x, -.8, 1);                                // franges du dos
  for (const s of [1, -1]) for (let x = xi(-.2) + .015; x < .3; x += .026) frange(s * x, .8, -1);   // franges des pans
  { const y = .5, [q, n] = surface(f, [-.19, y, .8], [0, 0, -1]); k.pousse(q[0] + n[0] * .01, q[1], q[2] + n[2] * .01, Math.atan2(n[0], n[2]), 1, -.1, .5); k.tore(o.metal, o.epingle, .04, .008, 0, 0, 0, { n: 24 }); k.boite(o.metal, o.epingle, .008, .11, .008, 0, -.055, .006); k.boule(o.metal, o.epingle, .012, 0, .056, .006, { n: 8 }); k.tire(); }
  g.add(monter(k)); return g;
}
