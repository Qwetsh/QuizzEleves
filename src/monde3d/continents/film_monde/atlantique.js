/* L'ATLANTIQUE NORD et le sous-marin allemand : une longue coque grise qui fait des ronds dans l'océan, kiosque et canon sur le pont, le commandant à casquette blanche aux jumelles.
   De temps en temps l'alarme sonne : il plonge, il ne reste plus que le périscope ; deux mouettes tournent au-dessus. Coordonnées de l'île. */
import { PI, sin, cos, bx, barre, perle, coque, equipier, phase, lisse } from './communs.js';
export function sousMarin(T, [cx, cz]) {
  const G = '#5c636e', S = T.piece(null, q => {
    coque(q, 'lisse', G, [[-1.15, .02, -.04, .05], [-.85, .12, -.15, .12], [-.3, .2, -.21, .16], [.35, .2, -.21, .16], [.85, .12, -.15, .12], [1.12, .02, -.02, .08]], { q: 2.4, n: 14 }); bx(q, 'lisse', '#7a808c', 1.9, .03, .16, 0, .15, 0); bx(q, 'lisse', '#3a3e48', 1.6, .05, .32, 0, -.06, 0);
    coque(q, 'lisse', '#6a717c', [[-.38, .03, .16, .2], [-.3, .13, .16, .5], [.18, .12, .16, .5], [.26, .05, .16, .4]], { q: 3, n: 12 }); bx(q, 'lisse', '#3a3e48', .5, .03, .26, -.06, .5, 0); for (const v of [-1, 1]) barre(q, 'lisse', '#2a2c34', [-.3, .58, v * .12], [.2, .58, v * .12], .015);
    barre(q, 'lisse', '#2a2c34', [.05, .5, 0], [.05, .95, 0], .03); barre(q, 'lisse', '#2a2c34', [.05, .95, 0], [.12, .95, 0], .03); barre(q, 'lisse', '#2a2c34', [-.15, .5, 0], [-.15, .78, 0], .02);
    q.cyl('lisse', '#4a505a', .05, .06, .1, 8, .55, .17, 0); barre(q, 'lisse', '#4a505a', [.55, .24, 0], [.85, .26, 0], .035, 6); bx(q, 'lisse', '#4a505a', .14, .05, .16, .55, .17, 0);
    equipier(q, -.1, .41, .05, PI / 2, { haut: '#3a3a44', bas: '#3a3a44', p: 2, ch: 6, s: .45, coiffe: 'casquette', cc: '#f4f1ea', d: 'bouche', g: 'bouche', plus: (r, { T: h }) => bx(r, 'lisse', '#1b1a22', .14, .06, .06, 0, h - .02, .14) }); equipier(q, -.3, .41, -.06, PI, { haut: '#4a4a3a', bas: '#3a3a44', p: 0, ch: 3, s: .42, coiffe: 'beret', cc: '#2a2a34' });
  }), ecume = T.piece(S, q => { for (let i = 0; i < 9; i++) q.boule('lisse', '#f4f8ff', .07 + .01 * (i % 3), 1.05 - i * .2, 0, (i % 2 ? 1 : -1) * (.17 + i * .03), { n: 7, sy: .35 }); });
  const M = [0, 1].map(i => T.piece(null, q => { for (const v of [-1, 1]) barre(q, 'lisse', '#f4f6fa', [0, 0, 0], [v * .2, .06, -.02], .035, 0, .012); perle(q, 'lisse', '#f4f6fa', .03, 0, 0, 0, { sz: 1.6 }); q.cone('lisse', '#ffb52e', .01, .03, 4, 0, 0, .05, { rx: PI / 2 }); }));
  T.anime(t => { const a = t * .16, u = phase(t, 26), plonge = lisse(.55, .65, u) * lisse(1, .9, u), x = cx + 2.3 * cos(a), z = cz + 1.05 * sin(a); S.position.set(x, .08 - .66 * plonge + .02 * sin(t * 1.3), z); S.rotation.set(.04 * sin(t * .9) + .06 * (lisse(.53, .58, u) - lisse(.86, .92, u)), Math.atan2(-2.3 * sin(a), 1.05 * cos(a)) - PI / 2, .03 * sin(t * 1.1)); ecume.scale.setScalar(Math.max(.001, 1 - plonge * .7));
    M.forEach((m, i) => { const b = t * (.7 + .2 * i) + i * 3; m.position.set(x + 1.3 * cos(b), 2.2 + .4 * i + .15 * sin(t * 2), z + 1.0 * sin(b)); m.rotation.set(0, -b, .4); }); });
}
