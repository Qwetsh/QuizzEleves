/* PHONE GAME : une cabine téléphonique d'angle, chrome et vitres, son lanterneau bleu allumé. L'homme coincé dedans, combiné à l'oreille, n'ose plus bouger : le point rouge d'un viseur se promène sur sa chemise.
   Repère : le pied de la cabine, face à +z. */
import { PI, sin, cos, bx, barre, perle, lum, acteur, CHROME } from './communs.js';
export function cabine(k, T) {
  bx(k, 'metal', '#9a9eaa', .9, .06, .9, 0, 0, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(k, 'metal', CHROME, .06, 2.0, .06, a * .42, 0, b * .42); bx(k, 'metal', '#5a6aa8', .92, .25, .92, 0, 1.95, 0); lum(k, 1.5, q => { for (const r of [0, PI / 2, PI, -PI / 2]) bx(q, 'lumineux', '#9ad0ff', .7, .14, .02, sin(r) * .465, 2.0, cos(r) * .465, r); });
  for (const r of [0, PI / 2, -PI / 2]) k.dans(0, 0, 0, r, 1, () => { bx(k, 'verre', '#cfe6ff', .8, 1.75, .02, 0, .1, -.42); bx(k, 'metal', CHROME, .84, .05, .04, 0, .95, -.42); });
  bx(k, 'metal', '#2a2a32', .3, .4, .1, 0, 1.0, -.38); barre(k, 'metal', '#c8ccd6', [-.1, 1.15, -.33], [-.1, .9, -.33], .02);
  const R = T.ici(k), h = acteur(T, R, { z: .02, ry: .3 }, { haut: '#7a4a9a', veste: '#a8a8b8', bas: '#a8a8b8', p: 0, ch: 3, pieds: '#2a1e18' }, 'd'), p = T.piece(R, q => lum(q, 2.6, r => r.boule('lumineux', '#ff1020', .035, 0, 0, 0, { n: 8, sz: .3 })));
  T.piece(h.d, q => { bx(q, 'lisse', '#16151c', .05, .2, .06, .05, -.36, .1, 0, .3); }, {});
  T.anime(t => { h.d.rotation.set(-2.6, 0, -.55); p.position.set(.06 * sin(t * 1.3) + .03 * sin(t * 3.1), .58 + .08 * sin(t * .9), .02 + .14); h.corps.rotation.z = .02 * sin(t * 8); });
}
