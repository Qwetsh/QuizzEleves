/* LE DÉSERT DES CAMIONS DE GUERRE : le gros porteur noir et sa citerne d'argent tourne sur la piste, poursuivi par le camion-concert, son mur de haut-parleurs, ses tambours,
   et le guitariste en rouge suspendu à ses élastiques, dont la guitare à deux manches crache des flammes. Les gamins de guerre au crâne blanc s'accrochent, une explosion en envoie un en l'air.
   Au bord, les trois pitons de la citadelle, coiffés de jardins, lâchent leur cascade. Repère : celui de l'île. */
import { PI, sin, cos, bx, barre, perle, lum, hor, equipier, acteur, trajet, phase, roue, boum, voltige, fumee, feuillage, ACIER, ENCRE, BLANC } from './communs.js';
import { PISTE } from './plan.js';
const PEAU = '#ece6dc', crane = (o = {}) => ({ haut: PEAU, bas: '#3a3430', peau: PEAU, coupe: 'aucun', pieds: '#2a2420', ...o, plus: (q, a) => { for (const v of [-1, 1]) perle(q, 'lisse', '#1a1418', .028, v * .046, a.T + .01, .118); bx(q, 'lisse', '#1a1418', .1, .03, .02, 0, a.T - .05, .122); } });
function porteur(q) {
  q.boite('lisse', '#2a2420', .62, .14, 2.7, 0, .22, -.25); q.boite('lisse', '#24201e', .68, .52, .55, 0, .36, .72); q.boite('lisse', '#34302c', .62, .3, .5, 0, .36, 1.18); bx(q, 'lisse', '#4a6070', .56, .17, .02, 0, .64, 1.0); bx(q, 'metal', ACIER, .52, .26, .04, 0, .38, 1.44);
  for (let i = 0; i < 6; i++) q.cone('metal', ACIER, .03, .24, 6, -.25 + i * .1, .32, 1.46, { rx: PI / 2 }); for (const v of [-1, 1]) { barre(q, 'metal', ACIER, [v * .37, .4, .48], [v * .37, 1.3, .48], .08, 8); q.cone('metal', ACIER, .06, .12, 8, v * .37, 1.3, .48); }
  hor(q, 'metal', '#c4cad4', .34, 1.55, 0, .76, -.62, 18); for (const z of [-1.3, -.9, -.35, .1]) q.tore('metal', '#8a909a', .345, .025, 0, .76, z, { n: 20 }); bx(q, 'lisse', '#5a4a3a', .3, .06, 1.4, 0, 1.1, -.6);
  for (const z of [1.05, .2, -.75, -1.3]) for (const v of [-1, 1]) roue(q, v * .34, .18, z, .18, .12);
  equipier(q, -.08, 1.1, -.9, .4, crane({ g: 'leve', d: 'hanche' })); equipier(q, .1, 1.1, -.3, -.3, crane({ g: 'devant', d: 'leve' }));
}
function concert(q) {
  q.boite('lisse', '#2a2420', .62, .14, 2.3, 0, .22, -.1); q.boite('lisse', '#8a3a24', .66, .48, .55, 0, .36, .78); bx(q, 'lisse', '#4a6070', .56, .16, .02, 0, .62, 1.06); for (const z of [.9, .05, -.85]) for (const v of [-1, 1]) roue(q, v * .34, .18, z, .18, .12);
  /* le mur de haut-parleurs, face à l'avant */
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = -.45 + i * .3, y = .38 + j * .34; q.boite('lisse', '#1c1a1e', .29, .33, .34, x, y, .2); q.cyl('lisse', '#6a6a72', .1, .1, .02, 12, x, y + .16, .37, { rx: PI / 2 }); perle(q, 'lisse', '#2a2a30', .04, x, y + .165, .39, { sz: .4 }); }
  /* les tambours à l'arrière et leurs batteurs */
  for (const [x, z] of [[-.2, -.55], [.2, -.55], [-.2, -1.0], [.2, -1.0]]) { q.cyl('lisse', '#a8743a', .15, .15, .22, 12, x, .36, z, { rz: PI / 2 }); q.cyl('lisse', '#efe2c8', .155, .155, .01, 12, x - .115, .36, z, { rz: PI / 2 }); } equipier(q, 0, .36, -.78, 0, crane({ g: 'leve', d: 'leve', s: .9 }));
  /* potence des élastiques, au-dessus de la cabine */
  for (const v of [-1, 1]) barre(q, 'metal', '#5a5048', [v * .3, .9, .45], [v * .25, 2.0, .7], .06); barre(q, 'metal', '#5a5048', [-.27, 2.0, .7], [.27, 2.0, .7], .06);
}
/* Le guitariste : combinaison rouge, masque blanc, guitare blanche à deux manches */
const guitariste = q => { equipier(q, 0, -1.0, 0, 0, { haut: '#d8282a', bas: '#d8282a', peau: '#f2ece4', chev: '#2a2024', coupe: 'long', pieds: ENCRE, g: [[.2, .55, .12], [.06, .5, .26]], d: [[.2, .6, .1], [.16, .72, .3]] }); q.pousse(.02, -.48, .24, 0, 1, 0, .55); q.plaque('lisse', BLANC, [[-.16, -.12], [.16, -.12], [.2, .06], [.08, .12], [-.08, .12], [-.2, .06]], .05, 0, 0, 0); for (const x of [-.06, .06]) bx(q, 'lisse', '#e8e0d0', .04, .5, .03, x, .1, 0); q.tire(); for (const v of [-1, 1]) barre(q, 'lisse', '#2a2024', [v * .12, -.3, 0], [v * .25, .08, 0], .02, 4); };
export function desert(k, T, H) {
  /* la piste et ses deux camions */
  const [a, b, u, v] = PISTE, P = Array.from({ length: 24 }, (_, i) => { const w = i / 24 * 2 * PI, x = a + cos(w) * u, z = b + sin(w) * v; return [x, H(x, z) + .02, z]; }), C = trajet(P);
  const R = T.piece(null, porteur, { s: 1.05 }), D = T.piece(null, concert), G = T.piece(D, guitariste, { y: 1.92, z: .72 }), F = T.piece(G, q => { lum(q, 2.4, () => q.cone('lumineux', '#ffe27a', .1, .55, 10, 0, 0, 0, { rx: PI / 2 })); lum(q, 1.7, () => q.cone('lumineux', '#ff6a1e', .16, .85, 10, 0, -.05, 0, { rx: PI / 2 })); }, { x: -.29, y: .05, z: .3 });
  fumee(D, 0, .1, -1.4, { couleur: '#e8c890', taille: 1.0, monte: .45, n: 6, opacite: .3, vent: 0 });
  T.anime(t => { C(t * .028, R, .5); C(t * .028 - .17, D, .5); G.rotation.z = .12 * sin(t * 2.3); G.position.y = 1.92 + .08 * sin(t * 4.6); const f = phase(t, 2.6); F.scale.setScalar(f < .55 ? .8 + .25 * sin(t * 37) : .001); });
  /* la citadelle : trois pitons de roche, des jardins pendus en haut, la cascade qu'on lâche */
  for (const [x, z, h, r] of [[-19.4, -6.0, 3.6, .75], [-18.2, -7.7, 4.4, .85], [-16.8, -8.6, 3.3, .7]]) { const y = H(x, z) - .2; k.tour('roche', '#b07a52', [[r * 1.5, 0], [r * 1.1, .5], [r * .95, h * .45], [r * 1.05, h * .8], [r * 1.25, h], [r * 1.15, h + .12], [0, h + .14]], 14, x, y, z); feuillage(k, '#4f9a3a', r * 1.1, x, y + h + .05, z, x, { leger: true }); for (let i = 0; i < 4; i++) feuillage(k, '#3f8a34', .25, x + cos(i * 1.6) * r, y + h - .3, z + sin(i * 1.6) * r, i, { leger: true }); }
  const ch = T.piece(null, q => { for (let i = 0; i < 5; i++) q.cyl('lisse', '#8fd0f0', .12 - i * .012, .14 - i * .012, 4.3, 8, .05 * sin(i), -4.3, .04 * i); lum(q, 1.2, () => q.boule('lumineux', '#e8f6ff', .3, 0, -4.4, 0, { sy: .4 })); }, { x: -18.2, y: H(-18.2, -7.7) + 4.2, z: -6.8 }); T.anime(t => { ch.scale.set(1, phase(t, 9) < .45 ? 1 : .001, 1); });
  /* l'explosion au milieu de la piste et le gamin qui s'envole */
  const X = -14.2, Z = -5.4, Y = H(X, Z); boum(T, null, [X, Y + .2, Z], { s: 1.3, periode: 6.5, decal: .2 }); voltige(T, null, [X, Y + .2, Z], [X - 1.4, Y, Z + .4], { h: 1.8, periode: 6.5, decal: .18, o: crane({ g: 'leve', d: 'leve' }) });
  for (const [x, z, s] of [[-12.6, -3.7, .4], [-16.6, -3.0, .5], [-12.3, -7.6, .45]]) { const y = H(x, z); k.roc('roche', '#b8865a', s, x, y + s * .3, z, x * 3, { sy: .7 }); }
  for (const [x, z] of [[-11.9, -4.6], [-12.1, -4.2], [-11.7, -4.0]]) k.cyl('metal', '#7a3a2a', .14, .14, .38, 10, x, H(x, z) - .02, z);
}
