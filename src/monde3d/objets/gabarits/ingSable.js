/* TAS DE SABLE (ingrédient) : petite dune en cône au sommet arrondi, pied évasé, une butte plus basse accolée ; grain moucheté de clair
   et de sombre, paillettes qui scintillent à la surface, quelques grains qui roulent au pied, et deux ou trois éclats en étoile.
   ingSable({ sable, clair, fonce, hauteur, rayon, paillettes, grains, eclats, vue })
   sable : la teinte qui domine. Repère : tas posé sur y = 0, sommet en x = z = 0. */
import { THREE, Kit, hasard } from '../../socle/index.js';
import { sculpte, uni, pas01, rgb, mele, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { matMat, maille, etincelle, TAU } from './ingFloreOutils.js';

export function ingSable(P = {}) {
  const o = { sable: '#cc7a00', clair: '#f0a614', fonce: '#904c00', hauteur: .24, rayon: .135, paillettes: 40, grains: 8, eclats: ['#fff4c0', '#ffe27a', '#ffffff'], vue: { az: 20, el: 24 }, ...P };
  const r = hasard(97), h = o.hauteur, R = o.rayon;
  /* profil d'un tas : cône au sommet arrondi (c), pied qui s'évase en pente douce (puissance > 1) ; nul au-delà du pied */
  const c = .45, pied = Math.sqrt(1 + 2 * c), prof = (u, hh) => hh * Math.max(0, 1 + c - Math.hypot(c, u)) ** 1.15 - .012;   // - .012 : le pied s'arrête net
  const B2 = [.13, 0, .1], h2 = h * .32, R2 = R * .55;     // butte accolée, à droite devant
  const haut = (x, z) => Math.max(prof(Math.hypot(x, z) / R, h), prof(Math.hypot(x - B2[0], z - B2[2]) / R2, h2));
  const f = (x, y, z) => {
    const d1 = (y - prof(Math.hypot(x, z) / R, h)) * .6, d2 = (y - prof(Math.hypot(x - B2[0], z - B2[2]) / R2, h2)) * .7;
    return Math.max(uni(d1, d2, .008) - .002 * bruit3(x * 80, y * 80, z * 80), -y);
  };
  const lim = R * pied * 1.15;
  const S = rgb(o.sable), C = rgb(o.clair), D = rgb(o.fonce);
  const couleur = (x, y, z) => { const n = bruit3(x * 110, y * 110, z * 110), m = bruit3(x * 25 + 4, y * 25, z * 25); let c = mele(S, D, .55 * pas01(.55, .9, n) + .25 * pas01(.5, .0, y / h)); return mele(c, C, .6 * pas01(.5, .15, n) * (.4 + .6 * m) + .25 * pas01(.5, 1, y / h)); };
  const g = new THREE.Group();
  g.add(maille(matMat(.88), sculpte(f, [-lim, -.004, -lim, lim + .03, h + .01, lim + .03], .003, { couleur, ombre: .35 })));
  const k = new Kit(98); k.varie = .08;
  // paillettes : petits éclats de lumière posés sur la surface
  k.eclat = 1.5;
  for (let i = 0; i < o.paillettes; i++) {
    const a = r(0, TAU), q = lim * Math.sqrt(r()), x = Math.cos(a) * q, z = Math.sin(a) * q, y = haut(x, z);
    if (y < .006) continue;
    k.boule('lumineux', i % 3 ? o.clair : '#fff8e0', r(.0035, .006), x, y + .001, z, { n: 6 });
  }
  k.eclat = 1;
  // grains qui roulent au pied, vers l'avant
  for (let i = 0; i < o.grains; i++) { const a = .9 + r(-.8, .8), q = lim * (1.02 + r(0, .35)), s = r(.006, .01); k.boule('lisse', i % 2 ? o.sable : o.clair, s, Math.cos(a) * q, s * .9, Math.sin(a) * q, { n: 10 }); }
  // éclats en étoile
  k.eclat = 1.6;
  [[-.06, h * 1.02, .02, .032], [.07, h * .6, .07, .022], [-.15, h * .35, .05, .018]].slice(0, o.eclats.length).forEach(([x, y, z, s], i) => etincelle(k, o.eclats[i], s, [x, y, z], o.vue, i * .4));
  g.add(monter(k));
  return g;
}
