/* LES GENS DU CHANTIER : architectes en col roulé noir, maçons casqués, charpentiers, peintres au chapeau de papier, facteurs, visiteurs. Un adulte ≈ 0,95 de haut, face vers +z.
   hab(k, x, y, z, ry, { …options de quidam, casque: couleur, gilet: couleur, salopette: couleur, plans, outils, papier, sueur, echo }) : la tenue s'ajoute au corps commun des îles. */
import { A, PI, TAU, sin, cos, abs, mix, perche, barre, rev, tore, fonce, coul, chiffre } from './base.js';
import { quidam } from '../pays_capitales/gens.js';
export { visage, BRAS } from '../pays_capitales/gens.js';
const ARG = '#f4f1e6';
/* --- Ce qu'on ajoute à la tête (unités de tête) et au buste --- */
const crete = c => k => { for (const x of [-.2, 0, .2]) tore(k, 'lisse', fonce(c, 1.12), 1.1, .06, x, .24, -.05, { ry: PI / 2, arc: PI, n: 14, f: 4 }); tore(k, 'lisse', fonce(c, .82), 1.09, .05, 0, .27, -.05, { rx: PI / 2, n: 18, f: 4 }); };
const chapeauPapier = k => { k.dans(0, .42, -.05, 0, 1, () => { k.plaque('lisse', '#fbf7ea', [[-1.15, 0], [1.15, 0], [.75, .5], [0, 1.05], [-.75, .5]], .9, 0, 0, 0, { rx: -.05 }); k.boite('lisse', '#e9e2cc', 2.2, .3, 1.12, 0, -.06, 0); for (let i = 0; i < 5; i++) k.boite('lisse', '#a9a4a0', .9 + (i % 2) * .4, .035, .01, -.2, .08 + i * .12, .57 - (i > 1 ? .1 : 0)); }); };
const gilet = c => k => { rev(k, 'tissu', c, [[.142, .33], [.13, .39], [.137, .44], [.144, .5], [.137, .548], [.107, .586], [.06, .606]], 12, 0, 0, 0, { sz: .81, a0: .3, a1: TAU - .3 }); for (const y of [.375, .455]) rev(k, 'lisse', ARG, [[.147, y], [.1475, y + .024]], 12, 0, 0, 0, { sz: .81, a0: .3, a1: TAU - .3 }); for (const v of [-1, 1]) k.boite('lisse', ARG, .022, .13, .01, v * .076, .46, .108, 0, -.12); };
const salopette = c => k => { k.boite('tissu', c, .15, .15, .016, 0, .37, .104, 0, .0); k.boite('tissu', fonce(c, .82), .07, .05, .01, 0, .43, .116); for (const v of [-1, 1]) { barre(k, 'tissu', c, [v * .06, .515, .105], [v * .075, .6, .02], .026, .012); barre(k, 'tissu', c, [v * .075, .6, .02], [v * .05, .42, -.108], .026, .012); k.boule('metal', A.or, .011, v * .058, .505, .117, { n: 5 }); } k.boite('tissu', c, .2, .09, .016, 0, .35, -.104); };
const plansDos = k => { k.penche(0, .46, -.15, 0, 0, .6, () => { k.cyl('lisse', '#f7f1df', .045, .045, .46, 9, 0, -.2, 0); k.cyl('lisse', A.bleu, .035, .035, .47, 8, 0, -.205, 0); k.cyl('lisse', A.rouge, .049, .049, .03, 9, 0, 0, 0); }); };
const ceinture = k => { rev(k, 'lisse', '#7a4a2a', [[.128, .33], [.126, .365]], 12, 0, 0, 0, { sz: .82 }); for (const v of [-1, 1]) k.boite('lisse', '#8a5a34', .05, .085, .05, v * .13, .27, .02); perche(k, '#caa06a', [.14, .3, .04], [.15, .42, .06], .009, .009, 'lisse', 5); k.boite('metal', A.acier, .03, .03, .07, .15, .41, .06); };
export function hab(k, x, y, z, ry = 0, o = {}) {
  const dos = [o.gilet && gilet(o.gilet), o.salopette && salopette(o.salopette), o.plans && plansDos, o.outils && ceinture, o.dos].filter(Boolean), tete = [o.casque && crete(o.casque), o.papier && chapeauPapier, o.sueur && (q => { for (const [a, b] of [[.95, .5], [1.05, .1], [-1.0, .35]]) q.boule('lisse', '#9fdcf5', .1, a, b, .35, { n: 6, sy: 1.6 }); }), o.surtete].filter(Boolean);
  quidam(k, x, y, z, ry, { ...o, bas: o.bas || o.salopette, chapeau: o.casque ? ['casque', o.casque] : o.chapeau, dos: dos.length ? q => dos.forEach(f => f(q)) : null, surtete: tete.length ? q => tete.forEach(f => f(q)) : null });
}
/* L'architecte type : col roulé noir, grosses lunettes rondes, chaussures rouges */
export const archi = (k, x, y, z, ry, o = {}) => hab(k, x, y, z, ry, { c: '#27232e', bas: '#454052', pieds: A.rouge, lunettes: 'rondes', coif: 'court', cv: 'gris', echarpe: null, ...o });
export const ouvrier = (k, x, y, z, ry, o = {}) => hab(k, x, y, z, ry, { c: A.ciel, casque: A.jaune, gilet: '#ff8a24', bas: '#3f5f8a', pieds: '#6a4226', ...o });
/* --- Objets tenus : tout part de la paume (0, 0, 0) --- */
export const marteau = k => { perche(k, '#b87d45', [0, -.05, 0], [0, .16, .03], .011, .011, 'lisse', 5); k.boite('metal', A.acierF, .04, .045, .12, 0, .145, .03); };
export const truelle = k => { perche(k, '#8a5a34', [0, -.03, 0], [0, .04, .02], .012, .012, 'lisse', 5); k.plaque('metal', A.acier, [[-.035, 0], [.035, 0], [0, .12]], .008, 0, .05, .03, { rx: .3 }); };
export const crayonG = (c = A.jaune, l = .5) => k => k.penche(0, 0, 0, .25, 0, 0, () => { k.cyl('lisse', c, .025, .025, l, 6, 0, -.12, 0); k.cone('lisse', '#f0d9b0', .025, .07, 6, 0, l - .12, 0); k.cyl('lisse', '#e88a90', .026, .026, .04, 6, 0, -.16, 0); });
export const rouleau = (c = '#f7f1df') => k => k.penche(0, 0, 0, 0, .4, 1.2, () => { k.cyl('lisse', c, .032, .032, .36, 8, 0, -.18, 0); k.cyl('lisse', A.bleu, .024, .024, .365, 7, 0, -.1825, 0); });
export const planDeplie = (l = .34, h = .24, c = A.bleu) => k => { k.boite('lisse', c, l, h, .008, -.08, -.02, .035, 0, -.5); for (const [a, b, u, v] of [[-.09, .06, .12, .1], [.03, .06, .05, .14]]) { for (const [p, q, w, t] of [[0, 0, u, .006], [0, v, u, .006], [-u / 2, v / 2, .006, v], [u / 2, v / 2, .006, v]]) k.boite('lisse', '#ffffff', w, t, .004, -.08 + a + p, -.0 + b * .6 + q * .7 - (t > .01 ? t / 2 : 0), .043 - (b * .6 + q * .7) * .5, 0, -.5); } };
export const presse = k => { k.boite('lisse', '#8a5a34', .13, .18, .012, -.05, -.06, .03, 0, -.5); k.boite('lisse', '#fffdf4', .11, .15, .006, -.05, -.05, .04, 0, -.5); k.boite('lisse', A.rouge, .06, .012, .006, -.05, .05, .0, 0, -.5); };
export const tasse = (c = A.rouge) => k => { k.cyl('lisse', c, .032, .026, .06, 9, 0, -.01, .02); k.cyl('lisse', '#4a2a1a', .027, .027, .004, 9, 0, .046, .02); };
export const cle = k => { perche(k, A.acier, [0, -.06, 0], [0, .16, 0], .012, .012, 'lisse', 5); tore(k, 'lisse', A.acier, .03, .012, 0, .19, 0, { arc: 4.4, rz: -.65, n: 8 }); };
export const jumelles = k => { for (const v of [-1, 1]) k.cyl('lisse', A.noir, .024, .02, .08, 8, -.05 + v * .028, .0, .03, { rx: PI / 2 }); };
export const megaphone = k => { k.cone('lisse', A.rouge, .07, .18, 10, 0, -.02, .1, { rx: -PI / 2, ouvert: true }); k.cyl('lisse', '#fffdf4', .016, .02, .05, 7, 0, 0, -.0, { rx: PI / 2 }); };
/* Panneau à pictogramme sur piquet */
export function pancarte(k, x, y, z, ry, c, f, h = .8, l = .5) { k.dans(x, y, z, ry, 1, () => { perche(k, '#8a5a34', [0, 0, -.02], [0, h, -.02], .025, .022, 'lisse', 6); k.boite('lisse', c, l, l * .8, .04, 0, h - .06, 0); k.dans(0, h - .06 + l * .4, .03, 0, 1, () => f(k)); }); }
void [sin, cos, abs, mix, coul, chiffre];
