/* LE BAR DE PLAGE : une paillote de bambou au toit de chaume posée sur le sable, son comptoir, ses tabourets et ses bouteilles alignées. Le barman en chemise à fleurs fait tournoyer trois bouteilles
   au-dessus de sa tête, son collègue secoue le shaker, et sur le comptoir attendent les cocktails à ombrelle. Repère : le devant du comptoir. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, acteur, equipier, phase, frise } from './communs.js';
const BAMBOU = '#c8a860', CHAUME = '#d9b866', BOUTEILLES = ['#2f8a4a', '#8a4a1a', '#e0a030', '#3a6ab8', '#c83a3a'];
const bouteille = (q, c, x, y, z) => { q.cyl('lisse', c, .045, .045, .16, 8, x, y, z); q.cyl('lisse', c, .015, .04, .06, 8, x, y + .16, z); q.cyl('lisse', '#2a2420', .016, .016, .04, 6, x, y + .22, z); };
export function cocktail(k, T) {
  const n = T.ici(k);
  /* la paillote : poteaux de bambou, toit de chaume et sa frange, étagère de bouteilles */
  for (const [x, z] of [[-1.0, -.9], [1.0, -.9], [-1.0, .25], [1.0, .25]]) { k.cyl('bois', BAMBOU, .05, .055, 1.95, 7, x, 0, z); for (const y of [.4, .85, 1.3]) k.cyl('bois', '#a88840', .058, .058, .03, 7, x, y, z); }
  k.dans(0, 1.92, -.32, 0, 1, () => { k.cone('lisse', CHAUME, 1.55, .85, 9, 0, 0, 0, { sz: .78 }); for (let i = 0; i < 26; i++) { const a = i * TAU / 26; k.cone('lisse', i % 2 ? '#c9a856' : CHAUME, .07, .22, 4, cos(a) * 1.5, -.18, sin(a) * 1.17, { rx: PI }); } perle(k, 'lisse', '#e8302a', .08, 0, .86, 0); });
  k.boite('bois', '#8a6038', 1.8, .06, .3, 0, 1.0, -.85); k.boite('bois', '#8a6038', 1.8, .06, .3, 0, .62, -.85); for (let i = 0; i < 12; i++) bouteille(k, BOUTEILLES[i % 5], -.8 + i * .145, i < 6 ? 1.06 : .68, -.85);
  /* le comptoir de bambou, les tabourets, les cocktails à ombrelle */
  k.boite('bois', '#a8803c', 1.9, .82, .4, 0, 0, .42); for (let i = 0; i < 14; i++) k.cyl('bois', BAMBOU, .04, .04, .8, 6, -.88 + i * .136, 0, .64); bx(k, 'lisse', '#f4e8c8', 2.0, .05, .5, 0, .82, .42);
  for (let i = 0; i < 3; i++) { const x = -.6 + i * .6; k.cyl('metal', '#c8c4cc', .025, .06, .52, 6, x, 0, 1.0); k.cyl('lisse', '#2fb8c8', .14, .14, .06, 10, x, .52, 1.0); }
  for (const [x, c] of [[-.55, '#ff6ab4'], [.05, '#ffd23a'], [.6, '#5ad0ff']]) { k.cone('lisse', '#e8f8ff', .06, .12, 8, x, .87, .5, { rx: PI }); k.cyl('lisse', c, .055, .055, .04, 8, x, .93, .5); barre(k, 'bois', '#e8e0d0', [x, .9, .5], [x + .05, 1.1, .5], .008); k.cone('lisse', c, .08, .05, 8, x + .05, 1.1, .5); }
  equipier(k, .6, .31, 1.0, PI + .2, { assis: true, haut: '#ff8ac8', bas: '#f4f0e8', p: 2, ch: 4, coupe: 'long', g: 'devant', d: 'devant' });
  /* le barman jongleur et ses trois bouteilles ; le collègue au shaker */
  const J = acteur(T, n, { x: -.35, y: 0, z: -.2, ry: 0, s: 1.05 }, { haut: '#2fb8c8', bas: '#f4f0e8', p: 0, ch: 2, plus: q => { for (let i = 0; i < 10; i++) perle(q, 'lisse', i % 2 ? '#ff6ab4' : '#ffe04a', .028, .11 * cos(i * 1.9), .45 + .03 * i, .09 * sin(i * 1.9) + .04); } }, 'gd');
  const B = frise(3, i => T.piece(n, q => bouteille(q, BOUTEILLES[i], 0, -.11, 0)));
  T.anime(t => { const w = t * 5.2; B.forEach((b, i) => { const a = w + i * TAU / 3, x = .24 * cos(a), y = 1.12 + .4 * Math.max(0, sin(a)) + .06 * sin(a); b.position.set(-.35 + x, y, -.05); b.rotation.set(0, 0, a * 1.5); }); J.g.rotation.set(-2.0 + .3 * sin(w), 0, -.2); J.d.rotation.set(-2.0 + .3 * sin(w + PI), 0, .2); });
  const S = acteur(T, n, { x: .45, y: 0, z: -.3, ry: -.3, s: 1.0 }, { haut: '#f4f2ec', bas: '#2a2a34', p: 3, ch: 0, noeud: '#c82a2a', main: (q, v) => { if (v > 0) q.cyl('metal', '#d8d4e0', .04, .05, .18, 10, .05, -.44, .07); } }, 'd');
  T.anime(t => { S.d.rotation.set(-1.6 + .45 * sin(t * 12), 0, .2); });
}
