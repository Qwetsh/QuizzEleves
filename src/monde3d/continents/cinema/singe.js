/* LE GRAND SINGE : agrippé au sommet du palais, une dame en robe claire dans une main, l'autre bras qui chasse les biplans qui lui tournent autour.
   Repère du singe : celui du palais, y = 0 au dessus du perron (le fût monte à 9,4 ; la flèche à 11,6). */
import { THREE, Kit, PI, TAU, sin, cos, bx, barre, perle, equipier, IVOIRE, ROUGE, NOIR } from './communs.js';
const POIL = '#4a3a40', POIL2 = '#6a5458', CUIR = '#7d6862', FOND = '#2a1f24';
/* Membre : suite d'os [x, y, z] et d'épaisseurs, articulations rondes */
const membre = (k, c, P, e) => { for (let i = 0; i + 1 < P.length; i++) { barre(k, 'chaume', c, P[i], P[i + 1], e[i], 9, e[i + 1]); k.boule('chaume', c, e[i + 1] / 2, ...P[i + 1], { n: 9 }); } };
const main = (k, x, y, z, r = .21) => { k.boule('lisse', CUIR, r, x, y, z, { n: 10, sy: .8 }); for (let i = 0; i < 4; i++) { const a = -.9 + i * .6; barre(k, 'lisse', CUIR, [x + sin(a) * r * .6, y, z + cos(a) * r * .5], [x + sin(a) * r * 1.2, y + r * .9, z + cos(a) * r * .9], .09, 6, .07); } };
function corps(k) {
  /* jambes : un pied sur le fût, l'autre sur la lanterne */
  membre(k, POIL, [[-.86, 10.36, .42], [-1.16, 9.98, .74], [-1.04, 9.52, .62]], [.52, .42, .3]); k.boule('lisse', CUIR, .2, -1.04, 9.47, .76, { n: 10, sy: .5, sz: 1.5 });
  membre(k, POIL, [[-.36, 10.36, .42], [-.2, 10.56, .92], [-.36, 10.14, .8]], [.52, .42, .3]); k.boule('lisse', CUIR, .2, -.36, 10.08, .92, { n: 10, sy: .5, sz: 1.5 });
  /* bassin, torse, poitrail plus clair, épaules */
  k.boule('chaume', POIL, .52, -.6, 10.42, .4, { n: 14, sy: .95 }); k.boule('chaume', POIL, .64, -.57, 10.98, .42, { n: 16, sy: 1.12, sz: .84 }); k.boule('lisse', POIL2, .42, -.56, 11.04, .7, { n: 12, sy: .82, sz: .5 }); for (const v of [-1, 1]) k.boule('chaume', POIL, .34, -.57 + v * .5, 11.34, .42, { n: 11 });
  /* tête : crête, arcade, museau, gueule ouverte et crocs */
  k.boule('chaume', POIL, .32, -.56, 11.8, .58, { n: 14, sy: 1.05 }); k.boule('chaume', POIL, .23, -.56, 12.02, .48, { n: 11, sy: 1.2 }); k.boule('lisse', CUIR, .2, -.56, 11.64, .82, { n: 12, sy: .8 }); k.boule('chaume', POIL, .2, -.56, 11.93, .74, { n: 10, sx: 1.3, sy: .42, sz: .7 }); for (const v of [-1, 1]) { const e = k.eclat; k.eclat = 1.6; perle(k, 'lumineux', '#ffd27a', .045, -.56 + v * .115, 11.85, .875); k.eclat = e; perle(k, 'lisse', CUIR, .09, -.56 + v * .32, 11.8, .55); perle(k, 'lisse', FOND, .025, -.56 + v * .045, 11.7, 1.02); }
  k.boule('lisse', '#2a0f14', .13, -.56, 11.58, .96, { n: 10, sy: .75 }); for (const v of [-1, 1]) for (const [y, s] of [[11.64, -1], [11.53, 1]]) k.cone('lisse', IVOIRE, .03, .09, 5, -.56 + v * .075, y - (s < 0 ? .09 : 0), 1.05, { rx: s < 0 ? PI : 0 });
  /* bras droit replié : la dame dans la paume */
  membre(k, POIL, [[-.08, 11.32, .46], [.42, 10.86, .7], [.24, 10.74, 1.18]], [.42, .36, .3]); main(k, .24, 10.7, 1.3, .24);
  equipier(k, .24, 10.86, 1.3, .2, { s: .46, haut: '#f4ead8', robe: true, coupe: 'long', chev: '#f0cf6a', p: 2, g: 'leve', d: 'leve', pieds: '#f4ead8' });
}
/* Biplan : nez vers +x, envergure 1,25 */
function biplan(k, c = '#e0aa32', c2 = '#5d6e3c') {
  barre(k, 'lisse', c2, [-.56, .03, 0], [.3, 0, 0], .08, 8, .24); k.cyl('lisse', '#33323c', .125, .125, .1, 10, .34, -.05, 0, { rz: PI / 2 }); perle(k, 'lisse', '#c9c2cf', .05, .41, 0, 0); for (const r of [0, PI / 2]) bx(k, 'lisse', '#4a3426', .02, .56, .055, .42, -.28, 0, 0, r);
  bx(k, 'lisse', c, .3, .025, 1.25, .08, .17, 0); bx(k, 'lisse', c, .26, .025, 1.1, .05, -.08, 0); for (const v of [-1, 1]) { for (const x of [-.02, .16]) barre(k, 'lisse', '#4a3426', [x, -.07, v * .42], [x + .03, .18, v * .46], .02); barre(k, 'lisse', '#4a3426', [.08, .1, v * .08], [.1, .18, v * .14], .02); k.cyl('lisse', IVOIRE, .1, .1, .008, 12, .08, .194, v * .46); k.cyl('lisse', ROUGE, .055, .055, .008, 10, .08, .2, v * .46); barre(k, 'lisse', '#4a3426', [.12, -.08, v * .1], [.16, -.22, v * .15], .02); k.cyl('lisse', NOIR, .06, .06, .04, 10, .16, -.24, v * .15, { rx: PI / 2 }); }
  bx(k, 'lisse', c, .2, .02, .46, -.5, .04, 0); k.plaque('lisse', c, [[-.62, .04], [-.42, .04], [-.5, .25], [-.61, .23]], .02, 0, 0, 0); perle(k, 'lisse', '#e8b48c', .05, -.1, .15, 0); k.boule('lisse', '#5a3a26', .054, -.11, .165, 0, { n: 8, sy: .8 });
}
/* (X, Y, Z) = pied de la façade du palais, sur le perron. Rend maj(t). */
export function singe(k, g, X, Y, Z) {
  k.dans(X, Y, Z, 0, 1, () => corps(k));
  /* le bras qui bat l'air, autour de l'épaule */
  const q = new Kit(91); membre(q, POIL, [[0, 0, 0], [-.5, .5, .08], [-.3, 1.18, .2]], [.44, .38, .3]); main(q, -.3, 1.24, .22, .24); const bras = q.groupe(); bras.position.set(X - 1.06, Y + 11.32, Z + .46); g.add(bras);
  /* trois biplans en ronde */
  const C = [X - .5, Y + 12.1, Z + .5], A = [['#e0aa32', '#5d6e3c'], ['#d9d2c0', '#a8413c'], ['#e0aa32', '#3f5a7a']].map(([c, c2], i) => { const b = new Kit(92 + i).simple(), o = new THREE.Group(); biplan(b, c, c2); o.add(b.groupe()); o.rotation.order = 'YXZ'; o.userData.vif = true; g.add(o); return o; });
  return t => { bras.rotation.set(.18 * sin(t * 1.7), .25 * sin(t * .9), .32 * sin(t * 2.3) - .1); A.forEach((o, i) => { const a = t * (.5 + .04 * i) + i * TAU / 3, R = 3.5 + .7 * sin(i * 2.2 + t * .21); o.position.set(C[0] + cos(a) * R, C[1] + .55 * sin(t * .7 + i * 2.1) + (i - 1) * .5, C[2] + sin(a) * R * .8); o.rotation.set(-.42, -a - PI / 2, .1 * sin(t * 1.3 + i)); }); };
}
