/* ENDOR, LA FÊTE DES EWOKS : autour d'un grand feu, le droïde doré trône sur une chaise à porteurs que promènent quatre petits oursons ;
   le contrebandier, ficelé à une broche, tourne au-dessus des braises ; des Ewoks tapent en rythme sur des casques blancs retournés.
   Plus loin, leur piège : deux troncs suspendus se balancent et écrasent la tête d'un bipode impérial. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, ewok, z6po, han, equipier, casqueSoldat, fumee, etincelles, phase, BLANC } from './communs.js';
export function fete(k, T) {
  const o = T.ici(k);
  /* le feu */
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.pousse(0, .08, 0, a, 1, 0, .25); k.cyl('bois', '#5a3a22', .07, .08, .7, 6, 0, -.05, .1, { rx: PI / 2 - .3 }); k.tire(); } for (let i = 0; i < 9; i++) k.roc('roche', '#5a5650', .14, cos(i * .7) * .62, .02, sin(i * .7) * .62, i);
  const fl = [0, 1, 2, 3, 4].map(i => T.piece(o, q => lum(q, 2.4, () => q.cone('lumineux', i % 2 ? '#ffb43a' : '#ff6a1a', .16 - i * .015, .55 - i * .05, 6, 0, 0, 0)), { x: .14 * cos(i * 2.5), y: .1, z: .14 * sin(i * 2.5) }));
  fumee(o, 0, .9, 0, { couleur: '#8a8078', taille: .45, monte: 2.4, n: 9, opacite: .25 }); etincelles(o, 0, .5, 0, { n: 14, couleur: '#ffc060', taille: .1, monte: 1.6, rayon: .3 });
  /* la broche : deux fourches, le contrebandier ficelé dessus */
  for (const v of [-1, 1]) { barre(k, 'bois', '#6a4a2c', [v * .95, 0, 0], [v * .95, 1.1, 0], .06); for (const w of [-1, 1]) barre(k, 'bois', '#6a4a2c', [v * .95, 1.05, 0], [v * .95, 1.3, w * .1], .04); }
  const B = T.piece(o, q => { barre(q, 'bois', '#7a5a34', [-1.15, 0, 0], [1.15, 0, 0], .06, 6); q.pousse(-.55, -.13, 0, 0, 1, PI / 2, -PI / 2); equipier(q, 0, 0, 0, 0, han({ g: 'leve', d: 'leve' })); q.tire(); for (const x of [-.45, -.05, .35]) q.tore('tissu', '#c9a86a', .16, .02, x, -.1, 0, { ry: PI / 2, n: 10 }); }, { y: 1.2 });
  /* la chaise à porteurs, en procession autour du feu */
  const tour = T.noeud(o); const chaise = T.piece(tour, q => { bx(q, 'planches', '#8a6a44', .5, .06, .7, 0, .48, 0); for (const v of [-1, 1]) barre(q, 'bois', '#6a4a2c', [v * .3, .5, -.8], [v * .3, .5, .8], .04); bx(q, 'bois', '#7a5a34', .5, .5, .06, 0, .54, .24); for (const v of [-1, 1]) q.cone('feuille', '#4a7a3a', .16, .3, 5, v * .2, 1.0, .25); equipier(q, 0, .54, 0, PI, z6po({ assis: true, g: 'leve', d: 'montre' })); }, { x: 1.7 });
  const porteurs = [[-.32, -.62], [.32, -.62], [-.32, .62], [.32, .62]].map(([x, z], i) => T.piece(tour, q => ewok(q, i + 1, { lance: false }), { x: 1.7 + x, z, ry: PI, s: .95 }));
  /* les tambours : des casques blancs retournés, deux baguettes */
  const tamb = [[-2.6, 1.5], [-2.8, -1.0], [2.6, 1.6]].map(([x, z], i) => { const ry = Math.atan2(-x, -z); k.dans(x + sin(ry) * .32, 0, z + cos(ry) * .32, ry, 1, () => { k.dome('lisse', BLANC, .17, 0, .17, 0, { rx: PI, n: 12 }); k.cyl('lisse', BLANC, .14, .1, .16, 10, 0, 0, 0); }); const e = T.piece(o, q => ewok(q, i + 2, { lance: false, bras: false }), { x, z, ry, s: .95 }); return [e, ...[-1, 1].map(v => T.piece(e, q => { barre(q, 'lisse', '#7a5a3c', [0, 0, 0], [0, -.13, .06], .05, 5); barre(q, 'bois', '#c9a86a', [0, -.13, .06], [0, -.08, .3], .025, 4); }, { x: v * .12, y: .34, z: .02 }))]; });
  const danse = [[-.6, 2.95], [1.0, -2.8], [-1.9, -2.3]].map(([x, z], i) => T.piece(o, q => ewok(q, i + 3), { x, z, ry: Math.atan2(-x, -z), s: .92 }));
  T.anime(t => { fl.forEach((f, i) => { f.scale.set(1, .75 + .35 * Math.abs(sin(t * 7 + i * 1.3)), 1); f.rotation.y = t * 2 + i; }); B.rotation.x = t * .7; tour.rotation.y = t * .28;
    chaise.position.y = .03 * Math.abs(sin(t * 5)); porteurs.forEach((p, i) => p.position.y = .05 * Math.abs(sin(t * 5 + i * PI / 2)));
    tamb.forEach(([e, g, d], i) => { e.position.y = .02 * Math.abs(sin(t * 6 + i)); g.rotation.x = -.6 * Math.max(0, sin(t * 9 + i)); d.rotation.x = -.6 * Math.max(0, sin(t * 9 + i + PI)); }); danse.forEach((d, i) => { d.position.y = .12 * Math.abs(sin(t * 4.5 + i)); d.rotation.z = .2 * sin(t * 2.2 + i); }); });
}
/* Le piège : portique de deux troncs, deux billots pendus, le bipode au milieu */
export function piege(k, T) {
  const o = T.ici(k), G = '#9096a2', GF = '#6a707c';
  for (const v of [-1, 1]) { k.tour('ecorce', '#7a4a30', [[.42, 0], [.3, .3], [.26, 3.4], [.2, 3.7]], 10, v * 2.1, 0, 0); for (let i = 0; i < 3; i++) k.cone('feuille', '#2f5a2c', .8 - i * .18, .8, 8, v * 2.1, 3.0 + i * .4, 0); } barre(k, 'ecorce', '#6a4028', [-2.2, 3.2, 0], [2.2, 3.2, 0], .16, 8);
  const at = T.piece(o, q => { for (const v of [-1, 1]) { barre(q, 'lisse', GF, [v * .2, 1.25, 0], [v * .24, .7, .25], .13, 6); barre(q, 'lisse', G, [v * .24, .7, .25], [v * .22, .14, -.08], .1, 6); bx(q, 'lisse', GF, .22, .08, .44, v * .22, 0, .05); } bx(q, 'lisse', GF, .5, .2, .3, 0, 1.2, 0); }, {});
  const tete = T.piece(o, q => { q.plaque('lisse', G, [[-.38, -.3], [.38, -.3], [.42, .3], [.34, .42], [-.34, .42], [-.42, .3]], .6, 0, .2, .0, { rx: -PI / 2 }); bx(q, 'lisse', '#1c1e24', .5, .05, .03, 0, .36, .31); for (const v of [-1, 1]) { barre(q, 'lisse', GF, [v * .44, .28, .1], [v * .44, .28, .5], .07, 6); barre(q, 'lisse', '#4a4e58', [v * .1, .2, .3], [v * .1, .18, .6], .04, 5); } }, { y: 1.5 });
  const billes = [-1, 1].map(v => { const p = T.piece(o, q => { barre(q, 'lisse', '#a8946a', [0, 0, 0], [0, -1.2, 0], .025, 4); q.cyl('ecorce', '#6a4028', .2, .2, 1.1, 10, 0, -1.95, 0, { rx: PI / 2 }); }, { x: v * .62, y: 3.2 }); return [v, p]; });
  T.anime(t => { const u = phase(t, 4.5), choc = u > .32 && u < .52, a = u < .32 ? .75 * (1 - (u / .32) ** 2) : choc ? 0 : .75 * Math.sin(Math.min(1, (u - .52) / .48) * PI / 2);
    billes.forEach(([v, p]) => p.rotation.z = v * a); const s = choc ? Math.max(0, 1 - (u - .32) / .2) : 0; tete.position.y = 1.5 - .12 * s; tete.scale.set(1, 1 - .25 * s, 1 + .1 * s); tete.rotation.z = .12 * s * sin(t * 40); at.rotation.z = .05 * s * sin(t * 30); });
}
