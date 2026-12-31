/* LE PLAN DE L'ÎLE : le vidéoclub du quartier, un samedi soir. Au fond, le magasin et son magnétoscope géant ; de part et d'autre, les grands drames sortis de leurs jaquettes : la prison sous l'orage,
   les marches du boxeur, la pizzeria de Brooklyn, la voie ferrée des quatre garçons, le canyon d'où s'envole la décapotable. Devant la route, l'orque, le banc, le terrain de football, la classe, le garage vitré au bord du vide.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const EVADES = [-17.3, -4.5, .12, .12], ROCKY = [-10.5, -8.3, .12, 0], CLUB = [-3.1, -8.9, .14, 0], PIZZA = [4.7, -8.3, .12, 0], THELMA = [18.4, -3.8, .12, 0], RAINMAN = [-6.7, -5.1, .12, .2], SAVON = [1.2, -4.7, .12, -.1],
  WILLY = [-15.6, 7.1, 0, 0], FORREST = [-8.4, 4.4, .12, 0], TERRAIN = [-1.5, 7.9, .12, 0], CLASSE = [4.9, 8.1, .12, 0], FERRIS = [11.0, 10.9, .12, 0], BEAUTY = [14.6, 3.2, .12, -.2], FERME = [18.2, 3.6, .12, -.5], CLUELESS = [1.1, 4.5, .12, 0],
  RING = [8.3, -5.0, .12, 0], WILL = [8.4, 5.3, .12, -.15], COCKTAIL = [-19.2, 3.9, .12, .3], POURPRE = [-6.2, 11.6, .12, 0];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* Le lac de l'orque, le ruisseau où débouche l'égout de la prison, la rivière sous le pont des quatre garçons [x, z, altitude] */
export const LAC = { x: WILLY[0], z: WILLY[1], rx: 3.1, rz: 2.15, y: .02, creux: .85 };
export const EGOUT = [[-16.9, -3.75, .04], [-18.2, -3.25, -.04], [-19.6, -2.85, -.12], [-21.0, -2.6, -.2], [-22.6, -2.4, -.3]];
export const RIVIERE = [[11.0, -6.2, -.15], [11.25, -8.2, -.7], [11.55, -10.4, -1.3], [11.75, -12.4, -1.7], [11.9, -14.6, -2.0]];
/* La voie ferrée : elle traverse l'île de bord à bord, au fond, et franchit la rivière sur un pont de tréteaux */
export const VOIE = [[6.0, -13.2], [17.9, -8.3]];
/* Le chemin des coureurs (boucle fermée) et la route de campagne où la tondeuse fait l'aller et retour */
export const COURSE = [[-11.0, 2.0], [-8.4, 1.4], [-5.6, 1.9], [-4.4, 4.4], [-4.9, 7.6], [-7.6, 9.5], [-10.4, 9.2], [-11.4, 6.6], [-11.6, 3.9]];
export const TONDEUSE = [[12.9, 7.9], [18.3, 6.1]];
export const SENTIERS = [[[-10.3, -.9], [-10.5, -5.3]], [[-3.1, -2.1], [-3.1, -4.1]], [[11.0, .2], [11.2, 4.0], [11.0, 8.6]], [[14.3, -1.0], [14.5, 2.0]], [[4.9, 4.0], [4.9, 6.5]], [[-17.1, 1.4], [-17.2, -.9]]].map(p => lisserPoints(p, 8));
const rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b)), rect = (x, z, a, b, l, p, m = .35) => (1 - lisse(l - m, l + m, Math.abs(x - a))) * (1 - lisse(p - m, p + m, Math.abs(z - b))), g2 = (x, z, a, b, u, v) => Math.exp(-((x - a) ** 2 / u + (z - b) ** 2 / v));
const boucle = lisserPoints([...COURSE, COURSE[0]], 60), tour = lisserPoints(TONDEUSE, 12);
export const relief = (x, z) => .06 + .28 * (fbm(x * .17 + 6, z * .17 + 3, 2) - .45) + .55 * g2(x, z, -20.4, -6.6, 3, 4) + .45 * g2(x, z, 16.8, -10.2, 4, 2) + .35 * g2(x, z, -4.6, 11.6, 6, 2);
export const PLATS = [[...EVADES, 3.4], [...ROCKY, 3.2], [-10.4, -4.8, .12, 0, 1.4], [...CLUB, 3.2], [-3.1, -5.4, .14, 0, 2.2], [...PIZZA, 3.2], [4.9, -5.3, .12, 0, 1.6], [...THELMA, 2.4], [20.0, -3.8, .12, 0, 1.4], [...RAINMAN, 1.5], [...SAVON, 1.4],
  [...FORREST, 1.6], [...TERRAIN, 2.6], [...CLASSE, 2.4], [...FERRIS, 1.8], [...BEAUTY, 1.7], [...FERME, 1.9], [...CLUELESS, 1.1], [...RING, 1.5], [...WILL, 1.2], [...COCKTAIL, 1.4], [...POURPRE, 1.6]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1, reserve: false }));
export function sol(x, z) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), c = distPolyligne(boucle, x, z)[0], t = distPolyligne(tour, x, z)[0],
    bitume = Math.max(rect(x, z, CLUB[0], -6.4, 3.0, 2.8), rect(x, z, PIZZA[0] + .3, -6.1, 3.4, 1.0), rect(x, z, RAINMAN[0], RAINMAN[1], 1.1, 1.0), rect(x, z, ROCKY[0], -8.8, 2.4, 2.6)), canyon = Math.max(rond(x, z, 19.2, -5.6, 2.8, 1), rond(x, z, 16.6, -8.6, 2.2, 1)) * lisse(-1.4, -2.6, z - zRoute(x)),
    plage = 1 - lisse(1.05, 1.32, Math.hypot((x - LAC.x) / LAC.rx, (z - LAC.z) / LAC.rz)), blond = rond(x, z, 18.1, 3.9, 1.9, .7);
  return { dalle: 1.9 * bitume, terre: Math.max(1.4 * lisse(.62, .34, s), 1.5 * lisse(.5, .28, c), 1.5 * lisse(.45, .25, t), 1.6 * canyon) * (1 - bitume), sable: 1.6 * plage + .9 * blond * lisse(.4, .8, t), foret: .9 * rond(x, z, FORREST[0] - .4, FORREST[1] - 1.2, 1.6, .8) };
}
