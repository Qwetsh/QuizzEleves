/* LE PINGOUIN : sur la mare de la place enneigée, le petit homme rond en queue-de-pie, haut-de-forme et monocle, debout dans son canard géant jaune, agite son parapluie violet ;
   sur la rive, son armée de manchots marche au pas, une fusée rouge sanglée sur le dos. Le grand sapin illuminé de la place se dresse de l'autre côté de la rue (sapin()). */
import { PI, TAU, sin, cos, hasard, bx, barre, perle, lum, parapluie, hautDeForme, Ampoules } from './communs.js';
const JAUNE = '#ffd21a', NOIR = '#1c1c24';
/* Le canard de bain géant, bec vers +z, creusé d'un poste de pilotage */
const canard = q => { q.boule('laque', JAUNE, 1, 0, .45, 0, { sx: .95, sy: .55, sz: 1.15, n: 18 }); q.boule('laque', JAUNE, .5, 0, 1.15, .72, { n: 16 }); q.boule('laque', '#ff8a1a', 1, 0, 1.06, 1.17, { sx: .26, sy: .1, sz: .24, n: 10 }); q.boule('laque', JAUNE, 1, 0, .78, -1.0, { sx: .3, sy: .4, sz: .3, n: 10 });
  for (const v of [-1, 1]) { perle(q, 'lisse', '#ffffff', .1, v * .2, 1.27, 1.06); perle(q, 'lisse', NOIR, .055, v * .22, 1.29, 1.13); q.boule('laque', '#f2bb10', 1, v * .78, .55, -.05, { sx: .12, sy: .3, sz: .6, n: 10 }); } q.cyl('lisse', '#3a2a40', .42, .42, .06, 14, 0, .98, -.15); };
/* Le petit homme rond, parapluie au poing */
const pingouin = q => { q.tour('tissu', NOIR, [[.1, 0], [.26, .12], [.3, .35], [.22, .62], [.08, .72]], 14); q.tour('lisse', '#f2efe8', [[.12, .2], [.2, .34], [.15, .6], [.05, .68]], 10, 0, 0, .1, { sz: .7 }); q.boule('lisse', '#f0d8c8', .15, 0, .84, 0, { n: 12 });
  q.cone('lisse', '#f0c8b0', .045, .12, 6, 0, .82, .17, { rx: PI / 2 }); perle(q, 'lisse', '#3a2020', .02, -.05, .88, .135); q.tore('dore', '#e8c04a', .038, .007, .055, .88, .14, { n: 10 }); perle(q, 'lisse', '#1a1a20', .03, .055, .88, .142); hautDeForme(q, .87, NOIR, '#6a3a8a');
  barre(q, 'tissu', NOIR, [.24, .55, 0], [.34, .78, .08], .08, 6); perle(q, 'lisse', '#f0d8c8', .04, .35, .8, .1); parapluie(q, .35, .8, .1, '#7a2a8a', .85, -.2, -.3); };
/* Manchot à fusée */
const manchot = q => { q.boule('lisse', NOIR, 1, 0, .2, 0, { sx: .13, sy: .2, sz: .12, n: 10 }); q.boule('lisse', '#f4f4f0', 1, 0, .18, .05, { sx: .1, sy: .16, sz: .09, n: 10 }); q.boule('lisse', NOIR, .08, 0, .42, .01, { n: 8 }); q.cone('lisse', '#ffa020', .025, .07, 5, 0, .41, .09, { rx: PI / 2 });
  q.cyl('laque', '#d8262a', .05, .05, .26, 8, 0, .12, -.15); q.cone('laque', '#f4f4f0', .05, .09, 8, 0, .38, -.15); lum(q, 2.2, r => r.cone('lumineux', '#ffb040', .04, .1, 6, 0, .02, -.15, { rx: PI })); };
export function pingouins(k, T, sol, eau) {
  const n = T.ici(k), y0 = eau - .3, C = T.piece(n, q => { canard(q); q.pousse(0, .95, -.15); pingouin(q); q.tire(); }, { x: -.2, y: y0, z: .9, ry: .5, s: .9 });
  const M = Array.from({ length: 6 }, (_, i) => T.piece(n, manchot, { x: -1.9 + i * .62, y: sol(-1.9 + i * .62, -1.25 - .2 * sin(i)), z: -1.25 - .2 * sin(i), ry: PI / 2 - .2, s: 1.3 }));
  const Y = M.map(m => m.position.y); T.anime(t => { C.position.y = y0 + .05 * sin(t * 1.6); C.rotation.z = .05 * sin(t * 1.1); C.rotation.x = .03 * sin(t * 1.4); M.forEach((m, i) => { m.rotation.z = .2 * sin(t * 5 + i); m.position.y = Y[i] + .03 * Math.abs(sin(t * 5 + i)); }); });
}
/* Le sapin de la place : étages de branches, guirlandes qui scintillent, étoile en haut */
export function sapin(k, A) {
  const r = hasard(3); k.cyl('lisse', '#5a3a28', .1, .12, .35, 8, 0, 0, 0); for (let i = 0; i < 5; i++) k.cone('lisse', i % 2 ? '#1f6a3a' : '#2a7a44', .95 - i * .17, .7, 12, 0, .3 + i * .42, 0);
  for (let i = 0; i < 80; i++) { const u = i / 80, a = u * TAU * 5, y = .35 + u * 2.0, R = (1 - u) * .9 + .05; A.pose(k, cos(a) * R, y, sin(a) * R, .045, { c: ['#ff4a4a', '#ffd24a', '#4ab0ff', '#5aff7a'][i % 4], p: r(), e: 2.4 }); }
  lum(k, 2.4, q => q.plaque('lumineux', '#ffe27a', [[0, .18], [.05, .06], [.17, .05], [.08, -.03], [.11, -.16], [0, -.08], [-.11, -.16], [-.08, -.03], [-.17, .05], [-.05, .06]], .05, 0, 2.55, 0));
}
