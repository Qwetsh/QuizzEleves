/* LA SALLE BLANCHE : murs blancs, sol blanc qui sonne au moindre pas, l'ordinateur sur son socle au milieu. L'espion en noir descend du plafond, suspendu à plat ventre au bout de son câble,
   bras écartés ; son complice le retient depuis la trappe. Une goutte de sueur tombe… et il la rattrape au vol, juste avant qu'elle touche le sol. Repère : le centre de la salle, l'avant vers +z. */
import { PI, sin, cos, bx, barre, perle, lum, equipier, phase, lisse, ENCRE } from './communs.js';
const B = '#f6f6f2', R = 1.3, H = 1.25;
export function coffre(k, T) {
  const n = T.ici(k);
  /* sol à carreaux pâles, murs du fond et des côtés, muret de devant, liseré lumineux, cadre du plafond et trappe */
  k.boite('lisse', '#e8eaec', 2 * R, .06, 2 * R, 0, 0, 0); for (let i = 1; i < 6; i++) { bx(k, 'lisse', '#c8ccd2', .015, .005, 2 * R - .1, -R + i * R / 3, .06, 0); bx(k, 'lisse', '#c8ccd2', 2 * R - .1, .005, .015, 0, .06, -R + i * R / 3); }
  k.boite('lisse', B, 2 * R, H, .12, 0, .06, -R + .06); for (const v of [-1, 1]) k.boite('lisse', B, .12, H, 2 * R, v * (R - .06), .06, 0); k.boite('lisse', B, 2 * R, .22, .12, 0, .06, R - .06);
  lum(k, 1.6, q => { bx(q, 'lumineux', '#cfefff', 2 * R - .2, .04, .02, 0, H - .1, -R + .13); for (const v of [-1, 1]) bx(q, 'lumineux', '#cfefff', .02, .04, 2 * R - .2, v * (R - .13), H - .1, 0); });
  for (const v of [-1, 1]) { bx(k, 'metal', '#9aa0aa', .06, .06, 2 * R, v * .4, H + .3, 0); barre(k, 'metal', '#9aa0aa', [v * (R - .06), H + .06, -R + .06], [v * .4, H + .3, -R + .06], .04); barre(k, 'metal', '#9aa0aa', [v * (R - .06), H + .06, R - .06], [v * .4, H + .3, R - .06], .04); }
  k.boite('metal', '#7a808a', .9, .06, .5, 0, H + .36, -.1); bx(k, 'lisse', '#15131a', .44, .02, .3, 0, H + .355, -.1);
  /* le socle et l'ordinateur */
  k.boite('lisse', B, .4, .5, .4, 0, .06, -.15); bx(k, 'lisse', '#2a2e38', .36, .04, .3, 0, .56, -.15); lum(k, 1.8, q => { bx(q, 'lumineux', '#4ac8ff', .28, .2, .02, 0, .6, -.3); bx(q, 'lumineux', '#7aff9a', .1, .02, .021, -.06, .72, -.29); });
  /* le complice à la trappe, penché, qui tient le câble */
  equipier(k, .08, H + .42, -.42, 0, { haut: ENCRE, bas: ENCRE, p: 5, ch: 3, g: [[-.1, .55, .2], [-.04, .45, .32]], d: [[.1, .55, .2], [.04, .45, .32]], s: .8 });
  /* l'espion suspendu, la goutte de sueur */
  const E = T.piece(n, q => { q.pousse(0, 0, 0, 0, .9, PI / 2); equipier(q, 0, -.62, 0, 0, { haut: ENCRE, bas: ENCRE, p: 1, ch: 3, pieds: ENCRE, g: [[-.33, .7, .03], [-.52, .72, .06]], d: [[.33, .7, .03], [.52, .72, .06]], plus: (r, a) => { bx(r, 'lisse', '#5a5a62', .3, .05, .2, 0, .52, -.06); } }); q.tire(); }), C = T.piece(n, q => q.cyl('lisse', '#2a2a30', .012, .012, 1, 5, 0, 0, 0), { y: H + .34, z: -.1 }), G = T.piece(n, q => perle(q, 'lisse', '#8ad4ff', .035, 0, 0, 0, { sy: 1.4 }), { s: .001 });
  T.anime(t => { const u = phase(t, 8), y = .95 - .28 * lisse(.05, .3, u) + .28 * lisse(.8, .97, u) + .015 * sin(t * 2.1); E.position.set(0, y, -.05); E.rotation.z = .04 * sin(t * .9); C.scale.set(1, H + .34 - y - .02, 1); C.position.y = y + .02;
    const v = (u - .4) / .18; if (v > 0 && v < 1) { G.scale.setScalar(1); G.position.set(.05, y - .1 - .38 * v * v, .48); } else G.scale.setScalar(.001); });
}
