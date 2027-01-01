/* L'ÉGLISE CREUSÉE DE LALIBELA : pas une pierre posée, tout est taillé d'un bloc, de haut en bas, dans le tuf rouge. Le bord de l'île est coupé comme un gâteau : on voit la fosse, l'église en croix et ses trois croix emboîtées sur le toit. Procession d'ombrelles à franges au pied ; là-haut, le tailleur de pierre a fini… et son échelle est restée en bas. */
import { E, PI, TAU, sin, cos, abs, max, mix, lisse, rev, barre, perche, tore, mobile, vif, hach, fonce, galette, caillou, echelle, corde, ombrelle, chamma, artisan, reine, turban, tour, ancre, allege } from './base.js';
import { scene, quidam, pose, T } from '../rome_antique/gens.js';
import { FOSSE, LALIBELA } from './plan.js';
const croix = (L, a) => [[-a, -L], [a, -L], [a, -a], [L, -a], [L, a], [a, a], [a, L], [-a, L], [-a, a], [-L, a], [-L, -a], [-a, -a]];
export const HE = 2.2; // du fond de la fosse au niveau du sol
export function eglise(k, ile, y0) {
  const f = k.fins, c = E.tuf, c2 = E.tuf2, X0 = FOSSE.x0 - LALIBELA[0], X1 = FOSSE.x1 - LALIBELA[0], Z0 = FOSSE.z0 - LALIBELA[1];
  /* parois taillées : fond, côtés qui suivent le bord de l'île */
  k.boite('roche', c2, X1 - X0 + .5, HE + .03, .5, (X0 + X1) / 2, 0, Z0 - .02); for (const [x, v] of [[X0 + .08, 1], [X1 - .08, -1]]) { let z = Z0; while (ile.dedans(LALIBELA[0] + x, LALIBELA[1] + z + .35) > .03 && z < 4.5) { const h = ile.hauteur(LALIBELA[0] + x - v * .55, LALIBELA[1] + z + .2) - y0; k.boite('roche', fonce(c2, .92 + .12 * hach(z * 10, 3)), .46, h + .05 + .05 * hach(z * 9, 1), .46, x, 0, z + .2); z += .42; } caillou(k, c2, .42, x, .35, z + .1, 3, { m: 'roche', sy: 1.3 }); caillou(k, c, .3, x - v * .12, 1.3, z - .05, 5, { m: 'roche', sy: 1.5 }); }
  /* niches et porte du tunnel dans la paroi du fond */
  for (const [x, y, s] of [[-1.72, .0, 1], [1.72, .0, 1], [-1.75, 1.2, .55], [1.78, 1.25, .5]]) { f.boite('lisse', E.tufF, .42 * s, .6 * s, .04, x, y, Z0 + .235); f.cyl('lisse', E.tufF, .21 * s, .21 * s, .04, 12, x, y + .6 * s - .02, Z0 + .235, { rx: PI / 2 }); }
  /* l'église : socle à marches, croix à bras égaux, bandeaux, fenêtres */
  const z = .0, S = [1.28, .5]; galette(k, 'lisse', c2, croix(S[0] + .3, S[1] + .3), .1, 0, 0, z); galette(k, 'lisse', c, croix(S[0] + .18, S[1] + .18), .2, 0, 0, z); galette(k, 'lisse', fonce(c, 1.08), croix(S[0] + .08, S[1] + .08), .3, 0, 0, z); galette(k, 'platre', c, croix(S[0], S[1]), HE - .1, 0, .1, z); for (const y of [.86, 1.42, HE - .14]) galette(f, 'lisse', fonce(c, 1.16), croix(S[0] + .045, S[1] + .045), .07, 0, y, z);
  /* toit : trois croix grecques emboîtées */
  [[1, 1.28, .5], [.0, 1.1, .36], [1, .94, .3], [0, .78, .2], [1, .62, .15], [0, .46, .075]].forEach(([j, L, a], i) => galette(f, 'lisse', j ? fonce(c, 1.2) : E.tufF, croix(L, a), .05, 0, HE - .02 + i * .034, z));
  const fen1 = (x, y, zz, ry, porte) => k.dans(x, y, zz, ry, 1, () => { f.boite('lisse', fonce(c, 1.2), porte ? .46 : .3, porte ? .66 : .38, .05, 0, 0, 0); f.boite('lisse', E.tufF, porte ? .3 : .17, porte ? .56 : .2, .03, 0, porte ? 0 : .05, .02); if (!porte) { f.cyl('lisse', E.tufF, .085, .085, .03, 10, 0, .24, .02, { rx: PI / 2 }); f.boite('lisse', fonce(c, 1.2), .03, .22, .02, 0, .06, .035); f.boite('lisse', fonce(c, 1.2), .15, .03, .02, 0, .15, .035); } for (const v of [-1, 1]) for (const w of [0, 1]) f.boite('lisse', fonce(c, 1.25), .07, .07, .08, v * (porte ? .22 : .14), w * (porte ? .58 : .31), .01); });
  fen1(0, .3, z + S[0] + .01, 0, true); fen1(0, 1.52, z + S[0] + .01, 0); for (const v of [-1, 1]) { fen1(v * .9, .42, z + S[1] + .01, 0); fen1(v * .9, .98, z + S[1] + .01, 0); fen1(v * .9, 1.54, z + S[1] + .01, 0); fen1(v * (S[1] + .01), 1.0, z + .9, v * PI / 2); fen1(v * (S[1] + .01), 1.54, z + .9, v * PI / 2); } for (let i = 0; i < 3; i++) k.boite('lisse', fonce(c, 1.1 - .06 * i), .7 + .12 * i, .1 * (3 - i), .16, 0, 0, z + S[0] + .32 + i * .14);
  /* l'échelle restée en bas ; éclats de taille */
  echelle(k, [1.9, .04, -.9], [1.62, 1.75, -1.55], .28, 8); for (let i = 0; i < 16; i++) caillou(f, i % 2 ? c : c2, .05 + .05 * hach(i, 1), -1.9 + 3.8 * hach(i, 2), .03, .4 + 1.5 * hach(i, 4), i);
}
export const procession = k => scene(k, [
  [-1.25, .02, 1.35, .35, chamma({ b: E.rouge, tient: q => ombrelle(q, 0, -.55, 0, { h: 1.15, r: .46, c: E.rouge, c2: E.or }) }), t => pose('debout', { md: [-.16, .24, .16], od: { d: [0, 1, 0] }, mg: [.13, .1, .16], t: [.2 * sin(t * .8), 0] })],
  [1.25, .02, 1.4, -.35, chamma({ p: 4, b: E.jade, cv: 'gris', barbe: 'longue', tient: q => ombrelle(q, 0, -.55, 0, { h: 1.15, r: .46, c: '#7a3fb0', c2: E.or }) }), t => pose('debout', { md: [-.16, .24, .16], od: { d: [0, 1, 0] }, mg: [.13, .1, .16], t: [.2 * sin(t * .8 + 2), 0] })],
  [-.5, .02, 1.98, .15, chamma({ b: E.or, tient: q => { q.cyl('lisse', E.boisC, .014, .014, 1.0, 5, 0, -.4, 0); q.boite('lisse', E.or, .05, .26, .03, 0, .56, 0); q.boite('lisse', E.or, .22, .05, .03, 0, .68, 0); for (const [x, y] of [[-.1, .705], [.1, .705], [0, .83]]) q.boule('lisse', E.or, .035, x, y, 0, { n: 6 }); } }), t => pose('debout', { md: [-.19, .2 + .01 * sin(t * 2), .16], od: { d: [0, 1, 0] }, mg: [.14, .02, .05] })],
  [.45, .02, 2.0, -.15, chamma({ p: 4, b: E.indigoC, porte: q => { q.cyl('lisse', E.rouge, .13, .09, .3, 11, 0, -.1, .06, { rx: 0 }); tore(q, 'lisse', E.or, .125, .014, 0, .17, .06, { rx: PI / 2, n: 11, f: 4 }); } }), t => pose('debout', { md: [-.03, .18 + .05 * abs(sin(t * 4)), .25], mg: [.15, .12, .17], t: [0, -.1] })],
  /* sur le toit : le tailleur sans échelle ; au bord : sa femme, qui avait prévenu, et deux curieux */
  [.55, HE + .1, .0, .3, artisan({ p: 3, c: E.lin, c2: E.or, bouche: 'oh', sourcils: .5, sueur: 1, tete: turban(E.lin), tient: T.marteau }), t => pose('tete', { md: [-.16, .44 + .03 * sin(t * 6), .05], od: { d: [.4, 1, 0] }, mg: [.2, .3 + .05 * sin(t * 3), .1], t: [.5 * sin(t * 1.3), .35] })],
  [1.35, HE + .02, -2.55, -.3, reine({ p: 3, c: E.lin, c2: E.rouge, coif: 'tresses', sourcils: .5 }), t => pose('hanches', { t: [.1, .25 + .08 * sin(t * 5)] })],
  [-1.2, HE + .02, -2.5, .2, chamma({ p: 4, enfant: true, b: E.turq, barbe: null, tete: null, bouche: 'rit', robeL: 0 }), t => pose('montre', { md: [.02, .22 + .03 * sin(t * 4), .28], t: [-.2, .25] })]
]);
void lisse; void mix; void max; void cos; void TAU; void rev; void barre; void perche; void mobile; void vif; void corde; void quidam; void tour; void ancre; void allege;
