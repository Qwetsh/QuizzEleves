/* DROMADAIRE (une bosse, Sahara) ET CHAMEAU DE BACTRIANE (deux bosses, désert de Gobi). Même famille, mêmes proportions vérifiées : encolure en U, grandes pattes à callosités, pied à deux doigts et large sole.
   Tête vers +x, pieds à y = 0 ; bosse du dromadaire à 1,86. Les pattes sont à part pour la marche : camélidés, ils vont l'amble (les deux pattes d'un même côté avancent ensemble). */
import { THREE, Kit, T, coul, lisse, sculpter, ell, seg3, chaine, D, garde, poser, tuyau, oeil, PI, sin, cos, barre, rev } from './communs.js';
const ROBES = { dro: ['#b9804a', '#dcb27c', '#7d4f2e'], bac: ['#8f5c38', '#b98350', '#4f3022'] };
/* Une patte seule, articulée en (0, 0, 0) ; le sol est à y = -1,04. Genou à callosité devant, jarret coudé derrière, large pied plat à deux ongles */
const RP = { true: [[0, .13], [.18, .115], [.38, .075], [.52, .062], [.6, .066], [.68, .048], [.88, .042], [1, .05]], false: [[0, .16], [.18, .14], [.36, .085], [.5, .058], [.56, .06], [.64, .046], [.88, .04], [1, .05]] };
export function jambe(k, avant, bac = false) {
  const [c, , b] = ROBES[bac ? 'bac' : 'dro'], L = RP[avant], r = u => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < u) i++; return L[i][1] + (L[i + 1][1] - L[i][1]) * (u - L[i][0]) / (L[i + 1][0] - L[i][0]); };
  poser(k, 'poil', garde('patte' + avant + bac, () => tuyau(avant ? [[0, .08, 0], [.02, -.25, 0], [.02, -.52, 0], [.01, -.78, 0], [.01, -.99, 0]] : [[0, .1, 0], [.05, -.2, 0], [-.06, -.47, 0], [-.05, -.74, 0], [-.01, -.99, 0]], r, { n: 16, rad: 10, teinte: u => (u > .53 && u < .62 && avant ? b : c) })));
  k.boule('poil', c, .075, .035, -.99, 0, { n: 10, sx: 1.45, sy: .66 }); for (const s of [1, -1]) k.boule('poil', '#3a2a24', .022, .13, -1.005, s * .032, { n: 5, sx: 1.2 });
}
export const HANCHES = [[.4, 1.04, .15], [-.46, 1.04, .14]]; // avant, arrière
export function corps(k, bac = false, { charge = null, tapis = T.rouge } = {}) {
  const [c, cl, b] = ROBES[bac ? 'bac' : 'dro'], o = { c, k: .14 }, bosse = bac ? [ell(.27, 1.5, 0, .16, .32, .13, { c: b, k: .12, rz: .08 }), ell(-.33, 1.48, 0, .18, .31, .14, { c: b, k: .12, rz: -.1 })] : [ell(-.06, 1.46, 0, .33, .38, .17, { c, k: .16 }), ell(-.09, 1.74, 0, .14, .12, .1, { c: b, k: .1 })];
  poser(k, 'poil', garde('corps' + bac, () => sculpter({ min: [-.85, .72, -.32], max: [1.66, 1.95, .32], pas: .056, flou: .02, F: [ell(-.02, 1.14, 0, .62, .285, .25, o), ell(.42, 1.08, 0, .27, .33, .205, o), ell(-.48, 1.12, 0, .25, .27, .2, o), ...bosse,
    ...chaine([[.56, 1.12, 0, .19], [.82, .98, 0, .135], [1.0, 1.05, 0, .105], [1.1, 1.28, 0, .085], [1.14, 1.55, 0, .078]], { c, k: .08 }), ell(1.23, 1.66, 0, .15, .088, .076, { c, k: .05 }), seg3([1.3, 1.65, 0], [1.5, 1.57, 0], .062, .052, { c: cl, k: .04 }), ...D(q => ell(1.09, 1.735, q * .05, .03, .045, .018, { c, k: .015 })),
    ...(bac ? [...chaine([[.72, .86, 0, .07], [.94, .9, 0, .07], [1.06, 1.12, 0, .055], [1.12, 1.4, 0, .045]], { c: b, k: .06 }), ell(1.16, 1.76, 0, .07, .05, .05, { c: b, k: .04 })] : [])], teinte: (x, y, z, n, q) => q.lerp(coul(cl), .5 * lisse(-.2, -.9, n[1])) })));
  for (const q of [1, -1]) { oeil(k, 1.24, 1.695, q * .072, .017, { ry: q > 0 ? .1 : PI - .1 }); k.boule('poil', '#2a1a1a', .011, 1.545, 1.585, q * .024, { n: 5 }); } k.boule('poil', '#6a4434', .012, 1.53, 1.535, 0, { n: 5, sz: 3 });
  poser(k, 'poil', garde('queue' + bac, () => tuyau([[-.7, 1.2, 0], [-.79, 1.02, 0], [-.79, .8, 0], [-.77, .68, 0]], u => .022 + (u > .72 ? .022 : 0), { n: 10, rad: 6, teinte: u => u > .72 ? b : c })));
  if (!charge) return;
  /* harnachement : tapis à franges, ballots ou selle, muselière de corde */
  const y = bac ? 1.36 : 1.42; for (const q of [1, -1]) { k.pousse(-.03, 0, 0, 0, 1, q * -.18); k.boite('tissu', tapis, bac ? .3 : .74, .5, .035, 0, .92, q * .29); k.boite('tissu', '#f6d27a', bac ? .31 : .75, .06, .04, 0, .96, q * .291); k.boite('tissu', '#2a8f96', bac ? .31 : .75, .05, .04, 0, 1.12, q * .291); k.tire(); }
  if (charge === 'ballots') for (const q of [1, -1]) { k.cyl('tissu', q > 0 ? '#d9b27a' : '#c98a5a', .17, .17, .62, 11, -.03, 1.2 - .31, q * .4, { rz: PI / 2, y: 0 }); for (const x of [-.18, .14]) k.tore('lisse', '#7b4a32', .172, .014, x, 1.2, q * .4, { ry: PI / 2, n: 14 }); }
  if (charge === 'sel') for (const q of [1, -1]) for (const x of [-.24, .02, .28]) k.boite('neige', '#fff3e6', .15, .34, .08, x - .03, 1.02, q * .37, 0, q * -.08); // les barres de sel des caravanes sahariennes
  k.tube('lisse', '#7b2f2a', [[1.42, 1.66, .05], [1.24, 1.6, .09], [.9, 1.28, .14], [.5, 1.42, .18]], .012, 12, 4); k.tore('lisse', '#7b2f2a', .064, .011, 1.4, 1.605, 0, { ry: PI / 2, rx: .3, n: 12 }); for (const x of [.98, 1.05]) k.boule('lisse', '#ffd23f', .028, x, x > 1 ? 1.08 : .9, 0, { n: 6 });
}
/* Bête immobile, pattes en place */
export function debout(k, bac, o = {}, pas = .08) { corps(k, bac, o); HANCHES.forEach(([x, y, z], i) => { for (const q of [1, -1]) k.pousse(x, y, q * z, 0, 1, 0, q * pas * (i ? -1 : 1)), jambe(k, !i, bac), k.tire(); }); }
/* Bête couchée (baraquée) : pattes repliées sous le corps */
export function couche(k, bac, o = {}) { k.pousse(0, -.72, 0); corps(k, bac, o); k.tire(); const [c, , b] = ROBES[bac ? 'bac' : 'dro']; for (const q of [1, -1]) { k.boule('poil', c, .1, .62, .1, q * .17, { n: 9, sx: 2.1, sy: .9 }); k.boule('poil', b, .06, .8, .07, q * .17, { n: 7 }); k.boule('poil', c, .11, -.32, .11, q * .24, { n: 9, sx: 2.4, sy: 1 }); k.boule('poil', b, .055, -.05, .06, q * .27, { n: 7, sx: 1.6 }); } }
