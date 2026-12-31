/* HOLLYWOOD EN 1969, « ONCE UPON A TIME… IN HOLLYWOOD » : la villa basse au toit plat de l'acteur de westerns sur le retour, sa piscine bleue où il flotte sur un matelas, verre à la main,
   et sa doublure, chemise hawaïenne jaune, grimpée sur le toit pour réparer l'antenne qui branle. Le cabriolet crème aux ailerons attend dans l'allée, la chienne assise à côté ; les grands palmiers bordent la rue.
   Repère : le milieu de la façade, la piscine vers +z. */
import { PI, sin, cos, bx, barre, perle, lum, equipier, acteur, palmeLA, lon, BLANC, VITRE, NOIRS } from './communs.js';
const CREME = '#efe2bf', ROUGE = '#c0302c', CHROME = '#e4e6ee', EAU = '#4fd0ee';
/* Le cabriolet, capote baissée, nez vers +z : long, bas, ailerons pointus à l'arrière, banquettes rouges, pare-brise panoramique, chromes */
function cadillac(k) {
  k.boite('laque', CREME, .74, .2, 2.3, 0, .1, 0); k.boite('laque', CREME, .72, .06, .8, 0, .3, .72); k.boite('laque', CREME, .72, .06, .66, 0, .3, -.82); for (const v of [-1, 1]) { bx(k, 'laque', CREME, .05, .08, 2.3, v * .345, .3, 0); k.plaque('laque', CREME, [[-1.15, .3], [-.5, .3], [-1.18, .5]], .06, v * .33, 0, 0, { ry: -PI / 2 }); perle(k, 'lumineux', '#ff3a2a', .035, v * .33, .44, -1.15, { sz: 1.6 }); bx(k, 'metal', CHROME, .02, .025, 2.0, v * .375, .22, 0); }
  for (const [z, h] of [[.15, .14], [-.38, .14]]) { bx(k, 'tissu', ROUGE, .62, .08, .4, 0, .3, z); bx(k, 'tissu', ROUGE, .62, h, .08, 0, .36, z - .18); } bx(k, 'tissu', ROUGE, .66, .04, 1.1, 0, .25, -.12); k.dans(0, .36, .38, 0, 1, () => { for (const v of [-1, 1]) barre(k, 'metal', CHROME, [v * .33, 0, 0], [v * .31, .2, -.08], .025); barre(k, 'metal', CHROME, [-.31, .2, -.08], [.31, .2, -.08], .025); bx(k, 'lisse', '#bfe4ff', .6, .19, .01, 0, .005, -.04, 0, -.35); });
  for (const z of [-1.16, 1.16]) bx(k, 'metal', CHROME, .78, .08, .06, 0, .1, z); for (const v of [-1, 1]) perle(k, 'lumineux', '#fff2c0', .05, v * .25, .26, 1.15); bx(k, 'metal', CHROME, .4, .06, .02, 0, .2, 1.16); for (const [v, z] of [[-1, -.72], [1, -.72], [-1, .72], [1, .72]]) { lon(k, 'lisse', NOIRS, .13, .1, v * .34, .13, z, 12); lon(k, 'metal', CHROME, .06, .11, v * .34, .13, z, 8); }
}
export function hollywood(k, T) {
  const n = T.ici(k);
  /* la villa : murs blancs, toit plat débordant, grande baie vitrée, cheminée de pierre */
  k.boite('platre', '#f4efe4', 3.2, 1.0, 1.2, -.3, 0, -1.7); k.boite('lisse', '#6a4a36', 3.9, .1, 1.8, -.3, 1.0, -1.6); bx(k, 'lisse', '#e8e0d0', 3.95, .05, 1.85, -.3, 1.1, -1.6); lum(k, .8, q => { for (let i = 0; i < 4; i++) bx(q, 'lumineux', '#bfe6f2', .5, .62, .02, -1.4 + i * .58, .18, -1.09); }); for (let i = 0; i < 5; i++) bx(k, 'lisse', '#6a4a36', .05, .66, .04, -1.69 + i * .58, .16, -1.08);
  bx(k, 'lisse', '#c88a3a', .38, .78, .05, .95, 0, -1.08); k.boite('platre', '#a89a88', .4, 1.55, .4, -1.75, 0, -1.9); bx(k, 'lisse', '#e8ddc8', 3.0, .03, .55, -.3, 0, -.82);
  /* l'antenne de télé qui branle, et la doublure accroupie sur le toit */
  const an = T.piece(n, q => { barre(q, 'lisse', '#c8ccd8', [0, 0, 0], [0, 1.1, 0], .05); for (let i = 0; i < 5; i++) barre(q, 'lisse', '#c8ccd8', [-.36 + i * .04, .6 + i * .11, 0], [.36 - i * .04, .6 + i * .11, 0], .035); barre(q, 'lisse', '#c8ccd8', [0, 1.0, -.3], [0, 1.0, .3], .035); }, { x: .55, y: 1.15, z: -2.0 });
  const cl = acteur(T, n, { x: .2, y: 1.15, z: -1.85, ry: .9, s: .8 }, { haut: '#f2cf3a', veste: '#f2cf3a', bas: '#4a6a9a', p: 2, ch: 2, pieds: '#6a4a30', g: 'devant', plus: (q, a) => { for (let i = 0; i < 7; i++) perle(q, 'lisse', ['#e85a2a', '#2fa07a', '#ffffff'][i % 3], .025, .1 * cos(i * 2.2), .48 + .04 * i, .1 + .02 * sin(i)); bx(q, 'lisse', '#ffffff', .06, .12, .02, 0, .6, .118); } }, 'd');
  /* la piscine, le matelas qui dérive et l'acteur en peignoir, lunettes noires, verre à la main */
  bx(k, 'lisse', '#ece6da', 2.4, .1, 1.5, -.5, -.02, .55); lum(k, 1.15, q => bx(q, 'lumineux', EAU, 2.1, .02, 1.2, -.5, .07, .55)); barre(k, 'metal', CHROME, [.62, .1, .05], [.62, .42, .05], .025); barre(k, 'metal', CHROME, [.62, .42, .05], [.5, .42, .05], .025);
  const ma = T.piece(n, q => { q.boite('lisse', '#ffd64a', .3, .06, .78, 0, 0, 0); bx(q, 'lisse', '#ff7a3a', .3, .1, .14, 0, .03, -.32); equipier(q, 0, .05, .04, 0, { s: .62, assis: true, haut: '#e8483a', veste: '#e8483a', bas: '#e8483a', p: 2, ch: 4, d: [[.2, .55, .1], [.14, .62, .25]], plus: (r, a) => { bx(r, 'lisse', NOIRS, .2, .04, .02, 0, a.T + .02, .125); r.cyl('lisse', '#cfefff', .035, .028, .12, 8, a.md[0], a.md[1], a.md[2]); } }); }, { x: -.5, y: .1, z: .55, ry: .3 });
  /* le cabriolet dans l'allée, la chienne */
  k.dans(1.95, 0, .4, .1, 1, () => cadillac(k)); k.dans(2.6, 0, .2, -.5, .7, () => { k.boule('lisse', '#a8845a', .18, 0, .28, 0, { n: 10, sz: 1.3 }); k.boule('lisse', '#a8845a', .13, 0, .48, .18, { n: 10 }); k.boule('lisse', '#f0e6d8', .07, 0, .44, .28, { n: 8 }); for (const v of [-1, 1]) { barre(k, 'lisse', '#a8845a', [v * .08, .2, .12], [v * .08, 0, .14], .06); k.boule('lisse', '#8a6a48', .05, v * .07, .58, .16, { n: 6, sy: 1.2 }); perle(k, 'lisse', NOIRS, .018, v * .045, .51, .29); } });
  /* les palmiers de la rue */
  for (const [x, z, h] of [[-2.6, 1.6, 3.3], [-2.9, -.4, 2.8], [2.8, -1.6, 3.0], [1.2, 2.2, 2.7]]) k.dans(x, 0, z, x * 2, 1, () => palmeLA(k, h));
  T.anime(t => { an.rotation.z = .22 * sin(t * 2.4) * (.5 + .5 * sin(t * .7)); cl.d.rotation.set(-1.6 + .35 * sin(t * 4.8), 0, .2); const u = t * .16; ma.position.set(-.5 + .55 * cos(u), .1 + .01 * sin(t * 2), .55 + .3 * sin(u * 1.3)); ma.rotation.y = .3 + .6 * sin(u * .8); });
}
