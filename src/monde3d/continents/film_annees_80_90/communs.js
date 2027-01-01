/* PIÈCES COMMUNES de l'île « Films cultes des années 80-90 » : la troupe et les figurants des autres îles de cinéma, plus les néons du vidéoclub, la cassette vidéo géante, la jaquette,
   les chiffres lumineux du magnétoscope, la décapotable, et le geste « pause, retour rapide » que partagent plusieurs films de l'île. */
export * from '../film_sf_fantastique/communs.js';
export { marcheur, DEVANT, LEVE, etoffe, croisee } from '../film_muet_age_or/communs.js';
export { fumee } from '../../socle/index.js';
import { rocher } from '../../socle/index.js';
import { PI, TAU, sin, cos, abs, bx, barre, perle, lum, coque, equipier, hasard, nappe, allege } from '../film_sf_fantastique/communs.js';
export const NROSE = '#ff3fb4', NVIOLET = '#a35bff', NCYAN = '#3ff0ff', NJAUNE = '#ffe04a', NOIRV = '#1c1a24', PLASTIQUE = '#26242e', BANDE = '#4a2e26', CHROME = '#d6d2de', BETON = '#a8a4a8', BETONF = '#7a7680', BRIQUE = '#b4553c', CUIR = '#5a3626', MARINE = '#1f2a4c', TWEED = '#8a6a48';
export const hor = (k, m, c, r, L, x, y, z, n = 14, r2 = r) => k.cyl(m, c, r, r2, L, n, x, y - L / 2, z, { rx: PI / 2 }); // cylindre couché le long de z, centré en (x, y, z) ; r = bout avant
/* Néon : des tubes lumineux droits d'un point à l'autre, coudes arrondis */
export const neon = (k, P, c = NROSE, r = .035, e = 2.2, ferme = false) => lum(k, e, q => { const Q = ferme ? [...P, P[0]] : P; for (let i = 0; i + 1 < Q.length; i++) barre(q, 'lumineux', c, Q[i], Q[i + 1], r * 2, 6); for (const p of ferme ? P : P.slice(1, -1)) perle(q, 'lumineux', c, r, ...p); });
/* Cassette vidéo debout, la face vers +z : 1,87 × 1,03 × 0,25 à l'échelle 1 ; étiquette de couleur, deux bobines derrière la fenêtre, l'une pleine, l'autre presque vide */
export function cassette(k, s = 1, { etiquette = NJAUNE, plein = .5, corps = PLASTIQUE } = {}) {
  k.pousse(0, 0, 0, 0, s); k.boite('lisse', corps, 1.87, 1.03, .25, 0, 0, 0); bx(k, 'lisse', '#121018', .96, .36, .02, 0, .3, .12); bx(k, 'lisse', etiquette, 1.5, .24, .02, 0, .73, .12); bx(k, 'lisse', '#ffffff', 1.3, .03, .021, 0, .82, .121); bx(k, 'lisse', '#ffffff', .9, .03, .021, 0, .76, .121);
  for (const [v, r] of [[-1, .07 + .1 * plein], [1, .17 - .1 * plein]]) { hor(k, 'lisse', BANDE, r, .03, v * .27, .48, .12, 20); hor(k, 'lisse', '#f2eee6', .07, .036, v * .27, .48, .125, 12); for (let i = 0; i < 6; i++) bx(k, 'lisse', '#121018', .02, .05, .02, v * .27 + .045 * cos(i * TAU / 6), .455 + .045 * sin(i * TAU / 6), .135, 0, 0, i * TAU / 6); }
  bx(k, 'lisse', '#3a3842', 1.6, .1, .02, 0, .04, .12); for (const v of [-1, 1]) bx(k, 'lisse', '#3a3842', .06, .06, .02, v * .82, .9, .12); k.tire();
}
/* Jaquette posée debout : boîte rigide l × h × p, couverture de couleur, dos en bandes ; dessin(k) peint la face avant (repère : le bas du milieu de la face) */
export function jaquette(k, l, h, p, c, { dos = c, bandes = '#ffffff', dessin = null } = {}) {
  k.boite('lisse', c, l, h, p, 0, 0, 0); for (const v of [-1, 1]) { bx(k, 'lisse', dos, .02, h - .1, p - .06, v * l / 2, .05, 0); bx(k, 'lisse', bandes, .025, .08, p - .1, v * l / 2, h * .8, 0); bx(k, 'lisse', bandes, .025, .04, p - .1, v * l / 2, h * .12, 0); }
  if (dessin) { k.pousse(0, 0, p / 2 + .012); dessin(k); k.tire(); }
}
/* Chiffres à sept segments, lumineux, centrés en (x, y) ; « : » et « . » permis ; h = hauteur d'un chiffre */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
export function chiffres(k, txt, x, y, z, h = .3, c = NCYAN, e = 2) {
  const w = h * .55, ep = h * .12, l = [...txt].reduce((s, ch) => s + (ch === ':' || ch === '.' ? w * .5 : w * 1.35), 0); let px = x - l / 2;
  lum(k, e, q => { for (const ch of txt) { if (ch === ':' || ch === '.') { for (const yy of ch === ':' ? [.3, .7] : [.04]) bx(q, 'lumineux', c, ep, ep, .02, px + w * .2, y + h * yy - ep / 2, z); px += w * .5; continue; } const S = SEG[ch] || '';
    const H = (yy, on) => on && bx(q, 'lumineux', c, w - ep, ep, .02, px + w / 2, y + yy - ep / 2, z), V = (xx, y0, on) => on && bx(q, 'lumineux', c, ep, h / 2 - ep, .02, px + xx, y + y0 + ep / 2, z);
    H(h, S.includes('a')); H(h / 2, S.includes('g')); H(ep / 2, S.includes('d')); V(w - ep / 2, h / 2, S.includes('b')); V(w - ep / 2, 0, S.includes('c')); V(ep / 2, h / 2, S.includes('f')); V(ep / 2, 0, S.includes('e')); px += w * 1.35; } });
}
/* --- DÉCAPOTABLE tournée vers +x, posée à y = 0 ; o.long = allongement, o.ailes = ailerons arrière (années 60 américaines), o.gens = passagers [x, z, options d'équipier] --- */
export function decapotable(q, c, { long = 1, large = 1, ailes = 0, interieur = '#d8c8a8', jantes = CHROME, gens = [], m = 'lisse', capot = .5 } = {}) {
  const X = v => v * long, Z = v => v * large;
  coque(q, m, c, [[-1.1, .32, .17, .44 + .06 * ailes], [-1.04, .42, .12, .5 + .06 * ailes], [-.75, .45, .1, .52 + .02 * ailes], [-.3, .46, .1, .5], [.2, .46, .1, .5], [.6, .45, .1, capot], [.92, .41, .12, capot - .05], [1.08, .32, .15, .4], [1.13, .18, .2, .32]].map(([a, w, b, h]) => [X(a), Z(w), b, h]), { q: 3.4, n: 16, nx: 18 });
  q.boite('lisse', interieur, X(.95), .06, Z(.72), X(-.24), .44, 0); for (const v of [-1, 1]) { q.boite('lisse', interieur, .2, .24, Z(.28), X(-.48), .46, Z(v * .19), 0, 0, 0); q.boite('lisse', interieur, .07, .3, Z(.28), X(-.6), .5, Z(v * .19), 0, 0, -.2); }
  barre(q, 'metal', CHROME, [X(.26), .5, Z(-.4)], [X(.17), .74, Z(-.36)], .025); barre(q, 'metal', CHROME, [X(.26), .5, Z(.4)], [X(.17), .74, Z(.36)], .025); barre(q, 'metal', CHROME, [X(.17), .74, Z(-.36)], [X(.17), .74, Z(.36)], .025); bx(q, 'lisse', '#bfe4ff', .02, .2, Z(.7), X(.2), .52, 0, 0, 0, .45); q.tore('lisse', '#2a2430', .09, .012, X(.08), .62, Z(-.18), { ry: PI / 2, n: 12 });
  for (const v of [-1, 1]) { for (const xx of [X(.68), X(-.7)]) { q.boule(m, c, .25, xx, .3, Z(v * .4), { n: 12, sx: 1.4, sy: .9, sz: .5 }); hor(q, 'lisse', '#1c1820', .19, .12, xx, .19, Z(v * .44), 16); hor(q, 'metal', jantes, .11, .03, xx, .19, Z(v * .5), 12); } if (ailes) q.plaque(m, c, [[0, 0], [.6, 0], [0, .16 * ailes]], .05, X(-1.08), .44, Z(v * .4), { ry: 0 });
    lum(q, 1.8, r => r.cyl('lumineux', '#fff1c8', .055, .055, .02, 10, X(1.06), .36 - .01, Z(v * .26), { rz: -PI / 2 })); lum(q, 1.6, r => r.boule('lumineux', '#ff3a2a', .04, X(-1.11), .38, Z(v * .3), { n: 8 })); barre(q, 'metal', CHROME, [X(-.95), .44, Z(v * .4)], [X(.95), .44, Z(v * .4)], .018); }
  for (const xx of [X(1.16), X(-1.15)]) q.tube('metal', CHROME, [[xx - Math.sign(xx) * .1, .2, Z(-.36)], [xx, .2, Z(-.25)], [xx, .2, Z(.25)], [xx - Math.sign(xx) * .1, .2, Z(.36)]], .028, 10, 5);
  for (const [a, b, o] of gens) equipier(q, X(a), .3, Z(b), PI / 2, { s: .82, assis: true, ...o });
}
/* Le temps d'une boucle « lecture, pause, retour rapide » : u ∈ [0, 1] dans la boucle ; rend la position de lecture p ∈ [0, 1] et l'état ('lecture', 'pause', 'retour') */
export function magneto(u, { lecture = .55, pause = .2 } = {}) { if (u < lecture) return [u / lecture, 'lecture']; if (u < lecture + pause) return [1, 'pause']; return [1 - (u - lecture - pause) / (1 - lecture - pause), 'retour']; }
/* Personnage : options d'équipier avec un ajout facultatif (plus) et la coiffure ; ici les vedettes de l'île gardent leurs couleurs fixes */
export const role = (o, plus) => ({ ...o, plus: (q, a) => { plus?.(q, a); o.plus?.(q, a); } });
export const barbe = (q, T, c = '#5a3a24') => { q.boule('lisse', c, .1, 0, T - .07, .07, { n: 9, sy: .9, sz: .8 }); q.boule('lisse', c, .06, 0, T - .14, .09, { n: 8 }); };
export const lunettes = (q, T, c = '#1c1820', s = 1) => { for (const v of [-1, 1]) q.cyl('lisse', c, .035 * s, .035 * s, .015, 10, v * .048, T + .012 - .035 * s, .128, { rx: PI / 2 }); bx(q, 'lisse', c, .03, .012, .012, 0, T + .02, .13); };
export const bonnet = (q, T, c = '#2a2830') => { q.dome('tissu', c, .142, 0, T + .02, -.01, { n: 12, sy: 1.05 }); q.cyl('tissu', c, .145, .148, .05, 12, 0, T + .0, -.01); };
export const foulard = (q, T, c = '#e8d24a') => { q.dome('tissu', c, .145, 0, T + .015, -.02, { n: 12, sy: .95 }); q.cone('tissu', c, .06, .12, 6, 0, T - .1, -.12, { rx: PI }); };
/* Étincelles de verre : petits éclats lumineux pâles */
export const eclat = (q, s = 1) => q.plaque('lumineux', '#cdeeff', [[-.06 * s, -.04 * s], [.07 * s, -.05 * s], [.01 * s, .08 * s]], .01);
export const frise = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / Math.max(1, n - 1)));
/* Rocher moins facetté que k.roc (320 triangles au lieu de 720) : pour les éboulis et la jetée, où l'on en pose beaucoup */
export const caillou = (k, m, c, r, x, y, z, g = 1, t = {}) => k.add(m, rocher((g | 0) % 9, 3), c, { ...t, x, y, z, ry: t.ry ?? g, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? .8), sz: r * (t.sz ?? 1) });
/* --- BUTTE du canyon : reprise de celle du western (même paroi en strates), mais avec moins d'éboulis au pied, nr au lieu de seize --- */
const STRATES = ['#b04a2e', '#c05836', '#a8432a', '#bd5232', '#d2794c', '#b64c2e', '#c45d3a', '#a03c26', '#c25634', '#b04a2e', '#dd9462', '#bb5030'];
export function butte(k, { r = 1.6, h = 8, hp = 2.2, pied = 1.5, sx = 1, sz = 1, g = 1, n = 11, nr = 6 } = {}) {
  const N = allege() ? 48 : r > 1 ? 80 : 36, q = hasard(g * 7 + 3), e0 = Math.min(1, r / 1.2), forme = a => 1 + .09 * sin(a * 2 + g) + .06 * sin(a * 3 + g * 2.3), fl = a => (r > 1 ? .13 : .16) * abs(sin(a * (r > 1 ? 5.5 : 2.5) + g + .6 * sin(a * 2))) ** .55 + .045 * abs(sin(a * (r > 1 ? 14 : 7) + 2 * g)), R = (a, y, d) => { if (y <= hp) { const t = Math.max(0, y / hp); return r * forme(a) * (1.04 + (pied - 1) * (1 - t) ** 1.5 * (1 + .16 * sin(a * 7 + g) + .06 * sin(a * 17 + g))) + .03 * sin(y * 9); } const t = (y - hp) / (h - hp); return r * forme(a) * (.9 + fl(a)) * (1 - .13 * t - .1 * Math.max(0, t - .86) / .14) + d; };
  const onde = (a, y) => e0 * (.1 * sin(a * 3 + g + y) + .05 * sin(a * 7 + g * 2)), bande = (y0, y1, d0, d1, c, m, haut) => k.add('roche', nappe((u, v) => { const a = u * TAU, w = Math.max(0, v * (m + 1) - 1) / m, b0 = y0 + (y0 > hp + .01 ? onde(a, 0) : 0), b1 = y1 + (y1 > hp + .01 ? onde(a, 0) * (haut ? 1.6 : 1) : 0), y = b0 + (b1 - b0) * w; const p = v === 0 ? R(a, y0, d0) : R(a, y0 + (y1 - y0) * w + .001, d1); return [cos(a) * p * sx, y, sin(a) * p * sz]; }, N, m + 1), c);
  for (let i = 0; i < 2; i++) bande(-.3 + (hp + .3) * i / 2, -.3 + (hp + .3) * (i + 1) / 2, 0, 0, ['#c4603a', '#b8522f'][i], 3); const ep = Array.from({ length: n }, () => q(.45, 1.7)), S = ep.reduce((a, b) => a + b); let d = 0, y0 = hp; for (let i = 0; i < n; i++) { const e = q(-.035, .035) * r, y1 = i === n - 1 ? h : y0 + (h - hp) * ep[i] / S; bande(y0, y1, d, e, STRATES[(i + (g | 0)) % STRATES.length], 2, i === n - 1); y0 = y1; d = e; }
  k.add('roche', nappe((u, v) => { const a = u * TAU, p = R(a, h, d) * (1 - v); return [cos(a) * p * sx, h + onde(a, 0) * 1.6 * (1 - v) + .12 * e0 * sin(v * 1.6), sin(a) * p * sz]; }, N, 3), '#d98a58');
  for (let i = 0; i < nr; i++) { const a = q(0, TAU) , e = r * pied * q(.85, 1.12); caillou(k, 'roche', i % 2 ? '#b9482c' : '#cf6238', q(.14, .38), cos(a) * e * sx, .05, sin(a) * e * sz, i, { sy: .8 }); }
}
