/* ENDOR, LA FORÊT : des séquoias géants qui portent le village des Ewoks (huttes rondes au toit de chaume sur des plateformes, ponts de corde, torches),
   et entre leurs troncs, deux motos volantes qui se poursuivent à toute allure au ras du sol, un éclaireur impérial en blanc et le héros en noir. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, ewok, corde, equipier, casqueSoldat, trajet, phase, BLANC, NOIRV } from './communs.js';
const TRONC = '#8a4a32', TRONCF = '#6a3624', SAPIN = '#2f5a2c', CHAUME = '#b08a52', PL = '#8a6a44';
/* [x, z, hauteur, plateformes [y, rayon]] dans le repère du village */
export const SEQUOIAS = [[-2.8, 1.0, 6.6, [[2.4, 1.1], [3.9, .9]]], [-.4, -1.5, 7.0, [[3.2, 1.2]]], [1.4, 1.8, 6.2, [[2.0, 1.0], [3.6, .85]]], [3.2, -1.6, 6.8, [[2.8, 1.15]]], [-1.8, -3.4, 6.0, []], [.9, -3.6, 6.4, [[4.0, .9]]]];
export function village(k, T) {
  const o = T.ici(k), ponts = [];
  for (const [x, z, h, P] of SEQUOIAS) {
    k.tour('ecorce', TRONC, [[.75, 0], [.5, .25], [.4, .8], [.36, 3], [.28, h - 1.2], [.1, h]], 12, x, 0, z); for (let i = 0; i < 5; i++) { const a = i * 1.26 + x; k.tube('ecorce', TRONCF, [[x + cos(a) * .3, .5, z + sin(a) * .3], [x + cos(a) * .7, .1, z + sin(a) * .7], [x + cos(a) * .95, -.08, z + sin(a) * .95]], .09, 5, 5); }
    for (let i = 0; i < 4; i++) { const y = h - 2.6 + i * .62, r = 1.15 - i * .24; k.cone('feuille', i % 2 ? SAPIN : '#386a32', r, 1.2, 9, x, y, z); }
    P.forEach(([y, r], j) => { k.cyl('planches', PL, r, r, .08, 16, x, y, z); k.tore('bois', '#6a4a2c', r, .025, x, y + .32, z, { rx: PI / 2, n: 20 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; barre(k, 'bois', '#6a4a2c', [x + cos(a) * r, y, z + sin(a) * r], [x + cos(a) * r, y + .32, z + sin(a) * r], .03); barre(k, 'bois', '#5a3a22', [x + cos(a) * r * .95, y, z + sin(a) * r * .95], [x + cos(a) * .35, y - .5, z + sin(a) * .35], .04); }
      for (let i = 0; i < 2; i++) { const a = j * 2 + i * 2.6 + x, hx = x + cos(a) * (r - .28), hz = z + sin(a) * (r - .28); k.cyl('planches', '#9a7a52', .24, .26, .34, 10, hx, y + .08, hz); k.cone('chaume', CHAUME, .36, .4, 10, hx, y + .42, hz); bx(k, 'lisse', '#2a1e14', .1, .18, .02, hx + cos(a) * .25, y + .08, hz + sin(a) * .25, -a + PI / 2); }
      lum(k, 2.2, () => { const a = j * 2 + 1.3 + x; perle(k, 'lumineux', '#ffb04a', .06, x + cos(a) * r, y + .46, z + sin(a) * r); }); barre(k, 'bois', '#5a3a22', [x + cos(j * 2 + 1.3 + x) * r, y, z + sin(j * 2 + 1.3 + x) * r], [x + cos(j * 2 + 1.3 + x) * r, y + .42, z + sin(j * 2 + 1.3 + x) * r], .03);
      ponts.push([x, z, y, r]); });
  }
  /* les ponts de corde entre plateformes voisines */
  for (const [a, b] of [[0, 3], [2, 5], [1, 4], [2, 6]]) { const A = ponts[a], B = ponts[b]; if (!A || !B) continue; const d = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / d, uz = (B[1] - A[1]) / d, p = [A[0] + ux * A[3], A[2] + .02, A[1] + uz * A[3]], q = [B[0] - ux * B[3], B[2] + .02, B[1] - uz * B[3]], C = corde(p, q, .35, 10);
    for (const v of [-1, 1]) k.tube('lisse', '#8a7a5a', corde([p[0] - uz * v * .2, p[1] + .35, p[2] + ux * v * .2], [q[0] - uz * v * .2, q[1] + .35, q[2] + ux * v * .2], .35, 8), .018, 10, 4); C.forEach(([x, y, z]) => bx(k, 'planches', PL, .42, .03, .12, x, y, z, Math.atan2(ux, uz))); }
  /* quelques Ewoks de garde sur les plateformes */
  ponts.slice(0, 5).forEach(([x, z, y, r], i) => T.piece(o, q => ewok(q, i), { x: x + cos(i * 2.1) * (r - .25), y: y + .08, z: z + sin(i * 2.1) * (r - .25), ry: i * 2.1 + PI / 2, s: .85 }));
  /* la poursuite en motos volantes */
  const voie = trajet([[-4.4, .7, 2.2], [-1.2, .75, 3.3], [2.6, .7, 3.6], [4.9, .8, 1.6], [4.8, .7, -1.0], [2.2, .75, -.2], [.3, .7, .2], [-1.6, .7, -.9], [-3.8, .8, -1.0]]);
  const moto = (pilote) => T.piece(o, q => { bx(q, 'lisse', '#4a4e44', .2, .16, .8, 0, -.05, -.15); bx(q, 'lisse', '#6a6e62', .26, .12, .3, 0, -.1, -.5); for (const v of [-1, 1]) barre(q, 'metal', '#8a8e86', [v * .05, .02, .2], [v * .05, .0, 1.0], .035); for (const v of [-1, 1]) bx(q, 'lisse', '#5a5e54', .03, .14, .26, v * .14, -.06, .95); lum(q, 2, () => q.cyl('lumineux', '#ff8a4a', .08, .08, .02, 8, 0, -.06, -.66, { rx: PI / 2 })); q.pousse(0, .02, -.1, 0, .8); equipier(q, 0, -.2, 0, 0, { ...pilote, assis: true, g: 'devant', d: 'devant' }); q.tire(); }, {});
  const M = [moto({ haut: BLANC, bas: '#2a2a30', pieds: NOIRV, coupe: 'aucun', plus: (q, a) => { casqueSoldat(q, a.T); bx(q, 'lisse', '#111116', .2, .05, .03, 0, a.T - .01, .14); } }), moto({ haut: NOIRV, bas: NOIRV, pieds: NOIRV, chev: '#c9a050', p: 2 })];
  T.anime(t => M.forEach((m, i) => { const u = phase(t, 11, -i * .035); voie(u, m); m.position.y += .06 * sin(t * 5 + i); m.rotation.z = .25 * sin(u * TAU * 3); }));
}
