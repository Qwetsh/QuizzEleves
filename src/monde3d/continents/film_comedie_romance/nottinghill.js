/* LA PORTE BLEUE DU QUARTIER LONDONIEN : un pan de maison blanche avec sa célèbre porte bleue, son imposte en éventail et ses marches, et à côté la petite librairie de voyage, vitrine pleine de livres.
   Au coin de la rue, le libraire timide bouscule la star de cinéma et renverse sur elle son jus d'orange, qui gicle en l'air. Repère : le pied de la porte, la rue vers +z. */
import { PI, sin, cos, bx, barre, perle, lum, acteur, arche, phase } from './communs.js';
const BLEU2 = '#1f5fc8';
export function nottingHill(k, T) {
  const n = T.ici(k);
  k.boite('lisse', '#f6f2ea', 1.3, 1.7, .3, 0, 0, -.15); k.boite('lisse', '#e8e0d4', 1.36, .1, .34, 0, 1.7, -.15); for (const v of [-1, 1]) k.boite('lisse', '#f6f2ea', .1, 1.15, .1, v * .42, .2, .05);
  bx(k, 'lisse', BLEU2, .5, .9, .04, 0, .2, .02); perle(k, 'metal', '#e8c86a', .035, .16, .65, .05); bx(k, 'metal', '#e8c86a', .14, .03, .02, 0, .82, .05); lum(k, 1.1, q => q.plaque('lumineux', '#ffe2a0', arche(.5, .25).map(([a, b]) => [a, b * .9]), .02, 0, 1.12, .02)); for (let i = 0; i < 2; i++) k.boite('pierre', '#d8d0c8', .8, .1, .3 - i * .12, 0, i * .1, .15 - i * .06);
  k.dans(1.25, 0, -.1, 0, 1, () => { k.boite('lisse', '#2a5a9a', 1.1, 1.5, .2, 0, 0, 0); k.boite('lisse', '#1d3f70', 1.16, .22, .26, 0, 1.25, 0); lum(k, 1.05, q => bx(q, 'lumineux', '#fff0d0', .8, .7, .02, 0, .3, .11)); for (let i = 0; i < 7; i++) bx(k, 'lisse', ['#d8202a', '#2a8a4a', '#e8c24a', '#5a3a8a'][i % 4], .07, .22 + .04 * (i % 3), .06, -.3 + i * .1, .32, .14); for (let i = 0; i < 6; i++) bx(k, 'lisse', ['#e86a2a', '#3a6ab8', '#f4f0e4'][i % 3], .08, .18, .06, -.25 + i * .1, .62, .14); });
  /* le libraire, la star, le jus d'orange qui gicle */
  const w = acteur(T, n, { x: .55, z: .75, ry: -1.2, s: 1.05 }, { haut: '#e8dcc8', bas: '#3a3a48', veste: '#5a5a6a', p: 2, ch: 2, coupe: 'court' }, 'gd'), a = acteur(T, n, { x: -.05, z: .85, ry: 1.3, s: 1.02 }, { haut: '#f4f0e8', bas: '#6a8aa8', p: 2, ch: 1, coupe: 'long', plus: q => { for (let i = 0; i < 3; i++) perle(q, 'lisse', '#f29a2a', .04 + .01 * i, -.02 + .04 * i, .5 - .06 * i, .115, { sz: .3 }); } }, 'gd');
  const G = [0, 1, 2, 3, 4].map(i => T.piece(n, q => perle(q, 'lumineux', '#ffa42a', .035 + .008 * (i % 2)), { eclat: 1.3 })), V = T.piece(n, q => { q.cyl('lisse', '#fbf8f0', .045, .035, .13, 8); q.cyl('lisse', '#ff9a1a', .042, .042, .02, 8, 0, .11, 0); });
  T.anime(t => { const u = phase(t, 3.5), s = Math.min(1, u * 5); w.d.rotation.set(-1.3 + .5 * s, 0, .2); w.g.rotation.set(-.3, 0, -.3); a.g.rotation.set(-.4 - 1.2 * s, 0, -.6); a.d.rotation.set(-.4 - 1.2 * s, 0, .6); a.corps.rotation.x = -.15 * s;
    V.position.set(.3, .75 + .4 * Math.sin(Math.min(1, u * 2) * PI) * (1 - u), .8); V.rotation.z = u * 6; G.forEach((g, i) => { const v = Math.min(1, u * 2.5), c = i * 1.26; g.position.set(.25 + cos(c) * .3 * v, .85 + .5 * v - .9 * v * v, .82 + sin(c) * .2 * v); g.scale.setScalar(u < .6 ? 1 : .001); }); });
}
