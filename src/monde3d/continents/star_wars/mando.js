/* TATOOINE, LES DUNES : le chasseur de primes en armure d'argent et cape brune, et son petit protégé vert aux grandes oreilles dans son berceau flottant ;
   plus loin, le squelette géant d'un dragon des sables à moitié enfoui, et un homme des sables qui brandit son bâton à deux pointes devant son gros bantha laineux. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, mando, grogu, etoffe, BEIGE } from './communs.js';
const OS = '#eee2c6', ROBE = '#cdb58c';
export function chasseur(k, T) {
  const o = T.ici(k), m = acteur(T, o, { x: 0, z: 0, ry: .25 }, mando({ encore: q => barre(q, 'lisse', '#1a1a20', [-.21, .38, .02], [-.21, .27, .17], .06) }), 'd'); // le pistolet, à la hanche
  /* le berceau flottant : coque d'argent, couvercle entrouvert, le petit qui dépasse */
  const b = T.piece(o, q => { q.dome('metal', '#c9ced6', .3, 0, 0, 0, { n: 18, rx: PI, sy: .8 }); q.tore('metal', '#e2e6ec', .3, .03, 0, 0, 0, { rx: PI / 2, n: 24 }); lum(q, 2, () => perle(q, 'lumineux', '#7fd0ff', .03, 0, -.25, .18));
    q.pousse(0, 0, -.28, 0, 1, -1.15); q.dome('metal', '#c9ced6', .3, 0, 0, .28, { n: 18, sy: .55 }); q.tire(); q.pousse(0, -.12, .02, 0, 1.25); grogu(q); q.tire(); }, { x: .7, y: .72, z: .45, ry: -.3 });
  T.anime(t => { b.position.y = .72 + .07 * sin(t * 1.3); b.rotation.z = .05 * sin(t * .9); m.d.rotation.set(-.95 + .08 * sin(t * 1.3), 0, .35); });
}
/* Le squelette du dragon des sables : crâne, colonne et côtes qui sortent du sable */
export function krayt(k) {
  k.boule('os', OS, .62, 0, .15, 0, { sx: 1.5, sy: .62, sz: .9, n: 16 }); k.boule('os', OS, .4, .9, .05, 0, { sx: 1.3, sy: .45, sz: .62, n: 12 }); for (const v of [-1, 1]) { k.boule('lisse', '#3a2e24', .16, .25, .38, v * .42, { n: 10, sy: .7 }); k.pousse(-.4, .4, v * .45, 0, 1, v * .6, .9); k.cone('os', OS, .1, .7, 8); k.tire(); for (let i = 0; i < 5; i++) k.cone('os', '#fff8e8', .035, .14, 5, .5 + i * .2, -.1, v * .32, { rx: PI }); }
  for (let i = 0; i < 6; i++) { const x = -1.0 - i * .45, r = .9 - i * .08; k.boule('os', OS, .16, x, .0, 0, { n: 8 }); k.dans(x, -.15, 0, PI / 2, 1, () => k.tore('os', OS, r, .06, 0, 0, 0, { arc: PI, n: 16 })); }
}
/* L'homme des sables et son bantha */
export function sables(k, T) {
  const o = T.ici(k), tete = (q, a) => { for (let i = 0; i < 5; i++) q.cyl('tissu', i % 2 ? '#b8a07a' : ROBE, .135, .14, .06, 12, 0, a.T - .16 + i * .06, 0); q.dome('tissu', ROBE, .135, 0, a.T + .14, 0, { n: 12 }); for (const v of [-1, 1]) { q.cyl('metal', '#8a8f98', .035, .035, .08, 8, v * .055, a.T + .02, .1, { rx: PI / 2 }); perle(q, 'lisse', '#14141a', .028, v * .055, a.T + .02, .17); } q.cyl('metal', '#8a8f98', .03, .05, .06, 8, 0, a.T - .1, .1, { rx: PI / 2 }); for (const v of [-1, 1]) barre(q, 'tissu', '#8a6a4a', [v * .14, .7 + a.h, .02], [-v * .12, .4 + a.h, .1], .03); };
  const h = acteur(T, o, { x: 0, z: 0, ry: .3 }, { haut: ROBE, bas: ROBE, robe: true, peau: '#b8a07a', coupe: 'aucun', pieds: '#6a5a48', plus: tete, main: (q, v, m) => { if (v > 0) { barre(q, 'bois', '#5a4a3a', [m[0] - .55, m[1], m[2]], [m[0] + .3, m[1], m[2]], .04, 6); for (const x of [-.55, .3]) q.cone('metal', '#9aa0a8', .045, .2, 5, m[0] + x + (x < 0 ? -.1 : .1), m[1] - .02, m[2], { rz: x < 0 ? PI / 2 : -PI / 2 }); } }, haut2: 0 }, 'gd');
  T.anime(t => { const u = .5 + .5 * sin(t * 2.4), a = -PI * (.62 + .3 * u); h.g.rotation.set(a, 0, 0); h.d.rotation.set(a, 0, 0); h.corps.position.y = .05 * u; });
}
/* Le bantha : grosse bête laineuse, cornes en spirale, longue barbe (tête vers +x) */
export function bantha(k) {
  k.dans(0, 0, 0, 0, .74, () => { k.boule('tissu', '#6a4a32', .72, 0, 1.15, 0, { sx: 1.35, sy: .85, sz: .9, n: 16 }); for (const [x, z] of [[-.55, -.38], [-.55, .38], [.55, -.38], [.55, .38]]) { k.cyl('tissu', '#5a3e2a', .16, .13, .85, 8, x, 0, z); k.cyl('lisse', '#2a1e18', .15, .15, .08, 8, x, 0, z); }
    k.boule('tissu', '#5a3e2a', .38, 1.05, 1.15, 0, { n: 12, sy: 1.1 }); k.cone('tissu', '#4a3224', .26, .7, 8, 1.15, .55, 0, { rx: PI }); k.boule('lisse', '#3a2a20', .12, 1.4, 1.05, 0, { n: 8 }); for (const v of [-1, 1]) { perle(k, 'lisse', '#101010', .04, 1.33, 1.25, v * .17); k.dans(1.0, 1.32, v * .3, 0, 1, () => k.tore('os', '#d9c9a4', .2, .055, 0, 0, 0, { arc: TAU * .8, ry: PI / 2, rz: .5, n: 14 })); } });
}
