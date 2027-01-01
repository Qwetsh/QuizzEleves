/* LES DEUX FRÈRES EN MISSION : sur un parking, une montagne de voitures de police noires et blanches empilées après la poursuite, gyrophares qui clignotent encore, une roue qui tourne dans le vide.
   Devant, leur vieille voiture de police avec son gros haut-parleur sur le toit ; les deux frères, costume noir, chapeau noir, lunettes noires et cravate fine, dansent côte à côte, le grand maigre avec sa mallette. Repère : le milieu du parking. */
import { PI, sin, cos, abs, bx, barre, perle, acteur, berline, lunettes, cravate, feutre, roue4, NOIRB, BLANC } from './communs.js';
const POL = q => berline(q, { c: NOIRB, portes: BLANC, gyro: true });
export function blues(k, T) {
  const n = T.ici(k);
  /* la pile : cinq voitures de travers, l'une sur le toit, une autre debout sur le nez */
  for (const [x, y, z, ry, rx, rz] of [[-1.3, 0, -.9, .3, 0, 0], [.1, 0, -1.2, -.4, 0, .12], [-.6, .62, -1.0, 1.3, .1, PI], [.95, .2, -.55, .9, -1.05, 0], [-.15, 1.15, -1.2, -.2, .25, -.2]]) { k.pousse(x, y, z, ry); k.pousse(0, 0, 0, 0, 1, rx, rz); POL(k); k.tire(); k.tire(); }
  const roue = T.piece(n, q => roue4(q, 0, 0, 0, .17, .12), { x: -.6 + .42 * cos(1.3), y: .62 + .45 - .17 + .2, z: -1.0 }); T.anime(t => { roue.rotation.x = t * 6; });
  const G = [[-1.3, .8, -.9], [.1, .82, -1.15], [-.15, 1.95, -1.2]].map(([x, y, z], i) => T.piece(n, q => { perle(q, 'lumineux', i % 2 ? '#ff2a3a' : '#3a6aff', .12); perle(q, 'lumineux', i % 2 ? '#3a6aff' : '#ff2a3a', .12, .25, 0, 0); }, { x, y, z, eclat: 2.4 })); T.anime(t => G.forEach((g, i) => { const s = (Math.floor(t * 4 + i) % 2) ? 1 : .35; g.scale.setScalar(s); }));
  /* leur voiture, haut-parleur sur le toit */
  k.dans(1.25, 0, .9, -1.2, 1.05, () => berline(k, { c: NOIRB, portes: BLANC, porteVoix: true }));
  /* les deux frères : le petit trapu, le grand maigre et sa mallette */
  const F = [[-.75, 1.0, .98, 1.12], [-.1, 1.15, 1.18, .86]].map(([x, z, s, l], i) => [acteur(T, n, { x, z, s, ry: -.1 }, { haut: '#15131a', bas: '#15131a', veste: '#15131a', p: i ? 0 : 1, ch: i ? 2 : 1, coupe: 'aucun', pieds: '#15131a', large: l, plus: (q, o) => { q.tour('lisse', BLANC, [[.06, .62], [.1, .66], [.06, .74]], 10, 0, 0, .04); cravate(q, '#15131a', .1); lunettes(q, o.T + .01); feutre(q, o.T, '#15131a', '#15131a'); }, main: i ? (q, v, m) => { if (v > 0) bx(q, 'lisse', '#2a2a30', .28, .2, .07, m[0] + .02, m[1] - .24, m[2]); } : null }, 'gd'), i]);
  T.anime(t => F.forEach(([a, i]) => { const w = t * 4.4, s = sin(w), p = Math.max(0, s); a.corps.position.x = (i ? -.1 : -.75) + .1 * sin(w * .5); a.corps.rotation.y = -.1 + .25 * sin(w * .5); a.corps.rotation.z = .08 * s; a.g.rotation.set(-.3 - .9 * p, 0, -.4 - .6 * p); a.d.rotation.set(i ? -.2 : -.3 - .9 * (1 - p), 0, i ? .1 : .4 + .6 * (1 - p)); }));
}
