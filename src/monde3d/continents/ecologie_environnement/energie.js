/* L'ÉNERGIE DE LA CRÊTE : trois éoliennes face au même vent, et la centrale solaire, un pré en pente où les moutons paissent entre les rangées. */
import { allege, mix, lisse } from '../../socle/index.js';
import { Kit, C, VENT, SUD, PI, TAU, sin, cos, rev, nappe, barre, table, habitant, tige } from './communs.js';
import { rang } from './plan.js';
import { respire } from '../../socle/respire.js';
export const MOYEU = 7, PALE = 3.35;
/* Tour conique, porte, nacelle tournée vers le vent (le rotor est un groupe à part) */
export function eolienne(k, s = 1) {
  k.pousse(0, 0, 0, 0, s); rev(k, 'platre', C.beton, [[.95, -.5], [.95, .1], [.8, .16], [.42, .18]], 24); tourneBoulons(k);
  rev(k, 'lisse', '#fbfaf4', [[.36, .14], [.36, .22], [.33, .26], [.315, 1.6], [.27, 3.6], [.205, 5.6], [.165, MOYEU - .2]], 24); for (const [y, r] of [[2.4, .3], [4.6, .243]]) k.tore('lisse', '#d9dcd6', r, .012, 0, y, 0, { rx: PI / 2, n: 24 }); // joints des tronçons
  k.dans(0, 0, 0, .35, 1, () => { k.plaque('lisse', '#b9c4c4', [[-.12, 0], [.12, 0], [.12, .36], [.08, .44], [-.08, .44], [-.12, .36]], .05, 0, .36, .34); k.boite('metal', C.grisF, .02, .05, .03, .07, .54, .375); for (let i = 0; i < 3; i++) k.boite('metal', C.gris, .3, .035, .12, 0, .1 + i * .09, .56 - i * .09); });
  k.dans(0, MOYEU, 0, VENT, 1, () => { k.cyl('lisse', '#e6e8e2', .19, .19, .12, 20, 0, -.27, 0); const P = [[-.95, -.12], [-.95, .1], [-.86, .19], [.24, .2], [.42, .13], [.42, -.13], [.3, -.2], [-.75, -.2]]; k.plaque('lisse', '#fbfaf4', P, .34, 0, 0, 0, { ry: -PI / 2, bord: .035 }); k.cyl('lisse', '#d9dcd6', .15, .15, .1, 18, 0, -.05, .45, { rx: PI / 2 }); k.boite('lisse', '#d9dcd6', .22, .05, .3, 0, .22, -.45); k.cyl('metal', C.gris, .008, .008, .2, 5, -.08, .24, -.75); k.boule('metal', C.gris, .025, -.08, .45, -.75, { n: 6 }); k.eclat = 2.2; k.boule('lumineux', '#ff5a4a', .04, .08, .27, -.7, { n: 8 }); }); k.tire();
}
const tourneBoulons = k => { if (!allege()) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; k.cyl('metal', C.gris, .018, .018, .05, 5, sin(a) * .5, .17, cos(a) * .5); } };
/* Rotor : trois pales profilées et vrillées. Vu de face il tourne dans le sens des aiguilles d'une montre : au sommet, le bord d'attaque (rond) est à droite. */
export function rotor() {
  const k = new Kit(12); k.varie = 0; rev(k, 'lisse', '#eceee8', [[.17, 0], [.18, .1], [.15, .24], [.08, .35], [0, .39]], 18, 0, 0, 0, { rx: PI / 2 }); const N = allege() ? 9 : 18, M = allege() ? 8 : 14, corde = t => t < .16 ? mix(.15, .4, lisse(.03, .16, t)) : .4 * (1 - .82 * ((t - .16) / .84) ** .85), ep = t => t < .16 ? mix(.15, .1, lisse(.03, .16, t)) : .1 * (1 - .86 * (t - .16) / .84);
  const pale = nappe((u, v) => { const t = u, c = corde(t) * (t > .985 ? .35 : 1), a = v * TAU, rond = 1 - lisse(.03, .15, t), x0 = cos(a) * .5, e = sin(a) * .5 * (rond + (1 - rond) * (1 + 1 * cos(a)) * .62), X = (x0 - .2 * (1 - rond)) * c, Z = e * ep(t) * (rond ? 1 : 1), q = .3 * (1 - t) ** 2 + .02; return [X * cos(q) + Z * sin(q), .08 + t * PALE, Z * cos(q) - X * sin(q) + .12 + .1 * t * t]; }, N, M);
  for (let i = 0; i < 3; i++) { k.add('lisse', pale, '#fbfaf4', { rz: -i * TAU / 3 }); } return k.groupe();
}
/* Centrale solaire : tables courtes posées en quinconce le long des courbes de niveau, toutes tournées vers SUD. [abscisse le long du rang, rang] */
export const TABLES = [[-2.75, 0], [-1.15, 0], [2.35, 0], [-3.7, 1], [.35, 1], [1.95, 1], [3.75, 1], [-2.35, 2], [-.75, 2], [3.05, 2], [-3.75, 3], [-.2, 3], [1.4, 3], [3, 3]], TROUPEAU = [[.6, 0, 1.2, 1], [-1.75, 1, 2.6, 1], [.75, 2, -1.1, 0], [1.55, 2, .7, 1], [-2.1, 3, 1.9, 1], [-1.4, 3, -.6, 1], [-3.95, 2, .3, 1]];
export function centrale(k, H) { for (const [u, i] of TABLES) { const [x, z] = rang(u, i); k.dans(x, H(x, z), z, SUD, 1, () => table(k, 1.42, .92, { nx: 3, nz: 2, inc: .52, pied: .3 })); } }
export async function onduleurs(k, H, x, z) { await respire(); k.dans(x, H(x, z), z, SUD, 1, () => { k.boite('platre', C.beton, 2.3, .16, .85, 0, -.06, 0); for (const [X, c] of [[-.72, C.blanc], [0, C.blanc], [.72, C.menthe]]) { k.boite('lisse', c, .62, .92, .56, X, .1, 0); k.boite('lisse', '#d5ddd8', .5, .74, .02, X, .19, .285); for (let i = 0; i < 4; i++) k.boite('metal', C.gris, .4, .022, .02, X, .25 + i * .06, .298); k.boite('metal', C.grisF, .66, .04, .6, X, 1.02, 0); } k.eclat = 1.7; for (const X of [-.72, 0]) for (let i = 0; i < 3; i++) k.boite('lumineux', '#6dffb0', .05, .05, .015, X - .12 + i * .12, .72, .3); k.plaque('lisse', '#2f7f5c', [[.03, .17], [-.09, -.02], [-.005, -.02], [-.04, -.18], [.09, .03], [.01, .03]], .015, .72, .72, .3); }); } // symbole d'éclair : batteries
/* Mouton : toison bouclée, tête et pattes sombres. broute : tête au sol */
export function mouton(k, broute = true, c = '#f4eddc') {
  for (const [x, y, z, r] of [[0, .3, 0, .19], [0, .32, .13, .16], [0, .31, -.14, .165], [.07, .36, .02, .13], [-.07, .35, -.03, .13], [0, .39, -.06, .12]]) k.boule('mousse', c, r, x, y, z, { n: 9 }); for (const [x, z] of [[-.08, .14], [.08, .14], [-.08, -.15], [.08, -.15]]) k.cyl('lisse', '#4a3c36', .024, .02, .2, 5, x, 0, z);
  const y = broute ? .13 : .42, z = broute ? .34 : .3; tige(k, 'lisse', '#4a3c36', [[0, .34, .2], [0, (y + .34) / 2 + .02, .28], [0, y, z]], .06, .05, 4, 6); k.boule('lisse', '#4a3c36', .062, 0, y - .01, z + .05, { n: 9, sz: 1.5, sy: .95 }); for (const s of [-1, 1]) k.boule('lisse', '#4a3c36', .03, s * .075, y + .03, z, { n: 6, sx: 1.5, sy: .6 }); k.boule('mousse', c, .055, 0, y + .06, z - .01, { n: 7 });
}
export async function troupeau(k, H) {
  await respire(); for (const [u, i, a, b] of TROUPEAU) { await respire(); const [x, z] = rang(u, i); k.dans(x, H(x, z) - .02, z, a, 1.05, () => mouton(k, !!b)); } const [x, z] = rang(-2.8, 3); // la bergère et son bâton
  await respire(); habitant(k, x, H(x, z), z, .5, { haut: '#f6f3e8', bas: '#6a5038', p: 3, ch: 3, coif: 'chignon', chapeau: 'paille', mains: [[-.13, .3, .06], [.2, .5, .16]] }); await respire(); k.dans(x, H(x, z), z, .5, 1, () => { barre(k, 'bois', C.boisF, [.2, 0, .2], [.2, .92, .15], .03); k.tore('bois', C.boisF, .05, .013, .2, .96, .15, { n: 10 }); });
}
/* Escalier de rondins qui grimpe à la crête, main courante d'un côté */
export async function escalier(k, H, a, b, n = 16) { await respire(); for (let i = 0; i <= n; i++) { await respire(); const q = i / n, x = mix(a[0], b[0], q) + .18 * sin(q * 7), z = mix(a[1], b[1], q), y = mix(H(...a), H(...b), q); k.boite('terre', C.terreC, .86, .5, .36, x, y - .42, z); k.boite('bois', C.bois, .92, .13, .09, x, y - .03, z + .16); if (i % 3 === 0) { k.boite('bois', C.boisF, .05, .62, .05, x - .5, y - .1, z); } } let av = null; await respire(); for (let i = 0; i <= n; i += 3) { await respire(); const q = i / n, p = [mix(a[0], b[0], q) + .18 * sin(q * 7) - .5, mix(H(...a), H(...b), q) + .48, mix(a[1], b[1], q)]; if (av) barre(k, 'bois', C.boisC, av, p, .045); av = p; } }
