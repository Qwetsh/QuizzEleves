/* LE PLAN DE L'ÎLE : un petit planisphère, que la route traverse d'ouest en est comme une ligne de voyage. x est la longitude : les Amériques à gauche, l'Europe et l'Afrique au milieu, l'Asie et l'Océanie à droite ;
   z est la latitude : le Nord est au fond, sous la neige, le Sud devant, avec ses déserts. Une escale par pays, chacune avec son décor, sa lumière et son drapeau.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
/* --- au fond (le Nord) --- */
export const SCEAU = [-9.0, -5.8, .1, .1], COLISEE = [-7.0, -10.3, .12, 0], TREVI = [-2.2, -9.9, .12, 0], BERLIN = [-12.0, -9.7, .12, .08], PARADISO = [-2.0, -6.4, .12, 0], ODESSA = [2.6, -6.9, .12, 0], CLOCHE = [6.2, -9.9, .12, 0], EGLISE = [9.0, -11.2, .12, -.1],
  RASHOMON = [8.4, -4.3, .12, 0], BAMBOUS = [12.6, -9.7, .12, 0], LANTERNES = [11.3, -6.7, .12, 0], PARASITE = [15.0, -8.4, 1.3, 0], SOUSSOL = [13.6, -4.5, .12, 0], TOKYO = [17.1, -6.0, .12, 0], GODZILLA = [18.95, -5.25, -.55, -1.45];
/* --- devant (le Sud) --- */
export const FAVELA = [-18.3, 5.8, 1.3, .4], TOUKI = [-11.9, 5.4, .12, 0], MOSQUEE = [-7.8, 4.2, .12, 0], FOOT = [-6.3, 8.5, .1, 0], WADJDA = [-1.8, 3.6, .12, 0], KALAHARI = [-.5, 8.9, .1, 0],
  INDE = [6.9, 7.9, .1, 0], ANGKOR = [12.5, 4.6, .12, -.15], DUNDEE = [15.9, 6.9, .1, -.25], HACHIKO = [18.7, 2.8, .12, -.3];
export const zRoute = x => 2.3 * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
/* L'Atlantique Nord, où rôde le sous-marin ; la baie de Tokyo, d'où sort le monstre */
export const ATLANTIQUE = { x: -14.4, z: -5.9, rx: 3.9, rz: 2.5, y: 0, creux: 1.3 }, BAIE = { x: 19.2, z: -5.0, rx: 1.55, rz: 1.35, y: 0, creux: 1.1 };
/* La boucle du train indien autour du terrain de cricket : centre, demi-axes */
export const BOUCLE = [6.9, 7.9, 3.7, 2.25];
export const SENTIERS = [[[-8.6, -1.4], [-8.8, -4.0]], [[-1.4, -1.1], [-1.6, -4.9]], [[2.4, 1.2], [2.5, -4.4]], [[-7.6, -1.8], [-7.7, 2.6]], [[-2.4, -1.4], [-2.2, 2.3]], [[18.6, -1.2], [18.7, 1.6]], [[13.2, -1.1], [12.7, 3.0]], [[-16.2, 2.0], [-16.6, 3.9]], [[8.4, 1.8], [8.4, -3.0]]].map(p => lisserPoints(p, 8));
const rond = (x, z, a, b, r, m = .5) => 1 - lisse(r - m, r + m, Math.hypot(x - a, z - b)), rect = (x, z, a, b, l, p, m = .35) => (1 - lisse(l - m, l + m, Math.abs(x - a))) * (1 - lisse(p - m, p + m, Math.abs(z - b))), g2 = (x, z, a, b, u, v) => Math.exp(-((x - a) ** 2 / u + (z - b) ** 2 / v));
/* Collines : la favela de Rio, la dune de la danse macabre, la colline des riches de Séoul */
export const relief = (x, z) => .06 + .28 * (fbm(x * .16 + 4, z * .16 + 9, 2) - .45) + 1.3 * g2(x, z, -18.6, 6.1, 4.2, 3.2) + .5 * g2(x, z, -9.6, -7.9, 2.2, .55) + 1.25 * g2(x, z, 15.0, -8.8, 3.6, 2.2) + .35 * g2(x, z, 16.3, 8.6, 3, 1.4);
export const PLATS = [[...SCEAU, 1.8], [...COLISEE, 2.5], [...TREVI, 2.0], [...BERLIN, 2.3], [2.6, -7.8, .12, 0, 3.1], [...CLOCHE, 1.9], [...EGLISE, 1.4], [...RASHOMON, 1.9], [...BAMBOUS, 1.9], [...LANTERNES, 1.3], [15.0, -8.9, 1.3, 0, 1.4], [...TOKYO, 1.0], [...SOUSSOL, 1.3], [...TOUKI, 1.8], [...MOSQUEE, 1.7], [...FOOT, 2.2], [...PARADISO, 1.9], [...WADJDA, 2.0], [...KALAHARI, 2.4], [...INDE.slice(0, 3), 0, 3.4], [...ANGKOR, 1.7], [...DUNDEE, 1.9], [...HACHIKO, 1.5]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1, reserve: false }));
/* Le sol dit le climat : neige au Nord, sable des déserts au Sud, terre rouge de l'Australie, jungles d'Amazonie et d'Angkor, pavés des villes d'Europe */
export function sol(x, z) {
  const s = Math.min(...SENTIERS.map(p => distPolyligne(p, x, z)[0])), nord = lisse(-9.6, -11.2, z + .5 * Math.sin(x * .45)) * lisse(-12.8, -10.6, x) * lisse(11.6, 9.4, x), rive = rond(x, z, SCEAU[0], SCEAU[1] - .5, 2.2, .6),
    desert = Math.max(rect(x, z, -9.0, 6.3, 3.6, 2.7, 1.1) * lisse(1.2, 3, z - zRoute(x)), rond(x, z, KALAHARI[0], KALAHARI[1], 2.5, .8), rect(x, z, WADJDA[0], WADJDA[1], 2.4, 1.5, .6)), rouge = rond(x, z, DUNDEE[0], DUNDEE[1], 2.6, 1),
    jungle = Math.max(rond(x, z, -18.4, 6.2, 3.2, 1), rond(x, z, ANGKOR[0], ANGKOR[1], 2.6, .9), .8 * rond(x, z, BAMBOUS[0], BAMBOUS[1], 2.2, .6)), ville = Math.max(rond(x, z, COLISEE[0], COLISEE[1], 2.6, .4), rect(x, z, TREVI[0], TREVI[1] + .8, 2.1, 1.5), rect(x, z, BERLIN[0], BERLIN[1], 2.3, 1.6), rect(x, z, ODESSA[0], ODESSA[1] + 2.9, 1.8, .9), rect(x, z, PARADISO[0], PARADISO[1], 1.9, 1.4), rect(x, z, TOKYO[0], TOKYO[1], 1.0, 1.4), rect(x, z, HACHIKO[0], HACHIKO[1] - .3, 1.6, 1.1)),
    net = 1 - Math.max(ville, rive);
  return { neige: 2.2 * nord * (1 - rive) * (1 - ville), roche: 1.6 * rive, sable: 1.7 * desert * net, terre: Math.max(1.8 * rouge, 1.3 * lisse(.6, .35, s)) * net, foret: 1.3 * jungle * net * (1 - rouge), dalle: 1.8 * ville };
}
