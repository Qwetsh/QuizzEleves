/* LES DIEUX SONT TOMBÉS SUR LA TÊTE, dans le Kalahari : des acacias en parasol, une hutte d'herbe, une famille de chasseurs. Chaque fois que le petit avion du tour du monde passe au-dessus,
   une bouteille de verre vert en tombe en tournoyant ; et le chasseur, debout sur la termitière, brandit la sienne vers le ciel en se demandant ce que les dieux leur veulent. Repère : la termitière. */
import { PI, sin, cos, bx, barre, perle, equipier, acteur, phase, lisse } from './communs.js';
import { TOUR, AU_DESSUS } from './avion.js';
const PEAU = '#8a5a3a', CUIR = '#b98a52', VERRE = '#4fae6a';
export const bouteille = (q, s = 1) => { q.tour('verre', VERRE, [[.0001, 0], [.06 * s, 0], [.065 * s, .03 * s], [.055 * s, .16 * s], [.03 * s, .22 * s], [.022 * s, .3 * s], [.025 * s, .31 * s], [.0001, .31 * s]], 10); };
const acacia = (k, x, z, s, a) => { k.pousse(x, 0, z, a, s); barre(k, 'ecorce', '#5a4232', [0, 0, 0], [.12, .9, 0], .09, 6, .06); for (const [dx, dz, y] of [[.6, .15, 1.35], [-.45, .3, 1.3], [.1, -.5, 1.4], [.05, .45, 1.45]]) { barre(k, 'ecorce', '#5a4232', [.12, .85, 0], [.12 + dx, y, dz], .045, 5, .025); k.boule('feuille', (dx * 10 | 0) % 2 ? '#6f8a34' : '#829c3c', .42, .12 + dx, y + .05, dz, { n: 9, sy: .26 }); } k.tire(); };
export function kalahari(k, T) {
  acacia(k, -1.9, -.6, 1, .3); acacia(k, 1.9, .2, .8, 2.1); acacia(k, 1.3, -1.4, .6, 1.2);
  /* la termitière, la hutte d'herbe, le feu */
  k.tour('terre', '#c08a52', [[.45, 0], [.38, .2], [.2, .38], [.0001, .44]], 10); k.dans(-1.3, 0, .9, 0, 1, () => { k.dome('bois', '#d8b46a', .55, 0, 0, 0, { n: 14, sy: 1.15 }); bx(k, 'lisse', '#3a2a1a', .26, .34, .02, 0, 0, .52, 0, -.15); });
  for (let i = 0; i < 5; i++) barre(k, 'bois', '#6a4a2a', [.6 + cos(i * 1.3) * .14, .02, 1.0 + sin(i * 1.3) * .14], [.6, .16, 1.0], .03);
  /* le chasseur sur la termitière, sa bouteille au ciel ; la famille autour */
  equipier(k, 0, .4, 0, .2, { haut: PEAU, bas: CUIR, peau: PEAU, chev: '#1b1a22', pieds: PEAU, p: 1, s: .85, d: 'leve', plus: (q, { md }) => { bx(q, 'lisse', CUIR, .3, .1, .2, 0, .4, 0); q.dans(md[0], md[1] + .02, md[2], 0, 1, () => bouteille(q, 1.3)); barre(q, 'bois', '#8a6a44', [-.15, .2, -.05], [-.25, 1.2, -.1], .02); } });
  for (const [x, z, ry, s, a] of [[.7, .5, -.6, .7, 'bouche'], [-.7, .6, .5, .55, 'montre'], [.45, 1.2, PI, .45, 'leve']]) equipier(k, x, 0, z, ry, { haut: PEAU, bas: CUIR, peau: PEAU, chev: '#1b1a22', pieds: PEAU, robe: s === .7, s, d: a });
  /* la bouteille qui tombe du ciel quand l'avion passe */
  const R = T.ici(k), b = T.piece(R, q => bouteille(q, 1.4), { x: .9, z: -.4 });
  T.anime(t => { const u = phase(t, TOUR, -AU_DESSUS / TOUR), f = Math.min(1, u / .045); b.position.y = f < 1 ? .1 + 6.2 * (1 - f * f) : .09; b.rotation.set(t * 9 * (f < 1 ? 1 : 0) + (f < 1 ? 0 : PI / 2), 0, 0); b.scale.setScalar(u < .6 ? 1 : .001); });
}
