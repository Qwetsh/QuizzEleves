/* LA BATMOBILE : la longue voiture noire luisante, sa turbine avant rougeoyante, sa bulle de cockpit et ses deux grands ailerons en ailes de chauve-souris ;
   la tuyère crache sa flamme orange. À côté, l'homme chauve-souris en cape, poings sur les hanches. Nez vers +x. */
import { PI, sin, bx, barre, perle, lum, acteur, batman, CHAUVESOURIS, NUITC, JAUNE } from './communs.js';
const CARR = '#22232c';
export function batmobile(k, T) {
  k.plaque('laque', CARR, [[-1.45, .16], [1.2, .16], [1.45, .26], [1.25, .4], [.45, .46], [-.1, .52], [-.8, .52], [-1.45, .44]], .92, 0, 0, 0); k.plaque('laque', CARR, [[-1.2, 0], [1.3, 0], [1.3, .1], [-1.2, .1]], .7, 0, .12, 0);
  /* la turbine, la bulle, les ailerons */
  k.cyl('metal', '#3a3c48', .22, .24, .5, 16, 1.06, .2, 0, { rz: PI / 2 }); lum(k, 2.6, q => { q.cyl('lumineux', '#ff6a1a', .17, .17, .02, 14, 1.32, .44, 0, { rz: PI / 2 }); q.cyl('lumineux', '#ffd04a', .08, .08, .03, 10, 1.33, .44, 0, { rz: PI / 2 }); });
  k.boule('lisse', '#1a2a3a', 1, -.35, .52, 0, { sx: .5, sy: .2, sz: .3, n: 14 });
  for (const v of [-1, 1]) { k.pousse(-1.0, .42, v * .38, 0, 1, v * .25); k.plaque('laque', CARR, [[-.5, 0], [.55, 0], [-.15, .25], [-.45, .62], [-.62, .5]], .05, 0, 0, 0); k.tire();
    for (const x of [-.85, .8]) { k.cyl('lisse', '#16161c', .22, .22, .16, 14, x, .14, v * .42, { rx: PI / 2 }); k.cyl('dore', JAUNE, .09, .09, .17, 10, x, .135, v * .425, { rx: PI / 2 }); } }
  lum(k, 2.8, q => { q.cone('lumineux', '#ff8a2a', .13, .45, 10, -1.68, .1, 0, { rz: PI / 2 }); q.cone('lumineux', '#ffe07a', .07, .28, 8, -1.58, .17, 0, { rz: PI / 2 }); }); k.cyl('metal', '#4a4c58', .14, .16, .2, 12, -1.5, .2, 0, { rz: PI / 2 });
  /* le chevalier noir, sa cape au vent */
  const n = T.ici(k), B = acteur(T, n, { x: .2, z: 1.0, ry: .25, s: 1.4 }, batman({ g: 'hanche', d: 'hanche', vent: .2 }));
  const F = T.piece(n, q => lum(q, 2.6, r => r.cone('lumineux', '#ffb04a', .1, .3, 8, 0, 0, 0, { rz: PI / 2 })), { x: -1.95, y: .38 });
  T.anime(t => { F.scale.set(.7 + .35 * Math.abs(sin(t * 17)), 1, 1); B.corps.rotation.y = .25 + .1 * sin(t * .6); });
}
