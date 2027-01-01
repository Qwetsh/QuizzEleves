/* FONDCOMBE, dans l'or de l'automne. Au fond de la vallée encaissée, sur deux gradins de falaise, les pavillons elfiques aux toits courbes et les galeries à arcades ; des cascades tombent de gradin en gradin
   jusqu'à l'étang. Plus bas, sur la terrasse dallée, le Conseil d'Elrond : un cercle de sièges sculptés autour du piédestal où brille l'Anneau ; le nain lève sa hache pour le briser… et rebondit.
   Devant la route, la Communauté part : les neuf en file sous une arche elfique, le magicien gris en tête, et le poney chargé de bagages. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, lum, acteur, monture, HEROS, unHobbit, ANNEAU, arche, phase } from './communs.js';
import { cascade } from '../../socle/index.js';
import { tdPavillon, tdGalerie, tdPont, tdSiege, tdAxe, tdConseil, tdPorche } from './maquette.js';
const CREME = '#efe4cc', TOIT = '#a0603a', TOIT2 = '#7a4e3a', VERTE = '#7a8a5a';
/* Toit courbe en pagode douce (profil concave tourné) */
const toitRond = (k, r, h, y, c = TOIT, n = 10) => { k.tour('bois', c, [[r * 1.12, y - .04], [r * 1.05, y], [r * .7, y + h * .25], [r * .38, y + h * .6], [r * .12, y + h * .92], [.02, y + h]], n); barre(k, 'metal', '#e0b050', [0, y + h - .02, 0], [0, y + h + .25, 0], .03, 5); perle(k, 'metal', '#f0c860', .045, 0, y + h + .27, 0); };
/* Pavillon rond : colonnes fines, balustrade, toit courbe ; repère : le sol au centre */
export function pavillon(k, r = .5, h = .7) { k.cyl('pierre', CREME, r * 1.12, r * 1.18, .1, 10); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.cyl('pierre', CREME, .035, .045, h, 6, cos(a) * r, .1, sin(a) * r); } k.tore('pierre', CREME, r, .03, 0, .32, 0, { rx: PI / 2, n: 18 }); k.tore('pierre', CREME, r * 1.02, .04, 0, h + .08, 0, { rx: PI / 2, n: 18 }); toitRond(k, r, h * .9, h + .1); tdPavillon(k, r, h); }
/* Galerie à arcades sous un toit à pans courbes ; repère : milieu de la façade au sol, façade vers +z */
export function galerie(k, l = 1.6, p = .6, h = .62, n = 4) {
  bx(k, 'pierre', CREME, l + .1, .08, p + .1, 0, 0, -p / 2); bx(k, 'platre', '#f4ecd8', l, h, .06, 0, .08, -p + .04);
  for (let i = 0; i < n; i++) { const x = -l / 2 + (i + .5) * l / n; k.plaque('pierre', CREME, [[-l / n / 2, 0], [l / n / 2, 0], [l / n / 2, h], [-l / n / 2, h]], .07, x, .08, 0, { trous: [arche(l / n - .1, h - .1, 8).map(([a, b]) => [a, b + .02])] }); }
  const pr = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pr.push([(u - .5) * (p + .4), .42 * (1 - (2 * u - 1) ** 2) ** .7]); } k.plaque('bois', TOIT, [...pr, [p / 2 + .2, -.02], [-p / 2 - .2, -.02]].map(([a, b]) => [a, b]), l + .22, 0, h + .1, -p / 2, { ry: PI / 2 }); tdGalerie(k, l, p, h, n);
}
/* Les pavillons sur leurs gradins et les cascades ; repère : l'île */
export function fondcombe(k, ile) {
  const H = (x, z) => ile.hauteur(x, z), ici = (x, z, ry, f) => k.dans(x, H(x, z), z, ry, 1, f);
  ici(-7.25, -9.55, .25, () => pavillon(k, .5, .7)); ici(-5.15, -9.6, -.1, () => galerie(k, 1.5, .55, .6, 4)); ici(-3.75, -9.25, -.35, () => pavillon(k, .42, .6));
  ici(-6.6, -11.75, .15, () => galerie(k, 1.7, .6, .66, 4)); ici(-4.5, -11.55, -.2, () => pavillon(k, .55, .8)); ici(-8.1, -11.0, .5, () => pavillon(k, .4, .55));
  ici(-6.05, -7.0, .1, () => { pavillon(k, .45, .6); }); for (const [x, z] of [[-5.2, -10.3], [-6.2, -10.5], [-4.2, -10.1]]) ici(x, z, 0, () => { k.cyl('pierre', CREME, .05, .06, .5, 6); lum(k, 2, q => perle(q, 'lumineux', '#ffe0a0', .05, 0, .55, 0)); });
  /* les ponts fins entre les gradins */
  k.dans(-5.6, 0, -8.5, 0, 1, () => { const y0 = H(-5.6, -9.3), y1 = H(-5.6, -7.6), P = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push([0, y0 + (y1 - y0) * u + .25 * sin(PI * u) + .05, -.8 + 1.6 * u]); } tdPont(k, P); k.tube('pierre', CREME, P, .05, 12, 5); for (const v of [-1, 1]) k.tube('pierre', CREME, P.map(([x, y, z]) => [x + v * .12, y + .2, z]), .015, 12, 4); });
  for (const [x, y0, z, h, l] of [[-6.15, 0, -10.75, 0, .55], [-6.45, 0, -8.7, 0, .7]]) { const y = H(x, z - .25) + .02, b = H(x, z + .9); cascade(ile.groupe, { x, y, z, dx: 0, dz: 1, largeur: l, hauteur: Math.max(.6, y - b + .1), couleur: '#7ac0e0', fond: '#2a6a9a', graine: abs(x * 3) | 0, jet: .5 }); }
}
/* Le Conseil d'Elrond ; repère : le piédestal */
export function conseil(k, T) {
  k.cyl('pierre', '#e4dac4', 1.25, 1.3, .06, 24); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .35; if (abs(sin(a) - 1) < .08) continue; k.dans(cos(a) * .95, .06, sin(a) * .95, -a - PI / 2, 1, () => { bx(k, 'bois', '#8a5a34', .3, .2, .26, 0, 0, 0); k.plaque('bois', '#7a4a2a', [[-.15, 0], [.15, 0], [.15, .35], [.08, .48], [0, .52], [-.08, .48], [-.15, .35]], .04, 0, .2, -.13); tdSiege(k); perle(k, 'metal', '#e0b050', .03, 0, .62, -.13); }); }
  k.cyl('pierre', '#ece4d0', .13, .17, .5, 10); k.cyl('pierre', '#ece4d0', .2, .16, .05, 10, 0, .5, 0); const R = T.ici(k), An = T.piece(R, q => lum(q, 2.6, r => { r.tore('lumineux', ANNEAU, .06, .018, 0, 0, 0, { n: 14 }); })), y = .6;
  An.position.y = y; const E = acteur(T, R, { x: -.75, z: -.55, ry: .9, s: 1.12 }, { role: 'elrond', robe: true, haut: '#7a2a2a', bas: '#5a2020', peau: '#f0d4c0', coupe: 'long', chev: '#2a1a1a', plus: (q, { T: t }) => { q.tore('metal', '#e8e8f0', .13, .01, 0, t + .05, 0, { rx: PI / 2, n: 16 }); } }, 'd');
  const G = acteur(T, R, { x: .45, z: .45, ry: -2.3, s: HEROS.gimli[0] }, { ...HEROS.gimli[1], hacheMobile: true, main: q => tdAxe(q, .05, -.36, .06, true) }, 'd'), Fr = acteur(T, R, { x: .38, z: -.55, ry: -.6, s: HEROS.frodon[0] }, HEROS.frodon[1]);
  for (const [n, a] of [['gandalf', 2.4], ['boromir', 4.5], ['aragorn', 5.2]]) { const o = { ...HEROS[n][1], assis: true, robe: false }; acteur(T, R, { x: cos(a) * .95, y: .12, z: sin(a) * .95, ry: -a - PI / 2, s: HEROS[n][0] }, o); }
  T.anime(t => { const u = phase(t, 4), c = u < .7 ? -2.6 * (u / .7) : -2.6 + 3.2 * Math.min(1, (u - .7) / .06); G.d.rotation.set(Math.max(-2.8, c), 0, .1); G.corps.position.x = .45 + (u > .72 && u < .82 ? .06 * sin(t * 40) : 0); An.rotation.x = PI / 2; An.rotation.z = t * .6; An.position.y = y + .03 * sin(t * 2); E.d.rotation.set(-1.4 + .2 * sin(t * .7), 0, .3); }); tdConseil(k);
}
/* La Communauté part ; repère : l'arche, la file vers +x */
export function depart(k, T) {
  k.dans(0, 0, 0, 0, 1, () => { for (const v of [-1, 1]) { k.cyl('pierre', CREME, .07, .09, 1.15, 8, 0, 0, v * .5); k.tube('feuille', '#c89a3a', [[0, .1, v * .5], [.08, .5, v * .52], [-.06, .9, v * .5], [0, 1.2, v * .45]], .025, 10, 4); } const P = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; P.push([0, 1.15 + .38 * sin(a), cos(a) * .5]); } k.tube('pierre', CREME, P, .06, 16, 6); for (let i = 1; i < 12; i += 2) { const a = i / 12 * PI; k.cone('feuille', i % 4 === 1 ? '#e0a030' : '#c87a2a', .05, .16, 4, 0, 1.18 + .4 * sin(a), cos(a) * .5, { rx: PI / 2 * cos(a), rz: .3 }); } });
  const R = T.ici(k), L = [['gandalf', 1.8], ['frodon', 1.25], ['sam', .85], ['merry', .5], ['pippin', .18], ['aragorn', -.25], ['legolas', -.75], ['gimli', -1.25], ['boromir', -1.7]], A = L.map(([n, x], i) => { const h = ['frodon', 'sam', 'merry', 'pippin'].includes(n), o = h ? unHobbit(n, { nu: true, pas: .07 }) : { ...HEROS[n][1], pas: HEROS[n][1].robe ? 0 : .08 }; return [acteur(T, R, { x, z: .05 * sin(i * 2), ry: PI / 2, s: HEROS[n][0] }, o, 'gd'), x, i]; });
  const B = monture(T, R, { x: -2.3, z: .05, ry: PI / 2, s: .5 }, { c: '#7a5a3a', crin: '#3a2a1a', selle: '#8a6a3a', tapis: '#6a4a2a' }, q => { for (const v of [-1, 1]) bx(q, 'tissu', '#a08050', .2, .3, .5, v * .32, .75, -.05); bx(q, 'tissu', '#7a6a4a', .5, .18, .4, 0, 1.3, 0); });
  T.anime(t => { A.forEach(([a, x, i]) => { const w = t * 5 + i * .9; a.corps.position.y = .025 * abs(sin(w)); a.g.rotation.x = .35 * sin(w); a.d.rotation.x = -.35 * sin(w); }); B.allure(t * 5, .35); }); tdPorche(k);
}
