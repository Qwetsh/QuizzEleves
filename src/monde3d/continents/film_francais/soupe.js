/* LE BOURBONNAIS : une vieille ferme de pierre au fond d'un potager de choux énormes. Une soucoupe argentée s'est posée entre les rangs, son anneau clignote ;
   son passager, combinaison d'argent et grosse tête ronde, s'est attablé dehors avec les deux vieux paysans en béret, et ils lapent la soupe fumante à la cuillère, une chopine de rouge sur la table.
   Repère : la table ; la ferme au fond (-z), les choux à droite (+x). */
import { PI, TAU, sin, cos, bx, barre, perle, acteur, maison, moustache, phase, lisse, TUILE } from './communs.js';
export const VAPEUR = [0, .72, -.02];
const chou = (k, x, z, s = 1) => { k.boule('feuille', '#7fae4a', .2 * s, x, .17 * s, z, { n: 10, sy: .85 }); for (let i = 0; i < 6; i++) { const a = i * 1.05 + x; k.boule('feuille', i % 2 ? '#5f9a3e' : '#8ab85a', .16 * s, x + .16 * s * cos(a), .1 * s, z + .16 * s * sin(a), { n: 7, sy: .55, rz: .5 * cos(a), rx: -.5 * sin(a) }); } };
export function soupe(k, T) {
  const n = T.ici(k);
  k.dans(-.6, 0, -1.55, .05, 1, () => { maison(k, { l: 2.0, h: 1.05, p: 1.1, mur: '#cfc0a2', toiture: TUILE, R: .55, fen: 3, volet: '#6a8a5a', porte: '#5a4030' }); k.boite('pierre', '#b8a88a', .7, .7, .9, 1.3, 0, .05); k.prisme('ardoise', '#a8502e', .9, .3, .74, 1.3, .7, .05); for (let i = 0; i < 3; i++) k.cyl('bois', '#8a5a3a', .2, .2, .36, 10, -1.35 + i * .2, 0, .75 + (i % 2) * .15, { rx: PI / 2 }); });
  /* la table et les trois convives */
  bx(k, 'bois', '#8a5a3a', 1.1, .05, .6, 0, .44, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) barre(k, 'bois', '#6a4024', [a * .48, 0, b * .24], [a * .48, .44, b * .24], .05); k.tour('lisse', '#f4ecdc', [[0, 0], [.16, .02], [.19, .12], [.15, .2], [0, .21]], 14, 0, .49, -.02); k.cyl('lisse', '#d8ccb4', .06, .06, .04, 8, 0, .69, -.02);
  for (const [x, z] of [[-.38, .1], [.38, .1], [0, .2]]) { k.cyl('lisse', '#f4ecdc', .09, .06, .05, 12, x, .49, z); k.cyl('lisse', '#c8a050', .075, .075, .01, 10, x, .535, z); } k.cyl('lisse', '#3a1018', .045, .05, .26, 10, .3, .49, -.15); k.cyl('lisse', '#6a1020', .04, .045, .16, 10, .3, .49, -.15);
  const pay = (x, ry, o) => acteur(T, n, { x, z: 0, ry }, { assis: true, haut: '#3a5a9a', bas: '#4a4a5a', p: 0, coiffe: 'beret', cc: '#1c1c24', ...o, plus: (q, { T: h }) => moustache(q, h, o.chev || '#d8d4cc', .12, .03) }, 'd');
  for (const v of [-1, 1]) { k.cyl('bois', '#7a4a2a', .15, .15, .3, 10, v * .78, 0, 0); } const P1 = pay(-.78, PI / 2, { ch: 5, chev: '#c9c2bd' }), P2 = pay(.78, -PI / 2, { ch: 5, chev: '#e8e4dc', haut: '#4a6aa0' });
  /* le visiteur d'argent, assis côté rue */
  k.cyl('bois', '#7a4a2a', .15, .15, .3, 10, 0, 0, .62); const E = acteur(T, n, { x: 0, z: .62, ry: PI }, { assis: true, haut: '#c8ccd8', bas: '#b8bcc8', peau: '#d8dce8', p: 0, coupe: 'aucun', pieds: '#9aa0b0', plus: (q, { T: h }) => { q.boule('lisse', '#dfe4ee', .2, 0, h + .05, 0, { n: 14, sy: 1.1 }); for (const v of [-1, 1]) q.boule('lisse', '#1c2030', .05, v * .07, h + .06, .17, { n: 8, sy: 1.4 }); barre(q, 'lisse', '#dfe4ee', [0, h + .24, 0], [0, h + .42, -.04], .015); perle(q, 'lumineux', '#7fe8ff', .035, 0, h + .43, -.04); } }, 'd');
  const sp = (o, v) => T.anime(t => { const u = phase(t, 2.4, v * .3); o.d.rotation.set(-.9 - .7 * lisse(0, .3, u) * (1 - lisse(.55, .9, u)), 0, .25); });
  [P1, P2, E].forEach((o, i) => { T.piece(o.d, q => { barre(q, 'lisse', '#c8ccd4', [.05, -.36, .06], [.05, -.36, .26], .015); perle(q, 'lisse', '#c8ccd4', .025, .05, -.36, .27, { sy: .4 }); }); sp(o, i); });
  /* le potager de choux et la soucoupe posée */
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!(i > 0 && i < 3 && j > 0 && j < 3)) chou(k, 1.0 + j * .5, -.8 + i * .5, .9 + .15 * ((i + j) % 2));
  const S = T.piece(n, q => { q.tour('lisse', '#d8dce6', [[0, -.12], [.5, -.1], [.82, 0], [.5, .1], [0, .12]], 26); q.dome('lisse', '#9af0ff', .32, 0, .1, 0, { n: 18 }); q.boule('lumineux', '#9af0ff', .12, 0, .2, 0, { n: 10 }); for (let i = 0; i < 3; i++) barre(q, 'lisse', '#9aa0b0', [.4 * cos(i * TAU / 3), -.08, .4 * sin(i * TAU / 3)], [.55 * cos(i * TAU / 3), -.38, .55 * sin(i * TAU / 3)], .035); }, { x: 1.75, y: .5, z: -.05 }), A = T.piece(S, q => { for (let i = 0; i < 12; i++) perle(q, 'lumineux', i % 2 ? '#ffe04a' : '#ff5ab0', .045, .76 * cos(i * TAU / 12), 0, .76 * sin(i * TAU / 12)); }, { eclat: 2.6 });
  T.anime(t => { S.position.y = .5 + .05 * sin(t * 1.6); S.rotation.set(.04 * sin(t * .9), 0, .04 * sin(t * 1.1)); A.rotation.y = t * 2.2; });
}
