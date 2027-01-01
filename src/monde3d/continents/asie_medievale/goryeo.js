/* LES IMPRIMEURS DE GORYEO. En Corée, en 1377, on imprime avec des caractères de métal, soixante-dix ans avant Mayence. Sous un pavillon aux tuiles céladon : le grand casier à caractères, la forme encrée qu'on frotte, les feuilles qui sèchent sur un fil, et les vases vert pâle qui ont fait la gloire du royaume. Une grue passe, curieuse. */
import { A, PI, sin, cos, abs, max, mix, lisse, hach, toit, perche, barre, rev, tore, vase, mobile, tour, allege, fonce } from './base.js';
import { scene, pose, coreen, dame, T, H } from './gens.js';
export function imprimerie(k, V) {
  const f = k.fins; k.boite('lisse', A.marbre2, 3.0, .2, 1.9, 0, -.04, -.1); for (const x of [-1.3, 1.3]) for (const z of [-.85, .65]) { k.cyl('lisse', '#2f8a6a', .065, .075, 1.45, 9, x, .16, z); f.cyl('lisse', A.laque, .08, .085, .2, 9, x, .16, z); } k.boite('lisse', '#2f8a6a', 2.75, .12, 1.65, 0, 1.56, -.1); for (let i = 0; i < 9; i++) f.boite('lisse', [A.laque, A.or, A.cobalt][i % 3], .16, .09, .05, -1.2 + i * .3, 1.57, .74);
  k.dans(0, 1.68, -.1, 0, 1, () => toit(k, 1.95, 1.35, .95, .05, .72, { c1: '#86c8ae', c2: '#56a088', sous: A.laque, rive: '#2f8a6a', leve: .16 }));
  /* casier : petits cubes de bronze rangés */
  k.boite('lisse', A.boisF, 1.35, 1.0, .1, -.5, .16, -.72); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { if (hach(i * 7 + j) < .12) continue; f.boite('lisse', hach(i + j * 9) > .5 ? '#d8a04a' : '#b8803a', .1, .1, .06, -1.07 + i * .142, .24 + j * .15, -.65); f.boite('lisse', '#5a3a1a', .05, .05 * hach(i * 3 + j * 5) + .015, .01, -1.07 + i * .142, .27 + j * .15, -.616); }
  /* table, forme encrée, feuille */
  k.boite('lisse', A.bois, 1.2, .08, .62, .35, .58, .22); for (const v of [-1, 1]) k.boite('lisse', A.boisF, .07, .45, .5, .35 + v * .5, .14, .22); k.boite('lisse', '#b8803a', .6, .06, .44, .2, .66, .22); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) f.boite('lisse', A.encre, .07, .03, .07, -.02 + i * .11, .715, .07 + j * .1); rev(f, 'lisse', A.encre, [[.05, 0], [.12, .05], [.1, .05], [0, .03]], 9, .75, .66, .2);
  /* vases céladon sur leur étagère et devant le pavillon */
  k.boite('lisse', A.boisC, .8, .05, .26, 1.0, .75, -.72); k.boite('lisse', A.boisC, .8, .05, .26, 1.0, 1.15, -.72); for (let i = 0; i < 3; i++) { vase(k, .74 + i * .26, .8, -.72, .62); vase(k, .74 + i * .26, 1.2, -.72, .5, '#b0dcc4'); } vase(k, 1.85, 0, .55, 1.5); vase(k, 2.2, 0, .15, 1.1, '#b0dcc4'); vase(k, -1.9, 0, .5, 1.25, '#b0dcc4');
  for (let i = 0; i < 8; i++) { const a = i * 2.4, y = .46 + .05 * (i % 2); f.boule('lisse', A.blanc, .035, 1.85 + cos(a) * .19, y, .55 + sin(a) * .19, { n: 5, sx: 1.4 }); }
  /* feuilles qui sèchent */
  for (const x of [-2.55, -1.55]) perche(k, A.boisC, [x, 0, 1.25], [x, 1.2, 1.25], .025, .025, 'lisse', 5); perche(f, A.boisF, [-2.6, 1.14, 1.25], [-1.5, 1.14, 1.25], .01, .01, 'lisse', 4); for (let i = 0; i < 3; i++) { const x = -2.38 + i * .33; V.pose(k, (u, v) => [x + (v - .5) * .27, 1.14 - .46 * u, 1.25], 4, 2, A.papier, u => u * .6, i * .3); V.pose(k, (u, v) => [x + (v - .5) * .17, 1.06 - .3 * u, 1.262], 4, 5, (u, v) => (Math.round(v * 5) % 2 ? A.encre : A.papier), u => u * .45, i * .3); }
  grue(k, -2.3, 0, .2, .4);
}
/* Grue à couronne rouge */
const grue = (k, x, y, z, ry) => k.dans(x, y, z, ry, 1, () => { const f = k.fins; k.boule('lisse', A.blanc, .15, 0, .62, 0, { n: 9, sx: 1.6, sy: .9 }); f.boule('lisse', A.encre, .1, -.22, .6, 0, { n: 7, sx: 1.5, sy: .8 }); f.tube('lisse', A.encre, [[.2, .68, 0], [.32, .82, 0], [.28, .98, 0], [.34, 1.1, 0]], .035, 8, 5); f.boule('lisse', A.blanc, .055, .36, 1.12, 0, { n: 7 }); f.boule('lisse', A.laque, .04, .36, 1.16, 0, { n: 6, sy: .6 }); f.cone('lisse', '#8a8a5a', .02, .2, 5, .47, 1.11, 0, { rz: -PI / 2 }); for (const v of [-1, 1]) perche(f, A.encre, [0, .5, v * .05], [.02, 0, v * .05], .014, .012, 'lisse', 4); });
export const typographes = k => scene(k, [
  [.25, 0.16, -.28, 0, coreen({ bouche: 'serre', tient: q => { q.boule('lisse', A.cuir, .06, 0, -.02, 0, { n: 8, sy: .6 }); } }), t => { const q = sin(t * 2.6); return { h: .35, pen: .28, pd: [-.08, .045, 0], pg: [.08, .045, 0], md: [-.02 + .12 * q, .14, .32], mg: [.16, .12, .28], t: [.1 * q, .25] }; }, 1.15],
  [-1.15, 0, 1.25, .6, coreen({ p: 1, c: '#f4e6d0', barbe: null, cv: 'noir', tete: null, coif: 'chignon', bouche: 'rit' }), t => pose('leve', { md: [-.16, .44, .1], od: null, mg: [.14, .36, .16 + .02 * sin(t * 2)], t: [-.4 + .2 * sin(t * .7), -.2] }), 1.15],
  [2.25, 0, .95, -.7, dame({ p: 0, c: '#9ad8c0', s: A.laque, robeL: 1 }), t => pose('montre', { md: [-.1, .14, .25 + .02 * sin(t * 3)], mg: [.1, .14, .25], t: [.2, .25] }), 1.15]
]);
void barre; void tore; void mobile; void tour; void abs; void max; void mix; void lisse; void allege; void fonce; void T; void H;
