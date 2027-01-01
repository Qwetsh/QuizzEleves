/* CONTINENT « SUPER-HÉROS » : une ville coupée en deux par la ligne du crépuscule. À l'ouest, Gotham dans sa nuit perpétuelle, sous l'orage et le signal de la chauve-souris ;
   à l'est, la grande ville au soleil, ses tours de verre, le globe du journal et la tour des Avengers. Sur la ligne, le titan violet claque des doigts ; au-dessus des toits, les héros en action.
   Le plan est dans super_heros/plan.js, la règle de la nuit dans nuit.js, un fichier par lieu à côté. */
import { creerIle, gazon, aura, debris, cailloux, distPolyligne, poussiere, eaux } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, Ampoules, lueurs, halos, faisceaux, averse, allege } from './super_heros/communs.js';
import * as P from './super_heros/plan.js';
import { creerNuit } from './super_heros/nuit.js';
import { gotham } from './super_heros/gotham.js';
import { commissariat, nuages, DISQUE } from './super_heros/signal.js';
import { escalier } from './super_heros/escalier.js';
import { pingouins, sapin } from './super_heros/pingouin.js';
import { camionRetourne } from './super_heros/camion.js';
import { batmobile } from './super_heros/batmobile.js';
import { xmen } from './super_heros/xmen.js';
import { thanos } from './super_heros/thanos.js';
import { planet } from './super_heros/planet.js';
import { tour, ville } from './super_heros/tour.js';
import { toile } from './super_heros/araignee.js';
import { avengers } from './super_heros/avengers.js';
import { marteau } from './super_heros/marteau.js';
import { groot } from './super_heros/groot.js';
import { wakanda } from './super_heros/wakanda.js';
import { mercenaire } from './super_heros/deadpool.js';
import { fantome } from './super_heros/fantome.js';
import { portail } from './super_heros/portail.js';
import { arbres, reverberes, semis } from './super_heros/flore.js';
/* Ce que l'herbe, les cailloux et les arbres contournent : [x, z, rayon] */
const SAPIN = [-14.2, -2.7], FANTOME = [-10.0, 10.5], PORTAIL = [5.4, 11.3], PRIS = [[...FANTOME, 1.9], [...PORTAIL, 1.5], [P.TOURS[0], P.TOURS[1], 3.6], [...SAPIN, 1.1], [P.ESCALIER[0], P.ESCALIER[1] - .3, 2.9], [P.SIGNAL[0], P.SIGNAL[1], 1.9], [P.PLANET[0], P.PLANET[1], 2.0], [P.TOUR[0], P.TOUR[1], 2.0], [P.THANOS[0], P.THANOS[1] + .6, 2.6], [3.2, -11.6, 1.1], [9.4, -11.9, 1.1], [9.4, -6.9, .9], [3.6, -6.4, .9], [10.9, -10.9, .9],
  [P.PINGOUIN[0], P.PINGOUIN[1] - .9, 2.2], [P.CAMION[0] + .8, P.CAMION[1], 2.6], [P.BATMOBILE[0], P.BATMOBILE[1] + .3, 1.8], [P.XMEN[0], P.XMEN[1], 2.3], [P.AVENGERS[0], P.AVENGERS[1] - .2, 2.4], [P.MARTEAU[0] - .6, P.MARTEAU[1], 2.6], [P.GROOT[0], P.GROOT[1], 2.0], [17.2, -6.6, 1.0], [16.6, -7.9, .7], [18.6, -4.9, .8]];
export default { id: 'super_heros', nom: 'Super-héros', couleur: '#ff3b3b', async construire() {
  await respire(); const ile = await creerIle({ graine: 91, bosses: 0, profondeur: 11.5, lianes: .4, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.MARE], rivieres: [{ pts: P.CHUTE, largeur: 1.2, creux: .45 }], palette: { herbe: '#4fa83a', herbe2: '#a2d44a', foret: '#2f7a3a', terre: '#b07a4a', roche: '#8a90b8', roche2: '#3d4174', sable: '#e8c27a', neige: '#eef3ff', dalle: '#9c9aaa', pave: '#dcc08a', mousse: '#6aa83a', cristal: '#6dff5a' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(31), T = new Troupe(G), A = new Ampoules(), nuit = creerNuit(G, P.SPOTS), L = [], HL = [], F = []; k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, , ry = 0], f) => { k.dans(x, H(x, z), z, ry, 1, f); await respire(); }, sol = ([X, Z]) => (x, z) => H(X + x, Z + z) - H(X, Z);
  /* --- Gotham, la nuit --- */
  await ici(P.TOURS, () => gotham(k, T)); await ici(P.ESCALIER, () => escalier(k, T)); let rayon; await ici(P.SIGNAL, () => { rayon = commissariat(k, T, P.SIGNAL); }); const kn = new Kit(32); kn.eclat = 1.5; nuages(kn); G.add(kn.groupe({ ombre: false }));
  await ici(P.PINGOUIN, () => pingouins(k, T, sol(P.PINGOUIN), -.12 - H(P.PINGOUIN[0], P.PINGOUIN[1]))); await ici([...SAPIN], () => sapin(k, A)); await ici(P.CAMION, () => camionRetourne(k, T)); await ici(P.BATMOBILE, () => batmobile(k, T)); await ici(P.XMEN, () => xmen(k, T)); await ici(FANTOME, () => fantome(k, T)); reverberes(k, ile, L); HL.push([FANTOME[0], H(...FANTOME) + .4, FANTOME[1], 1.6, '#ff6a1a', .45, 5]);
  F.push([rayon[0], rayon[1], 1.35, '#fff0b0', .9, .3]); HL.push([...DISQUE, 2.6, '#ffe58a', .5], [P.BATMOBILE[0] + 1.4, H(P.BATMOBILE[0], P.BATMOBILE[1]) + .5, P.BATMOBILE[1], .6, '#ff7a2a', .7, 9]);
  /* --- sur la ligne, puis la grande ville au soleil --- */
  let cendres; await ici(P.THANOS, () => { cendres = thanos(k, T); }); cendres.position.set(P.THANOS[0], H(P.THANOS[0], P.THANOS[1]), P.THANOS[1]); G.add(cendres);
  await ici(P.PLANET, () => planet(k, T)); await ici(P.TOUR, () => { tour(k, T); toile(k, T); }); ville(k, H); await ici(P.AVENGERS, () => avengers(k, T)); await ici(P.MARTEAU, () => marteau(k, T, sol(P.MARTEAU))); await ici(P.GROOT, () => groot(k, T)); wakanda(k, T, H); await ici(PORTAIL, () => portail(k, T)); HL.push([PORTAIL[0], H(...PORTAIL) + 1.0, PORTAIL[1] + .1, 1.4, '#ff9a2a', .55, 3]); mercenaire(T, ile); await respire();
  G.add(k.groupe(), A.maille(), lueurs(ile, L), halos(HL), faisceaux(F), averse(allege() ? 500 : 900, [-21, -3.5, -.5, 8.2, -12.5, 2.5], { c: '#9fb8ff', f: .45, l: .55, v: 8 })); await respire(); T.finir(); await respire();
  /* --- l'eau, la nature --- */
  eaux({ ...ile, lacs: [] }, { couleur: '#3fb4ea', fond: '#12569c', berges: false }); eaux({ groupe: G, lacs: ile.lacs, rivieres: [], graine: 91 }, { couleur: '#2a3a6a', fond: '#0c1430', ecume: '#9aa8d0', berges: false });
  arbres(ile); semis(ile); await respire(); await gazon(ile, { n: allege() ? 3500 : 7600, h: .27 }); await respire(); cailloux(ile, { n: 30, s: [.12, .4], mousse: false }); poussiere(ile, { n: 90, couleur: '#ffe2b0' }); aura(ile, this.couleur); const majD = debris(ile, { n: 18, mousse: false });
  nuit.repeindre(); const maj = t => { T.maj(t); majD(t); nuit.maj(); }; maj(0);
  return { ile, groupe: G, maj, vues: { gotham: { cible: [-15.6, 3.6, -6.4], dist: 16, az: 10, el: 14 }, veilleur: { cible: [-15.6, 6.0, -7.6], dist: 7, az: 14, el: 8 }, escalier: { cible: [-10.7, 1.6, -5.2], dist: 9, az: 6, el: 12 }, signal: { cible: [-8.6, 5.6, -8.2], dist: 16, az: 0, el: 10 },
    pingouin: { cible: [-16.4, .8, 6.0], dist: 9, az: 25, el: 22 }, camion: { cible: [-10.4, 1.2, 6.8], dist: 9, az: 0, el: 14 }, mutants: { cible: [-5.6, 1.6, 5.4], dist: 9, az: -10, el: 12 }, titan: { cible: [-1.6, 2.4, -7.6], dist: 9, az: 0, el: 10 },
    journal: { cible: [7.2, 4.6, -7.6], dist: 11, az: -8, el: 8 }, avengers: { cible: [2.4, 1.4, 7.0], dist: 8, az: 0, el: 16 }, marteau: { cible: [8.4, .8, 7.6], dist: 8, az: 0, el: 18 }, wakanda: { cible: [16.8, 2.6, -2.0], dist: 13, az: 10, el: 14 } } };
} };
