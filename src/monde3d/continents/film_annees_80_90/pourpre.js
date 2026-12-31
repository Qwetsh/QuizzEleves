/* LE CHAMP DE FLEURS MAUVES : au milieu d'une prairie violette, deux sœurs en robes de coton, chapeaux de paille, jouent à se taper dans les mains en chantant ; leurs mains se croisent,
   se frappent, et recommencent. Les fleurs sont semées par flore.js autour d'elles. Repère : entre les deux sœurs. */
import { PI, sin, cos, acteur } from './communs.js';
const paille = (q, a) => { q.cyl('tissu', '#e8d08a', .2, .2, .015, 16, 0, a.T + .06, 0); q.cyl('tissu', '#e8d08a', .11, .12, .08, 14, 0, a.T + .065, 0); q.cyl('tissu', '#8a4ac8', .122, .122, .02, 14, 0, a.T + .07, 0); };
export function pourpre(k, T) {
  const n = T.ici(k), S = [[-1, '#f2e8d4'], [1, '#e8c0d8']].map(([v, c], i) => acteur(T, n, { x: v * .24, y: 0, z: 0, ry: -v * PI / 2, s: .95 }, { robe: true, haut: c, p: 4, ch: 3, coupe: i ? 'boucles' : 'chignon', plus: paille }, 'gd'));
  T.anime(t => { const w = t * 4.4; S.forEach((s, i) => { const a = sin(w), b = sin(w + PI); s.g.rotation.set(-1.25 - .35 * (i ? b : a), 0, -.25 * (1 + cos(w * .5))); s.d.rotation.set(-1.25 - .35 * (i ? a : b), 0, .25 * (1 + cos(w * .5))); s.corps.position.y = .02 * Math.abs(sin(w * .5)); }); });
}
