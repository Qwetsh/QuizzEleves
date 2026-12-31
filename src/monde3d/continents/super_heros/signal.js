/* LE SIGNAL : sur le toit du commissariat, le vieux commissaire moustachu allume le grand projecteur ; son faisceau monte jusqu'au plafond d'orage qui couvre Gotham, et la chauve-souris noire s'y dessine dans un disque jaune.
   commissariat() se pose au repère du toit ; nuages() dans le repère de l'île. Rend [départ, arrivée] du faisceau, dans le repère de l'île. */
import { THREE, PI, hasard, bx, barre, perle, lum, equipier, fenetres, CHAUVESOURIS, NUITC, BRIQUE, GOTHF } from './communs.js';
export const DISQUE = [-10.6, 8.7, -4.3];
/* Repère qui regarde de a vers b (son +y pointe vers b) */
const vise = (k, a, b) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); k.pousse(a[0], a[1], a[2], Math.atan2(d.x, d.z), 1, Math.acos(Math.max(-1, Math.min(1, d.y)))); };
export function commissariat(k, T, P) {
  const r = hasard(12); k.boite('brique', BRIQUE, 2.6, 2.3, 1.9, 0, 0, 0); bx(k, 'pierre', GOTHF, 2.7, .14, 2.0, 0, 2.3, 0); fenetres(k, r, 0, .96, 0, 2.2, .3, 1.7, { d: .7 }); fenetres(k, r, 1.31, 0, PI / 2, 1.6, .3, 1.7, { d: .6 });
  bx(k, 'lisse', '#3a5ab8', .7, .5, .06, 0, .02, .96); lum(k, 1.6, q => { for (const v of [-1, 1]) q.boule('lumineux', '#9fc0ff', .07, v * .5, .7, 1.0, { n: 8 }); });
  /* le projecteur : socle, fourche, gros tambour tourné vers le nuage */
  const a = [P[0] + .2, P[2] + 2.75, P[1] - .1], o = [.2, 2.75, -.1]; k.cyl('metal', '#5a5c6c', .32, .38, .14, 14, .2, 2.44, -.1); barre(k, 'metal', '#5a5c6c', [.2, 2.5, -.1], [.2, 2.75, -.1], .1, 8);
  vise(k, o, [DISQUE[0] - P[0], DISQUE[1] - P[2], DISQUE[2] - P[1]]); k.cyl('metal', '#6a6c7c', .36, .3, .62, 18, 0, -.3, 0); k.cyl('metal', '#9a9cac', .39, .39, .06, 18, 0, .28, 0); lum(k, 2.4, q => q.cyl('lumineux', '#fff2b8', .34, .34, .02, 18, 0, .33, 0)); k.tire();
  equipier(k, -.7, 2.44, .3, .7, { haut: '#8a7a5a', veste: '#7a6a4a', bas: '#4a4438', ch: 5, p: 0, d: 'montre', plus: (q, b) => { perle(q, 'lisse', '#c9c2bd', .05, 0, b.T - .055, .11, { sx: 1.6, sy: .5 }); for (const v of [-1, 1]) q.tore('lisse', '#2a2a30', .028, .006, v * .045, b.T + .015, .12, { n: 10 }); } });
  return [a, DISQUE];
}
/* Le plafond d'orage : des bourrelets gris (la nuit les bleuit), le disque du signal et sa chauve-souris, tournés vers la caméra */
export function nuages(k) {
  const r = hasard(8); for (let i = 0; i < 46; i++) { const x = r(-21, -4.2), z = r(-12.5, -5.3), e = 1 - Math.max(0, (x + 5.5) / 1.6); if (e < .1) continue; k.boule('lisse', i % 3 ? '#b4b8ca' : '#9da2b8', r(1.1, 2.1) * e, x, r(8.4, 9.6), z, { n: 12, sy: r(.42, .6), sz: r(.8, 1.2) }); }
  for (let i = 0; i < 9; i++) k.boule('lisse', '#a8acc0', r(.9, 1.4), DISQUE[0] + r(-2.4, 2.4), DISQUE[1] + r(.3, 1.0), DISQUE[2] - r(1.6, 2.4), { n: 12, sy: .55 });
  k.dans(DISQUE[0], DISQUE[1], DISQUE[2] + .9, 0, 1, () => { k.pousse(0, 0, 0, 0, 1, -.5); lum(k, 1.35, q => q.cyl('lumineux', '#ffe58a', 1.45, 1.45, .04, 32, 0, -.02, 0, { rx: PI / 2, sy: 1 })); k.plaque('lisse', NUITC, CHAUVESOURIS.map(([x, y]) => [x * 1.25, y * 1.25]), .05, 0, 0, .05); k.tire(); });
}
