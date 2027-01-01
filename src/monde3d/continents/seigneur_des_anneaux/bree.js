/* LA FUITE VERS BREE, un soir de pluie. Derrière la route, le village de Bree : maisons au rez-de-chaussée de pierre et à l'étage à colombages, toits pentus, fenêtres chaudes ; l'auberge du Poney Fringant
   et son enseigne au poney cabré qui grince au vent ; sous l'auvent, un rôdeur encapuchonné fume dans l'ombre, on ne voit que la braise de sa pipe. La porte du village et sa palissade.
   Devant la route : « Quittez la route ! » — les quatre hobbits blottis sous une grosse racine, les mains sur la bouche ; au-dessus, le cavalier noir sur son cheval noir se penche et renifle. */
import { PI, sin, cos, abs, bx, barre, perle, lum, acteur, monture, nazgul, NOIRC, HEROS, averse } from './communs.js';
import { feuillage } from '../../socle/index.js';
import { tronc } from './communs.js';
import { tdAuberge, tdBall, tdBree, tdRacines } from './maquette.js';
const PONEY = [[-.5, 0], [-.42, .22], [-.25, .32], [.18, .32], [.3, .58], [.38, .82], [.52, .8], [.48, .62], [.42, .5], [.5, .3], [.62, .05], [.52, .02], [.38, .2], [.05, .06], [-.22, .04], [-.32, -.32], [-.42, -.32], [-.36, -.02], [-.52, -.12]];
/* Une maison de Bree : rez-de-chaussée de pierre, étage à colombages en encorbellement, toit pentu ; repère : milieu de la façade au sol, façade vers +z */
function maison(k, l, p, { h1 = .5, h2 = .45, toit = '#5a4a46', mur = '#e6dcc4', pierre = '#9a9286', fen = [-1, 1], chem = 1 } = {}) {
  bx(k, 'pierre', pierre, l, h1, p, 0, 0, -p / 2); bx(k, 'platre', mur, l + .08, h2, p + .08, 0, h1, -p / 2);
  for (let i = 0; i <= 4; i++) barre(k, 'bois', '#4a3426', [-l / 2 - .04 + i * (l + .08) / 4, h1, .045], [-l / 2 - .04 + i * (l + .08) / 4, h1 + h2, .045], .035); barre(k, 'bois', '#4a3426', [-l / 2, h1 + .02, .05], [l / 2, h1 + .02, .05], .04); barre(k, 'bois', '#4a3426', [-l / 2, h1 + h2 - .02, .05], [l / 2, h1 + h2 - .02, .05], .04);
  for (const v of [-1, 1]) barre(k, 'bois', '#4a3426', [v * l * .38, h1 + .04, .05], [v * l * .12, h1 + h2 - .04, .05], .03);
  if (l < 1.5) k.prisme('bois', toit, l + .26, .62, p + .22, 0, h1 + h2, -p / 2); if (l < 1.5 && chem) bx(k, 'pierre', '#7a6a60', .16, .36, .16, l * .28 * chem, h1 + h2 + .22, -p * .7);
  bx(k, 'bois', '#5a3a26', .2, .34, .03, 0, 0, .01); lum(k, 1.7, q => { for (const v of fen) { bx(q, 'lumineux', '#ffc45a', .13, .14, .02, v * l * .3, .2, .01); bx(q, 'lumineux', '#ffd27a', .12, .12, .02, v * l * .26, h1 + .17, .06); } });
  tdAuberge(k, l, p, h1, h2, toit, fen, chem);
}
export function bree(k, T) {
  /* l'auberge : trois niveaux, l'enseigne au poney, l'auvent sur le côté */
  maison(k, 1.6, 1.0, { h1: .55, h2: .5, toit: '#4a3e3c', fen: [-1, -.33, .33, 1] }); bx(k, 'platre', '#efe4cc', 1.72, .42, 1.12, 0, 1.05, -.5); for (let i = 0; i <= 5; i++) barre(k, 'bois', '#4a3426', [-.86 + i * .344, 1.05, .07], [-.86 + i * .344, 1.47, .07], .035);
  k.prisme('bois', '#4a3e3c', 1.95, .7, 1.3, 0, 1.47, -.5); bx(k, 'pierre', '#7a6a60', .18, .5, .18, -.5, 1.8, -.7); bx(k, 'pierre', '#7a6a60', .18, .4, .18, .55, 1.85, -.35); lum(k, 1.7, q => { for (const x of [-.6, -.2, .2, .6]) bx(q, 'lumineux', '#ffd27a', .12, .13, .02, x, 1.18, .07); });
  barre(k, 'bois', '#3a2a20', [.55, .95, .08], [.55, .95, .5], .04); const R = T.ici(k), E = T.piece(R, q => { bx(q, 'bois', '#5a3a26', .42, .32, .03, 0, -.36, 0); q.plaque('lisse', '#f2ead8', PONEY.map(([a, b]) => [a * .3, b * .3 - .27]), .04, 0, 0, 0); for (const v of [-1, 1]) barre(q, 'metal', '#2a2428', [v * .15, 0, 0], [v * .15, -.06, 0], .012); }, { x: .55, y: .95, z: .46, ry: PI / 2 });
  /* l'auvent, le banc, le rôdeur dans l'ombre et la braise de sa pipe */
  k.dans(-1.05, 0, -.3, 0, 1, () => { for (const z of [.25, -.55]) barre(k, 'bois', '#4a3426', [-.42, 0, z], [-.42, .62, z], .05); bx(k, 'bois', '#5a4636', .55, .04, 1.0, -.2, .62, -.15, 0, 0, -.35); bx(k, 'bois', '#6a4a30', .2, .05, .7, -.08, .26, -.15); for (const z of [.15, -.45]) bx(k, 'bois', '#5a3a26', .05, .26, .05, -.08, 0, z); });
  const A = acteur(T, R, { x: -1.13, y: .14, z: -.35, ry: PI / 2 - .5, s: HEROS.aragorn[0] }, { ...HEROS.aragorn[1], assis: true, plus: (q, a) => { HEROS.aragorn[1].plus(q, a); q.boule('tissu', '#26301f', .16, 0, a.T + .03, -.02, { n: 10, sy: 1.1 }); q.cone('tissu', '#26301f', .13, .22, 8, 0, a.T + .1, -.07, { rx: -.5 }); tdBall(q, '#151619', 0, a.T - .008, .118, .098, .067, .028); } }, 'd'), Pi = T.piece(A.d, q => { barre(q, 'bois', '#3a2a1c', [.05, -.36, .06], [.0, -.3, .26], .015, 4); q.cyl('bois', '#3a2a1c', .03, .025, .05, 6, 0, -.32, .27); lum(q, 3, r => perle(r, 'lumineux', '#ff7a2a', .022, 0, -.27, .27)); });
  /* les voisines, la porte du village et sa palissade */
  k.dans(-1.9, 0, -1.1, .35, .87, () => maison(k, 1.0, .8, { toit: '#5a4a46', fen: [-1, 1] })); k.dans(1.85, 0, -.95, -.3, 1, () => maison(k, .9, .8, { toit: '#6a4f3e', mur: '#ddd0b4', fen: [1], chem: -1 })); k.dans(.2, .35, -2.2, 0, 1, () => maison(k, 1.1, .8, { toit: '#4e4446', fen: [-1, 1] }));
  k.dans(.25, 0, 1.45, 0, 1, () => { for (const v of [-1, 1]) { barre(k, 'bois', '#4a3426', [v * .45, 0, 0], [v * .45, 1.0, 0], .1); for (let i = 0; i < 5; i++) barre(k, 'bois', '#5a4232', [v * (.65 + i * .2), 0, -.02 * i], [v * (.65 + i * .2), .62 + .06 * sin(i * 3), -.02 * i], .09, 5); } bx(k, 'bois', '#4a3426', 1.0, .08, .1, 0, .92, 0); for (let i = 0; i < 5; i++) bx(k, 'bois', '#6a4c34', .16, .7, .05, -.32 + i * .16, .05, .04); });
  R.add(averse(260, [-2.6, 2.6, 0, 3.2, -2.4, 1.8], { c: '#9fb8e0', f: .38, l: .45, v: 6 }));
  T.anime(t => { E.rotation.z = .12 * sin(t * 1.3) + .05 * sin(t * 3.1); Pi.scale.setScalar(1 + .25 * Math.max(0, sin(t * 1.1))); A.d.rotation.set(-1.75 + .25 * Math.max(0, sin(t * .55)), 0, .25); }); tdBree(k);
}
/* « Quittez la route ! » ; repère : pied de l'arbre ; la route vers -z */
export function racine(k, T) {
  k.dans(0, 0, -.25, 0, .45, () => { tronc(k, '#5a4434', [[0, -.2, -.5], [.05, 1.2, -.55], [-.1, 2.3, -.5]], .45, .22, { pied: .9, matiere: 'bois' }); for (const [x, y, z] of [[1.0, 2.8, -.2], [-1.1, 2.9, -.7], [.2, 3.0, .4]]) tronc(k, '#5a4434', [[0, 1.9, -.5], [x * .5, 2.4, (z - .5) * .5], [x, y, z]], .16, .06, { n: 5, cotes: 6, matiere: 'bois' });
    for (const [x, y, z, r, q] of [[0, 3.0, -.4, 1.2, 0], [1.3, 2.7, -.2, .9, 1], [-1.35, 2.75, -.6, .92, 2], [.2, 2.7, .45, .85, 3]]) feuillage(k, '#3f7a2e', r, x, y, z, q, { leger: true, sx: 1.2, sy: .7 }); });
  k.boule('feuille', '#4f8a34', 1.0, -.6, -.35, -.4, { n: 14, sx: 1.4, sy: .6, sz: .8 });
  tronc(k, '#5a4434', [[-.1, .4, -.4], [-.45, .62, .05], [-.95, .5, .45], [-1.35, -.05, .6]], .14, .08, { n: 8, cotes: 7, matiere: 'bois' }); tronc(k, '#5a4434', [[.12, .32, -.35], [.5, .45, .1], [.8, .12, .5], [.95, -.1, .55]], .11, .07, { n: 7, cotes: 7, matiere: 'bois' });
  const R = T.ici(k); [['frodon', -.55, .25, .2], ['sam', -.82, .32, -.1], ['merry', -.28, .05, .3], ['pippin', -1.08, .1, .45]].forEach(([n, x, z, ry]) => acteur(T, R, { x, z, ry, s: HEROS[n][0] }, { ...HEROS[n][1], assis: true, g: 'bouche', d: n === 'frodon' ? 'devant' : 'bouche' }));
  const C = monture(T, R, { x: 1.35, y: .05, z: -.25, ry: -PI / 2 - .25, s: .74 }, NOIRC), N = T.piece(C.corps, q => nazgul(q, { monte: true, epee: false, bras: .1 }), { y: 1.02, z: -.04 });
  T.anime(t => { const u = .5 + .5 * sin(t * .8); N.rotation.x = .6 * u; N.rotation.y = .3 * sin(t * 2.3) * u; C.allure(t * 2, .1 + .08 * abs(sin(t * .4))); C.corps.rotation.y = -PI / 2 - .25 + .08 * sin(t * .7); }); tdRacines(k, 0, -.46, .65);
}
