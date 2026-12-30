/* LE PLAN DE L'ÎLE. Le Nil vient de la cataracte, au fond, et coule vers le joueur : le nord est devant, donc l'orient est à GAUCHE et l'occident à DROITE. Le soleil et le joueur vont dans le même sens.
   Rive gauche, le matin, les vivants : temple, colonnade, atelier du sculpteur, école des scribes, boulangerie, marché, champs. Rive droite, le soir, les morts : pyramide, sphinx, embaumeur, pesée du cœur, tombe.
   Emplacements [x, z, altitude, rotation]. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const TEMPLE = [-12.5, -7.0, .3, 0], COLONNADE = [-5.75, -6.5, .24, 0], PYR = [9.6, -6.0, .1, 0], SPHINX = [17.35, -2.6, .2, .12],
  SCULPTEUR = [-18.4, 4.3, .18, .2], ECOLE = [-10.9, 1.9, .14, .06], FOUR = [-13.9, 8.3, .14, .22], MARCHE = [-5.9, 2.2, .12, -.05], CHAMP = [-8.2, 7.9, .1, 0],
  EMBAUMEUR = [6.9, 5.7, .16, -.05], PESEE = [11.5, 6.7, .2, -.06], TOMBE = [16.2, 5.6, .16, -.2], PHARE = [18.5, 12.2, -3.3, -.35], FACADE = [9.2, -1.0];
export const AMPLITUDE = 2.1, ONDES = 1;
export const zRoute = x => AMPLITUDE * Math.sin(x / 22 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
export const NIL = [[.6, -12.9, 1.35], [.3, -11.7, 1.15], [-.1, -10.3, .3], [-.9, -8.4, 0], [-1.2, -6.2, 0], [-.7, -3.8, 0], [.1, -1.6, 0], [.3, .6, 0], [-.1, 2.8, 0], [-.5, 5.0, 0], [-.4, 7.6, 0], [.2, 10.2, 0], [.8, 12.2, -.02], [1.2, 14.2, -.05]], LN = 3.3;
export const BASSIN = { x: -.3, z: 7.9, rx: 4.9, rz: 2.9, y: -.02 };
/* Le bassin se creuse comme un bout de rivière très large : un « lac » du socle relèverait le lit du fleuve à son entrée et à sa sortie. Son eau, elle, est bien celle d'un lac. */
export const LIT = { pts: [[-2.4, 7.9, 0], [1.8, 7.9, 0]], largeur: 4.5, creux: 1.0, chute: false };
const nil = lisserPoints(NIL, 70); export const auNil = (x, z) => distPolyligne(nil, x, z)[0];
/* de quel côté du fleuve : < 0 rive des vivants, > 0 rive des morts */
export const rive = (x, z) => { let m = 1e9, s = 0; for (const p of nil) { const d = Math.abs(p[1] - z); if (d < m) { m = d; s = x - p[0]; } } return s; };
export const CHEMINS = [ // [points, largeur, dallé ?]
  [[[-12.5, -2.6], [-12.5, -4.2], [-12.5, -5.8]], 1.7, 1], [[[-6.0, -2.2], [-5.9, -3.6], [-5.8, -4.8]], 1.3, 1], [[[-15.3, -.8], [-15.6, 1.2], [-16.4, 3.4]], 1.1, 0], [[[-10.9, -1.4], [-10.9, -.4], [-10.9, .6]], 1.1, 0], [[[-13.4, -1.2], [-13.7, 1.6], [-13.9, 4.2], [-13.9, 6.4]], .95, 0], [[[-6.6, -1.2], [-6.3, -.2], [-6.1, .9]], 1.3, 0], [[[-7.7, 3.6], [-8.1, 4.4], [-8.2, 5.2]], .8, 0],
  [[[6.6, 2.3], [6.8, 3.2], [6.9, 4.1]], 1.1, 0], [[[11.6, 2.8], [11.7, 3.9], [11.8, 5.0]], 1.1, 0], [[[16.0, 2.2], [16.2, 2.9], [16.4, 3.4]], 1.0, 0], [[[3.0, .7], [3.6, -.4], [4.2, -1.4]], 1.3, 0]
].map(([p, l, d]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, d, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
export function relief(x, z) { // plaine basse à l'est, dunes à l'ouest, granit de la cataracte au fond
  const o = lisse(2.5, 7, rive(x, z)), d = Math.abs(((x * .32 + z * .2 + 1.1 * fbm(x * .16, z * .16 + 3, 2)) % 1 + 1) % 1 - .5) * 2, fond = lisse(-8.6, -11.5, z);
  return .02 + .3 * (fbm(x * .16 + 5, z * .16 + 2, 2) - .4) + o * (.42 * d * d * (.4 + fbm(x * .2, z * .2, 2)) + 1.1 * lisse(15, 19.5, x) * fond) + 1.9 * Math.exp(-(((x - .4) / 3.1) ** 2)) * lisse(-9.4, -11.6, z) * fbm(x * .7 + 2, z * .7, 2);
}
export const PLATS = [[-12.5, -7.4, .3, 4.4], [-15.6, -7.2, .3, 2.0], [-12.5, -4.4, .2, 1.8], [...COLONNADE.slice(0, 3), 2.7], [PYR[0], PYR[1], .1, 6.0], [PYR[0] - 3, PYR[1] + 3.6, .1, 2.4], [PYR[0] + 3, PYR[1] + 3.8, .1, 2.2], [SPHINX[0], SPHINX[1], .2, 2.9], [...SCULPTEUR.slice(0, 3), 2.4], [...ECOLE.slice(0, 3), 2.3], [...FOUR.slice(0, 3), 2.2], [...MARCHE.slice(0, 3), 2.2], [CHAMP[0] - 1, CHAMP[1], .1, 2.5], [CHAMP[0] + 1, CHAMP[1], .1, 2.5], [...EMBAUMEUR.slice(0, 3), 2.0], [...PESEE.slice(0, 3), 2.0], [...TOMBE.slice(0, 3), 2.4], [8.6, 10.3, .1, 1.5], [-8.2, 11.3, .08, 1.3], [-5.0, 11.4, .08, 1.0]].map(([x, z, h, r]) => ({ x, z, h, r, marge: 1.0, reserve: false }));
const oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v), carre = (x, z, a, b, u, v) => Math.max(Math.abs(x - a) / u, Math.abs(z - b) / v);
/* Terre noire et verte le long du fleuve, or du désert ailleurs ; à l'occident le sable vire au rose du couchant (sol « neige » de la palette) */
export function sol(x, z, h) {
  let t = 0, d = 0; for (const { p, l, d: dal, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) { const q = 1 - lisse(l * .5 - .14, l * .5 + .18, distPolyligne(p, x, z)[0] + .25 * (fbm(x * 2, z * 2, 2) - .5)); dal ? d = Math.max(d, q) : t = Math.max(t, q); }
  const n = .22 * (fbm(x * 1.2, z * 1.2, 2) - .5), f = fbm(x * .45 + 3, z * .45 + 8, 3) - .5, s = rive(x, z), e = Math.min(Math.abs(s) - 2.1, (oval(x, z, BASSIN.x, BASSIN.z, BASSIN.rx, BASSIN.rz) - 1) * 3.2), a = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.9, 1.08, oval(x, z, P[0] + dx, P[1] + dz, u, v) + n), c = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.97, 1.04, carre(x, z, P[0] + dx, P[1] + dz, u, v));
  d = Math.max(d, c(TEMPLE, 4.9, 1.7, 0, 1.9), c(COLONNADE, 2.5, 2.1)); t = Math.max(t, .9 * a(FOUR, 2.5, 1.7), .8 * a(MARCHE, 2.6, 1.6), .8 * a(ECOLE, 2.6, 1.6), .8 * a(SCULPTEUR, 2.4, 1.8), c(CHAMP, 3.1, 2.5) * .8);
  const vert = s < 0 ? 1 - lisse(5.6, 8.4, e + 4.5 * f) * (1 - .75 * lisse(4, 8, z)) : 1 - lisse(1.0, 2.0, e + 2.2 * f), sable = 1.25 * (1 - vert), soir = s > 0 ? lisse(9, 17, x + 7 * f) * .95 : 0, bord = 1 - lisse(.8, .88, Math.hypot(x / 22, z / 14)), roche = lisse(.7, 1.3, h) * (Math.abs(x) < 4.5 && z < -9.6 ? 1.4 : 0);
  const r = Math.max(t, d); return { terre: 1.1 * t * (1 - d), dalle: 1.4 * d, sable: sable * (1 - r) * (1 - soir * bord), neige: sable * (1 - r) * soir * bord, roche: roche * (1 - r) };
}
