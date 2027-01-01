/* LE PLAN DE L'ÎLE : DEUX RIVES D'UN MÊME OCÉAN. À gauche l'Afrique, terre rouge ; à droite l'Amérique, pierre claire et jade ; entre les deux un bras de mer turquoise que la route enjambe. Chaque lieu a son écho sur l'autre rive :
   la grande mosquée de terre ↔ la pyramide au serpent de lumière ; l'enceinte du Grand Zimbabwe ↔ les terrasses de Machu Picchu ; l'église creusée de Lalibela ↔ la ville posée sur l'eau, Tenochtitlan ; l'or pesé contre le sel ↔ les fèves de cacao qui servent de monnaie ; les têtes de bronze du Bénin ↔ les têtes géantes des Olmèques ; le griot et sa kora ↔ la flûte qui lui répond.
   Emplacements [x, z, rotation] ; l'altitude est celle du sol. */
import { lisse, fbm, distPolyligne, lisserPoints } from '../../socle/index.js';
export const ZIMBABWE = [-16.5, -5.0, 0], MOSQUEE = [-8.0, -6.9, 0], ECOLE = [-12.1, -1.6, .25], BOUE = [-6.6, -2.3, 0],
  SEL = [-17.0, 4.9, .12], LALIBELA = [-12.0, 8.75, 0], BENIN = [-7.5, 5.5, .1], GRIOT = [-4.5, 9.6, .5],
  PYRAMIDE = [7.3, -7.9, .36], BALLE = [14.1, -4.9, .55], ANDES = [17.5, -6.6, 0], TENO = [11.0, 4.0, 0], CACAO = [4.9, 9.6, -.1], OLMEQUE = [18.3, 3.1, -.28], FLUTE = [3.5, 5.6, -.7], AWALE = [-8.1, 10.2, .15], PLUMES = [9.5, 11.15, -.05], KENTE = [-6.35, 12.45, .1], METIER = [5.0, 12.5, -.05];
export const AMPLITUDE = -2.2, ONDES = 1, NIVEAU = -.14;
export const zRoute = x => AMPLITUDE * Math.sin(x / 22 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
/* L'océan : une baie au fond, le détroit sous le pont, et la chute au bord de l'île */
export const MER = [[.9, -11.6, 0], [.4, -8, 0], [.1, -4, 0], [0, 0, 0], [.1, 4, 0], [-.2, 8, 0], [-.5, 11, 0], [-.6, 13.9, -.03]], LMER = 4.7;
/* Le lac Texcoco ; les jardins flottants [x, z, largeur, culture] */
export const LAC = { x: 11.1, z: 5.3, rx: 6.1, rz: 4.5, y: 0, creux: 1.0 };
export const JARDINS = [[7.5, 7.05, 1.5, 0], [9.35, 8.05, 1.5, 1], [11.7, 8.25, 1.6, 2], [13.7, 7.75, 1.5, 3], [15.45, 6.3, 1.2, 1], [6.55, 5.35, 1.0, 2]];
export const hauteurPont = x => .09 + .4 * (1 - lisse(1.0, 3.9, Math.abs(x)));
/* La fosse de Lalibela, ouverte au bord de l'île : 1 au fond, 0 dehors */
export const FOSSE = { x0: -14.35, x1: -9.65, z0: 6.75, y: -2.15 };
const fosse = (x, z) => lisse(FOSSE.x0 - .12, FOSSE.x0 + .22, x) * lisse(FOSSE.x1 + .12, FOSSE.x1 - .22, x) * lisse(FOSSE.z0 - .12, FOSSE.z0 + .22, z);
export const relief = (x, z) => .05 + .34 * (fbm(x * .16 + 8, z * .16 + 3, 2) - .42) - 2.3 * fosse(x, z);
export const PLATS = [[-18, -5, 2.3], [-15.2, -5, 2.6], [-10.6, -6.6, 2.7], [-7.8, -6.6, 2.9], [-5.6, -6.6, 2.4], [ECOLE[0], ECOLE[1], 1.5], [BOUE[0], BOUE[1], 1.9], [SEL[0], SEL[1], 2.1], [BENIN[0], BENIN[1], 1.9], [GRIOT[0], GRIOT[1], 1.6], [6.2, -7.8, 3.2], [8.6, -7.8, 3.2], [BALLE[0], BALLE[1], 2.3], [CACAO[0], CACAO[1], 1.7], [AWALE[0] + .5, AWALE[1], .9], [PLUMES[0], PLUMES[1], 1.3], [KENTE[0] - 1.1, KENTE[1], .95], [KENTE[0] + .9, KENTE[1], 1.2], [METIER[0], METIER[1], 1.4], [OLMEQUE[0], OLMEQUE[1], 1.7]].map(([x, z, r]) => ({ x, z, h: .14, r, marge: .9, reserve: false }));
export const CHEMINS = [ // [points, largeur, dallé ?]
  [[[-8.0, 1.0], [-7.9, -.4], [-8.0, -3.4]], 1.7, 0], [[[-16.2, .4], [-16.3, -.8], [-16.5, -2.0]], 1.3, 0], [[[-12.6, .8], [-12.3, -.2], [-12.1, -.9]], 1.0, 0], [[[-16.8, 2.4], [-16.9, 3.2], [-17.0, 4.0]], 1.2, 0], [[[-12.0, 3.2], [-12.0, 4.8], [-12.0, 6.5]], 1.1, 0], [[[-7.6, 3.2], [-7.4, 3.9], [-7.2, 4.6]], 1.0, 0], [[[-5.6, 3.0], [-4.9, 5.0], [-4.9, 8.4]], .8, 0],
  [[[6.3, -2.6], [6.6, -3.6], [6.9, -4.6]], 1.8, 1], [[[13.0, -2.8], [13.4, -3.4], [13.8, -4.0]], 1.1, 1], [[[16.9, -2.0], [17.0, -2.8], [17.1, -3.5]], 1.0, 1], [[[10.9, -1.2], [10.95, .2], [11.0, 1.6]], 1.2, 1], [[[4.3, -.6], [3.9, 2.4], [3.9, 5.2], [4.7, 8.6]], .9, 1], [[[18.0, -.2], [18.3, 1.0], [18.5, 2.0]], 1.0, 1]
].map(([p, l, d]) => { const q = lisserPoints(p, 12), X = q.map(a => a[0]), Z = q.map(a => a[1]); return { p: q, l, d, b: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; });
const oval = (x, z, a, b, u, v) => Math.hypot((x - a) / u, (z - b) / v);
export function sol(x, z) {
  let t = 0, d = 0; for (const { p, l, d: dal, b } of CHEMINS) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) { const q = 1 - lisse(l * .5 - .14, l * .5 + .18, distPolyligne(p, x, z)[0] + .25 * (fbm(x * 2, z * 2, 2) - .5)); dal ? d = Math.max(d, q) : t = Math.max(t, q); }
  const n = .2 * (fbm(x * 1.2, z * 1.2, 2) - .5), a = (P, u, v, dx = 0, dz = 0) => 1 - lisse(.9, 1.08, oval(x, z, P[0] + dx, P[1] + dz, u, v) + n);
  t = Math.max(t, a(ZIMBABWE, 4.2, 3.4), a(MOSQUEE, 5.4, 3.4, 0, .3), a(BOUE, 2.6, 1.3), a(ECOLE, 1.7, 1.2), a(SEL, 2.5, 1.8), a(BENIN, 2.2, 1.6), .7 * a(GRIOT, 1.8, 1.4), .9 * a(AWALE, 1.8, 1.1), .7 * a(PLUMES, 1.5, .7), .7 * a(KENTE, 2.3, .7), .7 * a(METIER, 1.6, .8), fosse(x, z), .6 * a(OLMEQUE, 1.9, 1.5), .8 * a(CACAO, 1.9, 1.4));
  d = Math.max(d, a(PYRAMIDE, 4.5, 4.1), a(BALLE, 2.9, 2.2));
  /* rive africaine : latérite et herbe sèche ; le sable au bord de l'eau */
  const af = lisse(.5, -2.5, x), sec = af * lisse(.34, .62, fbm(x * .3 + 4, z * .3 + 9, 3)), r = Math.max(t, d), pl = lisse(4.6, 3.1, Math.abs(x)) * .9 * (1 - r);
  return { terre: 1.2 * t * (1 - d) + .75 * sec * (1 - r) * (1 - pl), dalle: 1.35 * d, sable: pl + .3 * af * (1 - r) * (1 - pl), foret: .55 * (1 - af) * lisse(.5, .72, fbm(x * .35 + 4, z * .35 + 9, 2)) * (1 - r) * (1 - pl) };
}
export const RESERVES = [[-18.2, -5, 2.6], [-15, -5, 2.9], [-10.8, -6.6, 2.9], [-8, -6.4, 3.3], [-5.4, -6.6, 2.7], [ECOLE[0], ECOLE[1], 1.8], [BOUE[0] - 1, BOUE[1], 1.6], [BOUE[0] + 1, BOUE[1], 1.6], [SEL[0], SEL[1], 2.5], [-13.2, 8.6, 2.3], [-10.8, 8.6, 2.3], [-12, 10.8, 2.4], [BENIN[0], BENIN[1], 2.1], [GRIOT[0], GRIOT[1], 1.9], [7.3, -7.8, 4.7], [BALLE[0], BALLE[1], 2.7], [17.3, -6.4, 4.6], [13.3, -9.2, 1.4], [CACAO[0], CACAO[1], 2.0], [AWALE[0], AWALE[1], 1.9], [PLUMES[0], PLUMES[1], 1.6], [KENTE[0] - 1.2, KENTE[1], 1.2], [KENTE[0] + 1, KENTE[1], 1.3], [METIER[0], METIER[1], 1.7], [OLMEQUE[0], OLMEQUE[1], 2.0], [FLUTE[0], FLUTE[1], .8]];
