/* « QUITTEZ LA ROUTE ! » : quatre hobbits se cachent, les mains sur la bouche, sous la grosse racine d'un arbre ; au-dessus, le cavalier noir sans visage, sur son cheval noir, se penche et renifle.
   Plus loin, les trois trolls changés en pierre par le soleil, accroupis autour du feu éteint : sur la broche, des nains ficelés dans des sacs, la barbe qui dépasse, se tortillent encore. Repère : pied de l'arbre, la route vers -z. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, acteur, monture, nazgul, HEROS, SUIE2 } from './communs.js';
import { tronc, feuillage } from '../../socle/index.js';
export function cavalier(k, T) {
  k.dans(0, 0, -.2, 0, .6, () => { tronc(k, '#5a4434', [[0, -.2, -.5], [.05, 1.2, -.55], [-.1, 2.3, -.5]], .45, .22, { pied: .9, matiere: 'bois' }); for (const [x, y, z] of [[1.0, 2.8, -.2], [-1.1, 2.9, -.7], [.2, 3.0, .4]]) tronc(k, '#5a4434', [[0, 1.9, -.5], [x * .5, 2.4, (z - .5) * .5], [x, y, z]], .16, .06, { n: 5, cotes: 6, matiere: 'bois' });
  for (const [x, y, z, r, q] of [[0, 3.0, -.4, 1.2, 0], [1.3, 2.7, -.2, .9, 1], [-1.35, 2.75, -.6, .92, 2], [.2, 2.7, .45, .85, 3]]) feuillage(k, '#3f7a2e', r, x, y, z, q, { leger: true, sx: 1.2, sy: .7 }); });
  /* la grosse racine en arche, sous laquelle on se cache */
  tronc(k, '#5a4434', [[-.2, .9, -.45], [-.6, 1.05, .25], [-1.2, .75, .75], [-1.65, -.1, .9]], .2, .12, { n: 8, cotes: 7, matiere: 'bois' }); tronc(k, '#5a4434', [[.25, .7, -.35], [.85, .85, .3], [1.3, .2, .75], [1.5, -.15, .8]], .16, .1, { n: 7, cotes: 7, matiere: 'bois' });
  const R = T.ici(k); [['frodon', -.75, .45, .4], ['sam', -1.1, .5, .1], ['merry', -.45, .62, -.2], ['pippin', -1.38, .6, .5]].forEach(([n, x, z, ry]) => acteur(T, R, { x, z, ry, s: HEROS[n][0] }, { ...HEROS[n][1], assis: true, g: 'bouche', d: n === 'frodon' ? 'devant' : 'bouche' }));
  /* le cavalier noir : le cheval piaffe, le cavalier se penche, renifle et se redresse */
  const C = monture(T, R, { x: 1.95, y: .1, z: .1, ry: -PI / 2 - .35, s: .95 }, { c: '#141114', crin: '#060507', selle: '#1d181c', tapis: SUIE2, jambes: '#0d0b0d' }), N = T.piece(C.corps, q => nazgul(q, { y: 0, bras: .35 }), { y: 1.0, z: -.04 });
  T.anime(t => { const u = .5 + .5 * sin(t * .8); N.rotation.x = .55 * u; N.rotation.y = .25 * sin(t * 2.3) * u; C.allure(t * 2, .12 + .1 * abs(sin(t * .4))); C.corps.rotation.y = -PI / 2 - .35 + .08 * sin(t * .7); });
}
/* Un troll de pierre accroupi ; tourné vers +z */
const troll = (k, c, { bras = .2, tete = 0 } = {}) => {
  k.boule('roche', c, .62, 0, .78, 0, { n: 12, sx: 1.05, sy: 1.08, sz: .95 }); k.boule('roche', c, .46, 0, 1.35, .1, { n: 11, sx: 1.15 }); for (const v of [-1, 1]) { barre(k, 'roche', c, [v * .35, .6, .1], [v * .55, .12, .4], .32, 8, .24); bx(k, 'roche', c, .3, .16, .42, v * .55, 0, .45); barre(k, 'roche', c, [v * .5, 1.45, .1], [v * .72, .9, .35 + bras], .22, 8, .18); barre(k, 'roche', c, [v * .72, .9, .35 + bras], [v * .6, .45, .65 + bras], .17, 8, .14); k.boule('roche', c, .17, v * .6, .4, .7 + bras, { n: 8 }); }
  k.pousse(0, 1.72, .22, tete); k.boule('roche', c, .32, 0, 0, 0, { n: 11, sy: .9 }); k.cone('roche', c, .1, .34, 7, 0, -.05, .26, { rx: 1.3 }); k.boule('roche', c, .12, 0, -.16, .36, { n: 8 }); for (const v of [-1, 1]) { k.cone('roche', c, .1, .28, 5, v * .3, .04, -.02, { rz: -v * 1.2 }); perle(k, 'roche', '#4a4a44', .045, v * .12, .08, .27); } bx(k, 'roche', c, .32, .1, .14, 0, -.32, .17); k.tire();
  for (let i = 0; i < 6; i++) k.boule('mousse', '#6a8a3a', .12, sin(i * 2.1) * .5, 1.0 + .5 * ((i * .37) % 1), cos(i * 2.1) * .45, { n: 6, sy: .4 });
};
export function trolls(k, T) {
  k.dans(-1.05, 0, -.2, .7, .82, () => troll(k, '#8d8a80', { tete: -.3 })); k.dans(1.1, 0, -.35, -.65, .9, () => troll(k, '#97948a', { bras: .3, tete: .3 })); k.dans(.05, 0, -1.1, 0, .78, () => troll(k, '#868379', { bras: -.1, tete: .5 }));
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.roc('roche', '#6a6660', .1, cos(a) * .38, .03, .5 + sin(a) * .3); } for (let i = 0; i < 4; i++) barre(k, 'bois', '#3a2c24', [cos(i * 1.6) * .25, .02, .5 + sin(i * 1.6) * .15], [-cos(i * 1.6) * .25, .12, .5 - sin(i * 1.6) * .15], .05);
  for (const v of [-1, 1]) { barre(k, 'bois', '#6a4a32', [v * .85, 0, .5], [v * .85, .78, .5], .05); barre(k, 'bois', '#6a4a32', [v * .85, .78, .5], [v * .7, .95, .5], .04); }
  /* la broche tourne doucement, les nains ensachés gigotent */
  const R = T.ici(k), B = T.piece(R, q => { barre(q, 'bois', '#7a5a3a', [-1.0, 0, 0], [1.0, 0, 0], .035); for (let i = 0; i < 4; i++) { const x = -.55 + i * .37, c = ['#c2502a', '#e8e0d0', '#3a2a22', '#8a5a2a'][i]; q.boule('tissu', '#a88a5a', .15, x, -.12, 0, { n: 9, sx: .9, sy: 1.5 }); q.tore('lisse', '#6a5232', .13, .015, x, -.02, 0, { rx: PI / 2, n: 10 }); perle(q, 'lisse', '#e8b48c', .085, x, .13, .03); q.cone('lisse', c, .075, .2, 6, x, -.04, .1, { rx: PI + .5 }); q.dome('lisse', ['#4a6a9a', '#9a3a3a', '#5a7a3a', '#7a5a9a'][i], .085, x, .17, .02); perle(q, 'lisse', c, .05, x, .22, -.04); } }, { y: .78, z: .5 });
  T.anime(t => { B.rotation.x = .6 * sin(t * .6) + .12 * sin(t * 7.3); });
}
