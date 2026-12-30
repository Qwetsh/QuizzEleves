/* LE MAJOR SUR SA BOMBE : il a décoincé la trappe… et le voilà parti avec, à califourchon, chapeau tournoyant au bout du bras, comme au rodéo. Elle plane et rue sans jamais arriver nulle part. */
import { PI, sin, cos, barre, perle, ecuyer, stetson, CUIR } from './communs.js';
import { BOMBE } from './plan.js';
export function bombe(T) {
  const O = T.noeud(null), B = T.piece(O, q => {
    q.tour('lisse', '#7f8794', [[0, -1.5], [.2, -1.42], [.36, -1.1], [.43, -.6], [.44, .5], [.36, .95], [.22, 1.3], [.18, 1.42], [0, 1.42]], 28, 0, 0, 0, { rx: -PI / 2 }); for (const [z, c, w] of [[.86, '#c2352f', .12], [.62, '#e8b04a', .07], [-.62, '#e8b04a', .07]]) q.tore('lisse', c, z > .8 ? .4 : .438, w / 2, 0, 0, z, { n: 28 }); perle(q, 'lisse', '#c2352f', .1, 0, 0, 1.48);
    for (let i = 0; i < 4; i++) { q.pousse(0, 0, 0, 0, 1, 0, i * PI / 2 + PI / 4); q.plaque('lisse', '#c2352f', [[.85, .16], [1.05, .62], [1.62, .62], [1.5, .1]], .045, 0, 0, 0, { ry: PI / 2 }); q.tire(); } q.tore('lisse', '#5d6472', .6, .035, 0, 0, -1.42, { n: 26 }); for (const z of [-.25, .3]) q.tore('lisse', '#4a505e', .1, .03, 0, .46, z, { n: 12 });
    ecuyer(q, { haut: '#7d7f4a', veste: '#7d7f4a', bas: '#7d7f4a', p: 0, ch: 5, g: [[.2, .56, .14], [.06, .42, .24]], d: [[.05, .62, .02], [.05, .56, .02]], coupe: 'court', pieds: CUIR, plus: (k, { T: h }) => { k.tour('lisse', '#e8b04a', [[.05, 0], [.1, .03], [.075, .07]], 10, 0, h - .19, 0); k.boule('lisse', '#4a2a22', .035, 0, h - .06, .125, { n: 7 }); } }, .2);
  }, { s: 1.12, graine: 12 }), A = T.piece(B, q => { barre(q, 'lisse', '#7d7f4a', [0, 0, 0], [.03, .22, 0], .08, 6); barre(q, 'lisse', '#7d7f4a', [.03, .22, 0], [.02, .42, .03], .066, 6); perle(q, 'lisse', '#e8b48c', .045, .02, .45, .03); q.pousse(.02, .5, .03, 0, 1, .4, .3); stetson(q, -.05, '#f3ead6', '#5e3a2a', 1.05); q.tire(); }, { x: .13, y: .75, z: -.04 });
  T.anime(t => { const a = t * .33; O.position.set(BOMBE[0] + 1.5 * sin(a), BOMBE[1] + .45 * sin(a * 2 + 1), BOMBE[2] + .6 * cos(a)); O.rotation.set(.3 + .24 * sin(t * 1.7), .95 + .35 * sin(a), .12 * sin(t * 2.3)); A.rotation.set(.35 * cos(t * 5), 0, -.25 + .35 * sin(t * 5)); });
}
