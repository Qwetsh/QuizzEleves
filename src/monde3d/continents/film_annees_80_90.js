/* CONTINENT « FILMS CULTES DES ANNÉES 80-90 » : le vidéoclub du quartier, un samedi soir. Au fond, la boutique aux néons roses et son magnétoscope géant ; tout autour, les grands drames et les films cultes
   sortent de leurs jaquettes, avec les couleurs saturées de l'époque, et certains se rembobinent tout seuls. Le plan est dans film_annees_80_90/plan.js, un fichier par lieu à côté. */
import { creerIle, gazon, eaux, aura, embruns, debris, cailloux, poussiere, distPolyligne } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, lueurs, halos, allege } from './film_annees_80_90/communs.js';
import * as P from './film_annees_80_90/plan.js';
import { club } from './film_annees_80_90/club.js';
import { evades } from './film_annees_80_90/evades.js';
import { rocky } from './film_annees_80_90/rocky.js';
import { rainman } from './film_annees_80_90/rainman.js';
import { savon } from './film_annees_80_90/savon.js';
import { pizza } from './film_annees_80_90/pizza.js';
import { rails } from './film_annees_80_90/rails.js';
import { thelma } from './film_annees_80_90/thelma.js';
import { willy } from './film_annees_80_90/willy.js';
import { forrest } from './film_annees_80_90/forrest.js';
import { terrain } from './film_annees_80_90/terrain.js';
import { cercle } from './film_annees_80_90/cercle.js';
import { ferris } from './film_annees_80_90/ferris.js';
import { beauty } from './film_annees_80_90/beauty.js';
import { ferme } from './film_annees_80_90/ferme.js';
import { clueless } from './film_annees_80_90/clueless.js';
import { ring } from './film_annees_80_90/ring.js';
import { will } from './film_annees_80_90/will.js';
import { cocktail } from './film_annees_80_90/cocktail.js';
import { pourpre } from './film_annees_80_90/pourpre.js';
import { arbres, semis } from './film_annees_80_90/flore.js';
/* Ce que l'herbe, les cailloux et les arbres contournent : [x, z, rayon] */
const PRIS = [[P.CLUB[0], P.CLUB[1] - .9, 3], [-6.7, -10.4, 1.4], [.6, -10.9, 1.4], [-3.1, -5.6, 2.2], [-17.3, -6.0, 3.4], [-15.3, -4.3, 1.6], [-17.6, -3.4, 1.6], [-10.5, -8.6, 3.4], [-10.5, -5.9, 1.8], [4.3, -9.2, 2.6], [3.6, -7.0, 1.6], [5.2, -7.0, 1.4],
  [17.6, -5.6, 2.4], [15.0, -5.4, 1.4], [19.6, -4.4, 1.2], [-6.7, -5.1, 1.8], [-.2, -4.8, 1.4], [2.4, -4.8, 1.4], [-15.4, 4.6, .8], [-8.4, 3.6, 1.8], [-1.5, 7.6, 2.6], [-3.2, 7.6, 1.4], [.4, 7.6, 1.4], [4.9, 8.1, 2.2], [11.0, 10.9, 2.0], [14.6, 2.7, 1.8], [18.3, 3.3, 2.0], [.8, 4.3, 1.8],
  [8.3, -4.6, 2.1], [8.2, 5.4, 1.6], [-19.2, 3.7, 1.5], [-6.2, 11.6, .6]];
export default { id: 'film_annees_80_90', nom: 'Films cultes des années 80-90', couleur: '#9a4dff', async construire() {
  await respire(); const ile = await creerIle({ graine: 85, bosses: 0, profondeur: 11.5, lianes: .4, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.LAC], rivieres: [{ pts: P.EGOUT, largeur: 1.15, creux: .55 }, { pts: P.RIVIERE, largeur: 1.5, creux: .7 }],
    palette: { herbe: '#4fae44', herbe2: '#a6d658', foret: '#3a8f48', terre: '#c9925e', roche: '#c0607a', roche2: '#5a3a8f', sable: '#ecc77e', neige: '#f4f8ff', dalle: '#8c86a6', pave: '#e2b86e', mousse: '#86c84a', cristal: '#ff5ac8' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(23), T = new Troupe(G); k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); };
  /* --- au fond : le vidéoclub, la prison, les marches, le diner, le savon, la pizzeria, la voie ferrée, le canyon, le ring en noir et blanc --- */
  await ici(P.CLUB, () => club(k, T)); await ici(P.EVADES, () => evades(k, T, G)); await ici(P.ROCKY, () => rocky(k, T)); await ici(P.RAINMAN, () => rainman(k, T)); await ici(P.SAVON, () => savon(k, T));
  await ici(P.PIZZA, () => pizza(k, T)); await ici([0, 0, 0, 0], () => rails(k, T, H, ile.dedans)); await ici(P.THELMA, () => thelma(k, T)); await ici(P.RING, () => ring(k, T));
  /* --- devant la route : l'orque, le banc, le terrain, la classe, le garage vitré, la maison aux roses, la ferme, le dressing, le tableau, le bar de plage, le champ mauve --- */
  await ici(P.WILLY, () => willy(k, T)); await ici(P.FORREST, () => forrest(k, T, H)); await ici(P.TERRAIN, () => terrain(k, T)); await ici(P.CLASSE, () => cercle(k, T)); await ici(P.FERRIS, () => ferris(k, T, G));
  await ici(P.BEAUTY, () => beauty(k, T)); await ici(P.FERME, () => ferme(k, T, H)); await ici(P.CLUELESS, () => clueless(k, T)); await ici(P.WILL, () => will(k, T)); await ici(P.COCKTAIL, () => cocktail(k, T)); await ici(P.POURPRE, () => pourpre(k, T));
  const L = [[P.CLUB[0], P.CLUB[1] + 1.6, 3.2, '#ff4fb8', .55], [P.PIZZA[0] - 1.4, P.PIZZA[1] + 1.2, 2.2, '#ffb060', .4], [P.RAINMAN[0], P.RAINMAN[1] - .3, 1.8, '#3ff0ff', .3], [P.SAVON[0] + 1.25, P.SAVON[1] - .1, 1.2, '#ffe0a0', .4], [P.EVADES[0] + 1.5, P.EVADES[1] + 2.2, 2.2, '#fff2c8', .25]];
  G.add(k.groupe(), lueurs(ile, L), halos([[P.CLUB[0] - .65, 1.2, P.CLUB[1] + .6, 1.4, '#3ff0ff', .35, 0], [P.CLUB[0], 2.6, P.CLUB[1] + .5, 1.6, '#ff3fb4', .4, .5], [P.PIZZA[0] - 1.4, 2.6, P.PIZZA[1] - .9, 1.1, '#ffb040', .5, 0], [P.RAINMAN[0], 2.2, P.RAINMAN[1] - 1.0, 1.3, '#ff3fb4', .4, .3], [P.SAVON[0] + 1.25, 1.5, P.SAVON[1] - .1, .8, '#fff0b8', .45, 1], [-15.15, 1.75, 4.75, .6, '#fff2b0', .5, 1]]));
  await respire(); T.finir(); await respire();
  /* --- la nature --- */
  arbres(ile); await respire(); await gazon(ile, { n: allege() ? 3200 : 6600, h: .27 }); await respire(); semis(ile); cailloux(ile, { n: 30, s: [.12, .4], mousse: false }); const chutes = eaux(ile, { couleur: '#3fa8d8', fond: '#173f86' }); poussiere(ile, { n: 110, couleur: '#ffc0f0' }); aura(ile, this.couleur, { embruns: false }); embruns(ile, chutes.slice(0, 1)); /* embruns sous l'égout seulement : la chute de la rivière du fond reste nue */ const majD = debris(ile, { n: 10, mousse: false });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: {
    videoclub: { cible: [-2.4, 1.4, -6.8], dist: 12, az: 0, el: 18 }, prison: { cible: [-17.0, 1.6, -3.8], dist: 10, az: 10, el: 18 }, marches: { cible: [-10.5, 2.0, -7.0], dist: 9, az: 0, el: 14 }, ring: { cible: [8.6, 1.0, -5.4], dist: 9, az: 0, el: 20 },
    pizzeria: { cible: [4.2, 1.2, -7.4], dist: 9, az: 0, el: 14 }, canyon: { cible: [18.0, 1.2, -4.4], dist: 10, az: -10, el: 16 }, orque: { cible: [-16.6, 1.2, 5.6], dist: 10, az: 0, el: 20 }, banc: { cible: [-8.4, 1.0, 3.8], dist: 8, az: 0, el: 18 },
    retenue: { cible: [-1.5, .8, 7.4], dist: 8, az: 0, el: 25 }, classe: { cible: [6.4, .9, 7.0], dist: 9, az: 0, el: 32 }, garage: { cible: [11.0, .9, 10.7], dist: 7.5, az: -20, el: 30 }, ferme: { cible: [16.4, 1.0, 4.6], dist: 10, az: 0, el: 22 } } };
} };
