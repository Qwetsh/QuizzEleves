/* LE CHÂTEAU EN CARTON ET LES CHEVALIERS SANS CHEVAUX : une façade de château peinte sur du contreplaqué, calée par des étais, le drapeau bleu-blanc-rouge au sommet ; sur le créneau, le garde moqueur agite les mains près de ses oreilles,
   et par-dessus le mur une vache catapultée vole en tournoyant vers les assiégeants. Devant, le roi couronné galope à pied en tenant des rênes invisibles, suivi de son écuyer qui tape deux noix de coco et de deux chevaliers casqués qui sautillent pareil. Repère : le milieu de la cour sablée. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, acteur, marcheur, arche, trajet, phase } from './communs.js';
const CARTON = '#c4b8a2', CARTON2 = '#a89c86';
/* Une vache pie, tête vers +x */
const vache = q => { q.boule('lisse', '#f8f6f0', .32, 0, 0, 0, { n: 14, sx: 1.45, sy: .9, sz: .85 }); for (const [x, y, z, r] of [[.1, .12, .22, .14], [-.25, -.05, -.24, .16], [-.2, .18, .1, .12]]) q.boule('lisse', '#1a1618', r, x, y, z, { n: 8, sx: 1.3, sz: .5 }); q.boule('lisse', '#f8f6f0', .16, .52, .1, 0, { n: 10, sx: 1.3 }); q.boule('lisse', '#f2b0b8', .1, .68, .05, 0, { n: 8, sx: .8 });
  for (const v of [-1, 1]) { q.cone('lisse', '#f4ecd8', .03, .14, 6, .5, .22, v * .1, { rz: -.3 * v, rx: v * .5 }); for (const x of [-.28, .28]) barre(q, 'lisse', '#f8f6f0', [x, -.15, v * .14], [x, -.45, v * .16], .06, 6); } perle(q, 'lisse', '#ffc0c8', .07, 0, -.24, 0); };
export function graal(k, T, H0) {
  const n = T.ici(k), Z = -.95;
  k.plaque('lisse', CARTON, [[-1.25, 0], [1.25, 0], [1.25, 1.3], [-1.25, 1.3]], .07, 0, 0, Z, { trous: [arche(.7, .95)] }); bx(k, 'lisse', '#2a2420', .74, .96, .02, 0, 0, Z - .1);
  for (let i = 0; i < 6; i++) bx(k, 'lisse', CARTON, .22, .2, .07, -1.05 + i * .42, 1.3, Z);
  for (const v of [-1, 1]) { k.plaque('lisse', CARTON2, [[-.33, 0], [.33, 0], [.33, 1.85], [-.33, 1.85]], .08, v * 1.5, 0, Z + .03, { trous: [arche(.16, .32).map(([a, b]) => [a, b + 1.2])] }); bx(k, 'lisse', '#2a2420', .18, .34, .02, v * 1.5, 1.2, Z - .04); for (let i = 0; i < 3; i++) bx(k, 'lisse', CARTON2, .16, .18, .08, v * 1.5 - .25 + i * .25, 1.85, Z + .03); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) bx(k, 'lisse', '#8f846f', .3, .015, .02, -1.0 + i * .42 + (j % 2) * .2, .25 + j * .27, Z + .045);
  k.pousse(1.5, 2.03, Z + .03); barre(k, 'bois', '#6a5038', [0, 0, 0], [0, .75, 0], .03); for (const [i, c] of [[0, '#2a4ab8'], [1, '#f6f4ee'], [2, '#d8202a']]) bx(k, 'tissu', c, .15, .3, .02, .1 + i * .15, .42, 0); k.tire();
  /* l'envers du décor : étais, sacs de sable, et l'estrade du garde */
  for (const x of [-1.1, -.2, .6, 1.4]) { barre(k, 'bois', '#b98a58', [x, 1.15, Z - .05], [x, 0, Z - .9], .06); barre(k, 'bois', '#b98a58', [x, .02, Z - .05], [x, .02, Z - .9], .05); k.boule('tissu', '#c79a62', .13, x, .06, Z - .95, { n: 8, sy: .55, sx: 1.3 }); } bx(k, 'bois', '#8a6040', .8, .06, .45, -.4, .95, Z - .3); for (const x of [-.75, -.05]) barre(k, 'bois', '#8a6040', [x, 0, Z - .3], [x, .95, Z - .3], .05);
  const g = acteur(T, n, { x: -.4, y: 1.0, z: Z - .25, s: .95 }, { haut: '#3a4a8a', bas: '#3a4a8a', p: 0, ch: 1, coupe: 'aucun', plus: (q, o) => { q.dome('metal', '#b8bcc8', .145, 0, o.T + .02, 0, { n: 12 }); bx(q, 'metal', '#b8bcc8', .3, .03, .3, 0, o.T + .01, 0); } }, 'gd');
  T.anime(t => { const w = sin(t * 9); g.g.rotation.set(-.2, 0, -2.6 + .2 * w); g.d.rotation.set(-.2, 0, 2.6 - .2 * w); g.corps.rotation.y = .3 * sin(t * 1.5); });
  /* la vache catapultée */
  const v = T.piece(n, vache); T.anime(t => { const u = phase(t, 4.4), a = Math.min(1, u / .7); v.position.set(.3 - 1.4 * a, 1.0 + 3.6 * a * (1 - a) * 1.6 + (a >= 1 ? -2 : 0), Z - .8 + 2.6 * a); v.rotation.set(a * TAU * 1.2, .5, a * TAU * .8); v.scale.setScalar(u < .7 ? Math.min(1, u * 12) : .001); });
  /* le roi, l'écuyer aux noix de coco, deux chevaliers */
  const P = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU; return [1.35 * cos(a), 0, 1.55 + .75 * sin(a)]; }), voie = trajet(P);
  const casque = (q, o) => { q.cyl('metal', '#b8bcc8', .145, .14, .3, 12, 0, o.T - .15, 0); bx(q, 'lisse', '#1a1820', .2, .03, .03, 0, o.T + .02, .14); bx(q, 'lisse', '#1a1820', .03, .12, .03, 0, o.T - .08, .14); };
  const C = [[{ haut: '#f4f0e4', bas: '#a8acb8', veste: '#a8acb8', p: 0, ch: 3, plus: (q, o) => { q.tore('metal', '#f2c24a', .125, .025, 0, o.T + .1, 0, { rx: PI / 2, n: 14 }); for (let i = 0; i < 5; i++) q.cone('metal', '#f2c24a', .03, .09, 5, .12 * cos(i * TAU / 5), o.T + .1, .12 * sin(i * TAU / 5)); q.plaque('tissu', '#c8202a', [[-.14, 0], [.14, 0], [.2, -.55], [-.2, -.55]], .02, 0, .74, -.13, { rx: .12 }); } }, 0],
    [{ haut: '#8a7058', bas: '#6a5440', p: 2, ch: 1, coupe: 'court', main: (q, w, m) => q.dome('bois', '#6a4a2e', .07, m[0], m[1] - .01, m[2] + .02, { n: 8, rx: PI / 2 * w }), plus: (q, o) => { bx(q, 'tissu', '#a88a62', .3, .36, .14, 0, .4, -.17); } }, 1],
    [{ haut: '#d8d0b8', bas: '#a8acb8', veste: '#a8acb8', p: 1, ch: 2, coupe: 'aucun', plus: casque }, 2], [{ haut: '#c84a3a', bas: '#a8acb8', veste: '#a8acb8', p: 0, ch: 5, coupe: 'aucun', plus: casque }, 3]].map(([o, i]) => [marcheur(T, n, {}, o), i]);
  T.anime(t => C.forEach(([m, i]) => { const w = t * 8 + i * .9; voie(t / 10 - i * .075, m.corps); m.corps.position.y = .14 * abs(sin(w)); m.marche(w, .55); if (i === 1) { const c = .35 + .3 * sin(t * 16); m.g.rotation.set(-1.35, 0, c); m.d.rotation.set(-1.35, 0, -c); } else { m.g.rotation.set(-1.25 + .1 * sin(w), 0, .2); m.d.rotation.set(-1.25 + .1 * sin(w), 0, -.2); } }));
}
