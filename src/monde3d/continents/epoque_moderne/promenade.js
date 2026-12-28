/* LA PROMENADE DU BORD (XVIIe siècle) : une allée de sable souple, un belvédère au bout de l'axe du jardin, un repos devant les tulipes, un jeu de quilles.
   Trois temps forts et des vides entre eux ; rien ne dépasse la taille d'un promeneur. Coordonnées de l'île ; H donne le sol. */
import { C, rev, buis, vase, gens, banc, tonneau, hasard, mix, PI, sin, cos, round } from './communs.js';
import { ruban } from './jardins.js';
import { respire } from '../../socle/respire.js';
/* Corbeille de fleurs : bourrelet de buis, butte de feuillage, fleurs serrées du centre au bord */
function corbeille(k, x, y, z, rx, rz, cs, n = 26) {
  ruban(k, Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 2 * PI; return [x + cos(a) * rx, z + sin(a) * rz]; }), .13, .16, C.buis, { ferme: true, y, pas: .22 }); k.boule('feuille', C.buisC, 1, x, y + .02, z, { n: 10, sx: rx * .92, sy: .2, sz: rz * .92 });
  const r = hasard(round(x * 10 + 200)); for (let i = 0; i < n; i++) { const a = i * 2.4, d = .84 * Math.sqrt((i + .5) / n); k.boule('lisse', cs[(d > .58 ? 0 : d > .3 ? 1 : 2) % cs.length], .062 + r(0, .012), x + cos(a) * d * rx, y + .06 + .2 * Math.sqrt(1 - d * d) + r(0, .03), z + sin(a) * d * rz, { n: 5, sy: .8 }); }
}
/* Pot fleuri sur son dé de pierre */
const pot = (k, x, y, z, f, s = .9) => { k.boite('lisse', C.blond, .34, .34, .34, x, y - .1, z); k.boite('lisse', C.clair, .42, .05, .42, x, y + .23, z); vase(k, x, y + .28, z, s, { fleur: f }); };
export const BELVEDERE = { x: -5.5, z: 11.2, rx: 2.2, rz: 1.3 };
export async function belvedere(k, H) {
  await respire(); const { x, z, rx, rz } = BELVEDERE, y = H(x, z + .7), A = (a, e = 0) => [x + cos(a) * (rx + e), z + sin(a) * (rz + e)];
  await respire(); for (const [a, b] of [[.42, 1.22], [PI - 1.22, PI - .42]]) { await respire(); const L = Array.from({ length: 7 }, (_, i) => A(mix(a, b, i / 6), -.05)); ruban(k, L, .2, .3, C.buis, { y: y - .04, pas: .2 }); for (const p of [L[0], L[6]]) buis(k, p[0], y + .3, p[1], .15, C.buisC); } // deux haies basses ; l'axe reste ouvert sur le vide
  await respire(); corbeille(k, x, y, z + .62, .46, .36, ['#ff5f7a', '#ffd23f', '#ffffff'], 20); await respire(); for (const s of [-1, 1]) { await respire(); banc(k, x + s * 1.3, y, z + .55, -s * (PI / 2 - .35), .85); pot(k, x + s * 2.15, y, z + .22, '#ff8a3c'); }
  await respire(); gens(k, -2.35, H(-2.35, 11.9), 11.86, 1.25, { genre: 'dame', c: '#7a5ab8', c2: '#fbe7d0', ch: 3, mains: [[.12, .4, .14], [-.16, .5, .12]] }); await respire(); gens(k, -2.55, H(-2.55, 12.2), 12.24, 1.3, { c: '#a8405a', c2: '#e6d4ae', tete: 'tricorne', mains: [[.2, .62, .16], [-.13, .34, .05]] });
}
/* Devant les tulipes : un banc occupé entre une haie basse et une corbeille en croissant */
export async function repos(k, H) {
  await respire(); const L = [[1.15, 13.55], [1.8, 13.78], [2.5, 13.94], [3.2, 14.03]], y = H(2.4, 13.8); await respire(); ruban(k, L, .2, .28, C.buis, { y: y - .05, pas: .2 }); await respire(); for (const p of [L[0], L[3]]) buis(k, p[0], y + .27, p[1], .15, C.buisC);
  const x = 4.25, z = 14, yb = H(x, z - .1); banc(k, x, yb, z, PI, 1.1); await respire(); gens(k, x - .24, yb + .05, z - .03, PI + .15, { c: '#2c5a8c', c2: '#e6d4ae', tete: 'plume', ct: '#5a3a2a', assis: true, p: 1, mains: [[.08, .42, .18], [-.08, .42, .18]] }); await respire(); k.boite('lisse', C.papier, .2, .012, .15, x - .24, yb + .47, z - .22, .15, .3); // il lit une feuille
  await respire(); corbeille(k, 5.75, H(5.75, 13.75), 13.8, .72, .3, ['#ff8a3c', '#ffd23f', '#ffffff'], 24); await respire(); corbeille(k, .55, H(.55, 12.05), 12, .6, .42, ['#8f6be0', '#ffffff', '#ff5f7a'], 24);
  await respire(); gens(k, 1.15, H(1.15, 13.05), 13, 1.35, { genre: 'dame', c: '#d9863a', c2: '#fff0dc', tete: 'coiffe', ch: 1, mains: [[.12, .4, .14], [-.2, .5, .1]] }); await respire(); gens(k, 1.5, H(1.5, 13.3), 13.32, 1.45, { s: .7, c: '#3a7a5a', c2: '#6a5a44', ch: 2, mains: [[.14, .36, .06], [-.2, .72, .04]] });
}
/* Le jeu de quilles : piste de sable bordée de planches, neuf quilles en losange, une boule qui roule, un joueur, celui qui attend, celui qui redresse */
export const PISTE = { x: 9.35, z: 12.45, l: 1.75, p: .5 };
export async function quilles(k, H) {
  const { x, z, l, p } = PISTE, y = H(x, z); await respire(); k.boite('lisse', '#f0d8a6', 2 * l, .1, 2 * p, x, y - .05, z); await respire(); for (const s of [-1, 1]) k.boite('planches', C.boisC, 2 * l + .12, .34, .07, x, y - .24, z + s * (p + .03)); await respire(); k.boite('planches', C.boisF, .07, .43, 2 * p + .1, x + l + .03, y - .24, z);
  await respire(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = x + l - .62 + (i + j - 2) * .165, b = z + (i - j) * .165; if (i === 0 && j === 1) { k.pousse(a - .02, y + .1, b + .05, .5, 1, 0, 1.45); quille(k, 0, -.12, 0); k.tire(); } else quille(k, a, y + .05, b, i === 1 && j === 1); }
  await respire(); k.boule('bois', '#6a3a24', .095, x + .35, y + .145, z + .04, { n: 12 });
  await respire(); gens(k, x - l + .28, y + .05, z + .02, PI / 2, { c: '#c8a23a', c2: '#f3ead6', tete: 'beret', ct: '#7a2f3f', p: 1, mains: [[.12, .3, .26], [-.24, .46, -.04]] }); await respire(); gens(k, x - l - .32, y, z - .42, PI / 2 + .3, { c: '#4a68b8', c2: '#e6d4ae', tete: 'plume', ct: '#4a3324', ch: 1, mains: [[.12, .46, .16], [-.13, .34, .05]] }); await respire(); k.boule('bois', '#8a4a2a', .09, x - l - .16, y + .5, z - .47, { n: 10 });
  await respire(); gens(k, x + l + .34, y, z + .28, -PI / 2 - .2, { s: .78, genre: 'ouvrier', c: '#e8dcc0', c2: '#5a6a4a', ch: 4, mains: [[.13, .5, .16], [-.13, .5, .16]] });
  await respire(); banc(k, x + .15, H(x, z - 1.05), z - 1, 0, 1.1); await respire(); gens(k, x + .38, H(x, z - 1.05) + .05, z - .98, -.15, { c: '#8a3f5a', c2: '#e6d4ae', tete: 'tricorne', assis: true, mains: [[.2, .8, .1], [-.1, .4, .16]] }); await respire(); tonneau(k, x - .75, H(x - .75, z - 1), z - 1, .75); await respire(); rev(k, 'lisse', '#c4643a', [[.05, 0], [.08, .06], [.05, .13], [.06, .17]], 9, x - .75, H(x - .75, z - 1) + .325, z - 1);
}
function quille(k, x, y, z, roi = false) { rev(k, 'bois', roi ? '#e8c07a' : '#d9a45a', [[.034, 0], [.056, .07], [.05, .14], [.024, .21], [.032, .25], [0, .285]], 8, x, y, z); if (roi) rev(k, 'lisse', C.rouge, [[.0565, .075], [.0525, .125]], 8, x, y, z); }
/* Pied fleuri du tilleul de droite */
export const piedFleuri = (k, H) => corbeille(k, 13.3, H(13.3, 11.2), 11.2, .55, .42, ['#ffd23f', '#ffffff', '#ff5f7a'], 20);
