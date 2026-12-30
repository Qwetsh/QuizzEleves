/* Outils des scènes de roman : le nécessaire de l'île « Séries télé » (kit, personnages, objets mobiles), plus les couvre-chefs et les bêtes de ce continent.
   Les personnages évoquent un héros de roman par sa silhouette, ses couleurs et ses accessoires : aucun visage réel, aucun titre écrit. */
export * from '../series_tv/outils.js';
export { quidam, feutre, couronne } from '../series_tv/gens.js';
import { PI, TAU, sin, cos, abs, min, mix, perche, une, tuyau, ecrire, eclat } from '../series_tv/outils.js';

/* Ce qui bouge garde son métal : seules les matières mates se fondent en une */
export const MAT = { tissu: 'lisse', os: 'lisse', bois: 'lisse', planches: 'lisse', platre: 'lisse', pierre: 'lisse', chaume: 'lisse', ecorce: 'lisse', roche: 'lisse', feuille: 'lisse' };

/* --- Couvre-chefs (repère de la tête : demi-hauteur 1, visage vers +z) --- */
const plumet = () => une('plumet', () => tuyau([[.7, .55, .2], [.95, 1.3, -.2], [.55, 1.75, -.9], [-.25, 1.55, -1.65]], u => .06 + .3 * sin(PI * min(1, u * 1.15)) ** .7, { n: 9, rad: 6 }));
export const panache = (c, pl = '#ffffff', c2 = '#c9a24a') => k => { k.cyl('tissu', c, 1.5, 1.55, .07, 16, 0, .4, -.05, { rz: .12 }); k.cyl('tissu', c, .74, .9, .6, 12, 0, .44, -.05); k.cyl('tissu', c2, .92, .92, .12, 12, 0, .47, -.05); k.add('tissu', plumet(), pl); };
export const hautDeForme = (c = '#2a2630', r = '#8a2f3a', h = 1.25) => k => { k.cyl('tissu', c, 1.3, 1.3, .07, 16, 0, .44, -.05); k.cyl('tissu', c, .84, .78, h, 14, 0, .46, -.05); k.cyl('tissu', r, .8, .8, .18, 14, 0, .5, -.05); };
/* Le haut-de-forme du thé : trop grand, évasé, avec son étiquette « 10/6 » */
export const chapelier = (c = '#3f8a5a', r = '#e8a23a') => k => { k.cyl('tissu', c, 1.55, 1.55, .08, 16, 0, .42, -.05); k.cyl('tissu', c, 1.25, .88, 1.8, 14, 0, .46, -.05); k.cyl('tissu', r, .95, .92, .34, 14, 0, .5, -.05); k.penche(.5, .95, .9, -.12, .45, -.2, () => { k.boite('lisse', '#fffaf0', .84, .46, .03, 0, 0, 0); ecrire(k, '10', -.37, .1, .02, .27, '#2a2430', { e: .17 }); k.boite('lisse', '#2a2430', .035, .32, .012, .13, .07, .02, 0, 0, -.42); ecrire(k, '6', .19, .1, .02, .27, '#2a2430', { e: .17 }); }); };
/* Le plat à barbe de laiton que le chevalier prend pour un heaume */
export const platABarbe = (c = '#f0bf3e') => k => { k.dome('metal', c, .94, 0, .36, -.05, { n: 12, sy: .66 }); k.cyl('metal', c, 1.55, 1.5, .06, 16, 0, .34, -.05); k.tore('metal', '#b98a2a', 1.54, .06, 0, .4, -.05, { rx: PI / 2, n: 16 }); };
/* La casquette à deux visières du détective */
export const deuxVisieres = (c = '#b08a5c', c2 = '#7a5c3c') => k => { k.dome('tissu', c, .99, 0, .28, -.06, { n: 12, sy: .84 }); for (const v of [1, -1]) k.boule('tissu', c, 1, 0, .36, -.06 + v * .95, { n: 8, sx: .62, sy: .08, sz: .5, rx: v * .22 }); for (const v of [-1, 1]) k.boule('tissu', c2, 1, v * .5, .95, -.06, { n: 6, sx: .44, sy: .1, sz: .3, rz: -v * .5 }); k.boule('tissu', c2, .14, 0, 1.14, -.06, { n: 6 }); };
/* Le haut bonnet de peau de chèvre du naufragé */
export const bonnetPeau = (c = '#a37a4c', c2 = '#7a5636') => k => { k.cyl('tissu', c, .32, 1.02, 1.55, 9, 0, .28, -.06); k.boule('tissu', c, .36, 0, 1.86, -.06, { n: 6 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.boule('tissu', c2, .21, sin(a) * 1.02, .32, cos(a) * 1.02 - .06, { n: 5, sy: 1.5 }); } };
export const tricorne = (c = '#2a2630', g = '#e8b93c') => k => { k.dome('tissu', c, .9, 0, .36, -.05, { n: 10, sy: .62 }); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI; k.penche(sin(a) * .98, .4, cos(a) * .98 - .05, -.28, a, 0, () => { k.boite('tissu', c, 1.8, .5, .07, 0, 0, 0); k.boite('lisse', g, 1.8, .07, .09, 0, .45, 0); }); } };
/* Un long nez planté devant le visage (à poser avec un couvre-chef, ou seul) */
export const grandNez = (peau, l = .8) => k => k.cone('lisse', peau, .17, l, 7, 0, -.1, .8 + l / 2, { rx: PI / 2 - .12 });
export const coiffe = (...L) => k => { for (const f of L) f(k); };

/* --- Bêtes à quatre pattes en volumes simples : museau vers +z, sabots à y = 0. Rend la hauteur du dos.
   o : { c, c2 (crins), L (long. du corps), H (hauteur du ventre), r (rayon du corps), haut (corps plus ou moins haut), cou: [avance, montée], tete, baisse (tête penchée), oreille, queue: crin|touffe|courte|fouet,
         pose: debout|marche|galop, cotes (n côtes saillantes), museau, cornes, barbiche, lueur (yeux qui brillent), criniere } --- */
const POSES = { debout: [[1, 0, 0], [1, 0, 0], [-1, 0, 0], [-1, 0, 0]], marche: [[1, .16, 0], [1, -.12, .04], [-1, .14, 0], [-1, -.14, .04]], galop: [[1, .58, .32], [1, .4, .14], [-1, -.52, .24], [-1, -.36, .07]] };
export function bete(k, o = {}) {
  const { c = '#d9d2c4', c2 = '#8a8078', L = 1.2, H = .7, r = .24, haut = 1, cou = [.28, .5], tete = .3, baisse = .55, oreille = .14, queue = 'crin', pose = 'debout', cotes = 0, sabot = '#3a2c2a', museau = c, cornes = null, barbiche = null, lueur = null, criniere = true, m = 'lisse' } = o, Y = H + r * haut;
  k.boule(m, c, 1, 0, Y, 0, { n: 12, sx: r * .84, sy: r * haut, sz: L / 2 }); k.boule(m, c, 1, 0, Y + r * .1, L / 2 - r, { n: 10, sx: r * .9, sy: r * haut * 1.05, sz: r * 1.1 }); k.boule(m, c, 1, 0, Y + r * .06, -L / 2 + r * .95, { n: 10, sx: r * .88, sy: r * haut, sz: r * 1.05 });
  const A = [0, Y + r * .35, L / 2 - r * .5], B = [0, Y + cou[1], L / 2 + cou[0]], au = u => [0, mix(A[1], B[1], u), mix(A[2], B[2], u)];
  k.add(m, tuyau([A, [0, mix(A[1], B[1], .55), mix(A[2], B[2], .4)], B], [r * .64, r * .42], { n: 5, rad: 7 }), c);
  if (criniere) for (let i = 0; i < 6; i++) { const p = au(.12 + i * .16); k.boite(m, c2, .05, r * .6, r * .5, 0, p[1] + r * .1, p[2] - r * .42, 0, -.5); }
  k.penche(B[0], B[1], B[2], baisse, 0, 0, () => {
    k.boule(m, c, 1, 0, 0, tete * .35, { n: 9, sx: tete * .36, sy: tete * .4, sz: tete * .62 }); k.boule(m, museau, 1, 0, -tete * .06, tete * .88, { n: 8, sx: tete * .25, sy: tete * .26, sz: tete * .36 });
    for (const v of [-1, 1]) {
      if (lueur) eclat(k, 2.2, () => k.boule('lumineux', lueur, tete * .1, v * tete * .27, tete * .14, tete * .52, { n: 6 })); else k.boule('lisse', '#1c1418', tete * .075, v * tete * .3, tete * .12, tete * .5, { n: 6 });
      k.boule('lisse', '#2a2024', tete * .04, v * tete * .12, -tete * .02, tete * 1.21, { n: 4 }); k.cone(m, c, oreille * .3, oreille, 5, v * tete * .25, tete * .25, -tete * .05, { rz: -v * .35, rx: -.2 });
      if (cornes) k.cone('metal', cornes, tete * .1, tete * .7, 5, v * tete * .13, tete * .32, -tete * .22, { rx: -.7, rz: -v * .2 });
    }
    if (barbiche) k.cone(m, barbiche, tete * .12, tete * .45, 5, 0, -tete * .62, tete * .8, { rx: PI });
  });
  (typeof pose === 'string' ? POSES[pose] : pose).forEach(([f, dz, dy], i) => { const v = i % 2 ? -1 : 1, E = [v * r * .5, Y - r * .2, f * (L / 2 - r * .75)], S = [v * r * .55, dy + .06, E[2] + dz], G = [mix(E[0], S[0], .5), mix(E[1], S[1], .5) + (dy ? .06 : 0), mix(E[2], S[2], .5) - f * abs(dz) * (dy ? .25 : 0)]; perche(k, c, E, G, r * .34, r * .24, m, 6); perche(k, c, G, S, r * .24, r * .17, m, 6); k.cyl(m, sabot, r * .2, r * .24, .07, 6, S[0], S[1] - .06, S[2]); });
  const Q = [0, Y + r * haut * .55, -L / 2 + .02];
  if (queue === 'crin') k.add(m, tuyau([Q, [0, Q[1] + .06, Q[2] - .2], [0, Q[1] - .2, Q[2] - .42], [0, Q[1] - .55, Q[2] - .5]], u => .03 + .07 * sin(PI * min(1, u * 1.2)), { n: 7, rad: 6 }), c2);
  else if (queue === 'touffe') { perche(k, c, Q, [0, Q[1] - .35, Q[2] - .16], .03, .02, m, 5); k.boule(m, c2, .07, 0, Q[1] - .4, Q[2] - .18, { n: 6, sy: 1.5 }); }
  else if (queue === 'courte') k.boule(m, c2, r * .32, 0, Q[1], Q[2] - .04, { n: 6 });
  else if (queue === 'fouet') k.add(m, tuyau([Q, [0, Q[1] + .2, Q[2] - .25], [0, Q[1] + .38, Q[2] - .18]], [.045, .02], { n: 5, rad: 5 }), c);
  if (cotes) for (const v of [-1, 1]) for (let i = 0; i < cotes; i++) k.boite('lisse', c2, .012, r * 1.1, .03, v * r * .835, Y - r * .5, -L * .14 + i * L * .09, 0, 0, v * .12);
  return Y + r * haut;
}
/* Un renard assis, museau vers +z : o = { c, c2, leve (tête renversée vers le ciel), oreille } */
export function goupil(k, o = {}) {
  const { c = '#e07a2c', c2 = '#fff6e8', leve = 0, oreille = .13 } = o;
  k.boule('lisse', c, 1, 0, .2, -.02, { n: 10, sx: .14, sy: .2, sz: .16 }); k.boule('lisse', c2, 1, 0, .21, .07, { n: 8, sx: .09, sy: .15, sz: .1 });
  for (const v of [-1, 1]) { perche(k, c, [v * .07, .24, .1], [v * .06, .03, .15], .036, .028, 'lisse', 6); k.boule('lisse', '#3a2420', .034, v * .06, .025, .16, { n: 5, sy: .7 }); k.boule('lisse', c, 1, v * .11, .07, -.02, { n: 7, sx: .07, sy: .07, sz: .12 }); }
  k.add('lisse', tuyau([[0, .1, -.14], [.16, .08, -.3], [.34, .1, -.2], [.4, .17, -.02]], u => .03 + .07 * sin(PI * min(1, u * 1.1)) ** .8, { n: 10, rad: 7 }), c); k.boule('lisse', c2, .058, .4, .18, .0, { n: 6 });
  k.penche(0, .42, .04, -leve, 0, 0, () => { k.boule('lisse', c, .12, 0, .06, 0, { n: 10, sx: 1.12 }); k.penche(0, .035, .08, PI / 2, 0, 0, () => k.cone('lisse', c, .062, .17, 6, 0, 0, 0)); k.boule('lisse', '#1c1418', .024, 0, .04, .25, { n: 5 });
    for (const v of [-1, 1]) { k.boule('lisse', c2, 1, v * .075, .025, .05, { n: 6, sx: .06, sy: .05, sz: .06 }); k.boule('lisse', '#1c1418', .02, v * .052, .095, .095, { n: 5 }); k.cone('lisse', c, .05, oreille, 4, v * .075, .13, -.02, { rz: -v * .2 }); k.cone('lisse', '#3a2420', .026, oreille * .5, 4, v * (.075 + oreille * .1), .13 + oreille * .56, -.02, { rz: -v * .2 }); } });
}
