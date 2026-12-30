/* LE PLAN DE L'ÎLE. Au fond, de gauche à droite : batterie-village, grande scène et son public, club de soul, ampli du rock, guitare-tour, mât de radio.
   Devant, de gauche à droite : juke-box, studio d'enregistrement, café de la chanson, camping et bus, cour du hip-hop, platine géante, synthétiseurs, percussions, plage du reggae et du ska.
   Entre les lieux, les scènes de référence : passage piéton, trottoir aux dalles lumineuses, podium du casino, mur blanc et prisme, bourbier du festival, pyramide des robots.
   Tout au bord : la promenade-clavier de 88 touches. Emplacements [x, z, altitude, rotation], chemins, relief et sols : tout ce qui se place se lit ici. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const SCENE = [-3.3, -8.3, .15, 0], GUITARE = [14.4, -5.9, .35, -.24], AMPLI = [9.9, -5.3, .15, -.08], SOUL = [6.0, -8.6, .2, .06], RADIO = [19.4, -3.1, .3, -.3], TAMBOURS = [-15.0, -6.9, .3, .12];
export const JUKE = [-19.05, 1.95, .12, .35], STUDIO = [-13.95, 3.65, .12, .05], DISQUES = [-18.05, 4.95, .13, .35], CAFE = [-10.85, 8.35, .12, .08], BUS = [-15.05, 7.7, .12, .33], HIPHOP = [-4.9, 6.5, .1, .04];
export const PLATINE = [4.5, 5.1, .1, 0], SYNTHES = [4.2, 10.0, .1, 0], AFRIQUE = [11.7, 6.7, .12, -.12], PLAGE = [16.6, 5.0, .1, 0], LAGON = [16.2, 7.0], CASQUE = [10.95, 10.3, .1, -.1], FOLK = [12.55, 3.35, 0, -.5];
/* Les clins d'œil posés entre les lieux : passage piéton, trottoir qui s'allume, casino, mur blanc et prisme, bourbier du festival */
export const PASSAGE = [-1.68, 6.0, .1, 0], TROTTOIR = [4.75, .35, .1, .05], CASINO = [7.0, -4.45, .15, -.05], MUR = [16.35, -1.55, .2, -.3], BOUE = [-5.5, 9.75, .1, .08], PYRAMIDE = [8.0, 9.8, .1, -.06];
/* La plage : ponton du groupe, trio ska, mur d'enceintes, cases, palmiers [x, z, taille] */
export const PONTONS = [15.25, 4.25, .1, .06], CUIVRES = [17.75, 5.55, .1, -.3], SON = [18.1, 3.72, .1, -.24], PALMIERS = [[14.05, 8.25, .6], [20.2, 2.75, .58], [19.0, 6.0, .42]];
export const TENTES = [[-13.8, 9.98, .25, '#ff62a8', '#ffc548'], [-11.75, 10.85, .3, '#27b8bd', '#fbf2e2'], [-9.9, 11.5, -.25, '#8d5ae0', '#ffb383']];
export const LAGUNE = [[16.2, 7.2, -.02], [16.4, 8.2, -.03], [16.6, 9.8, -.08]];
export const CHEMINS = [ // [points, largeur]
  [[[-12.6, .1], [-13.2, -1.2], [-14.2, -2.6]], 1.4], [[[2.2, -1.6], [3.4, -3.4], [5.2, -5.4], [5.8, -6.4]], 1.1], [[[8.7, -1.2], [9.3, -2.4], [9.8, -3.6]], 1.2], [[[13.1, .9], [13.5, -.8], [13.8, -2.6]], 1.4], [[[17.6, 1.6], [18.4, .2], [19.0, -1.6]], .9],
  [[[-1.5, 1.4], [-1.1, 3.4], [-1.2, 6], [-.9, 8.6], [-.4, 10.9]], 1.3], [[[-1.2, 7], [-2, 7.2], [-2.9, 7.0]], 1.0], [[[-9.9, .8], [-9.7, 2.6], [-9.5, 4.4], [-10, 5.7]], 1.2], [[[-11, 10.2], [-9.2, 10.6], [-7, 10.9], [-3.6, 11.0], [-.4, 10.9], [3, 11.6]], 1.0], [[[-19.6, -.8], [-19.4, .3], [-19.2, 1.0]], .9], [[[-17.9, 2.6], [-18.1, 3.6], [-18.2, 4.4]], .9],
  [[[10.6, .3], [10.6, 2.2], [11, 4.2], [11.4, 5]], 1.1], [[[15.5, 2.2], [15.6, 3], [15.8, 3.8]], 1.0], [[[9.4, 9.2], [10.6, 9.4], [11.5, 9.2]], .9]
].map(([p, l]) => { const q = lisserPoints(p, 14), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b));
export const depuis = ([X, Z, , ry = 0], u, v) => { const c = Math.cos(ry), s = Math.sin(ry); return [X + u * c + v * s, Z - u * s + v * c]; };
export const vers = ([X, Z, , ry = 0], x, z) => { const c = Math.cos(ry), s = Math.sin(ry), a = x - X, b = z - Z; return [a * c - b * s, a * s + b * c]; };
const cadre = (L, x, z, l, p, m = .2) => { const [u, v] = vers(L, x, z); return (1 - lisse(l, l + m, Math.abs(u))) * (1 - lisse(p, p + m, Math.abs(v))); };
/* Collines tendres : au fond à gauche, derrière le club, autour de la guitare */
export const relief = (x, z) => .08 + .5 * (fbm(x * .16 + 5, z * .16 + 2) - .4) * (1 - .9 * lisse(8.8, 10.4, z)) + 1.0 * lisse(-8.8, -11.6, z) * lisse(1.5, 4.5, x) + .5 * lisse(-15, -19, x) * lisse(-7, -9, z) + .45 * lisse(16, 19, x) * lisse(-3.5, -6, z);
export const PLATS = [[SCENE[0], SCENE[1], .15, 0, 6.2], [SCENE[0], -4.2, .13, 0, 4.4], [-9.4, -7.6, .15, 0, 1.6], [2.9, -7.6, .15, 0, 1.5], [...GUITARE, 3.1], [...AMPLI, 1.9], [9.9, -3.4, .14, 0, 1.4], [...SOUL, 2.2], [...RADIO, 1.3], [...TAMBOURS, 4.0], [...JUKE, 1.1], [...STUDIO, 3.4], [...DISQUES, 1.4], [...CAFE, 2.5], [...BUS, 1.7], [-15.4, 9.6, .12, 0, .7], [...HIPHOP, 2.9], [...PLATINE, 4.4], [8.2, 7.2, .1, 0, 1.6], [...SYNTHES, 2.0], [...AFRIQUE, 2.4], [...PLAGE, 2.6], [18.6, 4.2, .1, 0, 1.5], [...CASQUE, 1.4], [...PASSAGE, 1.5], [2.9, .35, .1, 0, 1.2], [4.75, .35, .1, 0, 1.2], [6.6, .35, .1, 0, 1.2], [...CASINO, 1.3], [15.5, -1.4, .2, 0, 1.5], [17.3, -1.9, .2, 0, 1.5], [...BOUE, 1.6], [...PYRAMIDE, 2.0]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.0, reserve: false }));
export function sol(x, z) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .1, l * .5 + .12, distPolyligne(p, x, z)[0] + .1 * (fbm(x * 2, z * 2) - .5)));
  let sable = 0, terre = 0;
  if (z < 1.5) { d = Math.max(d, rond(x, z, GUITARE[0], GUITARE[1], 3.0, .2), cadre(SOUL, x, z, 2.1, 1.9), cadre(AMPLI, x, z, 1.7, 1.1)); terre = .55 * rond(x, z, SCENE[0], -4.6, 3.4, 1.6); }
  else { d = Math.max(d, cadre(HIPHOP, x, z, 2.7, 2.1), rond(x, z, CAFE[0], CAFE[1], 2.3, .25), cadre(STUDIO, x, z, 3.7, 2.5), rond(x, z, AFRIQUE[0], AFRIQUE[1], .1), cadre(DISQUES, x, z, 1.2, 1.4), rond(x, z, JUKE[0], JUKE[1], 1.0)); terre = Math.max(rond(x, z, AFRIQUE[0], AFRIQUE[1], 2.1, .5), .7 * rond(x, z, BUS[0], BUS[1], 1.6, .8)); sable = 1.6 * lisse(13.9, 14.8, x + .7 * (fbm(x * .9, z * .9) - .5) + .12 * (z - 5)) * lisse(3.0, 3.7, z); }
  return { dalle: 1.5 * d * (1 - Math.min(1, sable) * .9), terre: terre * (1 - d), sable, foret: .35 * lisse(-9.8, -11.8, z) * (1 - d) };
}
