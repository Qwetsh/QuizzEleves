/* TORSE : outils communs aux vêtements de la famille armures (veste, robe, tunique, cotte, haubert, brigandine, cape, châle).
   Un porteur invisible aux proportions de la cuirasse pilote : taille vers y = .25, épaules vers y = .9, poitrine vers +z.
   corps(x,y,z) : le buste nu ; encolure : le trou du cou ; jupe(…) : cône évasé sous la taille ; manche(s, …) : manche creuse (rend aussi son axe P, D, L et ses rayons r0, r1 : le gabarit les garde dans g.userData.manches pour que le héros les enfile) ;
   ceinturer(f, …) : bande qui épouse la surface f, dans un plan (ceinture droite, bandoulière penchée) ; poser(k, f, p, d) : repère du kit sur la surface. */
import { uni, moins, inter, oeuf, os2, pas01, surface, vers, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';

export const corps = (x, y, z) => {
  let d = uni(oeuf(x, y - .6, z - .01, .39, .39, .25), oeuf(x, y - .26, z, .31, .34, .21), .16);   // poitrine sur la taille
  return uni(d, os2(x, y, z, [-.28, .85, -.01], [.28, .85, -.01], .12, .12), .14);                       // épaules
};
export const encolure = (x, y, z) => os2(x, y, z, [0, .82, .03], [0, 1.4, .03], .165, .3);
/* jupe : cône aplati sous la taille ; r = rayon à la taille (y = yt), ev = évasement par unité de hauteur */
export const jupe = (x, y, z, r, ev, yt = .3) => Math.max((Math.hypot(x, z * 1.28) - r - ev * Math.max(0, yt - y)) * .9, y - yt - .06);
/* manche : épaule S, direction (angle a depuis la verticale, vers l'avant av), longueur L, rayons r0 → r1 ; bout creux, plis */
export function manche(s, { a = .36, av = .1, L = .6, r0 = .135, r1 = .115, plis = 1, evase = 0, S = [.35, .85, -.01] } = {}) {
  const P = [s * S[0], S[1], S[2]], l = Math.hypot(Math.sin(a), Math.cos(a), av), D = [s * Math.sin(a) / l, -Math.cos(a) / l, av / l], E = P.map((q, i) => q + D[i] * L), R1 = r1 + evase;
  const f = (x, y, z) => {
    let d = os2(x, y, z, P, E, r0, R1);
    const t = ((x - P[0]) * D[0] + (y - P[1]) * D[1] + (z - P[2]) * D[2]) / L;
    d -= plis * (.009 * Math.sin(t * 22 + 4 * bruit3(x * 5 + s, y * 5, z * 5)) * pas01(.2, .5, t) + .008 * (bruit3(x * 9, y * 7 + s, z * 9) - .5));
    return moins(d, os2(x, y, z, E.map((q, i) => q - D[i] * .05), E.map((q, i) => q + D[i] * .3), R1 - .028, R1 - .028), .012);   // bout creux
  };
  return { f, P, E, D, L, r0, r1: R1, t: (x, y, z) => ((x - P[0]) * D[0] + (y - P[1]) * D[1] + (z - P[2]) * D[2]) / L };
}
/* bande d'épaisseur e et de demi-largeur w qui épouse f, centrée sur le plan n·p = c */
export const ceinturer = (f, n, c, w, e = .011, ecart = .012) => { const l = Math.hypot(...n), N = n.map(q => q / l); return (x, y, z) => inter(Math.abs(f(x, y, z) - ecart) - e, Math.abs(x * N[0] + y * N[1] + z * N[2] - c) - w, .008); };
/* repère du kit posé sur la surface de f, au point visé depuis p dans la direction d ; h = décollement */
export function poser(k, f, p, d, h = .006, s = 1, rz = 0) { const [q, n] = surface(f, p, d), v = vers(n); k.pousse(q[0] + n[0] * h, q[1] + n[1] * h, q[2] + n[2] * h, v.ry, s, v.rx, rz); return [q, n]; }
/* teinte d'étoffe : deux tons mêlés au bruit, le haut éclairci */
export const etoffe = (A, B, f = 5) => (x, y, z, ny) => { const c = mele(A, B, .25 + .6 * bruit3(x * f, y * f, z * f)); return mele(c, fois(A, 1.18), .3 * Math.max(0, ny)); };
