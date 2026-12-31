/* LA FLORE DE LA GALAXIE, planète par planète : rien sur le sable de Tatooine, des aiguilles de glace bleue sur Hoth, des arbres tordus et des roseaux à Dagobah,
   des sapins et des fougères sur Endor, des touffes de nuages roses sur Bespin, des aiguilles de roche noire sur Mustafar. */
import { semer, points, modele, cristaux } from '../../socle/index.js';
import { allege } from './communs.js';
import { arbreTordu } from './dagobah.js';
import { nuage } from './bespin.js';
import { aiguilles } from './mustafar.js';
import { planetes, MARAIS, ATST, EWOKS } from './plan.js';
const TORDUS = [[-7.9, 9.5, 2.5], [-6.6, 11.0, 2.3], [-1.3, 5.4, 2.7], [-4.6, 11.9, 2.2], [-2.1, 2.4, 2.5]];
const NUAGES = [[7.3, -4.0, 1.0], [12.9, -4.6, .9], [7.7, -10.6, .9], [12.6, -10.0, .8], [9.4, 2.6, .8], [12.6, 9.0, .9], [9.6, 10.4, 1.0], [12.4, 2.8, .7], [13.2, 6.0, .8], [11.2, 11.4, .8], [8.6, 3.6, .6], [7.4, -7.2, .7], [13.0, -7.6, .7]];
const GLACE = [[-12.4, -10.6, 1.1], [-6.6, -12.2, 1.2], [-2.6, -10.4, .9], [-13.0, 3.2, .8], [-9.6, 9.4, 1.0], [-12.6, 8.6, .8], [-11.4, -3.6, .7]];
const NOIRES = [[13.8, -9.0, 1.4], [18.9, -3.4, 1.0], [13.9, -4.4, 1.0], [15.0, 6.8, 1.3], [16.9, 7.6, 1.0], [20.5, 2.0, .9], [14.7, .6, .8], [19.4, -5.2, 1.2]];
export function flore(ile, k) {
  const H = ile.hauteur, ok = (x, z, r) => ile.dedans(x, z) > .03 && ile.route.dist(x, z) > 1.3 + r && !ile.occupe(x, z, r);
  for (const [x, z, h] of TORDUS) if (ok(x, z, .6)) { ile.reserver(x, z, .7); k.dans(0, H(x, z) - .05, 0, 0, 1, () => arbreTordu(k, x, z, h, x * 1.3)); }
  for (const [x, z, s] of NUAGES) if (ok(x, z, s)) { ile.reserver(x, z, s); nuage(k, x, H(x, z) + .1, z, s, x); }
  for (const [x, z, s] of GLACE) if (ok(x, z, .5)) { ile.reserver(x, z, .5); cristaux(k, '#8fd8ff', x, H(x, z) - .05, z, s, 5); }
  const L = NOIRES.filter(([x, z]) => ok(x, z, .5)); L.forEach(([x, z]) => ile.reserver(x, z, .6)); aiguilles(k, H, L);
}
/* Les semis instanciés : sapins et fougères d'Endor, roseaux et saules du marais */
export function semis(ile) {
  const P = (x, z) => planetes(x, z), al = allege();
  semer(ile, modele('sapin', 0), points(ile, { n: al ? 26 : 40, ecart: 1.3, s: [1.1, 1.6], graine: 31, zone: (x, z) => P(x, z).endor > .7 && z < -4 ? 1 : 0 }));
  semer(ile, modele('pin', 0), points(ile, { n: al ? 10 : 16, ecart: 1.2, s: [.8, 1.1], graine: 32, zone: (x, z) => P(x, z).endor > .7 && z > 4 && Math.hypot(x - ATST[0], (z - ATST[1]) * .7) > 3.6 && Math.hypot(x - EWOKS[0], z - EWOKS[1]) > 3.4 ? 1 : 0 }));
  semer(ile, modele('fougere', 0), points(ile, { n: al ? 50 : 110, ecart: .45, s: [.7, 1.2], graine: 33, zone: (x, z) => P(x, z).endor > .6 ? 1 : 0 }), { ombre: false });
  semer(ile, modele('roseau', 0), points(ile, { n: al ? 30 : 60, ecart: .35, s: [.8, 1.2], graine: 34, zone: (x, z) => { const d = Math.hypot((x - MARAIS.x) / MARAIS.rx, (z - MARAIS.z) / MARAIS.rz); return d > 1.05 && d < 1.5 ? 1 : 0; } }), { ombre: false });
  semer(ile, modele('saule', 0), points(ile, { n: al ? 4 : 6, ecart: 2.4, s: [.7, .9], graine: 35, zone: (x, z) => P(x, z).dagobah > .8 ? 1 : 0 }));
  semer(ile, modele('champignon', 0), points(ile, { n: al ? 14 : 30, ecart: .4, s: [.8, 1.3], graine: 36, zone: (x, z) => P(x, z).dagobah > .8 ? 1 : 0 }), { ombre: false });
}
