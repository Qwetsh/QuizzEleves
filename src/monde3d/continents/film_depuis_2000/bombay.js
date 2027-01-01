/* BOMBAY ET « SLUMDOG MILLIONAIRE » : le bidonville aux toits de tôle de toutes les couleurs, où des gamins courent d'un toit à l'autre sous le linge qui sèche ; le rickshaw jaune et vert attend.
   Devant, le plateau du grand jeu télévisé : l'estrade ronde cerclée de lumière bleue, les deux fauteuils face à face, et l'écran avec sa question et ses quatre réponses — celle du garçon passe de l'orange au vert.
   Repère : le milieu du quartier, le plateau vers +z. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, equipier, acteur, hor, lon, NOIRS } from './communs.js';
const TOLES = ['#3a7ac8', '#b8603a', '#8a8a92', '#c8a040', '#2f9a8a', '#a84a5a'];
const hexa = (l, h) => [[-l / 2, 0], [-l / 2 + h / 2, h / 2], [l / 2 - h / 2, h / 2], [l / 2, 0], [l / 2 - h / 2, -h / 2], [-l / 2 + h / 2, -h / 2]];
export function bombay(k, T) {
  const n = T.ici(k);
  /* les cabanes : murs de briques ou de planches, toits de tôle ondulée inclinés */
  const C = [[-1.4, -1.6, .7, .5], [-.65, -1.75, .6, .55], [.1, -1.6, .7, .45], [.85, -1.7, .65, .6], [1.55, -1.45, .6, .5], [-1.05, -1.0, .55, .42], [1.3, -.85, .55, .45], [2.0, -.75, .5, .4]];
  C.forEach(([x, z, l, h], i) => { k.boite(i % 2 ? 'brique' : 'bois', ['#c89a70', '#a87850', '#d8b890', '#9a7a5a'][i % 4], l, h, .55, x, 0, z); bx(k, 'lisse', '#2a2420', .14, .28, .02, x - l * .2, 0, z + .28); k.pousse(x, h, z, 0, 1, .12); for (let j = 0; j < 5; j++) bx(k, 'metal', TOLES[(i + j % 2) % 6], l + .1, .03, .14, 0, .015 * (j % 2), -.26 + j * .13); k.tire(); });
  for (const [a, b] of [[[-1.4, .75, -1.3], [.1, .72, -1.3]], [[.85, .85, -1.4], [2.0, .62, -.5]]]) { barre(k, 'lisse', '#e8e0d0', a, b, .008); for (let i = 1; i < 6; i++) { const u = i / 6; bx(k, 'tissu', TOLES[i % 6], .1, .14, .01, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - .02 - .14 - .04 * sin(PI * u), a[2] + (b[2] - a[2]) * u); } }
  /* les gamins qui courent sur les toits */
  const G = [0, 1, 2].map(i => acteur(T, n, { x: 0, y: .6, z: -1.6, s: .45 }, { haut: ['#e8483a', '#f2c43a', '#3a8ae0'][i], bas: '#4a4a52', p: [1, 4, 3][i], ch: 1, coupe: 'court' }, 'gd'));
  /* le rickshaw jaune et vert */
  k.dans(2.1, 0, .2, -1.2, .9, () => { k.boite('laque', '#2f8a4a', .5, .3, .9, 0, .1, 0); k.dome('laque', '#f2c43a', .34, 0, .4, -.1, { n: 12, sx: .78, sz: 1.35 }); bx(k, 'lisse', NOIRS, .5, .04, .1, 0, .38, .42); for (const v of [-1, 1]) lon(k, 'lisse', NOIRS, .1, .06, v * .26, .1, -.25, 10); hor(k, 'lisse', NOIRS, .1, .06, 0, .1, .4, 10, .1, { ry: PI / 2 }); perle(k, 'lumineux', '#fff2c0', .04, 0, .3, .46); });
  /* le plateau du jeu : estrade à anneaux de lumière, deux fauteuils, l'écran aux quatre réponses */
  k.dans(-.55, 0, .65, .3, 1, () => {
    k.cyl('lisse', '#1a2a5a', 1.0, 1.05, .14, 28, 0, 0, 0); lum(k, 2, q => { for (const r of [.98, .62]) q.tore('lumineux', '#5ab8ff', r, .025, 0, .14, 0, { rx: PI / 2, n: 32 }); });
    for (const [x, a] of [[-.38, .9], [.38, -.9]]) k.dans(x, .14, 0, a, 1, () => { k.cyl('metal', '#c8ccd8', .05, .12, .3, 10, 0, 0, 0); bx(k, 'lisse', '#2a2a3a', .32, .06, .3, 0, .3, 0); bx(k, 'lisse', '#2a2a3a', .32, .34, .05, 0, .36, -.14, 0, -.15); });
    k.dans(0, 0, -.95, 0, 1, () => { barre(k, 'metal', '#3a3a44', [0, 0, 0], [0, .35, 0], .06); bx(k, 'lisse', '#14143a', 1.3, .78, .06, 0, .32, 0); lum(k, 1.6, q => { q.plaque('lumineux', '#3a5ad0', hexa(1.15, .16), .02, 0, .9, .035); for (const [x, y, c] of [[-.31, .66, '#3a5ad0'], [.31, .66, '#3a5ad0'], [-.31, .45, '#3a5ad0'], [.31, .45, '#3a5ad0']]) q.plaque('lumineux', c, hexa(.56, .14), .02, x, y, .035); }); for (const [x, y] of [[-.31, .66], [.31, .66], [-.31, .45], [.31, .45], [0, .9]]) bx(k, 'lisse', '#e8ecff', x ? .3 : .7, .02, .01, x + (x ? .06 : 0), y - .01, .05); });
  });
  const P0 = (x, y, z) => ({ x: -.55 + x * cos(.3) + z * sin(.3), y, z: .65 - x * sin(.3) + z * cos(.3), ry: .3 }), R = ['#ff9a2a', '#3ad06a'].map(c => T.piece(n, q => lum(q, 2, () => q.plaque('lumineux', c, hexa(.56, .14), .02, 0, 0, 0)), P0(.31, .45, -.875)));
  const j = acteur(T, n, { ...P0(-.38, .31, 0), ry: 1.2, s: .7 }, { assis: true, haut: '#f4f2ec', bas: '#4a5a7a', p: 3, ch: 1, coupe: 'court' }, 'd');
  equipier(k, P0(.38, 0, 0).x, .31, P0(.38, 0, 0).z, -.6, { s: .7, assis: true, haut: '#f4f4f4', veste: '#2a2a34', bas: '#2a2a34', p: 3, ch: 6, coupe: 'court', noeud: '#c8202c', d: 'montre' });
  T.anime(t => {
    G.forEach((g, i) => { const u = (t * .2 + i * .3) % 2, a = u < 1 ? u : 2 - u, x = -1.65 + 3.4 * a, c = C.slice(0, 5).reduce((m, s) => Math.abs(s[0] - x) < Math.abs(m[0] - x) ? s : m), dans = Math.abs(c[0] - x) < c[2] / 2 - .05, h = c[3] + .05 + (dans ? 0 : .22 * sin(PI * (Math.abs(c[0] - x) - c[2] / 2 + .05) / .25)); g.corps.position.set(x, h, c[1] + .05 * i - .05); g.corps.rotation.y = u < 1 ? PI / 2 : -PI / 2; g.g.rotation.x = .9 * sin(t * 10 + i); g.d.rotation.x = -.9 * sin(t * 10 + i); });
    const c = t * .25 % 1, o = sin(t * 12) > -.3 ? 1 : .001; R[0].scale.setScalar(c < .25 ? .001 : c < .55 ? o : .001); R[1].scale.setScalar(c >= .55 ? 1 : .001); j.d.rotation.set(c > .55 ? -2.7 : -.6, 0, .2);
  });
}
