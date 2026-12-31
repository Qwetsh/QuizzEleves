/* PIÈCES COMMUNES de l'île « Action et aventure » : la troupe et les figurants viennent des autres îles de cinéma ; ici la palette, le smoking de l'agent secret, le chapeau de l'aventurier,
   les roues, les explosions joyeuses (une boule de feu qui gonfle et s'efface) et les cascadeurs qui volent en faisant la culbute. */
export * from '../film_sf_fantastique/communs.js';
export { fumee, etincelles } from '../../socle/index.js';
export { marcheur, feutre, DEVANT, LEVE } from '../film_muet_age_or/communs.js';
export { palme, bananier, hor } from '../film_western_guerre/communs.js';
import { PI, sin, cos, bx, barre, perle, lum, acteur, phase } from '../film_sf_fantastique/communs.js';
export const ENCRE = '#15131a', BLANC = '#f4f1ea', ACIER = '#b8bec8', GRISF = '#5c6270', ORANGE = '#f28a1e', JAUNE = '#ffd02e', ROUGE = '#d8262e', BLEU = '#2f6fd8', KAKI = '#8a8450', CUIR = '#6a3e24', SABLE = '#e8b870', BETON = '#c9c4ba', BETONF = '#9c968c', OR = '#f2c040';
/* Smoking de l'agent secret : veste noire, plastron blanc, nœud papillon, cheveux plaqués ; o.arme = pistolet dans la main droite */
export const smoking = (o = {}) => ({ haut: ENCRE, bas: ENCRE, pieds: '#0c0b10', ch: 3, p: 2, coupe: 'court', ...o, plus: (q, a) => { q.plaque('lisse', BLANC, [[-.06, .72], [.06, .72], [0, .5]], .02, 0, a.h, .108); bx(q, 'lisse', '#0c0b10', .09, .035, .03, 0, .7 + a.h, .118); perle(q, 'lisse', '#0c0b10', .014, 0, .717 + a.h, .135); if (o.arme) arme(q, a.md); o.encore?.(q, a); } });
/* Petit pistolet noir dans une main (point m = la main) */
export const arme = (q, m) => { bx(q, 'lisse', '#1a1a20', .03, .05, .03, m[0], m[1] - .04, m[2] + .01); bx(q, 'lisse', '#1a1a20', .03, .035, .12, m[0], m[1] + .005, m[2] + .06); };
/* Chapeau de l'aventurier : feutre brun cabossé, ruban foncé ; T = hauteur du milieu de la tête */
export const fedora = (q, T, c = '#7a5232', r = '#3a2418') => { q.pousse(0, T + .066, -.01, 0, 1.05, -.06); q.boule('tissu', c, .21, 0, 0, 0, { sx: 1, sy: .08, sz: 1.08, n: 16 }); q.cyl('tissu', c, .095, .128, .12, 14, 0, .005, 0); q.boule('tissu', c, .1, 0, .12, 0, { sy: .28, n: 12 }); q.cyl('lisse', r, .129, .131, .032, 14, 0, .012, 0); q.tire(); };
/* Roue couchée sur l'axe x : pneu, jante claire ; centre (x, y, z), rayon r, largeur l */
export const roue = (q, x, y, z, r = .16, l = .1, c = '#1c1a20', j = ACIER) => { q.cyl('lisse', c, r, r, l, 14, x, y - l / 2, z, { rz: -PI / 2 }); q.cyl('lisse', j, r * .55, r * .55, l + .01, 10, x, y - l / 2 - .005, z, { rz: -PI / 2 }); };
/* Phare ou feu : petit disque lumineux tourné vers +z */
export const feu = (q, x, y, z, r = .05, c = '#fff2c0', e = 2) => lum(q, e, () => q.cyl('lumineux', c, r, r, .02, 10, x, y, z, { rx: PI / 2 }));
/* --- EXPLOSION JOYEUSE : une boule de feu jaune, orange et rouge coiffée de fumée ; elle gonfle d'un coup puis s'efface. Rend l'objet --- */
export function boum(T, parent, [x, y, z], { s = 1, periode = 5, decal = 0, duree = .3 } = {}) {
  const o = T.piece(parent, q => {
    lum(q, 2.2, () => perle(q, 'lumineux', '#fff4c0', .3, 0, .12, 0)); lum(q, 1.7, () => { for (let i = 0; i < 7; i++) { const a = i * .9; q.boule('lumineux', '#ffa21e', .26 - .02 * (i % 3), cos(a) * .3, .08 + .14 * sin(i * 2.3), sin(a) * .3, { n: 9 }); } });
    lum(q, 1.4, () => { for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4; q.boule('lumineux', '#f0461e', .2, cos(a) * .48, -.06 + .1 * (i % 2), sin(a) * .48, { n: 8 }); } }); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .7; q.boule('lisse', i % 2 ? '#5a4e58' : '#7a6e74', .24, cos(a) * .2, .5 + .06 * i, sin(a) * .2, { n: 9 }); }
  }, { x, y, z, s: .001 });
  T.anime(t => { const v = phase(t, periode, decal) / duree; if (v >= 1) { o.scale.setScalar(.001); return; } o.scale.setScalar(s * (.3 + .9 * Math.sqrt(v)) * (v < .7 ? 1 : (1 - v) / .3)); o.position.y = y + .35 * s * v; o.rotation.y = v * 1.5; }); return o;
}
/* --- CASCADEUR qui vole : il part de a, culbute en l'air et retombe en b (repère du parent) ; invisible le reste du temps --- */
export function voltige(T, parent, a, b, { h = 2, periode = 5, decal = 0, duree = .32, o = {} } = {}) {
  const c = acteur(T, parent, { s: .001 }, { haut: ORANGE, bas: ORANGE, ch: 3, p: 1, g: 'leve', d: 'leve', ...o }).corps;
  T.anime(t => { const v = phase(t, periode, decal) / duree; if (v >= 1) { c.scale.setScalar(.001); return; } c.scale.setScalar(1); c.position.set(a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + 4 * h * v * (1 - v), a[2] + (b[2] - a[2]) * v); c.rotation.set(v * 2 * PI * 1.25, 0, .6 * sin(v * 5)); }); return c;
}
/* Barrière de chantier rayée */
export const rayee = (q, x, y, z, l = .7, ry = 0, c1 = ROUGE, c2 = BLANC) => { q.pousse(x, y, z, ry); for (const v of [-1, 1]) barre(q, 'lisse', GRISF, [v * l / 2, 0, 0], [v * l / 2, .36, 0], .035); for (let i = 0; i < 4; i++) bx(q, 'lisse', i % 2 ? c2 : c1, l / 4, .1, .03, -l * 3 / 8 + i * l / 4, .26, 0); q.tire(); };
