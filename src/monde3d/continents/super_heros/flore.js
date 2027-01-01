/* LA FLORE ET LES RÉVERBÈRES : à Gotham, des arbres morts et des réverbères de fonte qui jettent des flaques de lumière jaune sur le pavé mouillé ;
   dans la grande ville, cerisiers en fleurs dans l'herbe fleurie ; sur la montagne du Wakanda, la jungle de palmiers et de buissons. */
import { semer, modele, fleurs, points } from '../../socle/index.js';
import { bec } from '../film_muet_age_or/communs.js';
import { allege } from './communs.js';
import { zRoute, crepuscule } from './plan.js';
const ARBRES = { mort: [[-13.6, 4.4, .6], [-20.2, 3.0, .55], [-5.6, 11.2, .55], [-15.2, -10.2, .5]], cerisier: [[5.0, 4.8, .55], [12.0, 6.6, .55], [3.0, 12.2, .5], [13.4, 9.8, .5], [4.2, -3.6, .5]] }, PALMIERS = [[20.4, 2.6, .6], [17.6, 2.8, .5]];
export function arbres(ile) { for (const [e, L] of Object.entries(ARBRES)) { const P = L.filter(([x, z]) => ile.dedans(x, z) > .03 && ile.route.dist(x, z) > 1.5); P.forEach(([x, z]) => ile.reserver(x, z, .5)); semer(ile, modele(e, 0), P.map(([x, z, s], i) => ({ x, z, s, ry: i * 2.3 + x })), { enfonce: .04 }); }
  const J = points(ile, { n: allege() ? 8 : 14, s: [.45, .7], ecart: 1.0, zone: (x, z) => x > 14.6 && z < -3.2 ? 1 : 0, graine: 4, reserve: true }); const Q = PALMIERS.filter(([x, z]) => ile.libre(x, z, .5)).map(([x, z, s]) => ({ x, z, s, ry: x })); semer(ile, modele('palmier', 0), [...Q, ...J.filter((_, i) => i % 2)], { enfonce: .05 }); semer(ile, modele('buisson', 0), J.filter((_, i) => !(i % 2)), { enfonce: .05 }); }
/* Réverbères le long de la rue de Gotham, alternés d'un trottoir à l'autre */
export function reverberes(k, ile, L) { for (const [x, c] of [[-19.2, 1], [-15.6, -1], [-12.2, 1], [-8.8, -1], [-5.4, 1]]) { const z = zRoute(x) + c * 1.45; ile.reserver(x, z, .3); bec(k, x, ile.hauteur(x, z) - .02, z, { h: 1.55, e: 2.2 }); L.push([x, z, 1.15, '#ffcf7a', .9]); } }
export const semis = ile => fleurs(ile, { n: allege() ? 120 : 240, couleurs: ['#ff5c7a', '#ffd23a', '#ffffff', '#5aa0ff', '#ff8a2a'], graine: 6, zone: (x, z) => x > crepuscule(z) + 1.6 ? 1 : 0 });
