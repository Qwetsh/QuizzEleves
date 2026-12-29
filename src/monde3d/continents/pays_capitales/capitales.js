/* LES DONNÉES VÉRIFIABLES : position des capitales, décalage horaire, projection de la carte, angles des aiguilles, ordre du voyage.
   Longitudes et latitudes en degrés (est et nord positifs) ; utc = heure légale d'hiver, en heures. Le contrôle est fait par captures/.tmp/pays_capitales/verif.mjs. */
import { terre } from '../mers_deserts_reperes/monde.js';
export { terre };
export const CAPITALES = {
  paris: { lon: 2.35, lat: 48.86, utc: 1, continent: 'europe' }, caire: { lon: 31.24, lat: 30.04, utc: 2, continent: 'afrique' }, nairobi: { lon: 36.82, lat: -1.29, utc: 3, continent: 'afrique' }, delhi: { lon: 77.21, lat: 28.61, utc: 5.5, continent: 'asie' },
  oulanBator: { lon: 106.91, lat: 47.92, utc: 8, continent: 'asie' }, tokyo: { lon: 139.69, lat: 35.69, utc: 9, continent: 'asie' }, canberra: { lon: 149.13, lat: -35.28, utc: 10, continent: 'oceanie' }, santiago: { lon: -70.65, lat: -33.46, utc: -4, continent: 'sud' },
  brasilia: { lon: -47.93, lat: -15.78, utc: -3, continent: 'sud' }, mexico: { lon: -99.13, lat: 19.43, utc: -6, continent: 'nord' }, ottawa: { lon: -75.7, lat: 45.42, utc: -5, continent: 'nord' }, reykjavik: { lon: -21.94, lat: 64.15, utc: 0, continent: 'europe' }, bamako: { lon: -8, lat: 12.65, utc: 0, continent: 'afrique' }
};
/* Le fil du voyage : toujours vers l'est ; il sort de la carte à droite et revient à gauche, puisque la Terre est ronde */
export const VOYAGE = ['paris', 'caire', 'nairobi', 'delhi', 'oulanBator', 'tokyo', 'canberra', 'bordEst', 'bordOuest', 'santiago', 'brasilia', 'mexico', 'ottawa', 'reykjavik', 'bamako', 'paris'];
export const BORDS = { bordEst: { lon: 180, lat: -34 }, bordOuest: { lon: -180, lat: -34 } };
/* Les horloges de la gare : que des capitales qui ne changent pas d'heure en été, plus Paris (heure d'hiver) au centre. Rangées d'ouest en est. */
export const HORLOGES = ['mexico', 'brasilia', 'reykjavik', 'paris', 'nairobi', 'delhi', 'oulanBator', 'tokyo'];
/* Heure locale (0..24) d'une capitale quand il est h heures, temps universel */
export const locale = (nom, h) => (((h + CAPITALES[nom].utc) % 24) + 24) % 24;
/* Angles des aiguilles, dans le sens des aiguilles d'une montre depuis le haut */
export const aiguilles = h => ({ heure: (h % 12) / 12 * 2 * Math.PI, minute: (h % 1) * 2 * Math.PI, jour: h / 24 * 2 * Math.PI });
/* PROJECTION stéréographique de Gall : la carte murale classique. Rend [x, z] dans le repère de la carte (nord vers −z). */
export const LX = 5.7, NORD = 82, SUD = -74, K = LX / (Math.PI / Math.SQRT2), fy = la => (1 + Math.SQRT1_2) * Math.tan(la * Math.PI / 360) * K, DZ = (fy(NORD) + fy(SUD)) / 2, LZ = (fy(NORD) - fy(SUD)) / 2;
export const xz = (lon, lat) => [lon / 180 * LX, DZ - fy(lat)];
export const inverse = (x, z) => [x / LX * 180, Math.atan((DZ - z) / K / (1 + Math.SQRT1_2)) * 360 / Math.PI];
/* À quel continent appartient un point des terres ? */
export function continent(lo, la) {
  if (la < -60) return 'antarctique'; if (lo < -168.5 && la > 50) return 'asie';
  if (lo < -26 && lo > -170) { if (la > 12.6 || (la > 7.4 && lo < -77.3)) return 'nord'; return 'sud'; }
  if (lo > 110 && la < -10.5) return 'oceanie'; if (lo > 131 && la < 0) return 'oceanie'; if (lo > 160 && la < 0) return 'oceanie';
  if (la > 34.5 && lo < 60 && !(lo > 26 && la < 41.1) && !(lo > 40 && la < 43.2) && !(lo < 12 && la < 37.4 && !(lo < -5 && la > 36)) && !(lo > 49 && la < 47)) return 'europe';
  if (lo < 51.5 && la < 37.5) { if (lo < 32.4) return 'afrique'; const mer = la > 12.5 ? 32.4 + (30 - la) * .62 : 43.4; if (lo < mer || (la < 12.3 && lo < 52)) return 'afrique'; }
  return 'asie';
}
/* Massifs : [largeur en degrés, hauteur, lon,lat, lon,lat…] */
const M = [[3.2, .3, 6, 44.5, 9, 46.5, 14, 47], [2, .12, 14, 42.6, 16, 39.5], [2.2, .16, -1, 42.7, 2, 42.6], [2.4, .14, 23, 48, 25.5, 45.6], [4, .2, 7, 60.5, 13, 65, 18, 68.6], [3, .2, 42, 43.2, 47, 42.2], [2.6, .15, 60, 54, 59, 62, 64, 67.5], [4, .22, 30, 38, 42, 39, 47, 35, 54, 30], [6.5, .42, 71, 36, 78, 33, 86, 29.5, 95, 29.5], [7, .28, 82, 34.5, 93, 34.5], [4, .28, 74, 41, 84, 43], [4, .2, 86, 49, 96, 50, 106, 52], [4, .14, 118, 57, 130, 60, 140, 64], [2.2, .16, 137.6, 35.8, 140.6, 39.4], [3, .14, 100, 26, 103, 20], [3.2, .18, -8, 31.4, 0, 34, 7, 35.4], [5, .26, 38, 13, 39.5, 8.5], [3.6, .28, 36.5, 1, 36.8, -4, 34, -9], [3.4, .18, 29.6, -29.5, 27, -32], [3, .16, 17.6, 21, 7, 23.4], [2.6, .14, 146, -23, 151, -31, 147.4, -37], [2.4, .22, 137, -4, 145, -6.4], [2.2, .22, 170.6, -43.6, 168.4, -45], [5, .28, -150, 63, -138, 60.6, -126, 55, -117, 50.6, -112, 44, -106, 39, -105.6, 35.6], [3, .2, -121.4, 47, -119.4, 37.4], [3.2, .22, -106, 27, -100, 19.8, -97, 18], [2.6, .13, -83, 35.6, -76, 41, -71.4, 44.4], [2, .16, -90.4, 15.2, -84, 10], [3, .36, -73.6, 7, -76, 2.4, -78.4, -2, -76.6, -9, -71, -15, -68, -20, -69.6, -28, -70, -34, -71.8, -42, -73, -48], [4, .1, -44.6, -19.5, -47, -22], [5, .3, -86, -78, -70, -70, -64, -66], [7, .22, 160, -78, 165, -72], [6, .16, -42, 72, -36, 66]];
const SM = M.map(([l, h, ...p]) => { const P = []; for (let i = 0; i < p.length; i += 2) P.push([p[i], p[i + 1]]); const X = P.map(q => q[0]), Y = P.map(q => q[1]); return { l, h, P, b: [Math.min(...X) - l * 3, Math.max(...X) + l * 3, Math.min(...Y) - l, Math.max(...Y) + l] }; });
export function montagne(lo, la) { let m = 0; const q = Math.cos(la * Math.PI / 180); for (const { l, h, P, b } of SM) { if (lo < b[0] || lo > b[1] || la < b[2] || la > b[3]) continue; let d = 1e9; for (let i = 0; i + 1 < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], ux = (bx - ax) * q, uy = by - ay, wx = (lo - ax) * q, wy = la - ay; let t = (wx * ux + wy * uy) / (ux * ux + uy * uy); t = t < 0 ? 0 : t > 1 ? 1 : t; d = Math.min(d, Math.hypot(wx - ux * t, wy - uy * t)); } if (d < l) { const f = 1 - d / l; m = Math.max(m, h * f * (.55 + .45 * f)); } } return m; }
export const CHAINES = SM;
