/* PIÈCES COMMUNES de l'île « Super-héros » : la boîte à outils des îles de cinéma (kit, troupe, figurants, halos, bruine), plus la palette des deux villes,
   les fenêtres allumées, les capes, les oreilles pointues, la chauve-souris en silhouette, et une tenue toute prête pour chaque héros (options d'équipier). */
export * from '../film_sf_fantastique/communs.js';
export { fumee, etincelles, cascade } from '../../socle/index.js';
export { marcheur, DEVANT, LEVE, etoffe, parapluie, hautDeForme } from '../film_muet_age_or/communs.js';
import { PI, TAU, sin, cos, bx, barre, perle, lum, etoile } from '../film_sf_fantastique/communs.js';
import { etoffe } from '../film_muet_age_or/communs.js';
export const GOTH = '#8d8ea8', GOTH2 = '#6e6f8c', GOTHF = '#4c4d68', BRIQUE = '#a05e4c', VITRE = '#ffd27a', VERRE = '#4f9ae0', VERRE2 = '#7cbcec', CREME = '#efe3c6', ACIER = '#cfd8e4';
export const NUITC = '#1f2029', CHAUVE = '#41444f', JAUNE = '#f4c430', BLEU = '#2a58d2', ROUGE = '#d6232c', ARA_B = '#2446b0', FER_R = '#b81f28', FER_O = '#ecb83e', CAP_B = '#2c4aa0', BLANC = '#f6f2ea', HULK = '#63aa3c', VIOLET = '#6b3a8f', TITAN = '#8f6fc0', LOKI = '#2f7a46', CYAN = '#7ff3ff';
/* La chauve-souris en silhouette, 2 de large : contour [[x, y], …] */
const DEMI = [[0, .14], [.05, .17], [.085, .36], [.13, .16], [.28, .27], [.56, .4], [1, .54], [.92, .18], [.86, -.06], [.72, 0], [.62, -.2], [.46, -.07], [.36, -.3], [.2, -.11], [.1, -.3], [0, -.42]];
export const CHAUVESOURIS = [...DEMI, ...DEMI.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
/* Fenêtres sur une face tournée vers +z (repère local x, z, ry) : l × h, à partir de y0 ; d = part allumée */
export function fenetres(k, r, x, z, ry, l, y0, h, { d = .5, c = [VITRE, VITRE, '#ffe9b0', '#ffb45a'], eteinte = '#2a2c3c', fl = .12, fh = .17, px = .26, py = .34 } = {}) {
  const nx = Math.max(1, Math.round(l / px)), ny = Math.max(1, Math.round(h / py)); k.pousse(x, 0, z, ry);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X = (i + .5) / nx * l - l / 2, Y = y0 + (j + .2) * h / ny; if (r() < d) bx(k, 'lumineux', c[r() * c.length | 0], fl, fh, .03, X, Y, 0); else bx(k, 'lisse', eteinte, fl, fh, .03, X, Y, 0); }
  k.tire();
}
/* Cape double face, attachée aux épaules (y0) ; vent = combien elle flotte vers l'arrière */
export const cape = (q, c, { y0 = .73, l = .62, w = .3, vent = .1, z0 = -.09, evase = .6 } = {}) => etoffe(q, c, (u, v) => [(u - .5) * w * (1 + evase * v), y0 - l * v * (1 - .25 * vent), z0 - .03 - vent * v * v * .9 - .035 * sin(u * PI)], 8, 6);
export const oreilles = (q, T, c = NUITC, h = .12) => { for (const v of [-1, 1]) q.cone('lisse', c, .034, h, 5, v * .062, T + .085, -.01, { rz: -v * .12 }); };
export const yeux = (q, T, c = '#ffffff', l = .04, h = .028, e = .118) => { for (const v of [-1, 1]) perle(q, 'lisse', c, 1, v * .045, T + .01, e, { sx: l, sy: h, sz: .012 }); };
/* --- TENUES (options d'équipier) --- */
export const batman = (o = {}) => ({ haut: CHAUVE, bas: CHAUVE, peau: '#e2ab88', coupe: 'aucun', pieds: NUITC, ...o, plus: (q, a) => { q.boule('lisse', NUITC, .132, 0, a.T + .028, -.012, { n: 12 }); oreilles(q, a.T); yeux(q, a.T + .01, '#e8f0ff', .032, .016, .122); q.cyl('lisse', JAUNE, .118, .118, .05, 12, 0, .4 + a.h, 0, { sz: .8 }); q.plaque('lisse', NUITC, CHAUVESOURIS.map(([x, y]) => [x * .1, y * .1]), .012, 0, .62 + a.h, .108); if (!o.sansCape) cape(q, NUITC, { vent: o.vent ?? .15, l: .66, w: .34 }); o.encore?.(q, a); } });
export const superman = (o = {}) => ({ haut: BLEU, bas: BLEU, pieds: ROUGE, chev: '#1a1820', ch: 3, ...o, plus: (q, a) => { q.cyl('lisse', ROUGE, .118, .12, .07, 12, 0, .38 + a.h, 0, { sz: .8 }); q.cyl('lisse', JAUNE, .12, .12, .025, 12, 0, .44 + a.h, 0, { sz: .8 }); q.plaque('lisse', ROUGE, [[0, -.07], [.075, 0], [.05, .045], [-.05, .045], [-.075, 0]], .014, 0, .6 + a.h, .108); q.plaque('lisse', JAUNE, [[0, -.045], [.045, 0], [.03, .028], [-.03, .028], [-.045, 0]], .016, 0, .603 + a.h, .11); perle(q, 'lisse', '#1a1820', .025, .02, a.T + .1, .1); cape(q, ROUGE, { vent: o.vent ?? .3, l: .7, w: .34 }); o.encore?.(q, a); } });
export const araignee = (o = {}) => ({ haut: ROUGE, bas: ARA_B, peau: ROUGE, coupe: 'aucun', pieds: ROUGE, ...o, plus: (q, a) => { for (const v of [-1, 1]) { perle(q, 'lisse', '#15151c', 1, v * .05, a.T + .015, .113, { sx: .05, sy: .04, sz: .014, rz: v * .5 }); perle(q, 'lisse', '#ffffff', 1, v * .05, a.T + .015, .119, { sx: .038, sy: .028, sz: .012, rz: v * .5 }); bx(q, 'lisse', ARA_B, .05, .3, .2, v * .12, .38 + a.h, 0); } q.plaque('lisse', '#15151c', CHAUVESOURIS.map(([x, y]) => [x * .05, y * .07]), .01, 0, .62 + a.h, .108); o.encore?.(q, a); } });
export const ferman = (o = {}) => ({ haut: FER_R, bas: FER_R, peau: FER_R, coupe: 'aucun', pieds: FER_R, mt: 'laque', ...o, plus: (q, a) => { q.boule('laque', FER_O, 1, 0, a.T - .01, .045, { sx: .095, sy: .1, sz: .085, n: 10 }); for (const v of [-1, 1]) bx(q, 'lumineux', '#eaffff', .045, .014, .02, v * .037, a.T + .02, .126); lum(q, 2.2, r => r.cyl('lumineux', CYAN, .04, .04, .02, 12, 0, .6 + a.h, .11, { rx: PI / 2 })); for (const v of [-1, 1]) bx(q, 'laque', FER_O, .07, .16, .15, v * .068, .12, .01); o.encore?.(q, a); } });
export const capitaine = (o = {}) => ({ haut: CAP_B, bas: CAP_B, pieds: '#6a3a2a', ...o, coupe: 'aucun', plus: (q, a) => { q.boule('lisse', CAP_B, .132, 0, a.T + .03, -.01, { n: 12 }); for (const v of [-1, 1]) q.plaque('lisse', BLANC, [[0, 0], [.06, .02], [.0, .06]], .01, v * .13, a.T + .03, 0, { ry: v * PI / 2 }); for (let i = 0; i < 3; i++) q.cyl('lisse', i % 2 ? BLANC : ROUGE, .118, .118, .03, 12, 0, .38 + i * .03 + a.h, 0, { sz: .8 }); q.plaque('lisse', BLANC, etoile(.055), .012, 0, .6 + a.h, .108); o.encore?.(q, a); } });
/* Le bouclier rond étoilé, de face (axe z), rayon r */
export function bouclier(q, r = .3, x = 0, y = 0, z = 0) { q.cyl('laque', ROUGE, r, r, .03, 24, x, y - .015, z, { rx: PI / 2 }); q.cyl('laque', BLANC, r * .78, r * .78, .034, 24, x, y - .017, z + .002, { rx: PI / 2 }); q.cyl('laque', ROUGE, r * .58, r * .58, .038, 24, x, y - .019, z + .004, { rx: PI / 2 }); q.cyl('laque', CAP_B, r * .38, r * .38, .042, 20, x, y - .021, z + .006, { rx: PI / 2 }); q.plaque('laque', BLANC, etoile(r * .34), .02, x, y, z + .03); }
/* Silhouette de tour de verre : lames de verre, meneaux clairs ; rend la hauteur du toit */
export function tourVerre(k, x, z, l, p, h, { c = VERRE, c2 = VERRE2, retraits = 1, pas = .42 } = {}) {
  let y = 0, L = l, P = p; for (let e = 0; e < retraits; e++) { const H = h * (retraits === 1 ? 1 : e ? .36 / (retraits - 1) : .64); k.boite('laque', e % 2 ? c2 : c, L, H, P, x, y, z); for (let i = 1; i < H / pas; i++) bx(k, 'lisse', ACIER, L + .03, .035, P + .03, x, y + i * pas, z); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(k, 'lisse', ACIER, .06, H, .06, x + a * L / 2, y, z + b * P / 2); y += H; L *= .76; P *= .76; } bx(k, 'lisse', ACIER, L / .76 + .08, .08, P / .76 + .08, x, y, z); return y;
}
/* Petit pas de danse, balancement, hoquet : utilitaires d'animation */
export const vague = (t, w, a = 1, d = 0) => a * sin(t * w + d), osc = (t, p) => .5 - .5 * cos(t * TAU / p);
