/* LA FLORE : des cyprès de Sicile autour du jardin du Parrain, des palmiers de Los Angeles derrière le diner, des sapins dans la neige du Minnesota, des érables roux derrière San Francisco ;
   des roses rouges et blanches au jardin de la noce, des fleurs des champs près de la grange. */
import { semer, modele, fleurs } from '../../socle/index.js';
import { allege } from './communs.js';
import { PARRAIN, GRANGE } from './plan.js';
const ARBRES = { cypres: [[8.8, 11.2, .7], [4.6, 11.7, .65], [12.6, 8.6, .7]], palmier: [[-3.4, 3.8, .6], [-8.0, 3.9, .6]], sapin: [[-19.2, -5.4, .8], [-12.2, -2.9, .6], [-10.6, -3.9, .6]], automne: [[9.4, -9.2, .75], [11.8, -9.8, .8], [16.0, -8.9, .7]] };
export function arbres(ile) { for (const [e, L] of Object.entries(ARBRES)) { const P = L.filter(([x, z]) => ile.dedans(x, z) > .03 && ile.route.dist(x, z) > 1.5); P.forEach(([x, z]) => ile.reserver(x, z, .5)); semer(ile, modele(e, 0), P.map(([x, z, s], i) => ({ x, z, s, ry: i * 2.3 + x })), { enfonce: .04 }); } }
export function semis(ile) {
  const g = (c, zone, graine, n) => fleurs(ile, { n: allege() ? n >> 1 : n, couleurs: c, graine, zone });
  g(['#e8202a', '#ffffff', '#ff5c7a', '#ffd23a'], (x, z) => Math.hypot((x - PARRAIN[0]) / 3.2, (z - PARRAIN[1]) / 2.4) < 1 ? .7 : Math.hypot((x - GRANGE[0]) / 3.4, (z - GRANGE[1]) / 3.0) < 1 ? .6 : 0, 6, 300);
}
