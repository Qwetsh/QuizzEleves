/* GÉODE (ingrédient) : une moitié de géode ouverte, croûte de pierre grise bosselée, tranche sciée où courent les bandes d'agate,
   cavité tapissée de pointes d'améthyste (claires au bord, violet profond au fond), pointées vers l'ouverture.
   ingGeode({ croute, crouteSombre, agate, bande, cristalClair, cristalFonce, n, rayon })
   Repère : demi-géode centrée à l'origine, tranche dans le plan z = 0, ouverture vers +z (la pose l'incline vers l'objectif). */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, oeuf, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { pousseVers, alea } from './ingMinerauxOutils.js';

export function ingGeode(P = {}) {
  const o = { croute: '#5e574f', crouteSombre: '#3e3832', tranche: '#6a635b', agate: '#cfc2ea', bande: '#7a6aa8', cristalClair: '#8a52ec', cristalFonce: '#4a12b8', n: 230, rayon: .2, ...P };
  const R = o.rayon, A = R, B = R * .86, C = R * .9, a = R * .8, b = R * .67, c = R * .72;
  const bosse = (x, y, z) => .014 * (bruit3(x * 15 + 3, y * 15, z * 15) - .5) * 2 + .006 * (bruit3(x * 40, y * 40 + 7, z * 40) - .5) * 2;
  const dehors = (x, y, z) => oeuf(x, y, z, A, B, C) + bosse(x, y, z);
  const dedans = (x, y, z) => oeuf(x, y, z, a, b, c) + .004 * (bruit3(x * 30, y * 30, z * 30 + 5) - .5);
  const f = (x, y, z) => Math.max(Math.max(dehors(x, y, z), -dedans(x, y, z)), z + .003 * (bruit3(x * 25, y * 25, 1) - .5));
  const CR = rgb(o.croute), CS = rgb(o.crouteSombre), TR = rgb(o.tranche), AG = rgb(o.agate), BA = rgb(o.bande), FO = rgb(o.cristalFonce);
  const teinte = (x, y, z, nx, ny, nz) => {
    if (nz > .75 && z > -.008) {   // tranche sciée : bandes d'agate autour de la cavité, puis la pierre
      const t = dedans(x, y, z);
      if (t < .006) return AG;
      if (t < .012) return mele(BA, fois(BA, .8), bruit3(x * 60, y * 60, 0));
      if (t < .016) return AG;
      if (t < .019) return BA;
      return mele(TR, fois(TR, .85), bruit3(x * 30, y * 30, 2));
    }
    if (dedans(x, y, z) < .006) return FO;   // fond de la cavité (entre les cristaux)
    const g = bruit3(x * 12, y * 12, z * 12), s = pas01(.6, .75, bruit3(x * 7 + 9, y * 7, z * 7));
    return mele(mele(CR, fois(CR, 1.2), g), CS, .7 * s);
  };
  const g = new THREE.Group();
  g.add(piece('roche', sculpte(f, [-A - .03, -B - .03, -C - .03, A + .03, B + .03, .012], .0038, { couleur: teinte, ombre: .55 })));

  // pointes d'améthyste sur la paroi de la cavité, tournées vers le centre et un peu vers l'ouverture
  const k = new Kit(41); k.varie = .06; const r = alea(17);
  const pointe = (h, rr) => [[.0001, -.012], [rr, -.004], [rr * .93, h * .32], [.0001, h]];
  const poser = (u, grand) => {
    const p = [a * u[0] * .97, b * u[1] * .97, c * u[2] * .97], nrm = [p[0] / a / a, p[1] / b / b, p[2] / c / c], l = Math.hypot(...nrm), fond = Math.min(1, -u[2]);
    const ax = [-nrm[0] / l, -nrm[1] / l, -nrm[2] / l + .55 + .35 * fond];
    const h = (grand ? r(.065, .085) : r(.03, .058)) * (.55 + .45 * Math.sqrt(fond)), rr = grand ? r(.02, .026) : r(.011, .019);
    const col = mele(rgb(o.cristalClair), FO, Math.min(1, Math.pow(fond, .45) * r(.7, 1.15)));
    pousseVers(k, p, ax, 1, r(0, 6.28)); k.tour('gemme', new THREE.Color(...col), pointe(h, rr), 6, 0, 0, 0); k.tire(); k.tire();
  };
  for (let i = 0; i < o.n; i++) {
    let u = [r(-1, 1), r(-1, 1), -Math.abs(r(-1, 1))]; const l = Math.hypot(...u); u = u.map(q => q / l);
    if (u[2] > -.14) continue; poser(u, false);
  }
  for (let i = 0; i < 9; i++) { const t = i / 9 * PI2, q = i ? .38 : 0; let u = [Math.cos(t) * q, Math.sin(t) * q, -1]; const l = Math.hypot(...u); poser(u.map(w => w / l), true); }
  g.add(monter(k));
  return g;
}
const PI2 = Math.PI * 2;
