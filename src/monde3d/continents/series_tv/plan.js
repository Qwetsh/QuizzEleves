/* LE PLAN DE L'ÎLE, une ville-studio : chaque coin est le décor d'une série, avec l'envers du décor.
   Au fond, de gauche à droite : la porte des étoiles, la montagne de scénario, l'immeuble en coupe et sa télé géante, la soucoupe à vache, le trône de télécommandes devant son mur de glace.
   Dans l'immeuble, de bas en haut : le jeu du « un, deux, trois, soleil » et la famille jaune ; la colocation violette et les physiciens ; le détective du 221B et la famille gothique.
   Devant : la petite ville étrange (et sa jumelle à l'envers sous l'île), le baquet du chasseur, la table ronde, l'épée, le spectateur, l'île des naufragés, la cabine, la téléportation, le berceau, le plateau du café, la loge du méchant.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, borne, distPolyligne, lisserPoints } from '../../socle/index.js';
export const IMMEUBLE = [-2.8, -7.0, .12, 0], FONTAINE = [-2.8, -2.35, .12, 0], PORTE = [-15.9, -6.0, .15, .14], SCENARIO = [-10.5, -5.4, .15, .12], SOUCOUPE = [7.0, -7.4, .15, 0], TRONE = [14.4, -4.5, .3, -.14];
export const VILLE = [-14.7, 5.9, .15, 0], VOISINE = [-18.7, 2.9, .15, .42], TABLE = [-5.5, 7.3, .12, 0], EPEE = [-1.0, 11.0, .15, 0], CANAPE = [.1, 3.9, .12, .95], LAC = [7.2, 8.5], CABINE = [8.2, 3.5, .12, -.12], SAS = [4.4, 1.9, .12, -.1], BAQUET = [-10.1, 4.2, .12, .1];
export const BERCEAU = [10.9, 3.3, .12, -.05], PLATEAU = [14.0, 6.15, .14, -.05], LOGE = [18.7, 4.0, .15, .06], LINGE = [-10.2, 10.3, .12, .06], BRANCARD = [6.1, -4.15, .12, 0], ENVERS = [-14.9, 12.0, -3.7, 0];
export const RUISSEAU = [[7.6, 9.6, 0], [8.1, 11.2, 0], [8.0, 12.6, -.02], [8.2, 15, -.06]];
export const CHEMINS = [ // [points, largeur]
  [[[-2.8, 1.2], [-2.8, -.4]], 2.3], [[[-2.8, -4.0], [-2.8, -5.2]], 2.4], [[[-16.2, -2.4], [-16.1, -3.2], [-16.0, -4.2]], 1.9], [[[-10.4, -.7], [-10.5, -2.2], [-10.4, -3.6]], 1.1], [[[6.6, -2.6], [6.4, -3.6], [6.8, -5.0]], 1.1], [[[13.4, 1.2], [13.9, -.2], [14.3, -1.8]], 1.9],
  [[[-13.4, -1.0], [-12.9, 1.6], [-12.4, 4.6], [-12.3, 7.6]], 1.1], [[[-5.5, 2.8], [-5.5, 4.0]], 1.7], [[[-2.9, 8.4], [-2.0, 9.4], [-1.4, 10.4]], 1.0], [[[.3, .6], [.4, 1.8], [.4, 2.8]], 1.1], [[[4.9, -1.6], [4.7, -.4], [4.5, .8]], 1.2], [[[8.1, -1.2], [8.3, .6], [8.3, 2.6]], 1.0], [[[10.8, .6], [10.8, 2.2]], 1.0], [[[16.6, 2.5], [16.9, 4.0], [17.1, 6.0]], 1.3]
].map(([p, l]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, b: [Math.min(...X) - 1.5, Math.max(...X) + 1.5, Math.min(...Z) - 1.5, Math.max(...Z) + 1.5] }; });
export const RUE = lisserPoints([[-20.0, 6.6], [-17.8, 8.0], [-14.7, 8.55], [-12.1, 8.35]], 30); // l'asphalte du quartier
const rond = (x, z, a, b, r, m = .3) => 1 - lisse(r, r + m, Math.hypot(x - a, z - b)), oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v);
export const zRoute = x => -2.3 * Math.sin(x / 11 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
export function relief(x, z) { return .03 + .42 * (fbm(x * .16 + 4, z * .16 + 9, 2) - .42) + .55 * lisse(-7.2, -9.6, z) * lisse(9, 12, x) * lisse(21, 18, x); }
export const PLATS = [[...IMMEUBLE, 5.2], [...FONTAINE, 1.9], [...PORTE, 2.9], [...SCENARIO, 1.7], [...TRONE, 2.6], [...VILLE, 2.8], [...VOISINE, 1.7], [...TABLE, 3.0], [...EPEE, 1.3], [...CANAPE, 1.4], [...CABINE, 1.1], [...SAS, 1.7], [...BAQUET, 1.4], [...BERCEAU, 1.2], [...PLATEAU, 3.2], [...LOGE, 2.3], [...LINGE, 1.3], [...BRANCARD, 1.6], [-5.6, 12.2, .1, 0, 1.75], [2.9, 12.4, .12, 0, .9], [-14.6, 8.4, .12, 0, 1.6], [6.6, -7.2, .15, 0, 1.6]].map(([x, z, h, , r]) => ({ x, z, h, r, marge: 1.1, reserve: false }));
export function sol(x, z, h) {
  let d = 0; for (const { p, l, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.max(d, 1 - lisse(l * .5 - .08, l * .5 + .12, distPolyligne(p, x, z)[0]));
  d = Math.max(d, z > -8.8 && z < -2.8 ? 1 - lisse(.97, 1.01, Math.max(Math.abs(x - IMMEUBLE[0]) / 5.3, Math.abs(z + 5.6) / 2.4)) : 0, rond(x, z, FONTAINE[0], FONTAINE[1], 2.0), rond(x, z, TABLE[0], TABLE[1], 2.95), 1 - lisse(.97, 1.01, Math.max(Math.abs(x - PLATEAU[0] + .1) / 3.0, Math.abs(z - PLATEAU[1] + .3) / 2.7)), rond(x, z, SAS[0], SAS[1], 1.75), rond(x, z, CABINE[0], CABINE[1], 1.05), rond(x, z, PORTE[0], PORTE[1], 2.9));
  const n = fbm(x * .5 + 7, z * .5 + 2, 3) - .5, neige = borne(lisse(3.9, 2.9, Math.hypot((x - 14.3) / 1.45, z + 5.6) + 2.2 * n)) * (1 - .55 * d), sable = Math.max(lisse(1.45, 1.2, oval(x, z, LAC[0], LAC[1], 3.3, 2.4) + .35 * n), 0) * (1 - d);
  const rue = x < -8.6 && z > 5 ? 1 - lisse(.72, .82, distPolyligne(RUE, x, z)[0]) : 0, allee = Math.max(0, 1 - lisse(.55, .65, Math.max(Math.abs(x + 12.75) / 1, (Math.abs(z - 7.0)) / 1.7)));
  return { dalle: 1.5 * d, neige: 1.6 * neige, sable: 1.4 * sable, terre: 1.8 * Math.max(rue, 0) + .7 * rond(x, z, SCENARIO[0], SCENARIO[1], 1.2, .8), foret: .35 * lisse(.5, .62, fbm(x * .3 + 21, z * .3 + 4, 3)) * (1 - d) };
}
