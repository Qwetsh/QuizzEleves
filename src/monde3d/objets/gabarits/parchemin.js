/* PARCHEMIN : feuille roulée en spirale (on voit les tours aux deux bouts), une langue déroulée qui pend devant, coin corné, ruban noué.
   parchemin({ papier, bord, ruban, longueur, rayon, langue, corne, noeud })
   Repère : rouleau le long de x, centré à l'origine ; la langue pend vers -y, devant (+z). */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, vers, uni, inter, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { ruban } from './livre.js';

export function parchemin(P = {}) {
  const o = { papier: '#bf8446', bord: '#5a3014', encre: '#3a1f10', ruban: '#8e1c1a', longueur: .56, rayon: .1, langue: .17, corne: .07, noeud: true, ...P };
  const Lr = o.longueur, R = o.rayon, t = .009, pas = .0155, r0 = .018, tmax = (R - r0) / pas * Math.PI * 2, a = pas / (Math.PI * 2), Lt = o.langue, c = o.corne;
  const PA = rgb(o.papier), BO = rgb(o.bord), EN = rgb(o.encre);
  // spirale enroulée dans le sens des aiguilles d'une montre (vue depuis +x), le bout extérieur en (z = R, y = 0), la langue part vers le bas
  const spirale = (y, z) => {
    const rho = Math.hypot(y, z), ang = Math.atan2(y, z); let m = 9;
    for (let k = -Math.ceil(tmax / (Math.PI * 2)) - 1; k <= 1; k++) { const th = tmax - ang + 2 * Math.PI * k; if (th < 0 || th > tmax) continue; m = Math.min(m, Math.abs(rho - (r0 + a * th))); }
    m = Math.min(m, Math.hypot(z - r0 * Math.cos(tmax), y - r0 * Math.sin(tmax)));
    return m - t / 2;
  };
  const langue = (x, y, z) => { // feuille plate qui pend, coin corné à droite en bas
    const u = Lr / 2 - x, v = y + Lt, plan = Math.max(Math.abs(x) - Lr / 2, -v, y - .004);
    const zc = R + .014 * pas01(-.02, -Lt, y);
    let d = inter(Math.max(plan, (c - u - v) / Math.SQRT2), Math.abs(z - zc) - t / 2, .003);
    const tri = Math.max(u - c, v - c, (c - u - v) / Math.SQRT2), lev = .004 + .35 * Math.max(0, u + v - c) ** 2 / c; // le coin replié se décolle un peu
    return uni(d, inter(tri, Math.abs(z - zc - t - lev * .6) - t / 2, .002), .002);
  };
  const f = (x, y, z) => uni(inter(spirale(y, z), Math.abs(x) - Lr / 2, .004), langue(x, y, z), .006);
  const teinte = (x, y, z, nx, ny, nz) => {
    let k = .25 + .5 * bruit3(x * 9, y * 9, z * 9); k += .35 * pas01(Lr / 2 - .07, Lr / 2, Math.abs(x)) + .3 * pas01(-Lt + .05, -Lt, y) * (z > R - .02 ? 1 : 0);
    if (Math.abs(nx) > .7) k = .75;   // tranche des tours
    let c0 = mele(PA, fois(PA, 1.18), .6 * bruit3(x * 25 + 4, y * 25, z * 25)); c0 = mele(c0, BO, Math.min(.9, Math.max(0, k - .3)));
    if (nz > .6 && y < -.03 && y > -Lt + .035 && Math.abs(x) < Lr / 2 - .07 && z > R - .01) { // lignes d'écriture sur la langue
      const l = (y + .03) / .03, f = l - Math.floor(l), mot = bruit3(x * 30, Math.floor(l) * 7.3, 1); if (f > .45 && f < .75 && mot > .3 && x < Lr / 2 - .07 - .12 * (Math.floor(-l) % 2)) c0 = mele(c0, EN, .85);
    }
    return c0;
  };
  const g = new THREE.Group();
  g.add(piece('papier', sculpte(f, [-Lr / 2 - .02, -Lt - .02, -R - .02, Lr / 2 + .02, R + .02, R + .07], .005, { couleur: teinte, ombre: .6 })));
  const k = new Kit(13); k.varie = .03;
  if (o.noeud) { // ruban noué autour du rouleau : un tour, un nœud, deux boucles et deux pans
    const xr = -.06, rr = R + .006, C = o.ruban, pts = [];
    for (let i = 0; i < 40; i++) { const t2 = i / 40 * Math.PI * 2; pts.push([xr, Math.sin(t2) * rr, Math.cos(t2) * rr]); }
    ruban(k, 'velours', C, pts, .036, (p) => [0, p.y, p.z], .008, 60, true);
    const fk = .95, n = [0, Math.sin(fk), Math.cos(fk)], v = vers(n);   // le nœud, sur le dessus vers l'avant
    k.pousse(xr, n[1] * (rr + .004), n[2] * (rr + .004), v.ry, 1, v.rx);
    k.boule('velours', C, .024, 0, 0, .006, { sx: 1.15, sy: .85, sz: .7, n: 14 });
    for (const s of [-1, 1]) {
      ruban(k, 'velours', C, [[s * .012, 0, .008], [s * .05, .04, .02], [s * .1, .036, .012], [s * .105, -.004, .006], [s * .05, -.01, .012], [s * .014, -.004, .01]], .036, [0, 0, 1], .008, 22);
      ruban(k, 'velours', C, [[s * .01, -.012, .012], [s * .035, -.06, .02], [s * .05, -.12, .03], [s * .07, -.17, .034]], .034, [0, .1, 1], .008, 18);
    }
    k.tire();
  }
  g.add(monter(k)); return g;
}
