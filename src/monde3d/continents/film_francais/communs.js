/* PIÈCES COMMUNES de l'île « Cinéma français » : la boîte à outils des autres îles de cinéma (kit, troupe, figurants, couvre-chefs d'époque), plus la palette des régions,
   la maison à toit pentu et volets, l'immeuble parisien, le drapeau, le képi, et les voitures de chez nous : la 2 CV, la DS, le taxi volant. */
export * from '../film_muet_age_or/communs.js';
import { PI, sin, cos, bx, barre, perle, coque, lum, disque } from '../film_muet_age_or/communs.js';
export const BLEU = '#2448c8', ROUGE_FR = '#e0303a', BLANC = '#f6f3ea', ARDOISE = '#4b5670', ZINC = '#8796b2', TAILLE = '#eadfc4', BRIQUE = '#b4533a', BRIQUE2 = '#94402e', TUILE = '#c8643c', CREPI = '#f1e4c8', OCRE = '#e9b46a', VOLET = '#4f97c4', SAPIN = '#2f6b45', CITROUILLE = '#f08a1e', KAKI = '#c9b48a';
/* Fenêtre à volets ouverts sur un mur face à +z (z = nu du mur) */
export function fenetre(k, x, y, z, l = .26, h = .36, { volet = VOLET, vitre = '#3a4f72', cadre = BLANC, lumiere = 0 } = {}) {
  bx(k, 'lisse', cadre, l + .07, h + .07, .04, x, y - .035, z); if (lumiere) lum(k, lumiere, q => bx(q, 'lumineux', '#ffd98a', l, h, .02, x, y, z + .022)); else bx(k, 'lisse', vitre, l, h, .02, x, y, z + .022); bx(k, 'lisse', cadre, .02, h, .03, x, y, z + .03);
  if (volet) for (const v of [-1, 1]) { bx(k, 'lisse', volet, l * .52, h + .02, .025, x + v * (l * .78), y - .01, z + .02); for (let i = 1; i < 4; i++) bx(k, 'lisse', volet, l * .5, .012, .03, x + v * (l * .78), y + i * h / 4, z + .025); }
}
/* Toit à deux pans, faîte le long de x : largeur W, profondeur D, posé sur des murs de hauteur M, R de haut ; deb = débord */
export function toit(k, m, c, W, D, M, R, deb = .12, pignon = null) {
  const a = Math.atan2(R, D / 2), L = Math.hypot(D / 2, R) + deb; if (pignon) k.prisme('platre', pignon, D, R, W, 0, M, 0, PI / 2); for (const v of [-1, 1]) k.boite(m, c, W + 2 * deb, .07, L, 0, M + R / 2 - .035 - deb * sin(a) * .5, v * (D / 4 + deb * cos(a) * .5), 0, v * a);
}
/* Maison : murs, toit, fenêtres à volets, porte, cheminée ; face à +z, pieds à y = 0 */
export function maison(k, { l = 1.4, h = 1.1, p = 1, mur = CREPI, toiture = TUILE, R = .55, m = 'ardoise', volet = VOLET, porte = '#6a4a3a', chem = true, etages = 1, fen = 2, lumiere = 0 } = {}) {
  k.boite('platre', mur, l, h, p); toit(k, m, toiture, l, p, h, R, .1, mur); if (chem) { bx(k, 'brique', BRIQUE, .16, R + .3, .16, l * .3, h + R * .3, -p * .15); bx(k, 'lisse', '#5a4a4a', .2, .05, .2, l * .3, h + R * .3 + R + .3, -p * .15); }
  const e = h / etages; for (let j = 0; j < etages; j++) for (let i = 0; i < fen; i++) { const x = -l / 2 + l * (i + .5) / fen; if (j === 0 && i === Math.floor(fen / 2) && porte) continue; fenetre(k, x, j * e + e * .4, p / 2, Math.min(.26, l / fen * .45), Math.min(.36, e * .45), { volet, lumiere }); }
  if (porte) { const x = -l / 2 + l * (Math.floor(fen / 2) + .5) / fen; bx(k, 'lisse', porte, .26, .5, .04, x, 0, p / 2); perle(k, 'lisse', '#e8b04a', .02, x + .08, .25, p / 2 + .03); }
}
/* Immeuble parisien : pierre de taille, balcon filant en fer forgé, toit de zinc en mansarde percé de lucarnes ; face à +z */
export function immeuble(k, l = 1.6, n = 3, p = 1.1, { pierre = TAILLE, lumiere = 0, volet = null } = {}) {
  const e = .62, H = n * e; k.boite('pierre', pierre, l, H, p); bx(k, 'pierre', '#d9cdb0', l + .06, .06, p + .06, 0, e - .03, 0); const f = Math.max(2, Math.round(l / .42));
  for (let j = 0; j < n; j++) for (let i = 0; i < f; i++) fenetre(k, -l / 2 + l * (i + .5) / f, j * e + (j ? .16 : .12), p / 2, .17, j ? .34 : .4, { volet, cadre: '#f4ecd8', vitre: j ? '#3e5276' : '#2e3a52', lumiere: j && (i + j) % 3 === 0 ? lumiere : 0 });
  for (const j of [2, n]) if (j <= n) { bx(k, 'metal', '#2a2c36', l, .02, .12, 0, (j - 1) * e + .12, p / 2 + .06); for (let i = 0; i < l / .08; i++) bx(k, 'metal', '#2a2c36', .012, .14, .012, -l / 2 + .04 + i * .08, (j - 1) * e + .12, p / 2 + .11); }
  k.boite('ardoise', ZINC, l + .04, .4, p - .18, 0, H, 0); k.boite('ardoise', ZINC, l - .3, .14, p - .55, 0, H + .4, 0); bx(k, 'pierre', '#d9cdb0', l + .1, .07, p + .1, 0, H - .03, 0); for (let i = 0; i < f; i++) { const x = -l / 2 + l * (i + .5) / f; k.boite('ardoise', ZINC, .2, .24, .1, x, H + .08, (p - .18) / 2); bx(k, 'lisse', '#f4ecd8', .12, .14, .02, x, H + .12, (p - .18) / 2 + .05); }
  for (const v of [-1, 1]) { bx(k, 'brique', '#c97a5a', .26, .3, .14, v * l * .3, H + .38, -.15); for (let i = 0; i < 3; i++) k.cyl('lisse', '#b86a4a', .03, .03, .09, 6, v * l * .3 - .07 + i * .07, H + .68, -.15); }
}
/* Drapeau tricolore sur sa hampe ; h = hauteur de la hampe */
export function drapeau(k, x, y, z, h = 1.6, s = 1, ry = 0) { k.dans(x, y, z, ry, s, () => { barre(k, 'metal', '#d8dae0', [0, 0, 0], [0, h, 0], .04, 6); perle(k, 'metal', '#e8b04a', .05, 0, h + .03, 0); [BLEU, BLANC, ROUGE_FR].forEach((c, i) => k.plaque('lisse', c, [[0, 0], [.24, .02 * sin(i * 2)], [.24, .38 + .02 * sin(i * 2)], [0, .38]], .015, .03 + i * .24, h - .42 - .03 * i, .012 * sin(i * 2.4))); }); }
/* Képi : bandeau, fond plat, visière ; T = hauteur du milieu de la tête */
export const kepi = (q, T, c = '#1c2236', b = '#d8d8e0') => { q.cyl('lisse', c, .128, .14, .13, 14, 0, T + .02, -.01); q.cyl('lisse', b, .142, .142, .03, 14, 0, T + .03, -.01); q.cyl('lisse', c, .128, .128, .01, 14, 0, T + .15, -.01); q.plaque('lisse', '#0e1018', disque(.1, 12), .014, 0, T + .035, .12, { rx: -PI / 2 + .25, sy: .7 }); };
/* --- VOITURES : nez vers +x, roues au sol à y = 0 --- */
const roues = (q, R, X, Z, c = '#1a1820', j = '#c8ccd4') => { for (const x of X) for (const z of [-Z, Z]) { q.cyl('lisse', c, R, R, .1, 12, x, R - .05, z, { rx: PI / 2 }); q.cyl('lisse', j, R * .55, R * .55, .11, 10, x, R - .055, z + (z > 0 ? .004 : -.004), { rx: PI / 2 }); } };
/* La 2 CV : capot plongeant, ailes rondes séparées, toit de toile roulé ; 1,7 de long */
export function deuch(q, c = '#a9b4c2') {
  coque(q, 'laque', c, [[-.85, .33, .2, .44], [-.7, .38, .16, .64], [-.45, .4, .15, .82], [-.1, .4, .15, .86], [.15, .4, .15, .8], [.32, .38, .16, .6], [.6, .3, .2, .52], [.86, .24, .22, .44]], { q: 2.6, n: 14 }); bx(q, 'lisse', '#3a3a44', .5, .04, .62, -.2, .84, 0);
  for (const v of [-1, 1]) { bx(q, 'lisse', '#3a4a66', .34, .2, .02, -.12, .5, v * .405); bx(q, 'lisse', '#3a4a66', .2, .18, .02, .2, .5, v * .39); for (const x of [-.55, .55]) q.boule('laque', c, .2, x, .3, v * .37, { n: 10, sx: 1.25, sy: .7, sz: .55 }); perle(q, 'lisse', '#f4f0e0', .07, .66, .5, v * .2); }
  bx(q, 'lisse', '#2a2a30', .03, .16, .3, .86, .26, 0); roues(q, .17, [-.55, .55], .36);
}
/* La DS : longue, basse, nez en goutte, toit fin ; 2 de long */
export function ds(q, c = '#1c1d26', toit = '#e9e4d8') {
  coque(q, 'laque', c, [[-1.0, .3, .22, .44], [-.78, .4, .17, .56], [-.45, .44, .16, .62], [-.1, .44, .16, .62], [.3, .44, .16, .56], [.62, .42, .17, .46], [.88, .36, .2, .38], [1.02, .26, .24, .32]], { q: 2.4, n: 16 });
  coque(q, 'lisse', '#2e3e5a', [[-.62, .36, .55, .6], [-.42, .4, .58, .82], [.1, .4, .58, .84], [.32, .38, .55, .6]], { q: 2.6, n: 12 }); bx(q, 'lisse', toit, .62, .03, .72, -.18, .83, 0); for (const v of [-1, 1]) perle(q, 'lisse', '#fff4d0', .06, .98, .32, v * .2); roues(q, .16, [-.66, .62], .38);
}
/* Le taxi volant jaune : caisse carrée à damier, pas de roues mais des tuyères qui crachent ; nez vers +x */
export function taxiVolant(q, c = '#f6c41a') {
  coque(q, 'laque', c, [[-1.0, .4, .12, .5], [-.8, .46, .08, .62], [-.3, .48, .06, .66], [.3, .48, .06, .64], [.75, .44, .1, .5], [1.0, .36, .14, .38]], { q: 4, n: 16 }); coque(q, 'lisse', '#24324e', [[-.55, .42, .6, .62], [-.35, .44, .62, .92], [.25, .44, .62, .9], [.45, .4, .6, .64]], { q: 3, n: 12 }); bx(q, 'laque', c, .78, .05, .86, -.05, .9, 0);
  for (const v of [-1, 1]) { for (let i = 0; i < 10; i++) bx(q, 'lisse', i % 2 ? '#1a1a1a' : '#f8f8f0', .14, .07, .02, -.7 + i * .15, .36, v * .49); q.cyl('lisse', '#5a6070', .13, .15, .3, 12, -1.02, .15, v * .26, { rz: PI / 2 }); lum(q, 2.6, r => r.cyl('lumineux', '#7fe8ff', .1, .1, .03, 12, -1.18, .285, v * .26, { rz: PI / 2 })); perle(q, 'lisse', '#fff6c8', .06, 1.0, .3, v * .26); }
  for (const [x, z] of [[-.6, -.3], [-.6, .3], [.6, -.3], [.6, .3]]) { q.cyl('lisse', '#4a505e', .12, .1, .08, 10, x, .0, z); lum(q, 2.2, r => r.cyl('lumineux', '#9af0ff', .08, .08, .02, 10, x, -.02, z)); }
}
