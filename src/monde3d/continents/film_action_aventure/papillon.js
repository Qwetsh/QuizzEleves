/* LA FALAISE DU BAGNARD : au bout de l'île, sur le promontoire battu par le vent, le bagnard en chemise claire saute dans le vide… et retombe sur son radeau de sacs de noix de coco qui flotte dans le ciel.
   Son ami à lunettes rondes reste sur la falaise et agite la main ; un palmier penché, des papillons. Repère : celui de l'île ; on passe le sommet de la falaise et la direction du large. */
import { PI, sin, cos, bx, barre, perle, lum, equipier, acteur, phase, lisse, palme } from './communs.js';
const CHEMISE = '#e8dcc0', TOILE = '#a8855a';
function radeau(q) {
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? .22 + .08 * (i % 3) : 0; q.boule('tissu', i % 2 ? TOILE : '#9a7a4e', .2, cos(a) * r, .0, sin(a) * r * .8, { sy: .7, n: 9 }); }
  for (const v of [-1, 1]) q.tore('lisse', '#6a5032', .3, .015, 0, .05, v * .1, { rx: PI / 2, sx: 1.2 });
  q.pousse(0, .17, 0, .4, 1, -PI / 2); equipier(q, 0, -.5, 0, 0, { haut: CHEMISE, bas: '#8a8070', p: 0, ch: 6, coupe: 'court', g: 'leve', d: [[.2, .7, .05], [.3, .9, .1]], s: .85 }); q.tire();
}
export function papillon(k, T, S, N) {
  const n = T.noeud(); n.position.copy(S); n.rotation.y = Math.atan2(N.x, N.z);
  /* le palmier penché vers le large, quelques rochers ; l'ami à lunettes rondes qui fait au revoir */
  k.dans(S.x - N.x * .6 + N.z * .5, S.y - .08, S.z - N.z * .6 - N.x * .5, Math.atan2(N.x, N.z), 1, () => palme(k, 2.0, .9));
  for (const [a, b, s] of [[-.7, .3, .32], [.6, .1, .26], [.2, -.7, .3]]) k.roc('roche', '#8a7a6a', s, S.x + N.z * a + N.x * b, S.y - .1, S.z - N.x * a + N.z * b, a * 7, { sy: .6 });
  const D = acteur(T, n, { x: .55, z: -.35, ry: .3 }, { haut: '#d8d0b8', bas: '#8a8070', p: 3, ch: 5, coupe: 'court', g: 'bas', plus: (q, a) => { for (const v of [-1, 1]) q.tore('lisse', '#2a2420', .036, .008, v * .046, a.T + .012, .125, { n: 10 }); bx(q, 'lisse', '#2a2420', .02, .008, .008, 0, a.T + .012, .125); } }, 'd');
  /* le radeau qui flotte au large, sous le niveau de l'île ; le saut, et le bagnard qui s'y allonge */
  const R = T.piece(n, radeau, { y: -1.1, z: 3.6, s: 1.15 }), J = acteur(T, n, { s: .001 }, { haut: CHEMISE, bas: '#8a8070', p: 0, ch: 6, g: 'leve', d: 'leve' }).corps;
  T.anime(t => { D.d.rotation.z = 2.4 + .5 * sin(t * 6); D.d.rotation.x = -.3; R.position.y = -1.1 + .12 * sin(t * 1.1); R.rotation.z = .08 * sin(t * .8); R.rotation.x = .06 * sin(t * 1.3 + 1); R.position.x = .3 * sin(t * .2);
    const u = phase(t, 9), v = (u - .2) / .25; if (v < 0 || v > 1) { J.scale.setScalar(.001); return; } J.scale.setScalar(1); J.position.set(.3 * sin(t * .2) * v, -.9 * v + 3.2 * v * (1 - v), .1 + 3.5 * v); J.rotation.x = v * 1.2 * PI; });
}
