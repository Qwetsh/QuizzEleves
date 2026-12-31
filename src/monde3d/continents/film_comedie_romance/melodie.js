/* LA PRAIRIE ALPINE : au pied des sommets enneigés, la gouvernante tournoie bras grands ouverts dans l'herbe en fleurs ; devant elle, les sept enfants en rang du plus grand au plus petit, tous habillés de vieux rideaux verts à fleurs,
   sautent chacun à son tour comme les notes d'une gamme. Une guitare attend dans l'herbe. Repère : le haut de la prairie, la vallée vers +z. */
import { PI, sin, abs, bx, barre, perle, acteur, phase, jupon, notes } from './communs.js';
const RIDEAU = '#6f9e4c', FLEUR = '#f3e6c2';
export function prairie(k, T) {
  const n = T.ici(k), m = acteur(T, n, { x: -.2, z: -.45, s: 1.35 }, { haut: '#56658c', bas: '#f2cba8', p: 2, ch: 2, coupe: 'court', pieds: '#4a3a30', plus: q => { bx(q, 'lisse', '#f6f4ee', .17, .1, .02, 0, .62, .112); } }, 'gd'), jm = jupon(T, m.corps, '#56658c', { r: .34, h: .37 });
  T.anime(t => { m.corps.rotation.y = t * 1.7; m.corps.position.y = .04 * abs(sin(t * 3.4)); m.g.rotation.set(.1, 0, -1.4 - .12 * sin(t * 2)); m.d.rotation.set(.1, 0, 1.4 + .12 * sin(t * 2)); jm.scale.set(1.3, .8, 1.3); });
  /* les sept enfants, du plus grand au plus petit ; filles en robe, garçons en culottes courtes, tout taillé dans le même rideau */
  const E = [.98, .9, .82, .74, .67, .6, .52].map((s, i) => { const fille = [1, 0, 1, 0, 1, 1, 1][i], a = acteur(T, n, { x: -1.45 + i * .47, z: .85 + .05 * i, s: s * 1.1 }, { haut: RIDEAU, bas: fille ? '#f2cba8' : RIDEAU, robe: !!fille, p: 2, ch: [2, 1, 2, 2, 1, 2, 2][i], coupe: fille ? (i > 4 ? 'chignon' : 'long') : 'court', pieds: '#5a3a28', plus: q => { for (let j = 0; j < 5; j++) perle(q, 'lisse', FLEUR, .025, (j - 2) * .06, fille ? .2 + .07 * (j % 2) : .6, fille ? .2 - .04 * abs(j - 2) : .112); } }, 'gd'); return a; });
  T.anime(t => E.forEach((a, i) => { const u = phase(t, 4.2, -i / 7), saut = u < .14 ? sin(u / .14 * PI) : 0; a.corps.position.y = .32 * saut; a.g.rotation.set(-.2 - 2.4 * saut, 0, -.25); a.d.rotation.set(-.2, 0, .25 + .4 * saut); a.corps.rotation.y = .15 * sin(t * 1.4 + i); }));
  k.dans(.95, .02, -.1, -.6, 1, () => { k.boule('bois', '#c98a4a', .16, 0, .06, 0, { n: 10, sy: .3 }); k.boule('bois', '#c98a4a', .12, 0, .06, .2, { n: 10, sy: .3 }); k.cyl('lisse', '#3a241c', .04, .04, .02, 8, 0, .1, .02); barre(k, 'bois', '#5a3a28', [0, .1, .25], [0, .1, .62], .045); });
  notes(T, n, [[-.2, 2.0, -.4], [-1.2, 1.4, .8], [1.4, 1.2, .9], [.4, 1.6, .9]], { duree: 5 });
}
/* Les sommets enneigés derrière la prairie, dans le repère de l'île : pics à facettes gris-mauve, coiffés d'un grand bonnet de neige */
const pic = (k, x, y, z, r, h, q) => { k.dans(x, y, z, q, 1, () => { k.tour('lisse', '#8f8cab', [[r, 0], [r * .8, h * .3], [r * .5, h * .58], [r * .22, h * .84], [0, h]], 7); k.tour('lisse', '#f6f8ff', [[r * .56, h * .5], [r * .52, h * .56], [r * .53, h * .58], [r * .23, h * .845], [0, h * 1.015]], 7); }); };
export function sommets(k, H) { for (const [x, z, r, h, q] of [[-13.6, -10.0, 1.6, 3.6, .3], [-11.0, -10.9, 2.0, 4.8, 1.1], [-8.4, -10.2, 1.5, 3.3, 2.0], [-12.3, -11.4, 1.2, 2.6, .7], [-9.6, -11.5, 1.2, 2.8, 1.6]]) pic(k, x, H(x, z) - .25, z, r, h, q); }
