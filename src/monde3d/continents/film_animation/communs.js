/* PIÈCES COMMUNES de l'île « Films d'animation » : la boîte à outils du cinéma et de la science-fiction (kit, troupe d'os, figurants, trajets), plus les ballons, les nuages, les yeux ronds et quelques formes. */
export * from '../film_sf_fantastique/communs.js';
import { tronc as troncSocle } from '../../socle/index.js';
import { THREE, PI, TAU, sin, cos, hasard, mix, barre, perle, allege, Kit } from '../film_sf_fantastique/communs.js';
export const BALLONS = ['#ff3d4f', '#ff8a1f', '#ffd21f', '#57d13c', '#1fb7ff', '#3a63ff', '#b14bff', '#ff5fb4', '#19d3c0', '#fff3e0'], BLANC = '#fdf6ee', NUAGE = '#e6ecfb', NUAGEF = '#a3b8e6', HERBE = '#6fbf3a', ROUILLE = '#b8653a', ROUILLEF = '#7a4030', TOLE = '#8d8a92', TOLEF = '#5b5866', SOMBRE = '#241d2c';
/* Un ballon gonflé et son nœud */
export const ballon = (k, m, c, r, x, y, z, n = 11) => { k.boule(m, c, r, x, y, z, { n, sy: 1.18 }); k.cone(m, c, r * .2, r * .26, 5, x, y - r * 1.33, z); };
/* Grappe de ballons en forme d'œuf : centre (0, y, 0), rayons R × H, ficelles vers (0, 0, 0) */
export function grappe(k, m, n, y, R, H, r = .42, graine = 3, fil = true) {
  const q = hasard(graine); if (allege()) n = Math.round(n * .62); const s = allege() ? r * 1.2 : r;
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, b = 1 - 2 * u, a = i * 2.39996, d = Math.sqrt(1 - b * b), e = q(.86, 1.02), x = cos(a) * d * R * e, z = sin(a) * d * R * e * .92, h = y + b * H * e; ballon(k, m, BALLONS[(q() * BALLONS.length) | 0], s * q(.85, 1.12), x, h, z, r > .3 ? 12 : 9); if (fil && b < .35 && (i % 2 || b < -.4)) barre(k, 'lisse', '#fff6e0', [0, 0, 0], [x, h - s * 1.3, z], .014); }
}
/* Nuage d'été : bouffées rondes, blanches dessus, bleutées dessous ; l × h × p */
export function nuage(k, x, y, z, l, h, p, n = 14, graine = 1) {
  const q = hasard(graine); if (allege()) n = Math.round(n * .7); k.pousse(x, y, z); for (let i = 0; i < n; i++) { const a = i * 2.39996, d = Math.sqrt((i + .5) / n), X = cos(a) * d * l / 2, Z = sin(a) * d * p / 2, r = h * mix(.62, .3, d) * q(.85, 1.2); const Y = r * .62 + h * .1 * q(); k.boule('lisse', i % 3 ? NUAGE : '#dbe4f8', r, X, Y, Z, { n: 12, sy: .92 }); for (let j = 0; j < 2; j++) { const b = q(0, TAU), e = q(.35, .95), s = r * q(.38, .55); k.boule('lisse', NUAGE, s, X + cos(b) * cos(e) * r * .85, Y + sin(e) * r * .75, Z + sin(b) * cos(e) * r * .85, { n: 8 }); } if (d > .45) k.boule('lisse', NUAGEF, r * .86, X * .94, r * .28, Z * .94, { n: 9, sy: .7 }); } k.tire();
}
/* Deux yeux ronds : blanc, iris, pupille, éclat ; e = écart, vers +z */
export function yeux(k, x, y, z, r, e, iris = '#3a2a20', { reg = [0, 0], blanc = '#ffffff', pup = .5 } = {}) { for (const v of [-1, 1]) { k.boule('lisse', blanc, r, x + v * e, y, z, { n: 12, sz: .7 }); perle(k, 'lisse', iris, r * (pup + .14), x + v * e + reg[0] * r, y + reg[1] * r, z + r * .44, { sz: .6 }); perle(k, 'lisse', '#17121c', r * pup * .78, x + v * e + reg[0] * r, y + reg[1] * r, z + r * .6, { sz: .55 }); perle(k, 'lisse', '#ffffff', r * .16, x + v * e + reg[0] * r - r * .16, y + reg[1] * r + r * .2, z + r * .84); } }
/* Un objet fait main qui n'est pas dans la troupe : groupe accroché à un os */
export const accroche = (os, f, graine = 9, o = {}) => { const q = new Kit(graine); q.varie = .03; q.eclat = 1.6; f(q); const g = q.groupe(o); g.traverse(m => { m.userData.vif = true; m.raycast = () => {}; }); os.add(g); return g; };
/* Tronc du socle, faces retournées vers l'extérieur : sans cela, un gros tronc se voit de l'intérieur, comme une écorce creuse */
export const tronc = (k, ...a) => troncSocle({ add: (m, g, c) => { const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const b = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = b; } g.computeVertexNormals(); return k.add(m, g, c); } }, ...a);
export const visible = (o, v) => o.scale.setScalar(v ? 1 : .0001);
