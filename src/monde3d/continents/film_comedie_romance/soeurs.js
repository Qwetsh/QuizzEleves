/* LE CHŒUR DES RELIGIEUSES : sur les marches d'une église de pierre claire, une rosace qui s'illumine et un clocher où la cloche se balance à toute volée, dix sœurs en habit noir et blanc chantent du gospel en se déhanchant, bras levés en vague.
   Devant, la chanteuse cachée sous la cornette mène la danse à grands gestes. Repère : le pied du parvis, la place vers +z. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, lum, acteur, arche, disque, notes } from './communs.js';
const C = '#efe6d2', C2 = '#d4c6aa', NO = '#18161e', BL = '#f6f4ee';
/* Habit de religieuse : robe noire, guimpe blanche, voile noir et bandeau blanc */
export const nonne = (o = {}) => ({ haut: NO, robe: true, coupe: 'aucun', pieds: NO, ...o, plus: (q, a) => { q.tour('lisse', BL, [[.05, 0], [.14, .025], [.1, .075]], 12, 0, a.T - .2, 0); q.boule('lisse', NO, .152, 0, a.T + .02, -.045, { n: 12, sy: 1.08 }); q.tour('lisse', NO, [[.1, .02], [.15, -.3], [.12, -.34]], 12, 0, a.T, -.07); q.cyl('lisse', BL, .134, .134, .045, 14, 0, a.T + .06, -.004); o.encore?.(q, a); } });
export function soeurs(k, T) {
  const n = T.ici(k);
  k.boite('pierre', C, 2.4, 2.0, 1.8, 0, 0, -1.1); k.prisme('pierre', C2, 2.5, .95, 1.9, 0, 2.0, -1.1); k.boite('pierre', C2, 2.5, .1, 1.9, 0, 2.0, -1.1);
  k.plaque('lisse', '#3a2830', arche(.72, 1.2), .05, 0, .3, -.18); k.plaque('pierre', C2, arche(.92, 1.35), .04, 0, .3, -.2); for (const v of [-1, 1]) lum(k, 1.1, q => q.plaque('lumineux', '#8ab8ff', arche(.26, .7), .03, v * .78, .85, -.17));
  lum(k, 1.5, q => { q.plaque('lumineux', '#ffd04a', disque(.34, 20), .03, 0, 2.12, -.13); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; q.plaque('lumineux', ['#ff4f8a', '#4aa0ff', '#5fd07a', '#ff9a3a'][i % 4], disque(.085, 8), .04, cos(a) * .22, 2.12 + sin(a) * .22, -.12); } }); k.tore('pierre', C2, .35, .04, 0, 2.12, -.13, { n: 24 });
  for (let i = 0; i < 3; i++) k.boite('pierre', i % 2 ? C : C2, 2.3 - i * .1, .1, .95 - i * .27, 0, i * .1, -.2 + (.95 - i * .27) / 2);
  /* le clocher et sa cloche */
  k.dans(1.55, 0, -1.3, 0, 1, () => { k.boite('pierre', C, .78, 3.3, .78, 0, 0, 0); k.cone('lisse', '#6a4a5a', .62, 1.0, 4, 0, 3.3, 0, { ry: PI / 4 }); for (let s = 0; s < 4; s++) { k.pousse(0, 0, 0, s * PI / 2); k.plaque('lisse', '#2a2028', arche(.42, .7), .03, 0, 2.45, .4); k.tire(); } barre(k, 'metal', '#e8c24a', [0, 4.3, 0], [0, 4.62, 0], .04); barre(k, 'metal', '#e8c24a', [-.1, 4.52, 0], [.1, 4.52, 0], .04); });
  const cl = T.piece(n, q => { q.tour('metal', '#e8b84a', [[.2, -.36], [.18, -.3], [.12, -.14], [.1, 0], [0, .04]], 14); perle(q, 'metal', '#8a7a5a', .045, 0, -.38, 0); }, { x: 1.55, y: 3.05, z: -1.3 }); T.anime(t => { cl.rotation.z = .7 * sin(t * 2.6); });
  /* le chœur sur les marches, la chanteuse devant */
  const S = []; for (let i = 0; i < 10; i++) { const r = i < 5 ? 0 : 1, x = (i % 5 - 2) * .42 + r * .2, a = acteur(T, n, { x, y: r ? .2 : .3, z: r ? .36 : -.02, s: .92 }, nonne({ p: (i * 3) % 6 }), 'gd'); S.push([a, i]); }
  T.anime(t => S.forEach(([a, i]) => { const w = t * 3.2 + (i % 5) * .5, s = sin(w); a.corps.rotation.z = .09 * s; a.corps.rotation.y = .15 * sin(t * 1.6 + i); const v = .5 + .5 * sin(t * 1.6 - (i % 5) * .8); a.g.rotation.set(-.3 - 2.4 * v, 0, -.3); a.d.rotation.set(-.3 - 2.4 * v, 0, .3); }));
  const d = acteur(T, n, { x: 0, z: 1.2, s: 1.15 }, nonne({ p: 1 }), 'gd'); T.anime(t => { const w = sin(t * 2.6); d.corps.rotation.y = .5 * sin(t * 1.3); d.corps.position.y = .05 * abs(sin(t * 5.2)); d.g.rotation.set(-1.2 + .8 * w, 0, -.9); d.d.rotation.set(-1.2 - .8 * w, 0, .9); });
  notes(T, n, [[-.8, 1.6, .2], [.5, 1.8, .1], [0, 2.0, 1.2], [-.2, 2.9, -.2]], { c: ['#ffe9a0', '#ffffff', '#8ab8ff'] });
}
