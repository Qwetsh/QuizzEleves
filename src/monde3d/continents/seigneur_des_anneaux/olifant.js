/* L'OLIFANT : l'éléphant de guerre géant à quatre défenses, une tour de bois rouge sur le dos pleine d'archers du Sud ; il se balance, agite la trompe et les oreilles.
   L'elfe blond, lui, est monté sur sa tête et vise d'en haut, comme pour un tour d'adresse. Repère : entre les pattes, la tête vers +x. */
import { PI, sin, bx, barre, perle, acteur, HEROS } from './communs.js';
const GR = '#7d7470', GR2 = '#5e5652', IV = '#efe6cc';
export function olifant(T, R) {
  const C = T.piece(R, q => {
    q.boule('lisse', GR, 1.05, 0, 2.15, 0, { n: 16, sx: 1.45, sy: .95, sz: .95 }); for (const [x, z] of [[.8, .5], [.8, -.5], [-.85, .5], [-.85, -.5]]) { barre(q, 'lisse', GR, [x, 1.7, z], [x, .05, z], .46, 9, .4); q.cyl('lisse', GR2, .42, .45, .12, 10, x, 0, z); }
    q.boule('lisse', GR, .62, 1.55, 2.45, 0, { n: 14, sy: 1.05 }); for (const v of [-1, 1]) { q.tube('lisse', IV, [[1.75, 2.05, v * .3], [2.3, 1.7, v * .45], [2.7, 2.0, v * .55], [2.75, 2.5, v * .5]], .09, 12, 6); q.tube('lisse', IV, [[1.7, 2.1, v * .18], [2.0, 1.6, v * .25], [2.2, 1.65, v * .3]], .05, 8, 5); perle(q, 'lisse', '#1a1414', .05, 1.95, 2.6, v * .4); }
    q.tube('lisse', GR2, [[-1.4, 2.4, 0], [-1.7, 2.0, 0], [-1.75, 1.4, .05]], .05, 8, 5);
    /* la tour sur le dos */
    bx(q, 'tissu', '#b8322a', 1.7, .1, 1.6, 0, 3.0, 0); for (const v of [-1, 1]) bx(q, 'tissu', '#d8a03a', 1.7, .5, .04, 0, 2.55, v * .9); bx(q, 'planches', '#8a4a2a', 1.3, .7, 1.2, 0, 3.1, 0); for (const [x, z] of [[.6, .55], [-.6, .55], [.6, -.55], [-.6, -.55]]) barre(q, 'bois', '#6a3a22', [x, 3.8, z], [x, 4.85, z], .05); bx(q, 'tissu', '#c8282c', 1.45, .08, 1.35, 0, 4.85, 0); q.cone('tissu', '#c8282c', .95, .4, 4, 0, 4.93, 0, { ry: PI / 4 }); barre(q, 'bois', '#6a3a22', [0, 5.25, 0], [0, 5.85, 0], .03); q.plaque('tissu', '#e8c02a', [[0, 0], [.5, -.1], [0, -.3]], .01, 0, 5.8, 0);
  }), O = [-1, 1].map(v => T.piece(C, q => q.plaque('lisse', GR2, [[0, .55], [.55, .5], [.75, 0], [.55, -.6], [0, -.55]].map(([a, b]) => [-a, b]), .05, 0, 0, 0, { ry: v * PI / 2 }), { x: 1.3, y: 2.55, z: v * .58 })), Tr = [];
  let p = T.piece(C, () => {}, { x: 2.0, y: 2.3 }); for (let i = 0; i < 6; i++) { const r = .3 - i * .04; p = T.piece(p, q => barre(q, 'lisse', GR, [0, 0, 0], [.08, -.32, 0], r, 8, r * .85), { x: i ? .08 : 0, y: i ? -.32 : 0 }); Tr.push(p); }
  const H = [[.4, .3], [-.4, -.3], [-.35, .35]].map(([x, z], i) => acteur(T, C, { x, y: 3.8, z, ry: z > 0 ? 0 : PI, s: .85 }, { haut: ['#c8282c', '#2a2a5a', '#d8a03a'][i], bas: '#3a2a22', peau: '#8a5a40', coiffe: null, coupe: 'court', chev: '#1a1414', plus: (q, { T }) => q.boule('tissu', '#e8d8b8', .15, 0, T + .06, 0, { n: 9, sy: .7 }) }, 'gd'));
  const L = acteur(T, C, { x: 1.75, y: 3.0, z: 0, ry: PI / 2, s: HEROS.legolas[0] }, HEROS.legolas[1], 'gd'); L.g.rotation.set(-PI / 2, 0, -.2); L.d.rotation.set(-PI / 2, 0, .5);
  T.anime(t => { const b = sin(t * .9); C.rotation.z = .03 * b; C.rotation.x = .03 * sin(t * .45); C.position.y = .05 * Math.abs(b); O.forEach((o, i) => { o.rotation.y = (i ? -1 : 1) * (.25 + .25 * sin(t * 2.2)); }); Tr.forEach((s, i) => { s.rotation.z = -.15 - .12 * sin(t * 1.1 - i * .5); s.rotation.x = .1 * sin(t * .8 - i * .4); }); H.forEach((h, i) => { h.d.rotation.x = -2.3 + .3 * sin(t * 2 + i); h.g.rotation.x = -1.6 + .2 * sin(t * 2 + i); }); });
  return C;
}
