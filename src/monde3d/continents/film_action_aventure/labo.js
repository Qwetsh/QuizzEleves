/* L'ATELIER DES GADGETS : sur la dalle d'essai, la voiture de sport gris argent de l'agent secret. Le toit s'ouvre et le passager est éjecté, culbute très haut et retombe sous son petit parachute,
   pendant que la plaque tournante la fait pivoter. Le savant en blouse blanche surveille, un mannequin d'essai attend son tour, et l'homme-fusée fait des ronds au-dessus de l'atelier.
   Repère : le centre de la dalle. */
import { PI, sin, cos, bx, barre, perle, lum, equipier, acteur, phase, lisse, roue, feu, rayee, fumee, ENCRE, BLANC, GRISF, JAUNE, ROUGE } from './communs.js';
const ARGENT = '#a2acb8';
function db5(q) {
  q.boite('lisse', ARGENT, .62, .2, 1.45, 0, .1, 0); q.boite('lisse', ARGENT, .6, .06, 1.43, 0, .3, 0); q.boule('lisse', ARGENT, .31, 0, .3, .5, { sy: .2, sz: .9 }); bx(q, 'lisse', ARGENT, .5, .14, .6, 0, .36, -.18); bx(q, 'lisse', '#2a3448', .52, .1, .5, 0, .37, -.18);
  bx(q, 'metal', '#d8dce2', .34, .1, .03, 0, .13, .74); for (const v of [-1, 1]) { feu(q, v * .22, .22, .725, .055); bx(q, 'metal', '#d8dce2', .05, .05, .2, v * .22, .14, .68); } for (const z of [-.46, .46]) for (const v of [-1, 1]) roue(q, v * .31, .12, z, .12, .08, '#1c1a20', '#d0c49a');
  bx(q, 'lisse', '#ffd02e', .2, .06, .02, 0, .15, -.735); for (const v of [-1, 1]) feu(q, v * .24, .22, -.73, .04, '#ff3a2a'); equipier(q, -.13, .22, -.16, 0, { haut: '#15131a', bas: '#15131a', p: 2, ch: 3, assis: true, s: .6, g: 'devant', d: 'devant' });
}
export function labo(k, T) {
  const n = T.ici(k);
  /* la dalle d'essai à bordure rayée, la plaque tournante, l'établi, le mannequin, les barrières */
  for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI; bx(k, 'lisse', i % 2 ? JAUNE : ENCRE, .42, .03, .14, cos(a) * 1.85, .0, sin(a) * 1.85, -a - PI / 2); } k.cyl('metal', '#7a7e88', 1.0, 1.0, .05, 28, 0, 0, 0); k.tore('lisse', JAUNE, .98, .025, 0, .05, 0, { rx: PI / 2 });
  k.dans(-1.3, 0, -1.0, .5, 1, () => { k.boite('bois', '#8a6a4a', .9, .4, .4, 0, 0, 0); bx(k, 'metal', '#6a6e78', .95, .04, .45, 0, .4, 0); for (let i = 0; i < 4; i++) bx(k, 'lisse', [ROUGE, '#3a7ad8', JAUNE, '#4ab84a'][i], .1, .1, .12, -.3 + i * .2, .44, 0); lum(k, 1.8, q => bx(q, 'lumineux', '#5ae0ff', .3, .2, .02, .2, .55, -.15)); bx(k, 'lisse', '#2a2a32', .34, .24, .04, .2, .52, -.18); });
  equipier(k, -.85, 0, -1.45, .5, { haut: BLANC, veste: BLANC, bas: '#5a5a62', p: 4, ch: 1, coupe: 'aucun', g: 'hanche', d: 'montre', plus: (q, a) => { perle(q, 'lisse', '#d8d0c0', .02, -.04, a.T + .01, .12); perle(q, 'lisse', '#d8d0c0', .02, .04, a.T + .01, .12); } });
  equipier(k, 1.45, 0, -.9, -.6, { haut: '#e8c84a', bas: '#3a3a44', peau: '#e8c84a', coupe: 'aucun', pieds: '#3a3a44', g: 'bas', d: 'bas', plus: (q, a) => { for (const v of [-1, 1]) q.cyl('lisse', ENCRE, .03, .03, .02, 10, v * .05, a.T + .02, .12, { rx: PI / 2 }); } });
  rayee(k, 1.6, 0, .9, .8, -.7); rayee(k, -1.7, 0, .6, .8, .9);
  /* la voiture sur la plaque tournante, son toit qui s'ouvre, le passager éjecté */
  const P = T.piece(n, q => q.cyl('metal', '#8a8e98', .92, .92, .04, 26, 0, 0, 0), { y: .05 }), V = T.piece(P, db5, { y: .04 }), toit = T.piece(V, q => bx(q, 'lisse', ARGENT, .24, .02, .28, .12, 0, .14), { x: 0, y: .46, z: -.32 });
  const ej = acteur(T, n, { s: .001 }, { haut: '#3a3a44', bas: '#3a3a44', p: 3, ch: 0, g: 'leve', d: 'leve' }).corps, para = T.piece(ej, q => { q.dome('tissu', BLANC, .55, 0, 1.6, 0, { sy: .55 }); for (let i = 0; i < 6; i++) { const a = i * PI / 3; barre(q, 'lisse', '#e8e0d0', [0, .9, 0], [cos(a) * .5, 1.62, sin(a) * .5], .01, 3); } for (let i = 0; i < 6; i++) q.plaque('tissu', ROUGE, [[0, 0], [.2, .25], [-.2, .25]], .01, 0, 1.6, 0, { ry: i * PI / 3, rx: -.6 }); }, { s: .001 });
  T.anime(t => { const u = phase(t, 9); P.rotation.y = t * .35; toit.rotation.x = -1.6 * lisse(.08, .14, u) * (1 - lisse(.85, .95, u)); const v = (u - .14) / .66;
    if (v < 0 || v > 1) { ej.scale.setScalar(.001); return; } ej.scale.setScalar(.62); const a = P.rotation.y, h = v < .25 ? 3.6 * Math.sin(v / .25 * PI / 2) : 3.6 - 3.0 * lisse(.25, 1, v); ej.position.set(.13 * cos(a) + (-.32) * sin(a), .55 + h, -.13 * sin(a) + (-.32) * cos(a)); ej.rotation.x = v < .25 ? v / .25 * 4 * PI : 0; para.scale.setScalar(v > .28 ? lisse(.28, .36, v) : .001); para.rotation.y = t; });
  /* l'homme-fusée qui tourne au-dessus de l'atelier */
  const J = T.piece(n, q => { equipier(q, 0, 0, 0, 0, { haut: BLANC, bas: BLANC, p: 1, coiffe: 'casque', cc: BLANC, g: 'devant', d: 'devant' }); for (const v of [-1, 1]) q.cyl('metal', '#c8ccd4', .06, .06, .32, 10, v * .08, .5, -.16); bx(q, 'metal', '#9aa0aa', .26, .2, .08, 0, .55, -.14); }), JF = T.piece(J, q => { for (const v of [-1, 1]) { lum(q, 2.4, () => q.cone('lumineux', '#ffe27a', .05, .35, 8, v * .08, -.35, 0, { rx: PI })); lum(q, 1.6, () => q.cone('lumineux', '#ff7a1e', .08, .22, 8, v * .08, -.22, 0, { rx: PI })); } }, { y: .5, z: -.16 });
  T.anime(t => { const a = t * .5; J.position.set(cos(a) * 1.3, 2.6 + .25 * sin(t * 1.3), sin(a) * 1.3); J.rotation.set(.15, -a, -.25); JF.scale.set(1, .8 + .3 * sin(t * 31), 1); });
}
