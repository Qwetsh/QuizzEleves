/* HOTH, LA GROTTE DU WAMPA : une caverne de glace ouverte vers nous. Le héros y pend la tête en bas, les pieds pris dans la glace du plafond,
   et tend la main vers son sabre planté dans la neige, qui frétille puis vole jusqu'à lui ; au fond, le grand yéti blanc à cornes grignote un gigot.
   À côté, le contrebandier en parka bleue passe sur sa monture, un grand lézard des neiges à cornes recourbées. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, luke, han, sabre, phase, BLEU, NEIGE, GLACE } from './communs.js';
export function grotte(k, T) {
  /* le mur de glace bleue au fond, l'auvent qui en dépasse, ses stalactites ; un bloc de glace pend au bord */
  for (let i = 0; i < 7; i++) { const a = PI + .15 + i * .47, r = .78 + .12 * (i % 2); k.roc('cristal', i % 2 ? '#bfe4f6' : '#93c8e6', r, 1.95 * cos(a), r * .75, -.95 + 1.2 * sin(a), i + 1, { sy: 1.55 }); }
  const V = [0, 2.15, -1.35, 2.05, .42, .95], dessous = (x, z) => V[1] - V[4] * Math.sqrt(Math.max(0, 1 - (x / V[3]) ** 2 - ((z - V[2]) / V[5]) ** 2));
  k.boule('cristal', '#a8d6ee', 1, V[0], V[1], V[2], { sx: V[3], sy: V[4], sz: V[5], n: 20 }); k.boule('neige', NEIGE, 1, V[0], V[1] + .1, V[2] - .05, { sx: V[3] * .96, sy: V[4] * .85, sz: V[5] * .96, n: 18 }); k.boule('cristal', GLACE, .3, -.1, 1.9, -.47, { sx: 1.1, sy: .8, n: 10 });
  for (let i = 0; i < 12; i++) { const x = -1.7 + i * .31, z = -.5 - .12 * (i % 2), h = .2 + .1 * (i % 4); if (Math.abs(x + .1) > .3) k.cone('cristal', GLACE, .045 + .02 * (i % 3), h, 5, x, dessous(x, z) - h + .04, z, { rx: PI }); }
  const o = T.ici(k);
  /* le héros pendu, pieds dans la glace */
  const l = acteur(T, o, { x: -.1, y: 1.68, z: -.47, rz: PI }, luke({ haut: '#d8cdb4', bas: '#8a8070', pieds: '#4a3a2a' }), 'd');
  const s = T.piece(o, q => sabre(q, BLEU, [0, 0, 0], [0, 1, 0], .62, 2.8), { x: -1.0, y: .05, z: .45 });
  /* le wampa : grand yéti blanc à cornes, un gigot à la main */
  const W = T.piece(o, q => { for (const v of [-1, 1]) q.cyl('lisse', '#f2f4f6', .17, .14, .6, 8, v * .2, 0, 0); q.boule('lisse', '#f2f4f6', .48, 0, 1.0, 0, { sx: .95, sy: 1.15, sz: .75, n: 14 }); q.boule('lisse', '#f2f4f6', .28, 0, 1.62, .08, { n: 12 }); q.boule('lisse', '#a3aab8', .17, 0, 1.56, .26, { n: 10, sy: .8, sz: .55 }); for (const v of [-1, 1]) { perle(q, 'lisse', '#ffd03a', .035, v * .07, 1.64, .3); q.dans(v * .26, 1.8, 0, 0, 1, () => q.tore('os', '#c9b48e', .17, .05, 0, 0, 0, { arc: PI * 1.2, ry: PI / 2 + v * .3, rz: v > 0 ? -.4 : 3.5, n: 12 })); } for (let i = 0; i < 3; i++) perle(q, 'lisse', '#fffaf0', .022, -.05 + i * .05, 1.48, .3); barre(q, 'lisse', '#f2f4f6', [-.42, 1.32, 0], [-.6, .55, .12], .2, 8); }, { x: 1.15, z: -.6, ry: -.75, s: .92 });
  const bras = T.piece(W, q => { barre(q, 'lisse', '#f2f4f6', [0, 0, 0], [.1, -.62, .1], .2, 8); q.boule('lisse', '#e8a0a0', .12, .1, -.74, .16, { sx: 1.6, n: 8 }); barre(q, 'lisse', '#f0e4c8', [.1, -.72, .1], [.1, -.92, .3], .05, 5); }, { x: .42, y: 1.32 });
  T.anime(t => { const u = phase(t, 7), m = Math.min(1, Math.max(0, (u - .55) / .2)), e = m * m * (3 - 2 * m), f = u < .55 ? .12 * sin(t * 18) * (u > .3 ? 1 : .2) : 0;
    s.position.set(-1.0 + e * .7, .05 + e * .6, .45 - e * .8); s.rotation.set(e * .9, 0, f + e * 2.4); s.scale.setScalar(u > .97 ? .001 : 1); l.d.rotation.set(-PI * .82 + .1 * sin(t * 2), 0, .35); l.corps.rotation.y = .12 * sin(t * .8);
    bras.rotation.x = -1.6 + .55 * Math.max(0, sin(t * 1.7)); W.rotation.z = .03 * sin(t * 1.7); });
}
/* La monture des neiges et son cavalier */
export function monture(k, T) {
  const o = T.ici(k), C = '#c4b598', CF = '#9a8a6e', corps = T.piece(o, q => {
    q.boule('lisse', C, .42, 0, 1.12, 0, { sx: 1.2, sy: .9, sz: .78, n: 14 }); barre(q, 'lisse', C, [.3, 1.3, 0], [.55, 1.75, 0], .26, 8); q.boule('lisse', C, .17, .62, 1.84, 0, { sx: 1.5, sy: .85, n: 10 }); q.boule('lisse', CF, .1, .82, 1.78, 0, { sx: 1.2, n: 8 });
    for (const v of [-1, 1]) { perle(q, 'lisse', '#1a1410', .03, .7, 1.9, v * .1); q.dans(.5, 1.92, v * .14, 0, 1, () => q.tore('os', '#e0d2b0', .1, .03, 0, 0, 0, { arc: PI * 1.5, ry: v * .4, rz: 1.2, n: 12 })); barre(q, 'lisse', C, [.2, 1.1, v * .2], [.35, .9, v * .25], .07, 6); }
    barre(q, 'lisse', C, [-.4, 1.0, 0], [-.95, .5, 0], .2, 8, .06); bx(q, 'tissu', '#8a3a2a', .5, .08, .62, -.05, 1.43, 0); }, { x: 0, y: 0, z: 0, ry: .25 });
  const pattes = [-1, 1].map(v => T.piece(corps, q => { q.boule('lisse', C, .2, 0, 0, 0, { sy: 1.2, n: 10 }); barre(q, 'lisse', CF, [.02, -.1, 0], [-.12, -.62, 0], .11, 6); barre(q, 'lisse', CF, [-.12, -.62, 0], [.04, -.96, 0], .08, 6); for (const w of [-1, 0, 1]) bx(q, 'lisse', '#5a5048', .16, .04, .05, .1, -1.0, w * .05, w * .4); }, { x: -.05, y: 1.0, z: v * .26 }));
  const c = acteur(T, corps, { x: -.05, y: 1.26, z: 0, ry: PI / 2 }, han({ haut: '#3e4f74', bas: '#5a4a3a', assis: true, encore: (q, a) => { q.tore('tissu', '#8a6a48', .14, .05, 0, a.T, -.01, { rx: PI / 2 + .3, n: 14 }); } }), 'g'); c.g.rotation.set(-1.2, 0, 0);
  T.anime(t => { const w = t * 3.2; corps.position.y = .05 * Math.abs(sin(w)); corps.rotation.z = .05 * sin(w); pattes.forEach((p, i) => p.rotation.z = .4 * sin(w + i * PI)); });
}
