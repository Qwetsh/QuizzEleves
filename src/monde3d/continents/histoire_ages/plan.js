/* LE PLAN DE L'ÎLE : la tour des âges, et le monde autour. Emplacements [x, z, altitude, rotation].
   Le temps monte : au milieu, la tour, de la grotte à la fusée. L'espace s'étale : au fond à gauche la jonque géante, au fond à droite les instruments de Jaipur et l'ambassade de Nzinga ; devant, d'ouest en est, la caravane d'or, les fouilles du futur, la nuit des dormeurs, la grande table, le manège des cavalières, l'armée gonflable.
   Tout autour, dans le vide, là où vont les explorateurs : la pirogue parmi les étoiles, la Lune, la banquise, les Andes au bout de leur pont de corde. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const TOUR = [-4.3, -6.7, .24, 0], JONQUE = [-15.4, -7.1, -.1, 0], QUAI = [-13.6, -3.7, .16, 0], JAIPUR = [9.0, -7.3, .24, 0], NZINGA = [17.2, -3.1, .26, -.22],
  CARAVANE = [-12.3, 6.7, .12, 0], MOSQUEE = [-17.7, 5.4, .2, .25], FOUILLES = [-5.2, 6.3, .1, .06], NUIT = [-1.2, 11.0, .12, 0], CHASSE = [2.6, 7.6, .1, 0], MOAI = [3.6, -9.0, .26, 0], TABLE = [2.9, 3.7, .14, 0], MANEGE = [11.0, 7.6, .16, 0], LEURRE = [16.7, 5.4, .14, -.12];
/* Hors de l'île : au ciel et en bas */
export const PIROGUE = [-20.4, -14.5, 8.0, .12], LUNE = [19.6, -14.5, 8.8, 0], BALLON = [4.6, -9.6, 7.4, 0], BANQUISE = [-16.4, 13.3, -2.5, .1], ANDES = [17.3, 12.9, -1.9, 0], PONT = [[13.4, .14, 10.3], [16.0, -1.45, 12.35]];
export const AMPLITUDE = -2.3, zRoute = x => AMPLITUDE * Math.sin(Math.PI * x / 11) * (1 - .55 * Math.abs(x / 22) ** 4);
export const LAC = { x: -15.6, z: -7.1, rx: 5.9, rz: 3.35, y: -.05, creux: 1.1 }, SORTIE = [[-17.6, -7.6, -.05], [-19.2, -7.8, -.05], [-20.6, -8.0, -.05]];
export const CHEMINS = [ // [points, largeur]
  [[[-4.4, 1.9], [-4.3, .4], [-4.3, -1.4]], 2.6], [[[-13.0, -1.0], [-13.2, -1.9], [-13.3, -3.0]], 1.8], [[[9.6, -.9], [9.4, -2.2], [9.2, -3.6]], 1.9], [[[17.0, 1.6], [17.0, .2], [17.0, -1.4]], 1.4],
  [[[-15.6, -1.4], [-15.4, .6], [-14.6, 3.2]], 1.5], [[[-6.6, 2.6], [-6.4, 3.8], [-6.0, 4.8]], 1.2], [[[-3.6, 2.2], [-3.2, 5.2], [-1.6, 7.4]], 1.2], [[[2.9, -1.4], [2.9, .4], [2.9, 1.8]], 1.5], [[[10.6, -.7], [11.0, 1.8], [11.0, 4.4]], 1.4], [[[15.4, 1.8], [16.1, 2.8], [16.6, 3.8]], 1.2]
].map(([p, l]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export const relief = (x, z) => .05 + .42 * (fbm(x * .15 + 5, z * .15 + 11, 2) - .45) + .35 * lisse(17, 20, Math.abs(x)) + .4 * lisse(-11, -13, z) * lisse(1, 4, x);
/* [x, z, altitude, rayon] : terrains aplanis */
export const PLATS = [[...TOUR.slice(0, 3), 5.5], [TOUR[0], -1.2, .16, 2.2], [...QUAI.slice(0, 3), 1.6], [-16.6, -3.6, .16, 1.4], [...JAIPUR.slice(0, 3), 4.2], [6.2, -7.0, .24, 2.4], [12.2, -6.2, .24, 2.6], [...NZINGA.slice(0, 3), 2.2], [...MOSQUEE.slice(0, 3), 1.9], [-14.6, 6.7, .12, 2.5], [-12.3, 6.7, .12, 2.6], [-9.8, 6.7, .12, 2.4], [...FOUILLES.slice(0, 3), 1.9],
  [-4.6, 11.0, .12, 2.0], [-1.2, 11.0, .12, 2.4], [2.2, 11.0, .12, 2.0], [.4, 7.6, .1, 1.6], [2.6, 7.6, .1, 2], [4.9, 7.6, .1, 1.6], [13.2, 10.2, .14, .9], [-1.0, 3.6, .14, 2.0], [2.9, 3.6, .14, 2.3], [6.8, 3.6, .14, 2.0], [...MANEGE.slice(0, 3), 3.2], [...LEURRE.slice(0, 3), 2.3], [18.3, 5.8, .14, 1.4], [...MOAI.slice(0, 3), 2.1], [2.0, -8.8, .26, 1.2], [5.4, -8.8, .26, 1.0]].map(([x, z, h, r]) => ({ x, z, h, r, marge: 1, reserve: false }));
const oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v);
export function sol(x, z, h) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .16, l * .5 + .2, distPolyligne(p, x, z)[0] + .3 * (fbm(x * 2, z * 2, 2) - .5)));
  const n = .2 * (fbm(x * 1.2, z * 1.2, 2) - .5), a = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.88, 1.1, oval(x, z, P[0] + dx, P[1] + dz, u, v) + n);
  const desert = Math.max(a(CARAVANE, 5.6, 3.3), a(MOSQUEE, 3.2, 3.0, .2, .3)), plage = Math.max(a(QUAI, 3.4, 1.3), a(JONQUE, 7.2, 4.2)), rose = Math.max(a(JAIPUR, 7.6, 3.6, .8, .5), a(NZINGA, 2.9, 2.1)), boue = Math.max(a(LEURRE, 3.6, 2.4), a(FOUILLES, 2.6, 1.9)), place = a(TOUR, 6.2, 6.4, 0, .4);
  const S = Math.max(desert, plage * .9) * (1 - .6 * d);
  return { terre: Math.max(1.1 * d * (1 - S), 1.1 * boue), sable: 1.7 * S + .9 * rose * (1 - d), dalle: 1.3 * place, foret: .4 * lisse(.54, .72, fbm(x * .35 + 4, z * .35 + 9, 2)) * (1 - d) * (1 - S) * (1 - place), roche: z < -11 ? .4 * lisse(.4, 1.2, h) : 0 };
}
/* Ronds sans herbe ni fleurs, sous les tapis et les socles */
export const RESERVES = [...[-4.6, -3, -1.5, 0, 1.5, 3, 4.6].map(x => [TABLE[0] + x, TABLE[1] - .3, 1.35]), ...[-4.6, -2.8, -.9, .9, 2.8, 4.6].map(x => [TABLE[0] + x, TABLE[1] + .75, .9]), [NZINGA[0] - 1.3, NZINGA[1], 1.4], [NZINGA[0], NZINGA[1], 1.4], [NZINGA[0] + 1.3, NZINGA[1], 1.4], [MANEGE[0], MANEGE[1], 3.2], [CARAVANE[0] + .8, CARAVANE[1] + .2, 1.1], ...[-4, -2.4, -.8, .8, 2.4, 4].map(x => [NUIT[0] + x, NUIT[1] + .3, 1.75]), [FOUILLES[0], FOUILLES[1], 1.9], [JAIPUR[0] - 3.3, JAIPUR[1] + 1.9, 1.5], ...[-3, -1, 1, 3, 5].map(x => [JAIPUR[0] + x, JAIPUR[1], 2.4]), [TOUR[0], TOUR[1], 6.0], [MOAI[0], MOAI[1], 1.2], [LEURRE[0], LEURRE[1], 1.9], [LEURRE[0] - 1.4, LEURRE[1] + .6, 1.2]];
