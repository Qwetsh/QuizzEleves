/* LA FLORE du tour du monde : sapins dans la neige de l'Alaska, armoise argentée dans le désert, cocotiers autour du lagon, de la Floride et de Bombay, chênes des jardins anglais et des quais de Paris ;
   ajoncs fleuris en Irlande, hibiscus en Floride, en un seul semis de fleurs. */
import { semer, points, modele, fleurs } from '../../socle/index.js';
import { Kit, sin, cos, barre, perle, hasard, allege } from './communs.js';
import { zRoute } from './plan.js';
const armoise = () => { const k = new Kit(61), r = hasard(4); k.varie = .16; for (let i = 0; i < 30; i++) { const a = i * 2.4, e = .04 + .2 * Math.sqrt(i / 30), l = r(.2, .34) * (1.25 - e * 2.2), c = ['#8f9e78', '#a3ae8a', '#7f8f6c'][i % 3]; for (const v of [-.35, .35]) barre(k, 'feuille', c, [cos(a) * e * .5, -.02, sin(a) * e * .5], [cos(a + v) * (e + l * .4), l, sin(a + v) * (e + l * .4)], .06, 3, .014); if (i % 4 === 0) perle(k, 'feuille', '#c9b45a', .022, cos(a) * (e + l * .4), l, sin(a) * (e + l * .4)); } return k.groupe(); };
const SAPINS = [[-18.8, -3.4, .55], [-19.6, -1.6, .5], [-17.6, -1.6, .45], [-13.0, -2.6, .5], [-12.4, -4.8, .55], [-13.0, -6.9, .5], [-17.8, -7.0, .5], [-20.0, -4.4, .5], [-11.6, -6.2, .45], [-16.4, -8.4, .45]];
const PALMIERS = [[-4.4, 7.0, .8], [3.0, 7.2, .75], [2.8, 10.6, .8], [8.6, 9.2, .8], [2.4, 4.6, .7], [19.6, 5.4, .7]];
const CHENES = [[9.2, 3.6, .7, 'chene'], [15.6, 8.8, .65, 'pommier'], [13.6, -3.0, .6, 'chene'], [-1.0, -3.6, .55, 'chene'], [-6.4, -3.6, .5, 'chene'], [6.8, -2.8, .55, 'chene'], [-11.6, 2.6, .5, 'chene'], [-2.2, 2.8, .6, 'chene'], [-1.0, 4.6, .55, 'pommier']];
export function arbres(ile) {
  const ok = ([x, z]) => ile.dedans(x, z) > .03 && ile.libre(x, z, .45), poser = (L, nom, n = 3) => { const P = L.filter(ok); P.forEach(([x, z]) => ile.reserver(x, z, .4)); for (let v = 0; v < n; v++) semer(ile, modele(nom, v), P.filter((_, i) => i % n === v).map(([x, z, s], i) => ({ x, z, s, ry: i * 2.1 + v }))); };
  poser(SAPINS, 'sapin', 1); poser(PALMIERS, 'palmier', 1); poser(CHENES, 'chene', 1);
}
export function semis(ile) {
  semer(ile, armoise(), points(ile, { n: allege() ? 34 : 70, ecart: 1.0, s: [.7, 1.4], graine: 12, zone: (x, z) => (x < -10.5 && z > zRoute(x) + 1) ? .9 : 0 }), { ombre: false });
  semer(ile, modele('buisson', 1), points(ile, { n: allege() ? 14 : 26, ecart: 1.2, s: [.7, 1.1], graine: 5, zone: (x, z) => x > -9 && Math.abs(z - zRoute(x)) > 2.2 && !(x > 7 && x < 13 && z < -4) ? .5 : 0 }));
  fleurs(ile, { n: allege() ? 130 : 300, couleurs: ['#ffd84a', '#ff4f8a', '#ff7aa8', '#e8302c', '#fff3d0'], graine: 6, zone: (x, z) => (x > 6.8 && x < 13.2 && z < -3.6) || (x > 1.5 && x < 10 && z > 5) || (x > 8 && x < 16 && z > 3) ? .8 : 0, s: [.55, .85] });
}
