/* LE MOTARD FANTÔME : dans la nuit de Gotham, le motard au crâne en flammes, blouson de cuir et chaîne, tourne en rond sur sa moto aux roues de feu ;
   il laisse derrière lui un anneau de flammèches qui brûlent dans l'herbe. Se pose au centre de sa boucle. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, equipier, trajet } from './communs.js';
const RX = 2.0, RZ = .85, FEU = ['#ff5a1a', '#ff9a2a', '#ffd84a'];
const flamme = (q, x, y, z, s, i) => lum(q, 2.8, r => { r.cone('lumineux', FEU[i % 3], .07 * s, .24 * s, 6, x, y, z); r.cone('lumineux', FEU[(i + 1) % 3], .045 * s, .16 * s, 5, x + .03 * s, y, z + .02); });
const moto = q => { for (const x of [-.36, .36]) { lum(q, 2.6, r => r.tore('lumineux', '#ff7a1a', .2, .045, x, .22, 0, { n: 16 })); q.cyl('metal', '#c8ccd6', .06, .06, .1, 8, x, .17, 0, { rx: PI / 2 }); }
  barre(q, 'metal', '#c8ccd6', [-.36, .22, 0], [.1, .5, 0], .05); barre(q, 'metal', '#c8ccd6', [.36, .22, 0], [.25, .62, 0], .04); q.boite('metal', '#2a2a30', .5, .18, .18, -.05, .3, 0); bx(q, 'metal', '#c8ccd6', .04, .04, .44, .26, .62, 0);
  for (let i = 0; i < 4; i++) flamme(q, -.36 + (i % 2) * .72, .32, (i < 2 ? -1 : 1) * .03, 1.1, i); };
export function fantome(k, T) {
  /* l'anneau de flammèches */
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; flamme(k, cos(a) * RX, 0, sin(a) * RZ, .9 + .4 * sin(i * 2.7), i); }
  const n = T.ici(k), F = T.noeud(n), M = T.piece(F, moto, { ry: -PI / 2, s: 1.25 });
  T.piece(M, q => equipier(q, 0, 0, 0, 0, { assis: true, haut: '#2a2228', veste: '#1a1418', bas: '#2a2a34', peau: '#f2ead8', coupe: 'aucun', pieds: '#1a1a1a', g: 'devant', d: 'devant', plus: (r, b) => { for (const v of [-1, 1]) perle(r, 'lisse', '#1a1010', .035, v * .045, b.T + .01, .105); bx(r, 'lisse', '#2a1a1a', .08, .012, .02, 0, b.T - .07, .118); barre(r, 'metal', '#c8ccd6', [-.13, .68, .05], [.12, .45, .12], .02, 4);
    for (let i = 0; i < 7; i++) flamme(r, cos(i * .9) * .07, b.T + .08 + .02 * (i % 2), sin(i * .9) * .07 - .02, 1.4 - .1 * (i % 3), i); } }), { x: -.05, y: .2, ry: PI / 2, s: .85 });
  const voie = trajet(Array.from({ length: 12 }, (_, i) => [cos(i / 12 * TAU) * RX, 0, sin(i / 12 * TAU) * RZ]));
  T.anime(t => { voie(t * .12, F); F.rotation.z = -.22; });
}
