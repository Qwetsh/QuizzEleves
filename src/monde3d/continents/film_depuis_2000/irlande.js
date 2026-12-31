/* L'ÎLE IRLANDAISE DES « BANSHEES D'INISHERIN » : la chaumière blanchie à la chaux, porte rouge et toit de chaume, entourée de murets de pierres sèches ; assis sur un banc, le violoneux bourru
   joue sans un regard pour son ancien ami, qui passe et repasse le long du muret, suivi pas à pas par sa minuscule ânesse. Quelques moutons broutent ; en haut de la colline, la vieille en noir veille, appuyée sur sa canne.
   Repère : le milieu de la cour, le chemin vers +z. */
import { PI, sin, cos, bx, barre, perle, equipier, acteur, marcheur, notes, canne, BLANC, NOIRS } from './communs.js';
export const CHEMINEE = [-1.05, 1.55, -.95];
const mouton = (k, x, z, a) => k.dans(x, 0, z, a, 1, () => { for (let i = 0; i < 5; i++) k.boule('lisse', '#f4f0e4', .12, -.08 + i * .04, .2 + .03 * (i % 2), (i - 2) * .05, { n: 8 }); k.boule('lisse', NOIRS, .07, 0, .25, .18, { n: 8, sz: 1.3 }); for (const [a2, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) barre(k, 'lisse', NOIRS, [a2 * .06, .12, b * .08], [a2 * .06, 0, b * .08], .03); });
const anesse = q => { q.boule('lisse', '#8a8278', .1, 0, .2, 0, { n: 10, sz: 1.5 }); q.boule('lisse', '#8a8278', .06, 0, .3, .16, { n: 8, sz: 1.5 }); q.boule('lisse', '#e8e0d4', .035, 0, .28, .23, { n: 6 }); for (const v of [-1, 1]) q.cone('lisse', '#6a6258', .02, .08, 4, v * .03, .36, .13, { rz: -v * .3 }); barre(q, 'lisse', '#3a3430', [0, .27, .08], [0, .3, -.02], .04); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) barre(q, 'lisse', '#6a6258', [a * .05, .14, b * .09], [a * .05, 0, b * .09], .03); };
export function irlande(k, T) {
  const n = T.ici(k);
  /* la chaumière : murs blancs épais, toit de chaume, cheminée de pierre, porte rouge, petites fenêtres */
  k.boite('platre', '#f6f4ee', 1.7, .68, .8, -.35, 0, -1.0); k.prisme('bois', '#c9a45a', 1.0, .55, 1.9, -.35, .66, -1.0, PI / 2); bx(k, 'lisse', '#b89048', 1.9, .06, .12, -.35, 1.18, -1.0);
  k.boite('platre', '#d8d2c6', .22, .95, .3, -1.05, .66, -.95); bx(k, 'lisse', '#c8302c', .24, .45, .03, .05, 0, -.6); for (const x of [-.65, .45]) { bx(k, 'lisse', '#2a3a5a', .2, .2, .03, x, .3, -.59); bx(k, 'lisse', '#f6f4ee', .24, .03, .05, x, .29, -.58); }
  /* les murets de pierres sèches */
  const muret = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.round(L / .14), ry = Math.atan2(a[1] - b[1], b[0] - a[0]); for (let i = 0; i <= N; i++) for (let j = 0; j < 3; j++) { const u = (i + (j % 2) * .5) / N; if (u > 1) continue; bx(k, 'roche', ['#9a988e', '#7e7c74', '#8a887e'][(i + j) % 3], .13 + .03 * ((i * 7 + j) % 3), .09, .15, a[0] + (b[0] - a[0]) * u, j * .085, a[1] + (b[1] - a[1]) * u, ry + .15 * sin(i * 3.1 + j), .08 * sin(i * 1.7 + j * 2), .1 * sin(i * 2.3 + j)); } };
  muret([-2.0, .25], [-.5, .25]); muret([.5, .25], [2.1, .25]); muret([-2.0, .25], [-2.2, -1.6]); muret([2.1, .25], [2.3, -1.5]); muret([.8, -.4], [2.1, -.4]);
  /* le violoneux sur son banc, les notes qui montent */
  bx(k, 'bois', '#7a5a3a', .7, .05, .22, .75, .28, -.4); for (const x of [.5, 1.0]) bx(k, 'bois', '#5a4028', .05, .28, .2, x, 0, -.4);
  const c = acteur(T, n, { x: .75, y: .02, z: -.35, ry: -.3, s: .82 }, { assis: true, haut: '#5a5a62', veste: '#3a3a40', bas: '#4a4a50', p: 2, ch: 6, coupe: 'court', g: [[-.12, .6, .2], [-.02, .7, .28]], plus: (q, a) => { perle(q, 'lisse', '#c8c4bc', .1, 0, a.T - .08, .06, { sy: 1.2, sz: .7 }); q.pousse(-.02, .72, .2, .5, 1, -.4); q.boule('lisse', '#8a4a20', .07, 0, 0, 0, { sx: .5, sy: 1.6, n: 8 }); barre(q, 'lisse', '#2a1a10', [0, .1, 0], [0, .2, 0], .02); q.tire(); } }, 'd');
  notes(T, n, [[.6, 1.1, -.2], [.85, 1.15, -.25], [1.05, 1.05, -.3]], { c: '#2a2a32', haut: .9, duree: 3.4 });
  /* l'ami qu'on ignore, et sa petite ânesse qui le suit partout */
  const p = marcheur(T, n, { x: 0, y: 0, z: .65, s: .82 }, { haut: '#e8dcc0', veste: '#6a5a40', bas: '#4a4030', p: 2, ch: 1, coupe: 'court' }), an = T.piece(n, anesse, { z: .65, s: 1.1 });
  /* les moutons, la vieille en noir sur la colline */
  for (const [x, z, a] of [[-1.5, 1.2, .5], [1.4, 1.3, -.4], [1.8, -1.0, 2.2], [-1.6, -.2, 1.4]]) mouton(k, x, z, a);
  equipier(k, 1.6, 0, -2.0, -.4, { robe: true, haut: NOIRS, bas: NOIRS, p: 2, ch: 6, coupe: 'aucun', d: [[.16, .45, .12], [.2, .32, .2]], plus: (q, a) => { q.dome('tissu', NOIRS, .15, 0, a.T - .03, -.02, { n: 10, sy: 1.15 }); canne(q, a.md, .4, '#5a3a20'); } });
  T.anime(t => {
    const u = t * .3 % 2, a = u < 1 ? u : 2 - u, e = a * a * (3 - 2 * a), x = -1.6 + 3.4 * e, d = u < 1 ? 1 : -1; p.corps.position.x = x; p.corps.rotation.y = d * PI / 2; p.marche(t * 6.5, .55);
    an.position.x = x - d * .5; an.rotation.y = d * PI / 2; an.position.y = .015 * Math.abs(sin(t * 13)); c.d.rotation.set(-1.3 + .25 * sin(t * 7), .5 + .35 * sin(t * 3.5), .3);
  });
}
