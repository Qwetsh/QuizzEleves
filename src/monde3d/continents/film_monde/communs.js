/* PIÈCES COMMUNES de l'île « Cinémas du monde » : la boîte à outils des îles de cinéma (kit, troupe, figurants, halos), le marcheur et les chapeaux du muet,
   la palette du tour du monde, les drapeaux qui flottent à chaque escale et le passage d'un repère d'escale à celui de l'île. */
export * from '../film_sf_fantastique/communs.js';
export { marcheur, chic, feutre, melon, moustache, etoffe, DEVANT, LEVE } from '../film_muet_age_or/communs.js';
export { stetson, palme, notes } from '../film_western_guerre/communs.js';
export { fumee, etincelles, cascade } from '../../socle/index.js';
import { PI, TAU, sin, cos, bx, barre, perle, etoile, disque } from '../film_sf_fantastique/communs.js';
export const TRAVERTIN = '#e3d3b0', TRAVERTIN2 = '#c9b48c', OCRE = '#c98f52', BANCO = '#b9824e', BANCO2 = '#d6a46a', CHAUX = '#f1ece2', ROUILLE = '#a8452e', SAFRAN = '#ff9a2a', INDIGO = '#2b3f8f', LAQUE = '#c8262e', JADE = '#3fae7a',
  BETON = '#b9b6ae', BETON2 = '#8f8c86', NUITB = '#1c2340', ENCRE = '#1b1a22', CRAIE = '#ece8df', LAITON = '#e6b04a', BRONZE = '#a8743a', BRONZE2 = '#7a5228', VERTB = '#2fae4a', JAUNEB = '#ffd23a';
/* Repère d'une escale [x, z, altitude, rotation] → point de l'île, d'après un décalage [a, b, c] dans l'escale */
export const ici3 = ([x, z, h, ry = 0], [a, b, c]) => [x + a * cos(ry) + c * sin(ry), h + b, z - a * sin(ry) + c * cos(ry)];
/* --- DRAPEAUX : un mât fixe dans le kit, l'étoffe dans la troupe, qui ondule. Le motif se dessine sur un rectangle L × H (x vers le large, y vers le haut) --- */
const L = .9, H = .6, E = .022;
const vert3 = (a, b, c) => q => [a, b, c].forEach((k, i) => bx(q, 'lisse', k, L / 3, H, E, L / 6 + i * L / 3, 0, 0)), hor3 = (a, b, c, p = [1, 1, 1]) => q => { const s = p[0] + p[1] + p[2]; let y = H; [a, b, c].forEach((k, i) => { const h = H * p[i] / s; y -= h; bx(q, 'lisse', k, L, h, E, L / 2, y, 0); }); };
const face = (q, f) => { for (const v of [-1, 1]) { q.pousse(0, 0, v * (E / 2 + .004), v > 0 ? 0 : PI); f(q, v); q.tire(); } }, plat = (q, c, P, x, y) => face(q, (r, v) => r.plaque('lisse', c, P.map(([a, b]) => [v > 0 ? a : -a, b]), .006, v > 0 ? x : -x, y, 0));
export const MOTIFS = {
  italie: vert3('#1f9a4a', '#f4f1ea', '#d42a32'), mali: vert3('#16a34a', '#ffd23a', '#d72a2a'), allemagne: hor3('#1b1a22', '#d42a32', '#ffc81e'), russie: hor3('#f4f1ea', '#2a52be', '#d42a32'),
  senegal: q => { vert3('#16a34a', '#ffd23a', '#d72a2a')(q); plat(q, '#16a34a', etoile(.09), L / 2, H / 2); },
  inde: q => { hor3('#ff8a1e', '#f4f1ea', '#1a8a3a')(q); face(q, (r, v) => r.tore('lisse', '#1d2a8a', .075, .012, v * L / 2, H / 2, 0, { n: 20 })); },
  cambodge: q => { hor3('#1d3f9a', '#d42a32', '#1d3f9a', [1, 2, 1])(q); plat(q, '#f4f1ea', [[-.16, -.08], [.16, -.08], [.16, -.02], [.1, -.02], [.08, .05], [.04, .05], [0, .12], [-.04, .05], [-.08, .05], [-.1, -.02], [-.16, -.02]], L / 2, H / 2); },
  botswana: q => { hor3('#6ab2e2', '#1b1a22', '#6ab2e2', [2.2, .6, 2.2])(q); for (const y of [H * .435, H * .565]) bx(q, 'lisse', '#f4f1ea', L, .02, E + .002, L / 2, y - .01, 0); },
  suede: q => { bx(q, 'lisse', '#1d5fae', L, H, E, L / 2, 0, 0); bx(q, 'lisse', '#ffcc1e', L, .11, E + .004, L / 2, H / 2 - .055, 0); bx(q, 'lisse', '#ffcc1e', .11, H, E + .004, L * .37, 0, 0); },
  japon: q => { bx(q, 'lisse', '#f6f3ee', L, H, E, L / 2, 0, 0); face(q, (r, v) => r.cyl('lisse', '#d4202e', .18, .18, .006, 24, v * L / 2, H / 2, 0, { rx: PI / 2 })); },
  chine: q => { bx(q, 'lisse', '#de2a1e', L, H, E, L / 2, 0, 0); plat(q, '#ffd81e', etoile(.1), .17, H * .72); for (let i = 0; i < 4; i++) { const a = 1.1 - i * .55; plat(q, '#ffd81e', etoile(.034), .17 + cos(a) * .19, H * .72 + sin(a) * .17); } },
  coree: q => { bx(q, 'lisse', '#f6f3ee', L, H, E, L / 2, 0, 0); face(q, (r, v) => { r.cyl('lisse', '#2a4fae', .12, .12, .006, 20, v * L / 2, H / 2, 0, { rx: PI / 2 }); r.plaque('lisse', '#d4262e', disque(.12, 20).filter(([, y]) => y >= -.001).concat([[-.12, 0]]), .006, v * L / 2, H / 2, .004, { rz: .5 * v }); }); for (const [x, y, a] of [[.2, .45, .6], [.7, .15, .6], [.7, .45, -.6], [.2, .15, -.6]]) for (let i = 0; i < 3; i++) bx(q, 'lisse', '#1b1a22', .1, .016, E + .006, x + sin(a) * (i - 1) * .03, y + cos(a) * (i - 1) * .03 - .008, 0, 0, 0, a); },
  bresil: q => { bx(q, 'lisse', '#1a9a3a', L, H, E, L / 2, 0, 0); plat(q, '#ffd81e', [[-.38, 0], [0, .24], [.38, 0], [0, -.24]], L / 2, H / 2); face(q, (r, v) => r.cyl('lisse', '#22378f', .13, .13, .012, 20, v * L / 2, H / 2, 0, { rx: PI / 2 })); },
};
/* Mât de h, étoffe dessinée par motif ; le drapeau se tourne vers +x puis ondule au vent */
export function drapeau(k, T, x, y, z, motif, { h = 2.1, ry = 0, s = 1 } = {}) {
  k.pousse(x, y, z, ry, s); k.cyl('metal', '#d9d6de', .03, .04, h, 8, 0, 0, 0); perle(k, 'dore', LAITON, .055, 0, h + .03, 0); k.cyl('lisse', '#6a6472', .1, .12, .08, 10, 0, 0, 0); k.tire();
  const o = T.piece(null, q => { q.pousse(.035, 0, 0); MOTIFS[motif](q); q.tire(); }, { x, y: y + (h - H - .06) * s, z, ry, s }), d = x * .7 + z; T.anime(t => { o.rotation.y = ry + .32 * sin(t * 1.3 + d) + .12 * sin(t * 3.1 + d); o.rotation.z = .03 * sin(t * 2.2 + d); }); return o;
}
/* Petit palmier de carte postale, de n palmes */
export function palmier(k, x, y, z, h = 1.6, inc = .3, c = '#4f9a3a', n = 8) { k.pousse(x, y, z); const P = i => [inc * (i / 4) ** 2, h * i / 4, 0]; k.tube('ecorce', '#8a6a44', [0, 1, 2, 3, 4].map(P), .05, 8, 5); const [px, py] = P(4); for (let i = 0; i < n; i++) { const a = i / n * TAU; barre(k, 'feuille', i % 2 ? c : '#6aae44', [px, py, 0], [px + cos(a) * .55, py - .1, sin(a) * .55], .16, 0, .02); barre(k, 'feuille', i % 2 ? c : '#6aae44', [px + cos(a) * .55, py - .1, sin(a) * .55], [px + cos(a) * .85, py - .34, sin(a) * .85], .12, 0, .015); } k.tire(); }
