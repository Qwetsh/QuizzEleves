/* LA FLORE : jungle épaisse de palmiers, fougères et buissons autour de la mine, à droite au fond ; palmiers sur la plage du karaté et dans la crique ; cactus et broussailles sèches dans le désert ;
   quelques buissons ronds et des fleurs dans l'herbe de devant. */
import { semer, points, modele, fleurs } from '../../socle/index.js';
import { allege } from './communs.js';
import { cactus } from '../cinema/western.js';
import { zRoute, CRIQUE } from './plan.js';
const jungle = (x, z) => x > 8.6 && z < zRoute(x) - 1.3 && !(x > 12.4 && z > -8.4) ? 1 : 0, desert = (x, z) => x < -10.8 && z < zRoute(x) - 1.3 ? 1 : 0;
export function flore(ile, k) {
  for (const [x, z, s, q] of [[-12.2, -9.2, .9, 0], [-17.0, -3.6, 1.0, 2], [-11.6, -2.6, .8, 1], [-19.6, -2.2, .85, 0], [-13.0, -10.2, .8, 2]]) { if (ile.dedans(x, z) < .03 || !ile.libre(x, z, .3)) continue; ile.reserver(x, z, .35); cactus(k, x, ile.hauteur(x, z) - .05, z, s, q, false); }
}
export function semis(ile) {
  const l = allege(), J = points(ile, { n: l ? 14 : 24, ecart: 1.3, s: [.8, 1.15], graine: 7, zone: jungle, reserve: true });
  semer(ile, modele('palmier', 0), J);
  const B = points(ile, { n: l ? 26 : 46, ecart: .8, s: [.7, 1.2], graine: 9, zone: (x, z) => jungle(x, z) ? 1 : z > zRoute(x) + 1.2 && Math.abs(x) < 19 ? .18 : desert(x, z) * .1 });
  for (const [e, v] of [['buisson', 0], ['fougere', 1]]) semer(ile, modele(e, v), B.filter((_, i) => i % 2 === v), { ombre: false });
  const P = [[5.3, 9.5, .8], [-1.7, 9.7, .7], [CRIQUE[0] + 1.0, CRIQUE[1] - 1.1, .75]].filter(([x, z]) => ile.libre(x, z, .4)).map(([x, z, s], i) => ({ x, z, s, ry: i * 2 })); P.forEach(p => ile.reserver(p.x, p.z, .4)); semer(ile, modele('palmier', 0), P);
  fleurs(ile, { n: l ? 70 : 150, couleurs: ['#ffd84a', '#ff5a3a', '#ffffff', '#ff8ad0'], zone: (x, z) => z > zRoute(x) + 1.4 && !desert(x, z) ? .6 : 0, s: [.6, 1] });
}
