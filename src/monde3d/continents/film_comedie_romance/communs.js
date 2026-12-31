/* PIÈCES COMMUNES de l'île « Comédies, romances et comédies musicales » : la boîte à outils des îles de cinéma (kit, troupe, figurants, marcheurs, couvre-chefs), plus la palette du crépuscule et du plein soleil,
   les notes de musique lumineuses qui montent, les cœurs, les lunettes noires, la berline à gyrophare, le cabriolet, le sapin enneigé et la jupe qui tourne. */
export * from '../film_muet_age_or/communs.js';
import { THREE, PI, TAU, sin, cos, abs, bx, barre, perle, coque, phase, feuillage } from '../film_muet_age_or/communs.js';
export const MAUVE = '#8a4fc8', LILAS = '#c9a2f0', FUCHSIA2 = '#ff4fa0', CORAIL = '#ff7a5a', CITRON = '#ffd83a', MENTHE = '#5fe0b8', NUIT3 = '#2a2450', CHAUX = '#f6f3ea', EGEE = '#2f6fd0', BRIQUE = '#b4503a', NOIRB = '#141218', BLANC = '#f6f4ee';
/* Notes de musique lumineuses : [x, y, z] de départ ; elles montent en se dandinant et s'effacent. c = liste de couleurs */
export function notes(T, parent, D, { c = [FUCHSIA2, CITRON, MENTHE, LILAS], haut = 1.7, duree = 4.6, s = 1, derive = .35 } = {}) {
  const N = D.map(([x, y, z], i) => [T.piece(parent, q => { const k = c[i % c.length], deux = i % 3 === 1; for (const v of deux ? [-1, 1] : [0]) { perle(q, 'lumineux', k, .068, v * .11, 0, 0, { sx: 1.3, sz: .6, rz: .4 }); barre(q, 'lumineux', k, [v * .11 + .065, .02, 0], [v * .11 + .065, .32, 0], .028); } if (deux) barre(q, 'lumineux', k, [-.045, .32, 0], [.175, .32, 0], .065); else barre(q, 'lumineux', k, [.065, .32, 0], [.18, .19, 0], .045); }, { eclat: 1.7 }), x, y, z]);
  T.anime(t => N.forEach(([o, x, y, z], i) => { const u = phase(t, duree, i * .37); o.position.set(x + derive * u + .12 * sin(t * 2 + i), y + haut * u, z); o.rotation.z = .3 * sin(t * 3 + i); o.scale.setScalar(s * Math.max(.001, Math.min(1, u * 7, (1 - u) * 4))); }));
}
/* Contour de cœur, pointe en bas, centré ; R = demi-largeur */
export const coeur = (R = .5, n = 28) => Array.from({ length: n }, (_, i) => { const t = -i / n * TAU; return [R * sin(t) ** 3, R / 16 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) + R * .12]; });
/* Cœurs qui montent d'un point [x, y, z] */
export function coeurs(T, parent, D, { c = '#ff3a6a', haut = 2, duree = 5, s = 1 } = {}) {
  const N = D.map(([x, y, z], i) => [T.piece(parent, q => q.plaque('lumineux', i % 2 ? c : '#ff8ab8', coeur(.14), .05), { eclat: 1.8 }), x, y, z]);
  T.anime(t => N.forEach(([o, x, y, z], i) => { const u = phase(t, duree, i / N.length); o.position.set(x + .2 * sin(u * 7 + i), y + haut * u, z); o.rotation.y = .6 * sin(t + i); o.scale.setScalar(s * Math.max(.001, Math.min(1, u * 6, (1 - u) * 4))); }));
}
/* Lunettes noires sur une tête dont le milieu est à la hauteur h */
export const lunettes = (q, h, c = NOIRB) => { for (const v of [-1, 1]) bx(q, 'lisse', c, .075, .042, .02, v * .046, h - .002, .121); bx(q, 'lisse', c, .03, .012, .02, 0, h + .01, .124); };
/* Cravate étroite et col blanc, sur l'équipier (repère du personnage) */
export const cravate = (q, c = NOIRB, h = 0) => { bx(q, 'lisse', c, .035, .2, .02, 0, .5 + h, .113); q.cone('lisse', c, .03, .05, 4, 0, .46 + h, .112, { rx: PI }); };
/* Roue couchée le long de x, centrée en (x, y, z) */
export const roue4 = (q, x, y, z, r = .17, e = .12, flanc = null) => { q.cyl('lisse', '#18161c', r, r, e, 14, x, y - e / 2, z, { rz: PI / 2 }); q.cyl('metal', '#d8dce4', r * .5, r * .5, e + .02, 10, x, y - (e + .02) / 2, z, { rz: PI / 2 }); if (flanc) q.cyl('lisse', flanc, r * .78, r * .78, e + .01, 12, x, y - (e + .01) / 2, z, { rz: PI / 2 }); };
/* Berline des années 70, nez vers +z, 2,1 de long : carrosserie, portes d'une autre couleur, gyrophares ou haut-parleur sur le toit */
export function berline(q, { c = NOIRB, portes = BLANC, toit = null, gyro = false, porteVoix = false, s = 1 } = {}) {
  q.pousse(0, 0, 0, 0, s); for (const x of [-.42, .42]) for (const z of [-.66, .66]) roue4(q, x, .17, z);
  q.boite('lisse', c, .9, .3, 2.1, 0, .17, 0); bx(q, 'lisse', portes, .92, .26, .9, 0, .19, -.05); q.boite('lisse', toit || c, .82, .06, 2.0, 0, .45, 0); q.boite('lisse', toit || portes, .76, .27, 1.0, 0, .5, -.12);
  bx(q, 'lisse', '#2c3646', .78, .2, .84, 0, .54, -.12); bx(q, 'lisse', '#2c3646', .66, .2, 1.03, 0, .54, -.12); for (const v of [-1, 1]) { perle(q, 'lumineux', '#fff6d8', .06, v * .32, .34, 1.05); perle(q, 'lumineux', '#ff3a2a', .045, v * .34, .36, -1.05); }
  bx(q, 'metal', '#d8dce4', .94, .07, .06, 0, .18, 1.06); bx(q, 'metal', '#d8dce4', .94, .07, .06, 0, .18, -1.06); bx(q, 'lisse', '#2a2a30', .5, .1, .03, 0, .26, 1.06);
  if (gyro) { bx(q, 'lisse', '#2a2a30', .56, .05, .14, 0, .77, -.1); bx(q, 'lumineux', '#ff2a3a', .2, .09, .12, -.15, .8, -.1); bx(q, 'lumineux', '#3a6aff', .2, .09, .12, .15, .8, -.1); }
  if (porteVoix) { barre(q, 'metal', '#c8ccd4', [0, .77, -.2], [0, .9, -.2], .04); q.cone('metal', '#d8dce4', .16, .5, 14, 0, .95, .0, { rx: PI / 2 }); q.cyl('lisse', '#2a2a30', .08, .08, .14, 10, 0, .9, -.36, { rx: PI / 2 }); }
  q.tire();
}
/* Cabriolet rouge des années cinquante, nez vers +z : coque arrondie, ailes bombées, flancs blancs, pare-brise chromé */
export function cabriolet(q, c = '#d8202a') {
  q.pousse(0, 0, 0, -PI / 2); coque(q, 'lisse', c, [[-1.08, .3, .22, .5], [-.88, .44, .16, .6], [-.3, .47, .14, .56], [.3, .47, .14, .55], [.78, .45, .16, .62], [1.0, .38, .2, .56], [1.12, .24, .26, .44]], { q: 3.2, n: 16 });
  for (const x of [-.62, .64]) for (const v of [-1, 1]) { q.boule('lisse', c, .24, x, .3, v * .4, { n: 12, sx: 1.25, sy: .9, sz: .5 }); q.pousse(x, .17, v * .43, PI / 2); roue4(q, 0, 0, 0, .17, .1, BLANC); q.tire(); }
  q.tire(); bx(q, 'lisse', '#e8dcc8', .72, .2, .5, 0, .48, -.42); bx(q, 'lisse', '#e8dcc8', .72, .2, .1, 0, .6, -.66); bx(q, 'lisse', '#e8dcc8', .72, .14, .4, 0, .48, .12); bx(q, 'metal', '#dfe4ec', .8, .06, .08, 0, .18, 1.14); bx(q, 'metal', '#dfe4ec', .8, .06, .08, 0, .18, -1.12);
  for (const v of [-1, 1]) { barre(q, 'metal', '#dfe4ec', [v * .38, .58, .36], [v * .34, .84, .3], .025); perle(q, 'lumineux', '#fff6d8', .065, v * .3, .42, 1.08); } barre(q, 'metal', '#dfe4ec', [-.36, .84, .3], [.36, .84, .3], .025); bx(q, 'lisse', '#bfe0f0', .68, .24, .015, 0, .6, .33, 0, -.2);
}
/* Sapin poudré de neige */
export const sapinNeige = (k, x, y, z, s = 1) => k.dans(x, y, z, x * 3, s, () => { k.cyl('ecorce', '#5a3e2c', .07, .09, .3, 6, 0, 0, 0); for (let i = 0; i < 4; i++) { const r = .62 - i * .14, h = .3 + i * .36; k.cone('feuille', i % 2 ? '#2f6b4a' : '#3a7a52', r, .62, 9, 0, h, 0); k.cone('lisse', '#f4f8ff', r * .7, .3, 9, 0, h + .34, 0); } });
/* Jupe évasée à part, accrochée à la taille d'un figurant : elle tourne et se soulève */
export const jupon = (T, corps, c, { r = .34, h = .36, c2 = null, n = 16 } = {}) => T.piece(corps, q => { q.tour('tissu', c, [[r, -h], [r * .92, -h + .06], [.13, 0], [.1, .04]], n); if (c2) q.tour('tissu', c2, [[r * 1.02, -h - .01], [r * 1.02, -h + .04], [r * .96, -h + .05]], n); for (let i = 0; i < n; i += 2) { const a = i / n * TAU; barre(q, 'tissu', c, [cos(a) * .12, 0, sin(a) * .12], [cos(a) * r * 1.01, -h + .02, sin(a) * r * 1.01], .02, 0, .02); } }, { y: .47 });
/* Arbre rond de jardin, feuillage dense (couleur au choix) */
export const arbreRond = (k, c, c2, s = 1, q = 0) => { k.pousse(0, 0, 0, q, s); barre(k, 'ecorce', '#5d3e2c', [0, -.2, 0], [.05, 1.1, 0], .2, 7, .11); feuillage(k, c, .78, 0, 1.55, 0, q); feuillage(k, c2, .55, .45, 1.25, .2, q + 1, { leger: true }); feuillage(k, c, .5, -.4, 1.3, -.2, q + 2, { leger: true }); k.tire(); };
export { THREE };
