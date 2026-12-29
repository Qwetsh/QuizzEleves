/* TOUS LES ÉCHANGES DE L'ÎLE, réglés à la main puis vérifiés par le calcul (captures/.tmp/tennis_raquettes/verif.mjs) : la balle passe au-dessus du filet, tombe dans les lignes, rebondit une fois. Chaque terrain a son filet en x = 0 (sauf le squash, qui a un mur). */
import { echange } from './echange.js';
import { PI } from './base.js';
const D = PI / 2, G = -PI / 2; // regarder vers la droite, vers la gauche
/* Le grand court, terre battue : rebond haut et lent. L = 7,6 */
export const GRAND = { L: 7.6, hp: .53, s: .95, faire: () => echange({ depart: [-4.6, .5, .6], g: 4.4, e: .78, f: .56, r: .06, y0: .06, coups: [
  { j: 0, vers: [2.9, -.8], d1: 1.05, D: 1.45 }, { j: 1, vers: [-2.8, .95], d1: 1.1, D: 1.52 }, { j: 0, vers: [3.0, .95], d1: 1.1, D: 1.5 }, { j: 1, vers: [-3.1, -.95], d1: 1.05, D: 1.45 },
  { j: 0, vers: [1.35, -.6], d1: 1.15, D: 1.62 }, { j: 1, vers: [-2.7, .5], d1: 1.8, D: 2.4 }, { j: 0, vers: [2.3, .9], d1: .66, D: 1.06 }, { j: 1, vers: [-2.9, -.3], d1: 1.4, D: 1.85 }] }), homes: [[-4.3, 0], [4.3, 0]], faces: [D, G] };
/* Le gazon : rebond bas et vif ; deux joueurs en blanc, service-volée */
export const GAZON = { L: 6.2, hp: .5, s: .92, faire: () => echange({ depart: [-3.7, .4, -.3], g: 5, e: .68, f: .6, r: .05, y0: .06, coups: [
  { j: 0, vers: [2.2, .55], d1: .92, D: 1.24 }, { j: 1, vers: [-2.3, -.7], d1: .95, D: 1.28 }, { j: 0, vers: [2.4, -.7], d1: .92, D: 1.22 }, { j: 1, vers: [-2.2, .5], d1: .98, D: 1.3 }] }), homes: [[-3.5, 0], [3.5, 0]], faces: [D, G] };
/* Badminton : volant freiné par l'air, jamais de rebond ; dégagés hauts, amorti, smash, défense. L = 13,40 m */
export const BAD = { L: 4.7, hp: .82, s: .92, faire: () => echange({ depart: [-1.8, 1.16, .25], g: 9, frein: 2.3, y0: .06, coups: [
  { j: 0, vers: [1.95, 1.18, -.3], D: 1.38 }, { j: 1, vers: [-1.9, 1.16, -.35], D: 1.34 }, { j: 0, vers: [.75, .45, .35], D: 1.05 }, { j: 1, vers: [-1.95, 1.2, .3], D: 1.42 }, { j: 0, vers: [1.6, .42, -.1], D: .66 }, { j: 1, vers: [-1.8, 1.16, .25], D: 1.4 }] }), homes: [[-1.35, 0], [1.35, 0]], faces: [D, G] };
/* Squash : les deux du même côté, face au mur du fond (z négatif) ; la balle touche ce mur au-dessus de la tôle, puis le sol une fois. Cage de 9,75 × 6,40 m : ici x = largeur, z = longueur */
export const SQUASH = { W: 2.3, P: 3.5, h: 1.75, s: .84, faire: () => echange({ depart: [-.68, .36, .7], g: 4.6, e: .55, f: .8, r: .035, y0: .06, murs: [{ i: 2, a: -1.75, s: -1, e: .86, f: .9 }, { i: 0, a: -1.15, s: -1, e: .8 }, { i: 0, a: 1.15, s: 1, e: .8 }], coups: [
  { j: 0, mur: [.0, 1.05, -1.75], d1: .74, arret: .62, x: .72 }, { j: 1, mur: [.03, 1.12, -1.75], d1: .74, arret: .7, x: -.68 }] }), homes: [[-.45, .95], [.45, .9]], faces: [PI, PI] };
/* Padel : 20 × 10 m, vitres au fond ; double. Une balle sur deux revient par la vitre */
export const PADEL = { L: 5.4, hp: .44, s: .84, faire: () => echange({ depart: [-1.9, .45, .5], g: 4.2, e: .8, f: .7, r: .045, y0: .06, murs: [{ i: 0, a: 2.7, s: 1, e: .78 }, { i: 0, a: -2.7, s: -1, e: .78 }], coups: [
  { j: 0, vers: [1.95, -.55], d1: .92, D: 1.42 }, { j: 2, vers: [-1.3, -.55], d1: .92, D: 1.2 }, { j: 1, vers: [1.3, .5], d1: .92, D: 1.2 }, { j: 3, vers: [-1.95, .5], d1: .92, D: 1.42 }] }), homes: [[-1.75, .55], [-1.75, -.6], [1.75, -.6], [1.75, .6]], faces: [D, D, G, G] };
/* Tennis de table : table de 2,74 × 1,525 m, filet de 15,25 cm ; un seul rebond, chez l'adversaire. y0 = le dessus de la table */
export const TABLE = { L: 1.36, W: .757, h: .4, hf: .076, s: .84 }; // la balle, elle, est un peu grosse pour être vue
export const pong = (v = 0) => echange({ depart: [-.86, .56, .1 * (v % 3 - 1)], g: 3.6, e: .86, f: .86, r: .022, y0: TABLE.h, coups: [
  { j: 0, vers: [.4 + .03 * (v % 4), -.18 + .06 * (v % 5)], d1: .46, D: .62 }, { j: 1, vers: [-.42, .2 - .08 * (v % 4)], d1: .46, D: .62 }, { j: 0, vers: [.48, .2 - .05 * (v % 6)], d1: .47, D: .62 }, { j: 1, vers: [-.45, -.2 + .1 * (v % 3)], d1: .46, D: .62 }] });
