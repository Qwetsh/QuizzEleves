/* TOUFFE D'HERBE (ingrédient) : brins effilés qui jaillissent en gerbe d'une petite motte moussue, du vert sombre au pied au vert vif
   puis à la pointe dorée ; quelques petites fleurs en soleil (cœur orangé, rayons d'or pointus) nichées en haut de la touffe, reflets dorés.
   ingHerbe({ herbe, fonce, pointe, brins, hauteur, ouverture, largeur, fleurs: { n, couleur, coeur, taille } | null, reflets, motte, mousse, vue })
   herbe : la teinte qui domine (milieu des brins) ; ouverture : inclinaison des brins du bord (radians) ; vue : celle de la photo (les fleurs la regardent).
   Repère : motte posée sur y = 0, touffe dressée vers +y, axe en x = z = 0. */
import { THREE, Kit, hasard } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { rgb, mele, pas01 } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { brin, motte, matVeg, matMat, maille, etincelle, camera, TAU } from './ingFloreOutils.js';

export function ingHerbe(P = {}) {
  const o = { herbe: '#6cb804', fonce: '#246004', pointe: '#c8e838', brins: 34, hauteur: .4, ouverture: .8, largeur: .04,
    fleurs: { n: 3, couleur: '#ffb80e', coeur: '#e8600a', taille: .036 }, reflets: '#ffe060', motte: '#4a3018', mousse: '#3a6a14', vue: { az: 20, el: 24 }, ...P };
  const g = new THREE.Group(), r = hasard(37), H = o.hauteur, cam = camera(o.vue);
  const Cf = rgb(o.fonce), Ch = rgb(o.herbe), Cp = rgb(o.pointe);
  const teinte = j => (t, v) => { const c = t < .4 ? mele(Cf, Ch, pas01(0, .4, t)) : mele(Ch, Cp, pas01(.72, 1, t) * .75); return mele(c, [c[0] * 1.1, c[1] * 1.08, c[2]], .5 * (1 - Math.abs(v)) * j); };
  // ---- brins : du cœur dressé au bord couché ----
  const geos = [], pointes = [];
  for (let i = 0; i < o.brins; i++) {
    const u = (i + .5) / o.brins, a = i * 2.39996 + r(-.2, .2), ext = Math.sqrt(u);                 // spirale dorée : les derniers brins sont au bord
    const phi = o.ouverture * (.1 + .9 * ext) + r(-.08, .08), L = H * (1.05 - .4 * ext) * r(.85, 1.08), rho = .05 * ext;
    const ca = Math.cos(a), sa = Math.sin(a), B = [ca * rho, .045, sa * rho];
    const pt = s => { const e = phi * (.3 + .7 * s) + phi * s * s * .55; return [B[0] + ca * Math.sin(e) * L * s * .95, B[1] + Math.cos(e) * L * s, B[2] + sa * Math.sin(e) * L * s * .95]; };
    const pts = [0, .25, .5, .75, 1].map(pt);
    geos.push(brin(pts, o.largeur * r(.8, 1.15), { face: [ca, .3, sa], pli: .4, n: 16, couleur: teinte(r(.4, 1)) }));
    pointes.push({ p: pts[4], s: L / H });
  }
  for (const q of geos) g.add(maille(matVeg(), q));
  // ---- motte moussue au pied ----
  g.add(maille(matMat(), motte(.1, .07, { terre: o.motte, mousse: o.mousse, part: .3, graine: 3 })));
  // ---- fleurs en soleil, nichées dans le haut de la touffe ----
  const k = new Kit(41); k.varie = .04;
  if (o.fleurs) {
    const F = o.fleurs;
    for (let j = 0; j < F.n; j++) {
      const a = .9 + j * (TAU / F.n) + .2 * (j % 2), hy = H * (.7 + .14 * (j % 2)), rr = .06 + .03 * (j % 2), s = F.taille * (1 - .12 * (j % 2));
      const top = [Math.cos(a) * rr, hy, Math.sin(a) * rr];
      k.tube('lisse', o.fonce, [[Math.cos(a) * .02, .06, Math.sin(a) * .02], [Math.cos(a) * rr * .6, hy * .55, Math.sin(a) * rr * .6], top], .005, 14, 6);
      // la fleur regarde l'objectif, un peu vers le ciel
      const n = cam.vers.clone().multiplyScalar(.8).add(new THREE.Vector3(Math.cos(a) * .4, 1, Math.sin(a) * .4).normalize().multiplyScalar(.45)).normalize();
      k.pousse(...top, Math.atan2(n.x, n.z), 1, -Math.asin(n.y), j * .4);
      k.plaque('lisse', F.couleur, etoile(s * 1.05, s * .55, 12), .006, 0, 0, 0, { bord: .002 });      // rayons pointus
      k.boule('lisse', F.coeur, s * .5, 0, 0, s * .12, { n: 16, sz: .5 });
      k.tire();
    }
  }
  // ---- reflets dorés aux pointes ----
  if (o.reflets) { k.eclat = 1.4; pointes.filter((_, i) => i % 9 === 4).slice(0, 2).forEach(({ p }, i) => etincelle(k, o.reflets, .02 + .006 * (i % 2), [p[0], p[1] + .025, p[2]], o.vue, .3 * i)); }
  g.add(monter(k));
  return g;
}
