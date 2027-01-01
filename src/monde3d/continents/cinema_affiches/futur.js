/* LA VOITURE QUI REMONTE LE TEMPS : elle sort de l'affiche collée par terre, la voiture d'acier aux portes en ailes de mouette ; elle file, laisse deux traînées de feu, et disparaît dans un éclair bleu,
   sous l'œil du jeune homme au gilet rouge qui regarde sa montre et du savant aux cheveux blancs en blouse. Un gamin passe en planche volante rose. Puis tout recommence. Repère : le milieu de la piste, le haut de l'affiche vers -z. */
import { PI, sin, cos, bx, barre, perle, lum, acteur, parTerre, etoiles } from './communs.js';
const A0 = [-1.7, .7], A1 = [2.3, -.5], N = 20, CYCLE = 8;
/* La voiture, nez vers +z, 1,7 de long ; portes = [gauche, droite] à part */
function voiture(q) {
  const S = '#c8ccd3'; q.plaque('metal', S, [[-.9, .12], [-.9, .3], [-.42, .36], [-.12, .47], [.22, .47], [.5, .3], [.9, .22], [.92, .12]].map(([z, y]) => [-z, y]), .8, 0, 0, 0, { ry: PI / 2 }); bx(q, 'lisse', '#26262c', .8, .07, 1.72, 0, .09, 0); for (const v of [-1, 1]) { bx(q, 'lisse', '#1c1c24', .02, .1, .5, v * .4, .33, .05); for (const z of [-.56, .56]) q.cyl('lisse', '#141418', .15, .15, .12, 12, v * .37, .15 - .06, z, { rz: PI / 2 }); }
  lum(q, 2, r => { for (const v of [-1, 1]) { bx(r, 'lumineux', '#fff6d8', .16, .05, .02, v * .26, .28, .87); bx(r, 'lumineux', '#ff3020', .2, .05, .02, v * .25, .3, -.87); barre(r, 'lumineux', '#7fd8ff', [v * .4, .2, -.7], [v * .4, .2, .5], .025); } }); for (let i = 0; i < 5; i++) bx(q, 'lisse', '#2a2a30', .6, .02, .05, 0, .45 - i * .018, -.46 - i * .08);
  q.cyl('metal', '#e0e0e4', .09, .1, .16, 10, 0, .36, -.75); q.cyl('lisse', '#2a2a30', .04, .04, .08, 8, 0, .5, -.75); for (const v of [-1, 1]) { q.tore('metal', '#b08a3a', .07, .018, v * .3, .36, -.82, { ry: PI / 2, n: 10 }); barre(q, 'metal', '#8a8a96', [v * .3, .33, -.88], [v * .3, .5, -.92], .03, 5); }
}
const porte = v => q => { q.plaque('metal', '#c8ccd3', [[0, -.26], [v * .36, -.24], [v * .36, .22], [0, .3]], .025, 0, 0, 0, { rx: -PI / 2 }); q.plaque('lisse', '#1c1c24', [[v * .06, -.12], [v * .3, -.1], [v * .3, .14], [v * .06, .2]], .01, 0, .016, 0, { rx: -PI / 2 }); };
export function futur(k, T, A) {
  const n = T.ici(k), dx = A1[0] - A0[0], dz = A1[1] - A0[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, cap = Math.atan2(dx, dz);
  k.dans(A0[0] - .85, 0, A0[1] - .2, 0, 1, () => parTerre(k, 2.0, 2.8, a => { a.fond('#15123a'); etoiles(a, 10, .55); a.rect('#3a2a5a', 0, 0, 1, .42).poly('#ff7a1a', [[.18, 0], [.27, 0], [.47, .42], [.45, .42]]).poly('#ff7a1a', [[.73, 0], [.82, 0], [.55, .42], [.53, .42]]).poly('#ffd23a', [[.21, 0], [.24, 0], [.462, .42], [.455, .42]]).poly('#ffd23a', [[.76, 0], [.79, 0], [.545, .42], [.538, .42]]);
    a.poly('#b8bcc6', [[.3, .12], [.7, .12], [.72, .2], [.62, .27], [.4, .27], [.28, .2]]).poly('#d8dce4', [[.4, .27], [.5, .27], [.36, .44], [.3, .4]]).rect('#1a1a22', .3, .1, .7, .13).rond('#d8302a', .62, .44, .035, 10, 1.6).rect('#3a5a9a', .6, .3, .64, .4).rond('#e8b48c', .62, .5, .022, 10).rond('#5a3a22', .62, .515, .022, 10); }));
  /* la voiture, ses portes, l'éclair */
  const c = T.piece(n, voiture, { s: 1.35 }), P = [-1, 1].map(v => T.piece(c, porte(v), { x: v * .18, y: .47, z: .05 })), F = T.piece(n, q => lum(q, 2.4, r => { r.boule('lumineux', '#bfe8ff', .5, 0, 0, 0, { n: 14 }); for (let i = 0; i < 6; i++) barre(r, 'lumineux', '#ffffff', [0, 0, 0], [cos(i * 1.05) * 1.1, sin(i * 2.2) * .6, sin(i * 1.05) * 1.1], .04); }));
  /* les deux traînées de feu : chaque flamme s'allume quand la voiture passe, brûle, puis s'éteint */
  const fl = [-1, 1].flatMap(v => Array.from({ length: N }, (_, i) => { const s = i / (N - 1), x = A0[0] + dx * s - uz * v * .33, z = A0[1] + dz * s + ux * v * .33; return [T.piece(n, q => lum(q, 2.2, r => { bx(r, 'lumineux', '#ff5a10', .11, .012, Math.hypot(dx, dz) / (N - 1) + .04, 0, 0, 0); r.boule('lumineux', i % 2 ? '#ff8a1a' : '#ff6a14', .09, 0, .15, 0, { n: 8, sy: 2.1 }); r.cone('lumineux', '#ff9a2a', .055, .2, 6, 0, .3, 0); r.boule('lumineux', '#ffe27a', .055, 0, .12, 0, { n: 6, sy: 1.7 }); }), { x, z, ry: cap }), s, i]; }));
  T.anime(t => { const u = t / CYCLE - Math.floor(t / CYCLE), s = Math.min(1, Math.max(0, (u - .15) / .55)), e = s * s * (3 - 2 * s), vis = u < .7, x = A0[0] + dx * e, z = A0[1] + dz * e;
    c.position.set(x, .02 + (vis ? 0 : -9), z); c.rotation.y = cap; c.scale.setScalar(vis ? 1.35 * Math.min(1, u * 25) : .001); const o = u < .15 ? 1 : Math.max(0, 1 - (u - .15) * 12); P[0].rotation.z = -1.15 * o + 1.3 * (1 - o); P[1].rotation.z = 1.15 * o - 1.3 * (1 - o);
    const f = u < .04 ? 1 - u / .04 : u > .7 && u < .76 ? 1 - Math.abs(u - .72) / .04 : 0; F.position.set(u > .5 ? A1[0] : A0[0], .4, u > .5 ? A1[1] : A0[1]); F.scale.setScalar(Math.max(.001, f * (u > .5 ? 1.3 : .8)));
    for (const [o2, s2, i] of fl) { const a = u > .15 && s >= s2 ? Math.min(1, (s - s2) * 9) * Math.min(1, Math.max(0, (.95 - u) * 6)) : 0; o2.scale.set(a, a * (.75 + .3 * sin(t * 13 + i * 1.7)), a); o2.visible = a > .01; } });
  A.push([A1[0], .6, A1[1], 1.2, '#7fd8ff', .4, 3]);
  /* le jeune homme au gilet rouge, montre au poignet ; le savant en blouse et sa télécommande */
  const m = acteur(T, n, { x: 1.7, z: 1.15, ry: -2.4 }, { haut: '#d42a26', veste: '#4a6fae', bas: '#3c5c90', pieds: '#f4f4f0', p: 2, ch: 1, g: [[.2, .6, .14], [.04, .8, .26]] }, 'd'); T.anime(t => { m.d.rotation.set(-.2 + .1 * sin(t), 0, .1); m.corps.rotation.y = -2.4 + .3 * sin(t * .4); });
  const d = acteur(T, n, { x: -1.5, z: 1.55, ry: 2.6 }, { haut: '#f4f4ee', veste: '#f4f4ee', bas: '#4a4a56', p: 2, coupe: 'aucun', plus: (q, a) => { for (let i = 0; i < 9; i++) perle(q, 'lisse', '#f6f6f6', .085, cos(i * .8) * .14, a.T + .04 + .05 * sin(i * 2.3), -.02 - .1 * Math.abs(sin(i * .8)) + .04 * (i % 2)); } }, 'd'); T.anime(t => { d.d.rotation.set(-1.3 + .15 * sin(t * 3), 0, -.2); });
  bx(k, 'lisse', '#2a2a30', .1, .14, .05, -1.47, .78, 1.92);
  /* la planche volante rose */
  const h = T.piece(n, q => { bx(q, 'lisse', '#ff4fa6', .26, .04, .9, 0, 0, 0); for (const v of [-1, 1]) bx(q, 'lisse', '#c8ff3a', .27, .045, .12, 0, 0, v * .4); lum(q, 1.4, r => r.cyl('lumineux', '#ff9ad8', .1, .1, .01, 10, 0, -.03, 0)); });
  acteur(T, h, { y: .04, ry: PI / 2 }, { haut: '#9aa0ac', bas: '#3a5a8a', p: 2, ch: 1, coiffe: 'casquette', cc: '#e8e8e8', g: 'hanche', d: [[.24, .66, .02], [.36, .74, .05]] });
  T.anime(t => { const a = t * .7; h.position.set(.6 + 1.5 * cos(a), .28 + .05 * sin(t * 3), 3.0 + .8 * sin(a)); h.rotation.set(0, -a, -.25); });
}
