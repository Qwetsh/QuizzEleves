/* LA FLORE : chaque film garde son paysage. Sapins sombres le long de la voie ferrée et autour de la baie de l'orque, chênes du Sud autour du banc, arbres d'automne près de la classe et de la maison aux roses,
   palmiers de Los Angeles autour du vidéoclub, du dressing et du bar de plage. Pelouses fleuries devant la maison aux roses, champ de fleurs mauves pour les deux sœurs. */
import { semer, modele, fleurs, distPolyligne } from '../../socle/index.js';
import { allege } from './communs.js';
import { VOIE, COURSE, POURPRE } from './plan.js';
const ARBRES = {
  sapin: [[7.6, -11.0, .8], [9.4, -12.2, .9], [13.4, -12.0, .75], [15.2, -10.9, .85], [8.9, -9.4, .7], [13.6, -8.6, .65], [-19.6, 6.0, .75], [-18.9, 9.4, .85], [-12.0, 9.8, .7], [-19.9, -8.6, .8]],
  chene: [[-12.6, 1.2, .7], [-6.4, 7.4, .65], [-10.4, 7.6, .6], [-13.2, 6.4, .55], [-14.2, -1.4, .6], [-8.0, -10.8, .55], [-8.6, 12.0, .6]], automne: [[2.6, 10.2, .6], [7.6, 9.9, .55], [8.9, 11.2, .5], [13.1, 11.1, .5], [-4.9, 10.6, .55], [12.6, 1.4, .55], [16.6, 1.0, .5]],
  palmier: [[-6.2, -9.8, .8], [-.1, -10.6, .8], [2.6, 6.2, .6], [-.9, 3.0, .55], [-1.4, -6.2, .6], [-20.2, 2.9, .6]] };
export function arbres(ile) {
  const voie = [VOIE[0], VOIE[1]];
  for (const [e, L] of Object.entries(ARBRES)) { const P = L.filter(([x, z]) => ile.dedans(x, z) > .03 && ile.route.dist(x, z) > 1.4 && distPolyligne(voie, x, z)[0] > 1.0 && distPolyligne(COURSE, x, z)[0] > .8 && ile.libre(x, z, .4)); P.forEach(([x, z]) => ile.reserver(x, z, .5)); if (P.length) semer(ile, modele(e, e === 'automne' ? 1 : P.length % 3), P.map(([x, z, s], i) => ({ x, z, s, ry: i * 2.3 + x })), { enfonce: .04 }); }
}
export function semis(ile) { /* deux semis seulement (chacun coûte plusieurs appels de dessin) : la prairie de l'île, rosiers compris, puis le champ mauve */
  const mauve = (x, z) => Math.hypot(x - POURPRE[0], (z - POURPRE[1]) * 1.2) < 1.9;
  fleurs(ile, { n: allege() ? 260 : 520, couleurs: ['#ff3fb4', '#ffe04a', '#ffffff', '#a35bff', '#ff8a2a', '#e0102a'], graine: 6, zone: (x, z) => mauve(x, z) ? 0 : Math.hypot(x - 14.4, z - 4.4) < 2 ? 1 : z > 3 && Math.abs(x) < 20 ? .7 : z < -2 && x < 0 ? .35 : 0 });
  fleurs(ile, { n: allege() ? 130 : 260, couleurs: ['#8a3ad8', '#a65af0', '#6a2ab8', '#c08af8'], graine: 12, zone: (x, z) => mauve(x, z) ? 1 : 0 });
}
