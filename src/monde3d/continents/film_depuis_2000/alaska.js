/* L'ALASKA D'« INTO THE WILD » : au milieu de la neige, le vieux bus vert et blanc où le voyageur s'est installé, son tuyau de poêle qui fume et son numéro peint sur le flanc.
   Le jeune homme au sac à dos lève les bras au ciel sur un rocher ; un élan broute à côté. Repère : le milieu du bus, son flanc vers +z. */
import { PI, sin, abs, bx, barre, perle, equipier, bonnet, chiffres, lon, hor, NEIGE, VITRE, NOIRS, BLANC } from './communs.js';
const VB = '#3f7d52', VBF = '#2c5a3c', CREME = '#efe9d2', BRUN = '#5a3a26';
export const FUMEE = [-.55, 1.95, -.12];
export function alaska(k, T) {
  const n = T.ici(k);
  /* le bus : caisse verte, haut crème, toit bombé, capot arrondi, roues enfoncées dans la neige */
  k.boite('lisse', VB, 2.1, .46, .92, -.15, .28, 0); k.boite('lisse', CREME, 2.1, .44, .92, -.15, .72, 0); lon(k, 'lisse', CREME, .46, 2.1, -.15, 1.16, 0, 18, .46, { sx: .42 }); bx(k, 'lisse', VBF, 2.13, .05, .94, -.15, .7, 0);
  for (let i = 0; i < 6; i++) for (const v of [-1, 1]) bx(k, 'lisse', i === 3 && v > 0 ? '#9a7a52' : VITRE, .24, .25, .02, -1.0 + i * .3, .8, v * .465); bx(k, 'lisse', VITRE, .02, .3, .7, .91, .78, 0); bx(k, 'lisse', VITRE, .02, .28, .7, -1.21, .8, 0); bx(k, 'lisse', VBF, .3, .62, .02, .7, .3, .465);
  k.boite('lisse', VB, .52, .4, .7, 1.16, .3, 0); lon(k, 'lisse', VB, .33, .52, 1.16, .7, 0, 14, .33, { sx: .45 }); bx(k, 'metal', '#c9c4b4', .04, .32, .42, 1.43, .32, 0); for (const v of [-1, 1]) { perle(k, 'lisse', '#fff3c4', .07, 1.42, .62, v * .26); k.boule('lisse', VBF, .23, 1.06, .32, v * .38, { n: 10, sy: .9, sz: .55 }); }
  for (const x of [-.95, 1.05]) for (const v of [-1, 1]) { hor(k, 'lisse', NOIRS, .21, .13, x, .2, v * .45, 14); k.dome('lisse', NEIGE, .3, x, -.02, v * .5, { n: 10, sy: .75 }); }
  chiffres(k, 'lisse', BLANC, '142', -.72, .36, .466, .22); k.boule('lisse', NEIGE, .46, -.25, 1.24, 0, { n: 14, sx: 2.05, sy: .3, sz: .9 }); k.dome('lisse', NEIGE, .5, .2, -.05, .75, { n: 12, sx: 2.4, sy: .35 });
  barre(k, 'metal', '#3a3a42', [-.55, 1.2, -.12], [-.55, 1.92, -.12], .08, 8); k.cyl('metal', '#3a3a42', .09, .07, .05, 8, -.55, 1.9, -.12);
  /* le voyageur sur son rocher, bras levés, sac sur le dos ; il saute de joie */
  k.roc('roche', '#8f8f9c', .5, -1.75, .12, .85, 3, { sy: .7 }); k.dome('lisse', NEIGE, .42, -1.75, .38, .85, { n: 10, sy: .3 });
  const v = T.piece(n, q => equipier(q, 0, 0, 0, 0, { haut: '#d6432c', bas: '#3c4c7c', p: 2, ch: 1, g: 'leve', d: 'leve', pieds: '#4a3020', plus: (q2, a) => { bonnet(q2, a.T, '#2f4f8f', '#e8e0d0'); bx(q2, 'lisse', BRUN, .26, .34, .16, 0, .4, -.17); lon(q2, 'lisse', '#2f6a3a', .07, .28, 0, .8, -.21, 8); } }), { x: -1.75, y: .46, z: .85, ry: .4, s: .8 });
  /* l'élan, la tête qui plonge dans la neige et se relève */
  k.dans(2.1, 0, -.9, -1.9, .85, () => { k.boule('lisse', BRUN, .32, 0, .92, 0, { n: 12, sz: 1.7 }); k.boule('lisse', BRUN, .28, 0, 1.05, .3, { n: 10 }); for (const [x, z] of [[-.15, -.38], [.15, -.38], [-.15, .36], [.15, .36]]) barre(k, 'lisse', '#3a2a20', [x, .85, z], [x * 1.1, 0, z], .1, 6, .07); k.tube('lisse', BRUN, [[0, .95, -.5], [0, .82, -.62], [0, .7, -.6]], .05, 6, 5); });
  const t = T.piece(n, q => { barre(q, 'lisse', BRUN, [0, 0, 0], [0, -.1, .42], .24, 8, .14); q.boule('lisse', '#4a3020', .13, 0, -.16, .52, { n: 9, sz: 1.5, sy: .8 }); perle(q, 'lisse', NOIRS, .025, .1, -.02, .3); perle(q, 'lisse', NOIRS, .025, -.1, -.02, .3); for (const s of [-1, 1]) { barre(q, 'lisse', '#d8c49a', [s * .06, .08, .2], [s * .22, .16, .18], .04, 5); q.plaque('lisse', '#e2d2aa', [[0, 0], [.26, .06], [.34, .24], [.24, .2], [.18, .3], [.1, .18], [.02, .2]], .035, s * .2, .12, .18, { ry: s > 0 ? 0 : PI, rz: .2 }); } }, { x: 1.7, y: .95, z: -1.04, ry: -1.9, s: .85 });
  T.anime(tt => { v.position.y = .46 + .09 * abs(sin(tt * 2.6)); const u = .5 + .5 * sin(tt * .5); t.rotation.x = .9 * u * u; });
}
