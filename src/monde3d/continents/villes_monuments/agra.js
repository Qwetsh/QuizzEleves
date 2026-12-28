/* AGRA : le Taj Mahal (1632-1653) en marbre blanc, sur sa terrasse, et le long bassin miroir de son jardin.
   73 m du sol au sommet, socle de 95 m, mausolée de 57 m aux angles coupés, minarets d'un peu plus de 40 m : 1 m = 0,074. */
import { C, allege, coul, PI, TAU, sin, cos, mix, rev, lisseRev, gradins, baie, vitre, archivolte, colonne, tourne, marches, gens, feuillage, surEllipse } from './outils.js';
const M = C.marbre, M2 = C.marbre2, NOIR = '#4a4454', OMB = '#8f86a0', FLEUR = '#b5784a', FLEUR2 = '#5f8f6a';
export const YT = .5, DEMI = 3.4; // hauteur et demi-côté de la terrasse
const bulbe = (k, r, h, x, y, z, n = 28, fleche = true) => { lisseRev(k, 'lisse', M, [[r * .86, 0], [r * .9, h * .03], [r * .99, h * .16], [r * 1.05, h * .3], [r * 1.03, h * .43], [r * .92, h * .58], [r * .72, h * .73], [r * .46, h * .86], [r * .22, h * .945], [r * .1, h * .985], [0, h]], n, x, y, z); if (!fleche) return; rev(k, 'lisse', M2, [[r * .3, h * .925], [r * .34, h * .935], [r * .2, h * .98], [r * .1, h * 1.0]], 12, x, y, z); const f = r * .5; rev(k, 'metal', C.or, [[f * .12, h], [f * .22, h + f * .1], [f * .1, h + f * .2], [f * .2, h + f * .34], [f * .08, h + f * .46], [f * .13, h + f * .58], [f * .04, h + f * .7], [0, h + f * 1.0]], 8, x, y, z); };
/* Kiosque (chhatri) : plancher, huit colonnes, avant-toit, petit dôme */
export function kiosque(k, x, y, z, r, hc, { n = 8, dome = r * 1.35, c = M } = {}) { k.cyl('lisse', c, r * 1.12, r * 1.12, .04, 8, x, y, z); tourne(n, a => { colonne(k, 'lisse', c, x + sin(a) * r * .86, y + .04, z + cos(a) * r * .86, hc, r * .075, 6); }, PI / 8); rev(k, 'lisse', c, [[r * .6, 0], [r * 1.02, 0], [r * 1.38, -.02], [r * 1.38, .012], [r * .98, .06], [r * .92, .1], [0, .1]], 8, x, y + .04 + hc, z, { plat: true, ry: PI / 8 }); bulbe(k, r * .86, dome, x, y + .13 + hc, z, 14); }
/* Niche persane en creux : panneau percé, fond bleuté, encadrement de fleurs incrustées */
function niche(k, l, h, lo, hs, y, prof, porte = false) {
  baie(k, 'lisse', M, l, h, prof, { lo, hs, yb: 0, type: 'persan', n: 10 }, 0, y, 0); k.boite('lisse', OMB, l, h, .02, 0, y, -prof - .02); k.boite('lisse', '#d3cad6', lo * .92, hs * .9, .012, 0, y, -prof + .006);
  archivolte(k, 'lisse', FLEUR2, lo + .012, hs, 'persan', .014, .006, 0, y, 0); const X = l / 2 - .03, w = .012; for (const s of [-1, 1]) k.boite('lisse', NOIR, w, h - .05, .008, s * X, y + .02, .002); k.boite('lisse', NOIR, 2 * X, w, .008, 0, y + h - .035, .002);
  for (const s of [-1, 1]) { k.cyl('lisse', FLEUR, lo * .075, lo * .075, .008, 6, s * lo * .4, y + hs + lo * .52, .004, { rx: PI / 2 }); }
  if (porte) { const B = l / 2 - .105, b = '#d2c6d4'; for (const s of [-1, 1]) { k.boite('lisse', b, .07, h - .17, .006, s * B, y + .02, .001); for (let i = 0; i < 12; i++) k.boite('lisse', i % 2 ? FLEUR : FLEUR2, .024, .024, .006, s * B, y + .1 + i * (h - .32) / 11, .004, 0, 0, PI / 4); for (let i = 0; i < 2; i++) k.tore('lisse', FLEUR2, lo * (.07 - .02 * i), .006, s * lo * (.4 - .13 * i), y + hs + lo * (.67 + .05 * i), .003, { n: 12 }); } k.boite('lisse', b, 2 * B + .07, .07, .006, 0, y + h - .16, .001); for (let i = 0; i < 8; i++) k.boite('lisse', i % 2 ? FLEUR : FLEUR2, .024, .024, .006, ((i + .5) / 8 * 2 - 1) * B, y + h - .137, .004, 0, 0, PI / 4); // bandeau incrusté, sans texte
    k.boite('lisse', '#7d7590', lo * .42, hs * .62, .02, 0, y, -prof + .014); vitre(k, 'lumineux', '#ffcf8a', lo * .2, hs * .3, 'persan', 0, y + .03, -prof + .03); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) k.boite('lisse', OMB, .012, .012, .006, (i - 2) * lo * .13, y + hs * .72 + j * lo * .09, -prof + .014); } else for (let j = 0; j < 3; j++) k.boite('lisse', OMB, lo * .6, .01, .006, 0, y + hs * (.25 + j * .2), -prof + .014);
}
/* Pinacle (guldasta) : fine colonne qui dépasse du parapet */
const pinacle = (k, x, y, z, h, r = .032) => { k.cyl('lisse', M, r * .8, r, h, 8, x, y, z); rev(k, 'lisse', M2, [[r * 1.5, 0], [r * 1.9, r], [r * 1.2, r * 2], [r * .9, r * 3], [r * 1.5, r * 4.5], [r * .5, r * 7], [0, r * 9]], 8, x, y + h, z); };
export function terrasse(k) {
  const D = DEMI; gradins(k, 'pierre', C.gres, [[D + .42, D + .42, -.4], [D + .42, D + .42, .1], [D + .36, D + .36, .13], [0, 0, .13]]); for (let f = 0; f < 4; f++) k.dans(0, .13, 0, f * PI / 2, 1, () => k.boite('lisse', M2, 2 * D + .5, .008, .05, 0, 0, D + .22));
  k.boite('marbre', M, 2 * D, YT - .13, 2 * D, 0, .13, 0);
  for (let f = 0; f < 4; f++) k.dans(0, .13, 0, f * PI / 2, 1, () => { const n = allege() ? 9 : 17, h = YT - .13; for (let i = 0; i < n; i++) { const x = ((i + .5) / n * 2 - 1) * D, w = 2 * D / n; if (f === 0 && Math.abs(x) < .6) continue; vitre(k, 'lisse', '#c6bccb', w * .58, h * .44, 'persan', x, .03, D + .006); archivolte(k, 'lisse', M2, w * .6, h * .44, 'persan', .018, .014, x, .03, D); } k.boite('lisse', M, 2 * D + .08, .045, .08, 0, h - .035, D); k.boite('lisse', M2, 2 * D, .012, .02, 0, h + .09, D - .03); const m = allege() ? 14 : 34; for (let i = 0; i <= m; i++) { const x = (i / m * 2 - 1) * D; if (f === 0 && Math.abs(x) < .5) continue; k.boite('lisse', M, .025, .1, .02, x, h, D - .03); } });
  k.dans(0, .13, DEMI, 0, 1, () => { marches(k, 'lisse', M2, .86, YT - .13, .62, 6, .05); for (const s of [-1, 1]) k.boite('lisse', M, .1, .16, .66, s * .48, 0, .32); });
  /* damier discret du dallage */
  for (let i = -4; i <= 4; i++) { k.boite('lisse', '#d8cdd6', .02, .006, 2 * D - .3, i * .74, YT, 0); k.boite('lisse', '#d8cdd6', 2 * D - .3, .006, .02, 0, YT, i * .74); }
}
export function mausolee(k) {
  const a = 2.06, ch = .6, H = 1.78, y = YT + .06, cote = 2 * (a - ch), d = (2 * a - ch) / Math.SQRT2, lc = ch * Math.SQRT2; k.boite('lisse', M2, 2 * a - .1, .07, 2 * a - .1, 0, YT, 0);
  for (let f = 0; f < 4; f++) {
    k.dans(0, y, 0, f * PI / 2, 1, () => {
      const lp = 1.52, hp = 2.14, sa = .1, lw = (cote - lp) / 2; // porche monumental (pishtaq) et deux rangs de niches
      k.dans(0, 0, a + sa, 0, 1, () => { niche(k, lp, hp, .9, .98, 0, .34, true); k.boite('lisse', M, lp + .05, .05, sa + .3, 0, hp, -.12); for (const s of [-1, 1]) { k.boite('lisse', M, .02, hp, sa + .2, s * lp / 2, 0, -.13); pinacle(k, s * (lp / 2 + .02), 0, .01, hp + .2); } for (let i = 0; i < 11; i++) k.boite('lisse', M2, .07, .06, .03, -.7 + i * .14, hp + .05, 0); });
      for (const s of [-1, 1]) k.dans(s * (lp / 2 + lw / 2), 0, a, 0, 1, () => { niche(k, lw, H * .49, lw * .66, H * .25, 0, .16); niche(k, lw, H * .49, lw * .66, H * .25, H * .5, .16); k.boite('lisse', M, lw, .035, .04, 0, H * .488, .01); k.boite('lisse', M, lw + .03, .05, .07, 0, H * .985, .01); });
    });
    k.dans(0, y, 0, f * PI / 2 + PI / 4, 1, () => k.dans(0, 0, d, 0, 1, () => { niche(k, lc, H * .49, lc * .6, H * .23, 0, .18); niche(k, lc, H * .49, lc * .6, H * .23, H * .5, .18); k.boite('lisse', M, lc, .035, .04, 0, H * .488, .01); k.boite('lisse', M, lc + .03, .05, .07, 0, H * .985, .01); for (const s of [-1, 1]) pinacle(k, s * lc / 2, 0, 0, H + .16); }));
  }
  /* toit plat à huit côtés */
  k.plaque('lisse', M2, [[-a + ch, -a], [a - ch, -a], [a, -a + ch], [a, a - ch], [a - ch, a], [-a + ch, a], [-a, a - ch], [-a, -a + ch]], .06, 0, y + H - .02, 0, { rx: PI / 2 });
  /* tambour, grand dôme en bulbe, lotus et flèche dorée */
  const yt = y + H; rev(k, 'lisse', M, [[1.02, 0], [1.02, .05], [.93, .08], [.93, .52], [.98, .54], [.98, .6], [.92, .62]], 32, 0, yt, 0); tourne(allege() ? 14 : 28, t => k.dans(sin(t) * .932, yt + .14, cos(t) * .932, t, 1, () => k.boite('lisse', FLEUR2, .1, .3, .006, 0, 0, 0)), .1); tourne(allege() ? 14 : 28, t => k.dans(sin(t) * .936, yt + .17, cos(t) * .936, t, 1, () => k.boite('lisse', M2, .075, .24, .008, 0, 0, 0)), .1);
  bulbe(k, 1.03, 1.72, 0, yt + .6, 0, 40);
  for (const s of [-1, 1]) for (const q of [-1, 1]) kiosque(k, s * 1.3, yt + .03, q * 1.3, .37, .32, { dome: .5 });
}
export function minarets(k) { // quatre minarets détachés, penchés de 2° vers l'extérieur
  const D = DEMI - .3, H = 3.0; for (const s of [-1, 1]) for (const q of [-1, 1]) k.penche(s * D, YT, q * D, q * .036, 0, -s * .036, () => {
    rev(k, 'lisse', M, [[.3, 0], [.3, .1], [.24, .12]], 8, 0, 0, 0, { plat: true }); const r = y => mix(.205, .135, y / H); rev(k, 'lisse', M, [[r(0) + .02, .1], [r(0), .14], [r(H * .36), H * .36], [r(H * .7), H * .7], [r(H), H]], 16);
    for (let i = 1; i < 14; i++) k.cyl('lisse', '#c8bccb', r(i / 14 * H) + .002, r(i / 14 * H) + .003, .012, 16, 0, i / 14 * H, 0, { ouvert: true });
    for (const t of [.36, .7, 1]) { const y = H * t, R = r(y); rev(k, 'lisse', M, [[R, -.12], [R + .09, -.02], [R + .1, 0], [R + .1, .025], [R * .6, .025]], 16, 0, y, 0); tourne(allege() ? 8 : 14, a => k.boite('lisse', M2, .016, .07, .016, sin(a) * (R + .085), y + .02, cos(a) * (R + .085))); k.tore('lisse', M, R + .085, .009, 0, y + .095, 0, { rx: PI / 2, n: 16 }); }
    kiosque(k, 0, H + .02, 0, .16, .2, { dome: .23 });
  });
}
/* Jardin : bassin miroir, allées de grès rose, cyprès. Repère du Taj, z = devant la terrasse */
export function jardin(k, eau, h) {
  const z0 = DEMI + 1.1, z1 = 6.15, L = z1 - z0, zc = (z0 + z1) / 2, y = h; k.dans(0, y, 0, 0, 1, () => {
    for (const s of [-1, 1]) { k.boite('lisse', M, .11, .2, L + .22, s * .43, -.06, zc); k.boite('lisse', M, .86, .2, .11, 0, -.06, s > 0 ? z1 + .06 : z0 - .06); k.boite('pierre', C.gres2, .36, .12, L + .5, s * .76, -.07, zc); for (let i = 0; i < 5; i++) k.boite('lisse', M2, .2, .012, .2, s * .76, .05, z0 + .1 + i * L / 4.4, PI / 4); }
    k.boite('lisse', '#1d6f8c', .78, .02, L, 0, -.02, zc); eau.rect(k, 0, .095, zc, .76, L); for (let i = 0; i < 4; i++) { const z = z0 + .24 + i * (L - .48) / 3; rev(k, 'lisse', M, [[.05, .08], [.05, .12], [.03, .13], [.04, .16], [0, .16]], 8, 0, 0, z); k.boule('verre', '#dff6ff', .03, 0, .22, z, { sy: 2.6, n: 6 }); }
  });
}
export const CYPRES = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) CYPRES.push([s * 1.2, 4.35 + i * .56, .44]); // repère du Taj
export function visiteursAgra(k, h) {
  gens(k, .1, .13 + .0, 4.35 + 0, PI, { p: 2, ch: 3, robe: true, c: '#e8503a', c2: '#ffb52e' }); gens(k, -.75, h + .05, 5.6, .5, { p: 5, ch: 0, robe: true, c: '#18b7c8', c2: '#ffd84a', d: 'montre' }); gens(k, -.62, h + .05, 5.95, 2.6, { p: 0, ch: 4, d: 'photo', g: 'photo', tient: 'appareil', c: '#f3ead9' }); gens(k, .8, h + .05, 5.2, -2.6, { p: 3, ch: 3, c: '#fbf3e2', bas: '#fbf3e2' });
  gens(k, -1.6, YT, 2.9, .4, { p: 2, ch: 3, robe: true, c: '#ffb52e', c2: '#d8402c' }); gens(k, 1.7, YT, 2.75, -.6, { p: 4, ch: 1, c: '#6a62c0' }); gens(k, 2.0, YT, 2.85, -1.2, { p: 1, ch: 5, robe: true, c: '#5fae5a', c2: '#fff2e0' });
}
