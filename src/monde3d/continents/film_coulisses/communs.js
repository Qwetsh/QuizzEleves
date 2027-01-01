/* PIÈCES COMMUNES de l'île « Coulisses, réalisateurs et musiques » : la boîte à outils des îles de cinéma (kit, troupe, figurants, marcheurs), plus le matériel de plateau qu'on voit partout :
   la caméra moderne et son trépied, le micro sur pied, l'écran tendu sur son cadre, le casque d'écoute, les câbles qui serpentent, les lunettes en relief et les couleurs franches du studio. */
export * from '../film_muet_age_or/communs.js';
import { PI, TAU, sin, cos, bx, barre, perle, lum, anneau } from '../film_muet_age_or/communs.js';
export const NOIRM = '#24232c', GRISM = '#4a4a58', ACIERC = '#b9bccb', BETON = '#a9a7b4', JAUNEV = '#ffcf3a', ORANGEV = '#ff8a2a', ROUGEV = '#e8323a', BLEUV = '#2f7fe0', VERTV = '#3fbf5a', VIOLETV = '#8a4adf', ROSEV = '#ff6aa8', CREMEV = '#f5ead2', ORV = '#f2b632', TAPIS = '#c8102e';
/* Caméra de cinéma, objectif vers +z, dessous à y = 0 : corps, magasin à deux bobines « en oreilles », pare-soleil, viseur, poignée */
export function camera(q, { c = NOIRM, s = 1, c2 = GRISM } = {}) {
  q.pousse(0, 0, 0, 0, s); q.boite('lisse', c, .3, .3, .46, 0, 0, -.04); bx(q, 'lisse', c2, .32, .04, .5, 0, .14, -.04); q.cyl('lisse', '#15141a', .075, .085, .2, 14, 0, .05, .29, { rx: PI / 2 }); q.cyl('lisse', c2, .1, .1, .04, 14, 0, .13, .4, { rx: PI / 2 });
  for (const v of [-1, 1]) { bx(q, 'lisse', '#15141a', .02, .24, .14, v * .16, .03, .5); bx(q, 'lisse', '#15141a', .32, .02, .14, 0, .03 + (v + 1) * .12, .5); }
  for (const z of [-.2, .08]) { q.cyl('lisse', c, .14, .14, .09, 16, 0, .38, z, { rz: PI / 2 }); q.cyl('lisse', c2, .05, .05, .1, 10, 0, .375, z, { rz: PI / 2 }); }
  q.cyl('lisse', '#15141a', .032, .036, .22, 8, -.17, .09, -.36, { rx: PI / 2 }); perle(q, 'lisse', '#15141a', .05, -.17, .2, -.48, { sz: .6 }); barre(q, 'lisse', c2, [-.1, .3, .12], [.1, .3, .12], .03); q.tire();
}
/* Trépied de bois clair, tête à la hauteur h */
export function trepied(q, h = 1.05, c = '#c9965c') { for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5; barre(q, 'bois', c, [0, h, 0], [cos(a) * .36, 0, sin(a) * .36], .04, 5); barre(q, 'metal', ACIERC, [cos(a) * .18, h * .45, sin(a) * .18], [0, h * .35, 0], .018); } q.cyl('lisse', NOIRM, .09, .07, .08, 10, 0, h - .06, 0); }
/* Micro sur pied, tête à la hauteur h, penché vers +z */
export function micro(q, h = 1.3, inc = .5) { q.cyl('metal', NOIRM, .14, .16, .03, 12); barre(q, 'metal', GRISM, [0, 0, 0], [0, h, 0], .025, 6); barre(q, 'metal', GRISM, [0, h, 0], [0, h + .12 * cos(inc), .3 * sin(inc) + .05], .02, 5); q.dans(0, h + .1 * cos(inc), .3 * sin(inc) + .07, 0, 1, () => { q.cyl('metal', ACIERC, .045, .04, .14, 10, 0, 0, 0, { rx: inc }); anneau(q, 'metal', NOIRM, .065, .01, 0, .05, 0, { rx: PI / 2 + inc }); }); }
/* Écran tendu sur cadre noir : l × h, bas à y = b, face vers +z ; f(q) dessine l'image (lumineuse) juste devant la toile */
export function ecranCadre(q, l, h, b, { c = NOIRM, pieds = true, e = .7, toile = '#e8ecf6' } = {}) { lum(q, e, r => bx(r, 'lumineux', toile, l, h, .03, 0, b, 0)); for (const v of [-1, 1]) { bx(q, 'lisse', c, .12, h + .16, .1, v * (l / 2 + .06), b - .08, -.01); if (pieds) { barre(q, 'metal', GRISM, [v * (l / 2 + .06), b, -.04], [v * (l / 2 + .06), 0, -.04], .06); barre(q, 'metal', GRISM, [v * (l / 2 + .06), b * .8, -.05], [v * (l / 2 + .06), 0, -.7], .045); } } for (const y of [b - .08, b + h]) bx(q, 'lisse', c, l + .24, .08, .1, 0, y, -.01); }
/* Casque d'écoute, pour la tête d'un équipier (T = milieu de la tête) */
export const casque = (q, T, c = NOIRM) => { anneau(q, 'lisse', c, .145, .014, 0, T + .02, 0, { arc: PI }); for (const v of [-1, 1]) q.cyl('lisse', c, .055, .055, .05, 10, v * .14, T - .025, 0, { rz: PI / 2 }); };
/* Lunettes en relief de carton : monture blanche, verre rouge à gauche, bleu à droite ; à poser sur la tête (T) */
export const lunettes3d = (q, T, s = 1) => { q.pousse(0, T + .01, .125, 0, s); bx(q, 'lisse', '#fbf6ea', .26, .085, .015, 0, -.042, 0); for (const v of [-1, 1]) { lum(q, 1.3, r => bx(r, 'lumineux', v < 0 ? '#ff2a2a' : '#2a8aff', .095, .055, .02, v * .058, -.028, .004)); bx(q, 'lisse', '#fbf6ea', .012, .03, .16, v * .128, -.01, -.08); } q.tire(); };
/* Câble noir qui serpente au sol : points [x, z] dans le repère courant, h(x, z) donne le sol */
export function cable(q, P, h = () => 0, r = .028, c = '#1c1b22') { q.tube('lisse', c, P.map(([x, z]) => [x, h(x, z) + r * .7, z]), r, P.length * 4, 5); }
/* Projecteur de plateau sur pied, braqué vers +z : version légère pour les décors (sans volets) */
export function spot(q, h = 1.6, incl = .4, c = '#3a3f74') { for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5; barre(q, 'metal', GRISM, [cos(a) * .3, 0, sin(a) * .3], [0, h * .6, 0], .03, 5); } barre(q, 'metal', ACIERC, [0, h * .5, 0], [0, h, 0], .03, 6); q.dans(0, h, 0, 0, 1, () => { q.pousse(0, 0, 0, 0, 1, PI / 2 - incl); q.cyl('lisse', c, .17, .14, .32, 14, 0, -.2, 0); lum(q, 1.9, r => r.cyl('lumineux', '#fff0c8', .15, .15, .02, 14, 0, .12, 0)); anneau(q, 'lisse', c, .17, .02, 0, .13, 0, { rx: PI / 2 }); q.tire(); }); }
