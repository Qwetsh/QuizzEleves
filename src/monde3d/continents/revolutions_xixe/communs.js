/* Pièces communes de l'île « Révolutions et XIXᵉ siècle » : brique rouge sombre, fonte vert bouteille, zinc gris-bleu, laiton.
   Convention : la façade regarde +z ; y = 0 est le sol. */
export { fumee, feuillage, tronc, cascade } from '../../socle/index.js';
export * from '../physique/communs.js';
export { baie, garde, mansart, cheminee, epi, store, lanterne, marches, corniche, bandeau, soubassement, colonne, statue, banc, haie, pot, massif, tilleul, etoile, porte, Drapeaux } from '../politique_institutions/communs.js';
export { coque, cadre } from '../xxe_siecle/communs.js';
export const C = { brique: '#a5432e', briqueF: '#7a2c24', briqueC: '#c9663f', pierre: '#dcc497', pierreC: '#efdcb2', pierreF: '#b99c78', fonte: '#1c5c48', fonteC: '#2f8a68', fonteF: '#123c33', zinc: '#8ba3ba', zincF: '#5f7790', zincC: '#b7cad8', laiton: '#f4b942', laitonF: '#b37d2a', acier: '#c3ced8', acierF: '#5a6678', noir: '#262833', lueur: '#ff9f3c', verre: '#bfe8ee', vitre: '#5f9fc0', bois: '#a8693c', boisF: '#6e432a', boisC: '#cf9558', rouge: '#d5382c', bleu: '#2a4f9e', blanc: '#fff6e2', creme: '#fbe6bd', charbon: '#2b2a33', bronze: '#4c8a74', or: '#ffc548', eau: '#2f8f9a' };
import { rev, arche, PI, sin, cos } from '../physique/communs.js';
/* Fenêtre d'usine : cintrée, allumée, châssis de fonte à petits carreaux, arc et appui de pierre */
export function fenetre(k, x, y, w, h, { z = 0, meneaux = 2, eclat = 1.02, lueur = C.lueur, chassis = C.fonteF, cadre = C.pierreC, arc = true } = {}) {
  const F = arc ? arche(w, h, 8) : [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], e = .075; k.pousse(x, y, z); k.eclat = eclat; k.plaque('lumineux', lueur, F, .02, 0, 0, .012); if (arc) { const r = w / 2, n = 7; for (let i = 0; i < n; i++) { const a = PI * i / n, b = PI * (i + 1) / n; k.plaque(i % 2 ? 'brique' : 'lisse', i % 2 ? C.briqueC : cadre, [[cos(a) * r, sin(a) * r], [cos(a) * (r + e * 1.5), sin(a) * (r + e * 1.5)], [cos(b) * (r + e * 1.5), sin(b) * (r + e * 1.5)], [cos(b) * r, sin(b) * r]], .09, 0, h - r, .03); } } else k.boite('lisse', cadre, w + 2 * e, e, .09, 0, h, .03);
  for (let i = 1; i < meneaux + 0; i++) k.boite('metal', chassis, .028, h - (arc ? w * .06 : 0), .03, (i / meneaux - .5) * w, 0, .03); const n = Math.max(2, Math.round(h / .27)); for (let i = 1; i < n; i++) k.boite('metal', chassis, w * (i / n * h > h - w / 2 ? .85 : 1), .022, .03, 0, h * i / n, .03); k.boite('lisse', cadre, w + 3 * e, .065, .14, 0, -.06, .04); k.tire();
}
/* Horloge : cadran d'émail, douze heures en bâtons, dix heures dix partout sur l'île */
export function horloge(k, x, y, z, r, { fond = '#fff3d6', cercle = C.laiton, creux = .03 } = {}) {
  k.pousse(x, y, z); rev(k, 'metal', cercle, [[r * .94, 0], [r * 1.14, 0], [r * 1.14, creux + .05], [r * 1.02, creux + .08], [r * .94, creux + .03]], 30, 0, 0, 0, { rx: PI / 2 }); k.eclat = 1.04; k.cyl('lumineux', fond, r * .96, r * .96, .02, 30, 0, creux - .01, 0, { rx: PI / 2 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, q = i % 3 ? .1 : .17; k.boite('lisse', C.noir, r * (i % 3 ? .045 : .075), r * q, .015, sin(a) * r * .8, cos(a) * r * .8 - r * q / 2, creux + .02, 0, 0, -a); }
  for (const [a, l, w] of [[(10 + 10 / 60) / 12 * 2 * PI, .5, .085], [10 / 60 * 2 * PI, .74, .06]]) k.boite('lisse', C.noir, r * w, r * l, .015, sin(a) * r * l * .42, cos(a) * r * l * .42 - r * l / 2, creux + .035, 0, 0, -a); k.boule('metal', C.laiton, r * .08, 0, 0, creux + .045, { n: 8 }); k.tire();
}
