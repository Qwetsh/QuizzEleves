/* PUCE : circuit imprimé aux coins ronds, pistes et pastilles de cuivre doré, processeur carré à pattes repliées sur ses quatre côtés,
   emblème sur le dessus ; au choix un couvercle de métal, des voyants sur la carte, et un cadenas debout sur la puce (logiciel de rançon).
   puce({ carte, carteNom, piste, pisteNom, corps, corpsNom, patte, patteNom, pattes, largeur, puce,
          couvercle: { couleur, nom } | null, symbole: { nom, c, m, accent, os } | null,
          voyants: [{ c, x, z, r }], cadenas: { metal, metalNom, clair, ecran, fond, taille } | null })
   Repère : carte couchée sur y = 0, dessus vers +y ; le haut de l'emblème (et la face du cadenas) regarde +z. */
import { Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';
import { symbole, habiller, rectA, PI } from './moduleOutils.js';

export function puce(P = {}) {
  const o = { carte: '#1d6b3a', carteNom: 'email', piste: '#c9a24a', pisteNom: 'bronze', corps: '#1b1c22', corpsNom: 'email', patte: '#b9bec6', patteNom: 'argent', pattes: 5,
    largeur: .52, puce: .26, couvercle: null, symbole: { nom: 'crane', os: true, c: '#efe9dc', m: 'email' }, voyants: [], cadenas: null, ...P };
  const k = new Kit(41); k.varie = .02;
  const W = o.largeur, ep = .03, w = o.puce, hc = .05, yb = ep + .008, y2 = yb + hc, n = o.pattes;
  // carte
  k.plaque(o.carteNom, o.carte, rectA(W, W, .04), ep, 0, ep / 2, 0, { rx: -PI / 2, bord: .004 });
  // sur chaque côté : pattes repliées, pistes et pastilles
  for (let c = 0; c < 4; c++) {
    k.pousse(0, 0, 0, c * PI / 2);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) - .5) * w * .78, zb = w / 2;
      k.boite(o.patteNom, o.patte, .016, .008, .03, x, yb + .02, zb + .012);          // sort du flanc
      k.boite(o.patteNom, o.patte, .016, .028, .008, x, ep + .002, zb + .026);        // descend vers la carte
      const L = (W / 2 - .05) - (zb + .036) - (i % 2 ? .025 : 0), z0 = zb + .036;
      k.boite(o.pisteNom, o.piste, .011, .003, L, x, ep + .004, z0 + L / 2);
      k.cyl(o.pisteNom, o.piste, .014, .014, .005, 14, x, ep + .004, z0 + L);
    }
    k.tire();
  }
  // processeur, repère de la patte 1, couvercle
  k.boite(o.corpsNom, o.corps, w, hc, w, 0, yb, 0);
  k.cyl(o.corpsNom, '#0a0a0e', .012, .012, .004, 12, -w * .36, y2 - .002, w * .36);
  let ys = y2;
  if (o.couvercle) { k.boite(o.couvercle.nom || 'argent', o.couvercle.couleur, w * .82, .012, w * .82, 0, y2 - .002, 0); ys += .01; }
  if (o.symbole) symbole(k, o.symbole.nom, { m: 'email', c: '#efe9dc', ...o.symbole, x: 0, y: ys, z: 0, s: w * .36, e: .05, rx: -PI / 2 });
  for (const v of o.voyants) { k.dome('lueur', v.c, v.r || .022, v.x, ep + .003, v.z, { n: 16, sy: .8 }); k.cyl(o.patteNom, o.patte, (v.r || .022) + .006, (v.r || .022) + .006, .004, 16, v.x, ep + .001, v.z); }
  // cadenas debout sur la puce : corps aux coins ronds, anse, écran où luit l'emblème
  if (o.cadenas) {
    const C = { metal: '#d9a84e', metalNom: 'or', clair: '#f6dc8a', ecran: '#e01818', fond: '#14060a', taille: 1.18, ...o.cadenas }, cy = .095, D = .075, zf = D / 2 + .008;
    k.pousse(0, ys, 0, 0, C.taille);
    k.plaque(C.metalNom, C.metal, rectA(.21, .17, .04), D, 0, cy, 0, { bord: .008 });
    const ra = .062, pts = [[-ra, cy + .06, 0], [-ra, cy + .15, 0]]; for (let i = 1; i < 12; i++) { const t = PI - i / 12 * PI; pts.push([Math.cos(t) * ra, cy + .15 + Math.sin(t) * ra, 0]); } pts.push([ra, cy + .15, 0], [ra, cy + .06, 0]);
    k.tube(C.metalNom, C.clair, pts, .019, 48, 12);
    k.plaque('email', C.fond, rectA(.156, .112, .022), .006, 0, cy + .004, zf);
    symbole(k, 'crane', { m: 'lueur', c: C.ecran, x: 0, y: cy + .004, z: zf + .003, s: .046, e: .06, os: true });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) k.boule(C.metalNom, C.clair, .009, sx * .087, cy + sy * .068, zf - .002, { n: 8, sz: .6 });
    k.tire();
  }
  return habiller(monter(k));
}
