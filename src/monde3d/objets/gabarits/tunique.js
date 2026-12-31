/* TUNIQUE : tunique courte sans manches sur un porteur invisible (torse.js), couverte d'écailles de feuilles qui débordent en bas
   et sur les épaules, ceinture de rameau tressé, fleurs blanches, broche à gemme.
   tunique({ fond, feuille, feuilleClair, nervure, bois, or, fleur, coeurFleur, gemme, longueur, taille: taille des feuilles })
   Repère : bas vers y = longueur, épaules vers y = .9, poitrine vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, uni, moins, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { corps, encolure, jupe, poser } from './torse.js';

const lisse = (pts, n = 2) => { let p = pts; for (let k = 0; k < n; k++) { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } p = q; } return p; };
/* feuille de lierre à trois lobes, pointe vers +y, base en (0, 0) */
const LIERRE = lisse([[0, -.04], [.3, .02], [.56, .26], [.4, .36], [.46, .58], [.24, .6], [0, 1], [-.24, .6], [-.46, .58], [-.4, .36], [-.56, .26], [-.3, .02]]);
const feuille = L => LIERRE.map(([x, y]) => [x * L, y * L]);

export function tunique(P = {}) {
  const o = { fond: '#2c4f1e', feuille: '#4f8a2c', feuilleClair: '#8cc443', nervure: '#c4e08a', bois: '#6b4a2a', or: '#c9a24a', fleur: '#f4f0e2', coeurFleur: '#e8c34a', gemme: '#3fbf4a', longueur: -.28, taille: .13, evase: .22, ...P };
  const F = rgb(o.fond);
  const tronc = (x, y, z) => {
    let d = corps(x, y, z) - .03;
    d = uni(d, jupe(x, y, z, .29, o.evase, .26), .07);
    d = Math.max(d, o.longueur - y);
    d = moins(d, encolure(x, y, z), .04);
    for (const s of [1, -1]) d = moins(d, Math.hypot(x - s * .52, (y - .72) * .8, z * .9) - .17, .06);   // emmanchures : pas de manches
    return d;
  };
  const g = new THREE.Group();
  g.add(piece('tissu', sculpte(tronc, [-.5, o.longueur - .02, -.34, .5, 1.04, .36], .011, { couleur: (x, y, z, nx, ny) => mele(F, fois(F, 1.3), .3 * Math.max(0, ny) + .2 * bruit3(x * 8, y * 8, z * 8)), ombre: .7 })));
  const k = new Kit(81); k.varie = .06;
  const r = k.r;
  // écailles de feuilles : rangs du bas vers le haut, chaque rang recouvre le précédent ; pointes vers le bas
  const rangs = []; for (let y = o.longueur + .03; y < .9; y += o.taille * .62) rangs.push(y);
  rangs.forEach((y, j) => {
    const n = Math.round(15 + 4 * (y < .3 ? 1 : 0)), pas = 4.9 / n;
    for (let i = 0; i <= n; i++) {
      const a = -2.45 + (i + (j % 2) * .5) * pas; if (a > 2.5) continue;
      const [q, nn] = surface(tronc, [Math.sin(a) * .9, y, Math.cos(a) * .9], [-Math.sin(a), 0, -Math.cos(a)]); if (Math.abs(q[1] - y) > .05 || nn[1] > .8) continue;
      if (y > .62 && Math.abs(Math.sin(a)) < .3 && Math.cos(a) > 0 && y > .8) continue;   // l'encolure reste dégagée
      const v = vers(nn), L = o.taille * (1 + .18 * (r() - .5)) * (1 + .45 * pas01(.15, o.longueur, y)), c = r() < .3 ? o.feuilleClair : o.feuille;
      k.pousse(q[0] + nn[0] * (.012 + j * .0015), q[1] + o.taille * .35, q[2] + nn[2] * (.012 + j * .0015), v.ry, 1, v.rx, Math.PI + (r() - .5) * .5);
      k.pousse(0, 0, 0, 0, 1, -.32 - .4 * pas01(.15, o.longueur, y));
      k.plaque('cuir', c, feuille(L), .012, 0, 0, 0, { bord: .004 }); k.plaque('lisse', o.nervure, [[-.004, .05 * L], [.004, .05 * L], [.002, .8 * L], [-.002, .8 * L]], .004, 0, 0, .01);
      k.tire(); k.tire();
    }
  });
  for (const s of [1, -1]) for (const [zz, yy, inc, sc] of [[-.16, .8, .5, 1.3], [-.08, .86, .5, 1.45], [0, .88, .5, 1.55], [.08, .86, .5, 1.45], [.16, .8, .5, 1.3], [-.1, .74, .9, 1.2], [.1, .74, .9, 1.2]]) { // mancherons : grandes feuilles qui tombent de l'épaule
    const [q, nn] = surface(tronc, [s * .9, yy, zz], [-s, 0, 0]); k.pousse(q[0] + s * .01, q[1], q[2], s * Math.PI / 2, 1, 0, 0);
    k.pousse(0, 0, 0, 0, 1, -inc, Math.PI - s * zz * 1.5); k.plaque('cuir', inc > .6 ? o.feuilleClair : o.feuille, feuille(o.taille * sc), .014, 0, 0, 0, { bord: .004 }); k.plaque('lisse', o.nervure, [[-.004, .05], [.004, .05], [.002, o.taille * sc * .8], [-.002, o.taille * sc * .8]], .004, 0, 0, .01); k.tire(); k.tire();
  }
  { // ceinture : rameau tressé, deux brins qui s'enroulent
    const yc = .3; for (const ph of [0, Math.PI]) { const pts = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, [q, nn] = surface(tronc, [Math.sin(a) * .8, yc + .018 * Math.sin(a * 14 + ph), Math.cos(a) * .8], [-Math.sin(a), 0, -Math.cos(a)]); pts.push([q[0] + nn[0] * .03, q[1], q[2] + nn[2] * .03]); } k.tube('bois', o.bois, pts, .02, 200, 7, true); }
    poser(k, tronc, [0, yc, .6], [0, 0, -1], .05); k.plaque('or', o.or, feuille(.12).map(([x, y]) => [x, y - .05]), .016, 0, 0, 0, { bord: .004 }); k.boule('gemme', o.gemme, .03, 0, .01, .016, { n: 6, sz: .6, sy: 1.25 }); k.tire();
  }
  for (const s of [1, -1]) { // rinceaux d'or : deux vrilles qui descendent des épaules vers la ceinture
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, x = s * (.27 - .3 * t + .04 * Math.sin(t * 9)), y = .84 - .5 * t, [q, nn] = surface(tronc, [x, y, .9], [0, 0, -1]); pts.push(q.map((v, j) => v + nn[j] * .05)); }
    k.tube('or', o.or, pts, .011, 64, 6); for (const i of [4, 9, 13]) { const p = pts[i]; k.tore('or', o.or, .03, .008, p[0] + s * .03, p[1], p[2], { n: 16, arc: 4.5, rz: s > 0 ? 0 : Math.PI }); }
  }
  const fleurs = [[.2, .8, .085], [-.25, .3, .07], [.26, .34, .065], [-.12, .64, .06], [.3, .02, .065], [-.28, -.1, .06]];
  for (const [x, y, s] of fleurs) { poser(k, tronc, [x, y, .9], [0, 0, -1], .05); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; k.boule('lisse', o.fleur, s * .55, Math.cos(a) * s * .62, Math.sin(a) * s * .62, 0, { n: 10, sz: .32, sx: 1 }); } k.boule('lisse', o.coeurFleur, s * .3, 0, 0, s * .12, { n: 10, sz: .6 }); k.tire(); }
  { // broche : gemme verte dans un serti de feuilles d'or, sous l'encolure
    poser(k, tronc, [0, .74, .6], [0, 0, -1], .04); k.pousse(0, 0, 0, 0, 1.3);
    for (const s of [1, -1]) k.plaque('or', o.or, feuille(.09).map(([x, y]) => [x, y]), .014, s * .03, -.02, 0, { rz: -s * 1.9, bord: .003 });
    k.tore('or', o.or, .042, .012, 0, 0, .006, { n: 24 }); k.boule('gemme', o.gemme, .045, 0, 0, .012, { n: 7, sz: .6, sy: 1.2 }); k.tire(); k.tire();
  }
  g.add(monter(k)); return g;
}
