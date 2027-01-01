/* LE BOULEVARD : des colonnes Morris vertes plantées derrière la route, tapissées d'affiches sans un mot, qu'on reconnaît à leur seule image : la planète rouge et le casque d'astronaute,
   l'astronaute qui tournoie au-dessus de la Terre, l'oiseau d'or dans son cercle, les mains pâles qui tiennent la pomme rouge, les deux hommes en noir, l'œil rouge du robot, le lapin blanc et sa montre…
   Deux colonnes ont leur colleur perché sur l'échelle, brosse en main. Repère : chaque colonne est posée par le fichier principal. */
import { PI, TAU, sin, cos, morris, colleur, appui, seau, rouleau, etoiles, PAPIER } from './communs.js';
export const DESSINS = {
  mars: a => { a.fond('#d8562a').rond('#b83a1e', .5, .1, .6, 24, .4).rond('#f4f0ea', .5, .55, .26, 20, 1.1).rond('#e8a030', .5, .55, .19, 18, .8).rond('#ffd86a', .44, .6, .05, 10); },
  gravite: a => { a.fond('#05060e'); etoiles(a, 16, .3, 2); a.rond('#2a7ad8', .5, -.15, .5, 28, .6).rond('#5aa8f0', .4, .02, .14, 12, .5); a.poly('#f4f4f8', [[.46, .55], [.54, .58], [.56, .66], [.5, .7], [.44, .66]]).rond('#f4f4f8', .53, .74, .04, 10); a.poly('#c8c8d0', [[.5, .55], [.62, .38], [.63, .39], [.51, .56]]); },
  geai: a => { a.fond('#0a0a0c').rond('#d8a840', .5, .55, .3, 28).rond('#0a0a0c', .5, .55, .26, 28).poly('#d8a840', [[.3, .6], [.48, .5], [.62, .62], [.72, .7], [.6, .56], [.68, .44], [.55, .48], [.5, .38], [.45, .5]]).rect('#d8a840', .2, .54, .8, .56); },
  pomme: a => { a.fond('#08080a').rond('#f0e2d8', .38, .42, .13, 14, .7).rond('#f0e2d8', .62, .42, .13, 14, .7).rond('#c8141e', .5, .54, .12, 18).rect('#4a2a1a', .495, .64, .505, .69).poly('#3a8a2a', [[.505, .66], [.58, .7], [.52, .64]]); },
  noirs: a => { a.fond('#e8e8ec').rect('#d8d8e0', 0, 0, 1, .2); for (const u of [.32, .68]) { a.poly('#101014', [[u - .14, 0], [u + .14, 0], [u + .1, .52], [u - .1, .52]]).rond('#e2b48c', u, .62, .08, 12, 1.2).rect('#101014', u - .07, .62, u + .07, .65).rect('#ffffff', u - .025, .4, u + .025, .52).rect('#101014', u - .01, .38, u + .01, .5); } a.rond('#5aa83a', .5, .2, .05, 10).rond('#101014', .48, .21, .012, 6).rond('#101014', .52, .21, .012, 6); },
  robot: a => { a.fond('#101a3a').rond('#8a93a8', .5, .5, .3, 20, 1.3).rect('#101a3a', 0, 0, .5, 1).rond('#e8c0a0', .5, .5, .3, 20, 1.3).rect('#101a3a', .5, 0, 1, 1).rond('#8a93a8', .55, .55, .14, 14, 1.2).rect('#e8c0a0', .35, .3, .5, .82).rond('#ff1a1a', .6, .58, .045, 12).rond('#ffb0a0', .6, .58, .016, 8).rond('#2a2026', .42, .58, .03, 10); a.rect('#8a93a8', .5, .3, .52, .8); },
  lapin: a => { a.fond('#3a6ac8').rond('#e8c050', .5, .32, .16, 20).rond('#fff8e0', .5, .32, .13, 20).rect('#1a1418', .495, .32, .505, .42).rect('#1a1418', .5, .315, .58, .325).rond('#ffffff', .5, .66, .1, 14, 1.1).poly('#ffffff', [[.44, .72], [.4, .95], [.46, .74]]).poly('#ffffff', [[.56, .72], [.6, .95], [.54, .74]]).rond('#e8364a', .47, .68, .012, 6); },
  dedale: a => { a.fond('#6a6a5a'); for (let i = 0; i < 6; i++) { const r = .45 - i * .07; a.rond('#3a8a3a', .5, .5, r, 24).rond('#6a6a5a', .5, .5, r - .035, 24); a.rect('#6a6a5a', .5 + .1 * sin(i * 2), .5 + r - .05, .56 + .1 * sin(i * 2), .5 + r); } a.rond('#f4f0e0', .5, .5, .03, 8); },
  spartiate: a => { a.fond('#5a1810').rond('#b8862a', .5, .48, .3, 24).rond('#8a5a1a', .5, .48, .25, 24).poly('#e8c050', [[.5, .66], [.36, .32], [.42, .32], [.5, .52], [.58, .32], [.64, .32]]); a.rect('#c81e1e', 0, .85, 1, 1); },
  chocolat: a => { a.fond('#4a2410').rect('#6a3418', .2, .1, .8, .75); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) a.rect('#7a4020', .23 + i * .19, .13 + j * .15, .39 + i * .19, .25 + j * .15); a.poly('#f2c840', [[.3, .72], [.78, .76], [.76, .9], [.28, .86]]).rect('#d8a020', .36, .8, .7, .82); },
  legende: a => { a.fond('#c8c4b8'); for (let i = 0; i < 9; i++) a.rect(i % 2 ? '#8a8a8a' : '#a0a09a', i * .11, .3, i * .11 + .09, .55 + .3 * ((i * 7) % 5) / 5); a.rect('#7a8a5a', 0, 0, 1, .3).rect('#2a2a2e', .4, .1, .44, .32).rond('#2a2a2e', .42, .35, .025, 8).poly('#5a4a3a', [[.5, .1], [.62, .1], [.63, .17], [.5, .18]]).rond('#5a4a3a', .62, .2, .025, 8); },
  rapsodie: a => { a.fond('#f8e8a0').rond('#fff8d8', .5, .6, .3, 24); a.poly('#f4f0ea', [[.4, 0], [.6, 0], [.58, .5], [.42, .5]]).rect('#f2d23a', .4, .25, .6, .5).rect('#f2d23a', .56, .45, .62, .85).rond('#c89070', .59, .88, .03, 8).rond('#3a2418', .5, .58, .06, 12).rond('#c89070', .5, .56, .05, 12).rect('#3a2418', .47, .53, .53, .54); },
};
/* Une colonne Morris, ses affiches et, si on veut, son colleur sur l'échelle */
export function colonne(k, T, noms, { echelle = false, a0 = 0 } = {}) {
  k.dans(0, 0, 0, a0, 1, () => morris(k, noms.map(n => DESSINS[n]), { r: .5, h: 2.0 }));
  if (!echelle) { seau(k, .75, 0, .55, { brosse: true }); return; }
  appui(k, [.95, 0, .55], [.42, 1.95, .2]); seau(k, -.75, 0, .6); rouleau(k, -.6, 0, .95, .8, PAPIER, '#ff5fae', .6);
  const c = colleur(T, T.ici(k), { x: .66, y: 1.05, z: .55, ry: -2.45 }, { p: 2, ch: 4 }); T.anime(t => c.colle(t, 2, 1.3));
}
