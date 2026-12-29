/* LES GENS DE L'IMAGE : photographes à gilet, tireurs de labo en tablier, bourgeois de 1850 en haut-de-forme, élèves, mariée, touristes. Le corps vient du moteur des voyageurs ; les coiffes, les tenues et le matériel sont d'ici.
   personne(k, x, y, z, ry, o) : o = réglages de quidam, plus coiffe: [genre, couleur, couleur 2], gilet, collier (appareil au cou), lampe */
import { THREE, T, PI, TAU, sin, cos, mix, coul, rev, tore, barre, perche, reflex, fonce, garde, mobile } from './base.js';
import { quidam, visage, PEAUX, CV, BRAS } from '../pays_capitales/gens.js';
export { visage, PEAUX, CV, BRAS };
/* --- Coiffes de l'île, en unités de tête (rayon 1, visage vers +z) --- */
const COIFFES = {
  hautdeforme(k, c = '#2a2530', c2 = '#7a3c4a') { rev(k, 'lisse', c, [[.9, .4], [1.42, .4], [1.5, .5], [1.42, .54], [.92, .52], [.86, 1.0], [.98, 1.95], [.94, 2.0], [0, 2.0]], 15, 0, 0, -.05); k.cyl('lisse', c2, .9, .925, .22, 14, 0, .55, -.05); },
  melon(k, c = '#3a3038', c2 = '#7a5a4a') { k.dome('lisse', c, 1.0, 0, .42, -.05, { n: 13, sy: .92 }); tore(k, 'lisse', c, 1.14, .1, 0, .44, -.05, { rx: PI / 2, n: 15, f: 4 }); k.cyl('lisse', c2, 1.01, 1.02, .16, 14, 0, .46, -.05); },
  capeline(k, c = '#f3e3c4', c2 = '#c04a5a') { k.cyl('lisse', c, 1.78, 1.9, .07, 17, 0, .46, -.1); k.dome('lisse', c, .95, 0, .48, -.1, { n: 12, sy: .7 }); k.cyl('lisse', c2, .96, .98, .17, 14, 0, .5, -.1); for (const [x, z] of [[.75, .55], [.95, .25], [.55, .8]]) k.boule('lisse', c2, .2, x, .66, z, { n: 7 }); },
  bequet(k, c = '#4a7fb8', c2) { k.dome('tissu', c, 1.0, 0, .3, -.06, { n: 12, sy: .86 }); k.plaque('lisse', c2, Array.from({ length: 11 }, (_, i) => { const a = i / 10 * PI; return [cos(a) * .72, sin(a) * .7]; }), .07, 0, .4, -.78, { rx: -PI / 2 + .1 }); k.boule('tissu', c2, .09, 0, 1.16, -.06, { n: 6 }); }, // casquette à l'envers : l'œil collé au viseur
  beret(k, c = '#2f3a5a') { k.boule('tissu', c, 1.14, .16, .7, -.12, { n: 13, sy: .34 }); k.cyl('tissu', c, .03, .05, .18, 5, .16, 1.03, -.12); },
  voile(k, c = '#fffaf2') { k.dome('tissu', c, 1.04, 0, .26, -.12, { n: 12, sy: .82 }); for (let i = 0; i < 5; i++) { const a = PI + (i - 2) * .42; perche(k, c, [sin(a) * .95, .55, cos(a) * .95], [sin(a) * 1.7, -5.2, cos(a) * 1.75], .42, .7, 'tissu', 5); } for (let i = 0; i < 6; i++) { const a = -1.1 + i * .44; k.boule('lisse', i % 2 ? '#ff9ab4' : '#fff6e0', .2, sin(a) * .98, .72, cos(a) * .92, { n: 7 }); } },
  charlotte(k, c = '#e8f3f0') { k.boule('tissu', c, 1.14, 0, .42, -.1, { n: 12, sy: .74 }); tore(k, 'tissu', c, .96, .09, 0, .22, -.02, { rx: PI / 2 + .14, n: 14, f: 4 }); },
  buisson(k) { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i < 6 ? .8 : .3; k.boule('feuille', i % 2 ? '#5d8a2e' : '#7a9a38', .62, sin(a) * r, .75 + (i % 3) * .22, cos(a) * r - .15, { n: 6 }); } },
  noeud(k, c = '#e0506a') { for (const v of [-1, 1]) k.boule('lisse', c, .34, v * .32, 1.08, -.05, { n: 7, sz: .5, rz: v * .5 }); k.boule('lisse', c, .15, 0, 1.08, 0, { n: 6 }); },
  bandeau(k, c = '#ff7a9a') { tore(k, 'tissu', c, .97, .1, 0, .42, -.04, { rx: PI / 2 - .1, n: 14, f: 4 }); },
  auvent(k, c = '#f3e3c4', c2 = '#3f8f8a') { rev(k, 'tissu', c, [[1.0, .42], [1.6, .3], [1.64, .38], [.98, .56]], 15, 0, 0, -.05); k.dome('tissu', c, .98, 0, .42, -.05, { n: 12, sy: .68 }); k.cyl('lisse', c2, .985, .995, .15, 14, 0, .46, -.05); }
};
/* Gilet à poches par-dessus le haut, et appareil au cou */
const poches = (k, c) => { for (const v of [-1, 1]) { k.boite('tissu', fonce(c, .82), .06, .05, .022, v * .065, .355, .105, v * .4); k.boite('tissu', fonce(c, .82), .055, .042, .02, v * .066, .465, .104, v * .4); } };
export function personne(k, x, y, z, ry = 0, o = {}) {
  const q = { ...o }; if (o.coiffe) { const [g, a, b] = o.coiffe, av = o.surtete; q.surtete = w => { COIFFES[g](w, a, b || (a ? fonce(a, .7) : undefined)); av?.(w); }; }
  if (o.gilet) { q.veste = o.gilet; q.pan = .3; } const d0 = o.dos; if (o.gilet || o.collier) q.dos = w => { d0?.(w); if (o.gilet) poches(w, o.gilet); if (o.collier) { for (const v of [-1, 1]) barre(w, 'lisse', '#4a2a28', [v * .05, .6, .04], [v * .07, .45, .125], .012, .02); w.pousse(0, .375, .15); reflex(w, 1, .08); w.tire(); } };
  quidam(k, x, y, z, ry, q);
}
/* Une personne en groupe mobile, avec son ombre simple */
export const vivant = (o, { s = 1, extra = null } = {}) => mobile(k => { personne(k, 0, 0, 0, 0, o); extra?.(k); }, { ombre: false });
/* Silhouette d'ombre pour les mobiles */
export const ombrePied = () => garde('ombrepied', () => new THREE.CylinderGeometry(.1, .11, .72, 6).translate(0, .4, 0));
/* --- Accessoires tenus (paume en 0, 0, 0) --- */
export const enMain = { reflex: (l = .09, blanc = false) => k => { k.pousse(-.055, -.05, .03); reflex(k, 1, l, T.noir, blanc); k.tire(); }, telephone: (c = '#8fe0f5') => k => { k.boite('lisse', '#20243a', .05, .095, .01, 0, 0, .02); k.boite('lisse', c, .042, .08, .004, 0, .007, .012); }, photo: (f, l = .22, h = .17) => k => { k.boite('lisse', T.papier, l, h, .008, -.07, -.03, .03); f?.(k); }, ballon: k => k.boule('lisse', '#e0362e', .1, 0, .06, .03, { n: 9 }), glace: k => { k.cone('lisse', '#d99a50', .03, .1, 7, 0, -.02, .02, { rx: PI }); k.boule('lisse', '#ffb0c8', .042, 0, .095, .02, { n: 8 }); k.boule('lisse', '#fff3dc', .034, .012, .14, .02, { n: 7 }); } };
void coul; void mix; void TAU;
