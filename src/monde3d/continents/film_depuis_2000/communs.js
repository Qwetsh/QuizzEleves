/* PIÈCES COMMUNES de l'île « Films depuis 2000 » : la boîte à outils des îles de cinéma (kit, troupe, figurants, halos, marcheur), plus la palette du tour du monde,
   l'avion de ligne qui relie les pays, les chiffres peints, le grand palmier de Californie, le bonnet du voyageur et les petites vagues. */
export * from '../film_muet_age_or/communs.js';
import { PI, TAU, sin, cos, bx, barre, perle, dalle, nappe } from '../film_muet_age_or/communs.js';
export const NEIGE = '#f4f8ff', ROC1 = '#c4573a', ROC2 = '#d9774a', ROC3 = '#a8432c', SABLE = '#e8c27a', LILAS = '#c7a6ec', VIOLET = '#8a4fd0', TURQ = '#2fc6c0', BRIQUE = '#a8503a', BRIQUE2 = '#8e3f2e', ARDOISE = '#4a5060',
  ACIER = '#c6ccd8', VITRE = '#2a3550', BLANC = '#f4f2ec', BLEU = '#2f5fae', MARINE = '#1f2b52', VERT = '#3f8a4a', ORANGE = '#ff8a2a', PAILLE = '#d9b05a', NOIRS = '#1d1b24', OR2 = '#f2b83a';
/* Cylindre couché le long de z (r = bout avant, +z) ou le long de x (r = bout droit, +x), centré en (x, y, z) */
export const hor = (k, m, c, r, L, x, y, z, n = 14, r2 = r, t = {}) => k.cyl(m, c, r, r2, L, n, x, y - L / 2, z, { rx: PI / 2, ...t });
export const lon = (k, m, c, r, L, x, y, z, n = 14, r2 = r, t = {}) => k.cyl(m, c, r, r2, L, n, x, y - L / 2, z, { rz: -PI / 2, ...t });
/* --- AVION DE LIGNE, nez vers +z, 4,4 de long et 4 d'envergure à l'échelle 1 ; le dessus du fuselage est blanc, le ventre gris, la dérive de couleur --- */
export function avion(q, { derive = BLEU, ventre = '#a9b0bf', m = 'laque', trains = false } = {}) {
  hor(q, m, BLANC, .26, 2.9, 0, 0, 0, 18); hor(q, 'lisse', ventre, .25, 2.86, 0, -.06, 0, 18); q.boule(m, BLANC, .26, 0, 0, 1.45, { n: 16, sz: 1.9 }); barre(q, m, BLANC, [0, 0, -1.45], [0, .13, -2.3], .52, 16, .1);
  bx(q, 'lisse', VITRE, .53, .045, 2.6, 0, .05, -.05); perle(q, 'lisse', VITRE, .19, 0, .12, 1.62, { sy: .3, sz: .9 }); for (const v of [-1, 1]) { const w = [[v * .2, .55], [v * 2.0, -.45], [v * 2.0, -.68], [v * .2, -.3]]; dalle(q, m, '#dfe2ea', w, .05, -.1); barre(q, m, derive, [v * 1.98, -.08, -.48], [v * 1.98, .16, -.62], .05); hor(q, 'metal', '#9aa2b2', .1, .55, v * .72, -.24, .35, 14, .085); q.cyl('lisse', NOIRS, .075, .075, .02, 12, v * .72, -.24 - .01, .63, { rx: PI / 2 }); dalle(q, m, '#dfe2ea', [[v * .1, -1.75], [v * .82, -2.15], [v * .82, -2.3], [v * .1, -2.12]], .04, .12); }
  q.plaque(m, derive, [[0, 0], [.6, 0], [.95, .85], [.7, .86]], .05, 0, .16, -1.55, { ry: PI / 2 }); bx(q, 'lisse', '#d8dbe4', .055, .05, .55, 0, .16, -1.85);
  if (trains) for (const [x, z] of [[0, 1.2], [-.3, -.1], [.3, -.1]]) { barre(q, 'metal', ACIER, [x, -.2, z], [x, -.5, z], .04); q.cyl('lisse', NOIRS, .07, .07, .06, 10, x - .03, -.57, z, { rz: PI / 2 }); }
}
/* Chiffres peints à sept barres, face à +z : txt = '142' ; h = hauteur d'un chiffre */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
export function chiffres(q, m, c, txt, x, y, z, h = .2, e = .012) {
  const l = h * .52, t = h * .14; [...txt].forEach((d, i) => { const X = x + i * (l + h * .3) - (txt.length - 1) * (l + h * .3) / 2; for (const s of SEG[d] || '') { const [a, b, w, hh] = { a: [0, h, l, t], g: [0, h / 2, l, t], d: [0, 0, l, t], f: [-l / 2, h * .75, t, h / 2], b: [l / 2, h * .75, t, h / 2], e: [-l / 2, h * .25, t, h / 2], c: [l / 2, h * .25, t, h / 2] }[s]; bx(q, m, c, w, hh, e, X + a, y + b - hh / 2, z); } });
}
/* Grand palmier de Californie : tronc très haut et très fin, petite couronne en éventail ; h = hauteur */
export function palmeLA(k, h = 3.2, c = '#4f9a3a') { k.tube('bois', '#8a6a4a', [[0, 0, 0], [.04, h * .35, 0], [.09, h * .7, .02], [.12, h, 0]], .055, 8, 6); k.boule('feuille', '#7a5a3a', .13, .12, h - .12, 0, { n: 8, sy: 1.3 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, l = .62; k.pousse(.12, h, 0, a); k.add('feuille', nappe((u, v) => { const w = (v - .5) * .3 * sin(PI * Math.min(1, u * .85 + .15)); return [w, .22 * sin(u * 2.4) - .3 * u * u - Math.abs(w) * .4, u * l]; }, 6, 2), i % 3 ? c : '#6ab04a'); k.tire(); } }
/* Bonnet de laine à pompon ; T = hauteur du milieu de la tête */
export const bonnet = (q, T, c = '#c8402c', r = '#f0e6d2') => { q.dome('tissu', c, .136, 0, T - .005, -.01, { n: 12, sy: 1.12 }); q.cyl('tissu', r, .14, .14, .05, 12, 0, T - .02, -.01); perle(q, 'tissu', r, .05, 0, T + .15, -.01); };
/* Casquette de base-ball à visière, couleur c */
export const casquette = (q, T, c = '#2f5fae') => { q.dome('tissu', c, .14, 0, T + .02, -.012, { n: 12, sy: .82 }); q.plaque('tissu', c, [[-.08, 0], [.08, 0], [.09, .1], [0, .13], [-.09, .1]], .016, 0, T + .035, .1, { rx: -PI / 2 + .12 }); };
/* Barbe et cheveux longs du naufragé ou du chanteur : c = couleur, l = longueur */
export const barbe = (q, T, c = '#5a3a28', l = .12) => { q.boule('lisse', c, .1, 0, T - .07, .06, { n: 9, sy: 1 + l * 4, sz: .8 }); };
/* Petites vagues qui tournent autour d'un point : anneaux clairs qui grandissent et s'effacent */
export const ronds = (T, parent, [x, y, z], { n = 3, r0 = .2, r = .6, ez = 1, c = '#e8fbff', duree = 3 } = {}) => { const A = Array.from({ length: n }, () => T.piece(parent, q => q.tore('lisse', c, 1, .011, 0, 0, 0, { rx: PI / 2, n: 32 }))); T.anime(t => A.forEach((o, i) => { const u = (t / duree + i / n) % 1, s = r0 + (r - r0) * u, e = Math.max(.001, Math.min(1, u * 5, (1 - u) * 2.5)); o.position.set(x, y, z); o.scale.set(s, e, s * ez); })); };
