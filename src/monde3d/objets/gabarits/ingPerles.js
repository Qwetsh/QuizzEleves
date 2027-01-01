/* PERLES D'ARGENT (ingrédient) : une poignée de perles d'argent liquide, miroirs ronds (deux un peu aplaties, comme des gouttes),
   amassées dans une coquille Saint-Jacques ouverte — éventail côtelé, bord festonné, deux oreillettes à la charnière, intérieur nacré
   bleuté —, une perle roulée devant la coquille, deux reflets en étoile.
   ingPerles({ argent, nacre, dessous, bord, n, rayon })
   Repère : coquille couchée sur y = 0, concave vers le haut, charnière vers -z, l'éventail s'ouvre vers +z (vers l'objectif). */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, uni, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { habillerIng, etincelle, alea } from './ingMinerauxOutils.js';

export function ingPerles(P = {}) {
  const o = { argent: '#c6d2f2', mercure: '#d0dcf4', nacre: '#a6b4e6', dessous: '#8a88bc', bord: '#706cac', R0: .24, ...P };
  const R0 = o.R0, Hz = -R0 * .52, A = .98, ep = .016, NR = 15;
  const dc = [0, Hz + R0 * .42];
  const ys = (x, z) => { const rho = Math.hypot(x, z - Hz), th = Math.atan2(x, z - Hz); return 1.5 * ((x - dc[0]) ** 2 + (z - dc[1]) ** 2) + .015 * Math.cos(th * NR) * pas01(.02, .14, rho); };
  const f = (x, y, z) => {
    const rho = Math.hypot(x, z - Hz), th = Math.atan2(x, z - Hz);
    const bordR = R0 * (1 + .045 * Math.cos(th * NR)), fan = Math.max(rho - bordR, (Math.abs(th) - A) * rho);
    const oreilles = Math.max(Math.abs(z - Hz - .02) - .026, Math.abs(x) - R0 * .36);
    const zone = uni(fan, oreilles, .01);
    const h = .002, y0 = ys(x, z), gx = (ys(x + h, z) - y0) / h, gz = (ys(x, z + h) - y0) / h;   // épaisseur mesurée perpendiculairement à la coquille
    return Math.max((Math.abs(y - y0) - ep / 2) / Math.sqrt(1 + gx * gx + gz * gz), zone);
  };
  const NA = rgb(o.nacre), DE = rgb(o.dessous), BO = rgb(o.bord);
  const teinte = (x, y, z, nx, ny, nz) => {
    const rho = Math.hypot(x, z - Hz), th = Math.atan2(x, z - Hz), cote = pas01(-.5, .5, Math.cos(th * NR));
    if (ny > .15) { let c = mele(fois(NA, .8), fois(NA, 1.04), cote); c = mele(c, fois(NA, 1.06), bruit3(x * 25, 0, z * 25)); return mele(c, BO, .5 * pas01(R0 * .86, R0, rho)); }
    return mele(mele(fois(DE, .85), fois(DE, 1.2), cote), BO, .5 * pas01(R0 * .8, R0, rho));
  };
  const g = new THREE.Group();
  g.add(piece('nacreIng', sculpte(f, [-R0 * 1.08, -.02, Hz - .02, R0 * 1.08, .12, Hz + R0 * 1.12], .003, { couleur: teinte, ombre: .45 })));
  // perles : un tas au creux de la coquille, une roulée devant
  const k = new Kit(43); k.varie = .03; const r = alea(9), pos = [];
  const PERLES = [[0, .02, .044], [-.055, .0, .036], [.052, .005, .038], [-.02, .065, .034], [.035, .07, .032], [-.065, .06, .028], [.075, .055, .026], [.005, -.045, .03], [-.03, -.04, .026], [.06, -.03, .024]];
  for (const [i, [x, dz, rr]] of PERLES.entries()) {
    const z = dc[1] + dz; let y = ys(x, z) + ep / 2 + rr * .92;
    for (const [px, py, pz, pr] of pos) { const d = Math.hypot(x - px, z - pz); if (d < rr + pr) y = Math.max(y, py + Math.sqrt(Math.max(0, (rr + pr) ** 2 - d * d)) * .9); }
    const goutte = i === 3 || i === 8, plat = goutte ? .74 : 1; if (goutte) y -= rr * (1 - plat);
    pos.push([x, y, z, rr]); k.boule(goutte ? 'mercure' : 'perleArgent', goutte ? o.mercure : o.argent, rr, x, y, z, { n: 28, sy: plat });
  }
  const yb = ys(0, dc[1]) - ep / 2;
  k.boule('perleArgent', o.argent, .03, .1, yb + .03, Hz + R0 * 1.12, { n: 28 });
  // reflets en étoile sur deux perles
  const [p0, p1] = [pos[0], pos[2]];
  etincelle(k, '#ffffff', .026, p0[0] - p0[3] * .35, p0[1] + p0[3] * .45, p0[2] + p0[3] * .9);
  etincelle(k, '#ffffff', .018, p1[0] - p1[3] * .3, p1[1] + p1[3] * .5, p1[2] + p1[3] * .9);
  g.add(monter(k)); return habillerIng(g);
}
