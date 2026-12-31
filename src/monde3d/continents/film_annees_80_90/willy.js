/* LA JETÉE DE L'ORQUE : une digue de gros rochers avance dans la baie, avec son petit phare rouge et blanc. Au bout, le garçon lève les bras, et l'orque à l'aileron tombant jaillit de l'eau,
   passe en arc par-dessus sa tête et replonge de l'autre côté dans une gerbe d'écume : elle est libre. Repère : le milieu du lac, au niveau de l'eau. */
import { PI, sin, cos, bx, barre, perle, acteur, phase, hasard, caillou } from './communs.js';
const ORQUE = '#16141c', BLANC = '#f4f4f8';
function orque(q) { /* le nez vers +x, 2 de long */
  q.boule('lisse', ORQUE, 1, 0, 0, 0, { n: 16, sy: .34, sz: .3 }); q.boule('lisse', BLANC, .8, .15, -.1, 0, { n: 14, sy: .24, sz: .24 }); q.boule('lisse', ORQUE, .55, .55, .04, 0, { n: 12, sy: .26, sz: .27 }); for (const v of [-1, 1]) { q.boule('lisse', BLANC, .17, .62, .1, v * .2, { n: 8, sy: .4, sz: .25 }); perle(q, 'lisse', '#0a0a10', .025, .78, .02, v * .2); q.boule('lisse', ORQUE, .26, .3, -.2, v * .3, { n: 8, sx: 1.2, sy: .16, sz: .7, rx: v * .4 }); }
  q.plaque('lisse', ORQUE, [[-.3, 0], [.25, 0], [-.05, .35], [-.45, .62], [-.55, .58]], .07, -.05, .26, 0, { rx: .55 }); q.boule('lisse', '#9a9aa8', .2, -.05, .2, 0, { n: 8, sx: 1.2, sy: .3, sz: .3 });
  q.boule('lisse', ORQUE, .35, -.8, .02, 0, { n: 10, sy: .2, sz: .18 }); q.plaque('lisse', ORQUE, [[0, 0], [-.3, .38], [-.18, .1], [-.18, -.1], [-.3, -.38]], .05, -1.05, .02, 0, { rx: PI / 2 });
}
export function willy(k, T) {
  const r = hasard(29), n = T.ici(k);
  /* la digue, le phare */
  for (let i = 0; i < 15; i++) { const t = i / 14, x = .15 + .1 * sin(t * 5) + r(-.25, .25), z = -2.45 + 2.05 * t; caillou(k, 'roche', i % 3 ? '#8c8898' : '#a09cac', r(.38, .55), x, r(-.05, .12), z, i, { sy: .7 }); } caillou(k, 'roche', '#a8a4b2', .5, .1, .12, -.42, 3, { sy: .55 });
  k.dans(.45, .25, -2.35, 0, 1, () => { k.cyl('lisse', '#f4f0e8', .24, .3, 1.3, 14, 0, 0, 0); for (const y of [.15, .65]) k.cyl('lisse', '#e0302a', .27, .29, .25, 14, 0, y, 0); k.cyl('lisse', '#2a2a36', .2, .2, .25, 10, 0, 1.3, 0); k.boule('lumineux', '#fff2b0', .15, 0, 1.43, 0, { n: 10 }); k.cone('lisse', '#e0302a', .26, .26, 10, 0, 1.55, 0); bx(k, 'metal', '#3a3842', .64, .03, .64, 0, 1.28, 0); });
  /* le garçon au bout de la digue, bras levés */
  const G = acteur(T, n, { x: .1, y: .28, z: -.42, ry: .25, s: .92 }, { haut: '#d83a3a', veste: '#2a62b8', bas: '#3a4a7a', p: 2, ch: 1 }, 'gd');
  T.anime(t => { const w = sin(t * 3); G.g.rotation.set(-.3, 0, -2.5 - .2 * w); G.d.rotation.set(-.3, 0, 2.5 + .2 * w); });
  /* l'orque et ses deux gerbes d'écume */
  const O = T.piece(n, orque, { s: 1.05 }), gerbe = () => T.piece(n, q => { for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; q.cone('lisse', BLANC, .07, .5 + .3 * (i % 3), 5, cos(a) * .3, 0, sin(a) * .3, { rz: -cos(a) * .5, rx: sin(a) * .5 }); } q.tore('lisse', '#e0f0ff', .38, .06, 0, .02, 0, { rx: PI / 2, n: 16 }); for (let i = 0; i < 8; i++) perle(q, 'lisse', BLANC, .06, cos(i * .8) * .25, .55 + .2 * (i % 3), sin(i * .8) * .25); }), S = [gerbe(), gerbe()];
  T.anime(t => { const u = phase(t, 9), j = (u - .22) / .36; if (j > 0 && j < 1) { const x = -2.4 + 4.8 * j, y = -.55 + 3.0 * sin(PI * j), dy = 3.0 * PI * cos(PI * j) / 4.8; O.position.set(x, y, -.42); O.rotation.set(0, 0, Math.atan(dy)); O.scale.setScalar(1.05); } else { const w = u < .22 ? u / .22 : (u - .58) / .42; O.position.set(u < .22 ? -2.4 - .4 * (1 - w) : 2.4 + .4 * w, -.9, -.42); O.rotation.set(0, 0, 0); O.scale.setScalar(.001); }
    S.forEach((s, i) => { const a = (u - (i ? .58 : .22)) / .1; s.position.set(i ? 2.45 : -2.45, -.12, -.42); s.scale.set(a > 0 && a < 1 ? .6 + .6 * a : .001, a > 0 && a < 1 ? sin(PI * a) * 1.3 + .001 : .001, a > 0 && a < 1 ? .6 + .6 * a : .001); }); });
}
