/* PIÈCES COMMUNES de l'île « Polars, gangsters et thrillers » : tout l'outillage des îles de cinéma (kit, troupe, figurants, chapeaux d'époque, réverbère), plus la palette de la ville la nuit,
   la punaise géante et le fil rouge de l'enquête, les voitures américaines, les immeubles aux fenêtres allumées et les tenues de la pègre, de l'inspecteur et du cambrioleur. */
export * from '../film_muet_age_or/communs.js';
export { fumee } from '../../socle/index.js';
import { PI, sin, cos, bx, barre, perle, lum, coque, corde, feutre, marcheur, CRAIE } from '../film_muet_age_or/communs.js';
export const FIL = '#ff1a3a', COSTUME = '#1b1a23', CHEMISE = '#f3f0e8', IMPER = '#d2ab6a', IMPERF = '#a3804a', ASPHALTE = '#3c3f58', TROTTOIR = '#8d8ea8', BRIQUE1 = '#a64e3e', BRIQUE2 = '#7e3d3a', BETON = '#a3a5ba', VITREF = '#262b46', NEONR = '#ff3fa0', NEONB = '#3fd8ff', NEONV = '#5bff8a', NEONJ = '#ffd23a', CHROME = '#d8dbe4', PNEU = '#1c1a21', TAXI = '#ffc21a', NEIGE = '#f2f6ff';
const VITRES = ['#ffd27a', '#ffe7a8', '#ffb45a', '#ffd27a', '#bfe2ff'];
/* --- L'ENQUÊTE : la punaise géante plantée dans le sol (le fil s'enroule sous sa tête, à ATTACHE × s du sol), le fil rouge et son mou --- */
export const ATTACHE = 1.0;
export function punaise(k, x, y, z, c = FIL, s = 1, rz = 0) { k.pousse(x, y, z, 0, s, 0, rz); k.cyl('metal', '#e3e7f0', .032, .032, 1.0, 8, 0, -.08, 0); k.tour('lisse', c, [[.13, 0], [.155, .05], [.088, .12], [.078, .42], [.2, .5], [.21, .63], [.17, .67], [0, .68]], 16, 0, .9, 0); perle(k, 'lisse', '#ffffff', .05, -.07, 1.52, .1, { sy: .5 }); k.tire(); }
export const fil = (k, a, b, creux = .1, r = .032) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(3, Math.round(L * 1.3)); lum(k, 1.05, q => q.tube('lumineux', FIL, corde(a, b, creux * Math.min(1.4, L / 3), n), r, n * 2, 5)); };
/* --- VOITURES AMÉRICAINES, tournées vers +x, roues au sol, 2,2 de long.
   forme : 'berline' (malle carrée), 'fastback' (toit qui file jusqu'au coffre), 'ancienne' (années trente : ailes rondes, marchepieds) ; taxi : damier et lanterne ; gyro : rampe de police ; trous : impacts de balles --- */
const roues = (k, X, r = .19, z = .43, enjo = CHROME) => { for (const v of [-1, 1]) for (const x of X) { k.cyl('lisse', PNEU, r, r, .15, 14, x, r - .075, v * z, { rx: PI / 2 }); k.cyl('metal', enjo, r * .55, r * .55, .03, 12, x, r - .015, v * (z + .07), { rx: PI / 2 }); } };
export function auto(k, c, { forme = 'berline', c2 = null, taxi = false, gyro = false, trous = 0, phares = true, vitre = '#202a48', m = 'laque' } = {}) {
  if (forme === 'ancienne') return ancienne(k, c, { trous, phares, vitre });
  const fb = forme === 'fastback', toit = c2 || c;
  coque(k, m, c, [[-1.1, .34, .2, .44], [-1.06, .44, .16, .52], [-.7, .46, .15, .55], [0, .46, .15, .56], [.7, .46, .15, .55], [1.04, .44, .16, .5], [1.1, .36, .2, .43]], { q: 5, n: 16, nx: 12 });
  const S = fb ? [[-1.02, .34, .5, .55], [-.9, .37, .5, .62], [-.3, .4, .5, .83], [.12, .4, .5, .85], [.44, .37, .5, .55]] : [[-.66, .35, .5, .55], [-.56, .38, .5, .8], [-.05, .4, .5, .85], [.28, .39, .5, .84], [.5, .36, .5, .55]];
  coque(k, m, toit, S, { q: 3.2, n: 14 });
  for (const v of [-1, 1]) { k.plaque('laque', vitre, fb ? [[-.66, .58], [.32, .58], [.14, .8], [-.24, .8]] : [[-.52, .58], [.4, .58], [.25, .8], [-.48, .78]], .02, 0, 0, v * .408); bx(k, 'metal', CHROME, 2.0, .03, .02, 0, .5, v * .465); }
  barre(k, 'laque', vitre, fb ? [.3, .66, 0] : [.42, .62, 0], fb ? [.14, .82, 0] : [.28, .82, 0], .05, 0, .7); barre(k, 'laque', vitre, fb ? [-.28, .8, 0] : [-.52, .78, 0], fb ? [-.9, .6, 0] : [-.6, .6, 0], .05, 0, .66);
  for (const v of [-1, 1]) { if (phares) lum(k, 1.6, q => q.cyl('lumineux', '#fff0c0', .075, .075, .02, 12, 1.105, .38, v * .29, { rz: PI / 2 })); lum(k, 1.5, q => bx(q, 'lumineux', '#ff3a2e', .02, .1, .14, -1.11, .38, v * .3)); }
  for (const x of [-1.13, 1.13]) bx(k, 'metal', CHROME, .06, .08, .9, x, .2, 0); bx(k, 'metal', CHROME, .02, .1, .42, 1.12, .29, 0); roues(k, [-.68, .7]);
  if (taxi) { for (const v of [-1, 1]) for (let i = 0; i < 12; i++) bx(k, 'lisse', i % 2 ? '#141218' : '#f4f1e6', .12, .05, .01, -.7 + i * .125, .4, v * .468); lum(k, 1.4, q => bx(q, 'lumineux', '#fff1b0', .34, .1, .14, -.05, .85, 0)); }
  if (gyro) { bx(k, 'metal', CHROME, .16, .05, .7, -.05, .85, 0); lum(k, 1.8, q => { bx(q, 'lumineux', '#ff2a3a', .14, .08, .26, -.05, .89, -.17); bx(q, 'lumineux', '#3a7aff', .14, .08, .26, -.05, .89, .17); }); }
  trousDe(k, trous, .62, .5);
}
const trousDe = (k, n, l, y) => { for (let i = 0; i < n; i++) { const v = i % 2 ? 1 : -1, x = (sin(i * 3.7) * .5 + .5) * l * 2 - l, h = y + .12 * sin(i * 5.3); perle(k, 'lisse', '#0d0c12', .03, x, h, v * (.4 + .06 * cos(i)), { sx: 1, sz: .4 }); perle(k, 'metal', '#e9e6f0', .036, x, h, v * (.398 + .06 * cos(i)), { sz: .2 }); } };
/* Berline des années trente : capot long, cabine droite, ailes rondes séparées, marchepieds, roue de secours */
function ancienne(k, c, { trous, phares, vitre }) {
  coque(k, 'laque', c, [[-1.0, .3, .3, .52], [-.95, .36, .28, .62], [-.5, .37, .28, .64], [.1, .35, .3, .62], [.55, .3, .32, .6], [.98, .26, .34, .56], [1.05, .2, .36, .5]], { q: 4, n: 14, nx: 12 });
  coque(k, 'laque', c, [[-.96, .3, .6, .64], [-.88, .34, .6, .98], [-.2, .36, .6, 1.03], [.12, .35, .6, .99], [.22, .32, .6, .64]], { q: 4, n: 14 });
  for (const v of [-1, 1]) { k.plaque('laque', vitre, [[-.82, .66], [.08, .66], [.06, .92], [-.78, .92]], .02, 0, 0, v * .352); bx(k, 'lisse', '#1c1a21', .025, .32, .02, -.36, .64, v * .36); bx(k, 'lisse', '#2a2630', 1.0, .04, .2, 0, .24, v * .4); for (const x of [-.7, .72]) k.boule('laque', '#2a2630', .3, x, .34, v * .4, { n: 14, sx: 1.25, sy: .75, sz: .42 }); }
  barre(k, 'laque', vitre, [.2, .66, 0], [.16, .95, 0], .04, 0, .62); for (let i = -3; i <= 3; i++) bx(k, 'metal', CHROME, .03, .26, .02, 1.04, .3, i * .045);
  for (const v of [-1, 1]) { k.dans(.88, .5, v * .3, 0, 1, () => { k.cyl('metal', CHROME, .085, .06, .1, 12, 0, 0, 0, { rz: -PI / 2 }); if (phares) lum(k, 1.7, q => q.cyl('lumineux', '#fff0c0', .072, .072, .02, 12, .1, -.01, 0, { rz: PI / 2 })); }); }
  k.cyl('lisse', PNEU, .2, .2, .1, 14, -1.06, .5, 0, { rz: PI / 2 }); roues(k, [-.7, .72], .2, .4, '#e8dfc8'); trousDe(k, trous, .8, .5);
}
/* --- IMMEUBLE DE NUIT, façade vers +z : l × h × p, fenêtres allumées au hasard (part), corniche ; citerne de bois sur le toit et escalier de secours, à la new-yorkaise --- */
export function immeuble(k, l, h, p, c, { part = .55, citerne = false, escalier = false, m = 'brique', cote = 0, haut = '#3a3448' } = {}) {
  k.boite(m, c, l, h, p); bx(k, 'lisse', haut, l + .1, .12, p + .1, 0, h - .12, 0); const ne = Math.max(2, Math.round((h - .35) / .5)), nc = Math.max(2, Math.round(l / .5)), dy = (h - .55) / ne;
  const fen = (x, y, z, ry) => k.r() < part ? lum(k, .9 + .5 * k.r(), q => bx(q, 'lumineux', VITRES[Math.floor(k.r() * 5)], .2, dy * .55, .03, x, y, z, ry)) : bx(k, 'lisse', VITREF, .2, dy * .55, .03, x, y, z, ry);
  for (let i = 0; i < ne; i++) { for (let j = 0; j < nc; j++) fen((j - (nc - 1) / 2) * l / nc, .3 + i * dy, p / 2 + .01, 0); for (let j = 0; j < cote; j++) for (const v of [-1, 1]) fen(v * (l / 2 + .01), .3 + i * dy, (j - (cote - 1) / 2) * p / cote, PI / 2); }
  if (escalier) for (let i = 1; i < ne; i += 1) { const y = .25 + i * dy; bx(k, 'metal', '#2a2a36', l * .45, .03, .3, -l * .18, y, p / 2 + .15); bx(k, 'metal', '#2a2a36', l * .45, .14, .02, -l * .18, y + .03, p / 2 + .3); barre(k, 'metal', '#2a2a36', [-l * .38 + (i % 2) * l * .3, y, p / 2 + .2], [-l * .08 - (i % 2) * l * .3, y + dy, p / 2 + .2], .03); }
  if (citerne) k.dans(l * .2, h, -p * .15, 0, 1, () => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) barre(k, 'bois', '#4a3a32', [a * .2, 0, b * .2], [a * .17, .35, b * .17], .04); k.cyl('bois', '#7a5640', .26, .26, .48, 12, 0, .35, 0); for (const y of [.45, .7]) k.cyl('metal', '#3a3a44', .265, .265, .025, 12, 0, y, 0); k.cone('bois', '#4a3a32', .3, .26, 12, 0, .83, 0); });
}
/* --- TENUES. Les options d'équipier : costume sombre, chemise blanche, cravate fine ; lunettes noires, pochette de couleur, feutre au besoin --- */
export const lunettes = (q, T, c = '#0d0d14') => { for (const v of [-1, 1]) bx(q, 'lisse', c, .085, .045, .02, v * .05, T - .01, .121); bx(q, 'lisse', c, .19, .014, .02, 0, T + .008, .124); };
export const pegre = (o = {}) => ({ haut: CHEMISE, veste: COSTUME, bas: COSTUME, pieds: '#121118', ...o, coiffe: o.coiffe || null, plus: (q, a) => { if (o.cravate !== false) bx(q, 'lisse', o.cravate || '#101016', .03, .22, .02, 0, .47 + a.h, .112); if (o.lunettes) lunettes(q, a.T); if (o.pochette) bx(q, 'lisse', o.pochette, .055, .04, .03, -.085, .6 + a.h, .1); if (o.feutre) feutre(q, a.T, o.feutre, o.ruban || '#141218'); o.encore?.(q, a); } });
/* L'inspecteur : imperméable ceinturé à pans évasés, feutre brun, loupe à la main droite. Rend le marcheur */
export const inspecteur = (T, parent, pos = {}) => marcheur(T, parent, pos, { haut: IMPER, veste: IMPERF, bas: '#4a4250', p: 0, ch: 1, pieds: '#3a2a22', main: (q, v, [x, y, z]) => { if (v < 0) return; barre(q, 'lisse', '#3a2418', [x, y, z], [x, y - .02, z + .17], .035, 5); q.tore('metal', '#d8b04a', .085, .016, x, y - .02, z + .26, { n: 14 }); lum(q, 1.2, r => r.cyl('lumineux', '#cfefff', .075, .075, .01, 12, x, y - .025, z + .26, { rx: PI / 2 })); }, coiffe: null,
  plus: (q, { T: t }) => { q.tour('tissu', IMPER, [[.125, .47], [.15, .34], [.185, .12]], 12, 0, 0, 0, { sz: .86 }); q.cyl('lisse', IMPERF, .128, .124, .045, 12, 0, .43, 0, { sz: .8 }); bx(q, 'lisse', IMPERF, .06, .05, .03, .03, .43, .105); for (const v of [-1, 1]) bx(q, 'lisse', IMPER, .1, .09, .04, v * .07, .72, .085, 0, .5, v * .3); feutre(q, t, '#6a4e3a', '#2a1e18'); } });
/* Le cambrioleur de bande dessinée : maillot rayé, loup noir, casquette, sac de butin sur l'épaule */
export const cambrioleur = (T, parent, pos = {}) => marcheur(T, parent, pos, { haut: '#1c1b24', bas: '#1c1b24', p: 2, ch: 3, pieds: '#121118', coiffe: 'casquette', cc: '#16151c', main: (q, v, [x, y, z]) => { if (v > 0) q.boule('tissu', '#d8c08a', .2, x - .02, y + .12, z - .18, { n: 10, sy: 1.1 }); },
  plus: (q, { T: t }) => { for (const [y, r] of [[.47, .124], [.545, .134], [.62, .145], [.69, .132]]) q.cyl('lisse', CRAIE, r + .006, r + .006, .035, 12, 0, y, 0, { sz: .8 }); q.cyl('lisse', '#0d0c12', .131, .131, .06, 12, 0, t - .02, 0); for (const v of [-1, 1]) perle(q, 'lisse', '#ffffff', .022, v * .048, t + .01, .128); } });
