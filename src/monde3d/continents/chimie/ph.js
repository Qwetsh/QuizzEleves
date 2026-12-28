/* L'ÉCHELLE DE pH : quinze tubes à essai géants, de 0 (acide, rouge) à 14 (basique, violet) en passant par 7 (neutre, vert), teintés à l'indicateur universel. */
import { C, PI, sin, cos, perso } from './communs.js';
import { tube } from './verrerie.js';
import { trace } from './lettres.js';
import { L } from './plan.js';
import { respire } from '../../socle/respire.js';
export const TEINTES = ['#d80f2a', '#e31c28', '#ec3a22', '#f3601c', '#f8871a', '#fbb11a', '#d8cc1e', '#35a92f', '#159a58', '#0b978c', '#0d74b6', '#2450b6', '#4636ab', '#5b2b9c', '#6c1f92'];
const secteur = (r0, r1, a) => { const P = [], n = 26; for (let i = 0; i <= n; i++) { const q = -a + 2 * a * i / n; P.push([sin(q) * r1, cos(q) * r1]); } for (let i = n; i >= 0; i--) { const q = -a + 2 * a * i / n; P.push([sin(q) * r0, cos(q) * r0]); } return P; };
export async function echellePH(k, sol) {
  await respire(); const [X, Z] = L.ph, R = 3.3, A = 1.0, ang = i => (i / 14 - .5) * 2 * A, y = sol(X, Z - 3) - .05; k.pousse(X, y, Z, .1);
  const dalle = (m, c, r0, r1, a, h, y0) => k.plaque(m, c, secteur(r0, r1, a), h, 0, y0 + h / 2, 0, { rx: -PI / 2 });
  await respire(); dalle('pierre', C.pierreF, R - 1.15, R + .75, A + .22, .55, -.3); await respire(); dalle('platre', C.creme2, R - 1.2, R + .8, A + .235, .07, .25); await respire(); dalle('pierre', C.pierreF, R - .55, R + .6, A + .16, .4, .3); await respire(); dalle('platre', C.creme, R - .6, R + .65, A + .175, .08, .68);
  /* le portoir : deux rails cintrés, montants tournés */
  await respire(); dalle('bois', C.boisF, R - .34, R + .34, A + .1, .1, .76); await respire(); dalle('bois', C.bois, R - .33, R + .33, A + .1, .12, 1.62); await respire(); dalle('bois', C.boisC, R - .36, R + .36, A + .11, .035, 1.74);
  await respire(); for (const [i, h] of [[-.72, 2.3], [4.5, 2.95], [9.5, 2.95], [14.72, 2.3]]) { await respire(); const a = ang(i), x = sin(a) * (R + .36), z = -cos(a) * (R + .36); k.cyl('bois', C.boisF, .085, .11, h, 10, x, .76, z); k.cyl('metal', C.cuivre, .12, .12, .09, 12, x, .76 + h, z); k.boule('metal', C.cuivreC, .13, x, .95 + h, z, { n: 12 }); }
  await respire(); TEINTES.forEach((c, i) => { const a = ang(i), x = sin(a) * R, z = -cos(a) * R, h = 2.05 + .95 * cos((i - 7) / 7 * PI / 2); tube(k, x, .86, z, .195, h, { c, niveau: .8, n: 20, levre: .03 }); k.boite('lisse', C.blanc, .32, .28, .04, sin(a) * (R - .62), .36, -cos(a) * (R - .62), -a); k.pousse(sin(a) * (R - .65), .41, -cos(a) * (R - .65), -a); trace(k, 'lisse', C.encre, String(i), .17, { e: .17 }); k.tire(); });
  /* repères de la vie courante, sur la marche basse : citron (2), eau pure (7), savon (10) */
  const poser = (i, f) => { const a = ang(i), r = R - 1.45; k.dans(sin(a) * r, 0, -cos(a) * r, -a, 1.25, () => { k.cyl('platre', C.creme2, .3, .33, .12, 18, 0, -.03); k.pousse(0, .09, 0); f(); k.tire(); }); };
  await respire(); poser(2, () => { k.boule('lisse', '#ffd21f', .17, -.1, .14, -.05, { sx: 1.25, n: 14 }); k.boule('lisse', '#ffd21f', .05, .12, .15, -.05, { n: 8 }); k.pousse(.2, .15, .08, 0, 1, .35); k.cyl('lisse', '#ffd21f', .15, .15, .05, 18, 0, 0, 0, { rx: PI / 2 }); k.cyl('lisse', '#fff6c8', .132, .132, .056, 18, 0, 0, 0, { rx: PI / 2 }); for (let j = 0; j < 8; j++) k.plaque('lisse', '#ffe45a', [[0, .02], [.04, .11], [-.04, .11]], .062, 0, .025, 0, { rz: j * PI / 4 }); k.tire(); });
  await respire(); poser(7, () => { k.tour('vitre', '#58c8f4', [[.001, 0], [.1, .02], [.15, .1], [.14, .18], [.07, .32], [.001, .46]], 18); k.tour('liquide', '#4fc3ee', [[.001, .01], [.08, .03], [.12, .1], [.11, .17], [.05, .29], [.001, .4]], 14); });
  await respire(); poser(10, () => { k.boite('lisse', '#8fc4a0', .34, .16, .22, 0, 0, 0, .3); k.boite('lisse', '#a9d6b6', .3, .13, .2, .04, .16, 0, -.15); for (const [x, z, r] of [[.24, .06, .06], [.3, -.05, .045], [-.24, .08, .05]]) k.boule('vitre', '#f6e4ff', r, x, r, z, { n: 9 }); });
  k.tire(); /* deux élèves lisent l'échelle */
  await respire(); perso(k, X + 1.05, sol(X + 1.05, Z - 1), Z - 1, PI - .55, { bras: [.3, 1.8], peau: '#c48858', cheveux: '#1f1a22' }); await respire(); perso(k, X - .72, sol(X - .72, Z - 1.1), Z - 1.1, PI + .3, { bras: [.9, .9], peau: '#f3cfa8', cheveux: '#7a3c22', long: true, tient: q => q.boite('bois', C.boisC, .2, .02, .26, -.1, 0, .04) });
}
