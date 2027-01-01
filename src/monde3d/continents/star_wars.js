/* CONTINENT « STAR WARS » : une galaxie de poche. D'ouest en est, chaque région est une planète de la saga, avec son sol et sa lumière : Tatooine et ses deux soleils,
   Hoth et ses quadripodes, le marais de Dagobah, la forêt d'Endor sous l'Étoile de la mort en chantier, la Cité des nuages de Bespin, le volcan de Mustafar ;
   le cargo légendaire fait le tour de l'île, poursuivi par deux chasseurs. Le plan est dans star_wars/plan.js, un fichier par lieu à côté. */
import { creerIle, gazon, eaux, nenuphars, aura, debris, cailloux, fumee, etincelles, poussiere, distPolyligne } from '../socle/index.js';
import { Kit, lueurs, Troupe, halos, allege, coulees } from './star_wars/communs.js';
import * as P from './star_wars/plan.js';
import { soleils, etoile } from './star_wars/ciel.js';
import { faucon, destroyer } from './star_wars/faucon.js';
import { ferme, guetteur } from './star_wars/ferme.js';
import { jawas } from './star_wars/jawas.js';
import { chasseur, krayt, sables, bantha } from './star_wars/mando.js';
import { hoth } from './star_wars/hoth.js';
import { grotte, monture } from './star_wars/wampa.js';
import { marais, hutte } from './star_wars/dagobah.js';
import { village, SEQUOIAS } from './star_wars/endor.js';
import { fete, piege } from './star_wars/ewoks.js';
import { cite } from './star_wars/bespin.js';
import { chambre } from './star_wars/carbonite.js';
import { cratere, duel } from './star_wars/mustafar.js';
import { flore, semis } from './star_wars/flore.js';
import { respire } from '../socle/respire.js';
const [OBI, ANA] = [[...P.PROMONTOIRE], [16.4, 4.1]], PI2 = Math.PI / 2;
/* Ce que les cailloux, l'herbe et la flore doivent contourner : [x, z, rayon] */
const PRIS = [[...P.FERME.slice(0, 2), 2.7], [-15.4, -2.9, .9], [...P.LUKE.slice(0, 2), .6], [...P.JAWAS.slice(0, 2), 2.4], [-14.2, -5.6, 1.9], [...P.MANDO.slice(0, 2), 1.4], [-19.5, 4.1, 1.2], [-18.3, 4.6, 1.2], [...P.TUSKEN.slice(0, 2), 1.2], [-14.6, 7.3, 1.3],
  [-10.0, -6.9, 2.3], [-5.0, -9.6, 2.3], [-10.4, -4.3, 1], [-8.4, -4.3, 1], [-7.2, -4.3, .8], [...P.WAMPA.slice(0, 2), 2.3], [...P.TAUNTAUN.slice(0, 2), 1.2], [...P.POIRIER.slice(0, 2), 1.5], [...P.HUTTE.slice(0, 2), 1.2],
  ...SEQUOIAS.map(([x, z]) => [P.VILLAGE[0] + x, P.VILLAGE[1] + z, 1.3]), [...P.EWOKS.slice(0, 2), 3.0], [...P.ATST.slice(0, 2), 2.4], [...P.CITE.slice(0, 2), 3.0], [...P.CARBONITE.slice(0, 2), 2.5], [16.4, -6.3, 1.2], [...OBI, .8], [...ANA, .8]];
export default { id: 'star_wars', nom: 'Star Wars', couleur: '#4fc8ff', async construire() {
  await respire(); const ile = await creerIle({ graine: 77, bosses: 0, profondeur: 11.5, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.MARAIS], palette: { herbe: '#5f9a3a', herbe2: '#8fbf4a', foret: '#2c4020', terre: '#6a5a3e', roche: '#2e262c', roche2: '#1e181e', sable: '#e9c58c', neige: '#f2f6ff', dalle: '#d9c6c0', pave: '#c8b8a0', mousse: '#5a7a3a', cristal: '#6fd0ff' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(23), T = new Troupe(G), L = [], A = []; k.eclat = 1.5; k.varie = .035;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && P.dLave(x, z) > .9 + r && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h ?? H(x, z), z, ry, 1, f); await respire(); }, sur = (x, z, ry = 0) => [x, z, H(x, z), ry];
  /* --- Tatooine : la ferme et ses soleils, les Jawas, les dunes --- */
  soleils(k, A); await ici(P.FERME, () => ferme(k, T)); await ici(sur(P.LUKE[0], P.LUKE[1]), () => guetteur(k, T)); await ici(P.JAWAS, () => jawas(k, T));
  await ici(P.MANDO, () => chasseur(k, T)); await ici(sur(P.KRAYT[0], P.KRAYT[1], P.KRAYT[3]), () => krayt(k)); await ici(sur(P.TUSKEN[0], P.TUSKEN[1], P.TUSKEN[3]), () => sables(k, T)); await ici(sur(-14.6, 7.3, 2.9), () => bantha(k));
  /* --- Hoth : les quadripodes, la grotte du wampa, la monture --- */
  await ici(P.HOTH, () => hoth(k, T)); await ici(P.WAMPA, () => grotte(k, T)); await ici(P.TAUNTAUN, () => monture(k, T)); destroyer(T, [-8.2, 10.6, -11.4], PI2 + .12, 1.3);
  /* --- Dagobah : le marais, la hutte --- */
  await ici(P.POIRIER, () => marais(k, T, [P.MARAIS.x - P.POIRIER[0], P.MARAIS.z - P.POIRIER[1]])); await ici(sur(P.HUTTE[0], P.HUTTE[1], P.HUTTE[3]), () => hutte(k));
  /* --- Endor : le village dans les arbres, sous l'Étoile de la mort ; la fête ; le piège --- */
  await ici(P.VILLAGE, () => village(k, T)); etoile(T); await ici(P.EWOKS, () => fete(k, T)); await ici(P.ATST, () => piege(k, T));
  /* --- Bespin : la cité, la chambre de carbonite --- */
  await ici(P.CITE, () => cite(k, T)); await ici(P.CARBONITE, () => chambre(k, T));
  /* --- Mustafar : le volcan, la lave, le duel --- */
  await ici([16.3, -6.3, H(16.3, -6.3) + .03], () => cratere(k, 0)); await ici([0, 0, 0], () => duel(k, T, [...OBI, H(...OBI)], [...ANA, H(...ANA) + .45]));
  faucon(T); await respire(); flore(ile, k); await respire();
  /* --- lueurs au sol [x, z, rayon, couleur, force] et halos [x, y, z, rayon, couleur, force, battement] --- */
  L.push([P.CARBONITE[0], P.CARBONITE[1], 2.4, '#ff8a3a', .75], [17.0, 4.8, 2.8, '#ff5a1a', .8], [16.6, -5.6, 3.2, '#ff5a1a', .55], [19.6, -5.2, 1.8, '#ff6a1a', .6], [P.EWOKS[0], P.EWOKS[1], 2.0, '#ffb04a', .8], [P.CITE[0], P.CITE[1], 3.0, '#ffc9b8', .4], [P.HUTTE[0], P.HUTTE[1] + .4, 1.3, '#ffc870', .55], [-17.6, -4.2, 3.4, '#ffb25a', .3]);
  A.push([16.3, H(16.3, -6.3) + .6, -6.3, 2.4, '#ff6a1a', .75, 1.3], [P.EWOKS[0], .9, P.EWOKS[1], 1.7, '#ffb04a', .85, 3], [P.CARBONITE[0], .6, P.CARBONITE[1], 1.5, '#ff8a3a', .7, 2], [P.CITE[0], 3.8, P.CITE[1], 3.6, '#ffe6b0', .22], [ANA[0], H(...ANA) + .4, ANA[1], 1.6, '#ff6a1a', .6, 1.7], [P.HUTTE[0], .5, P.HUTTE[1] + .5, .9, '#ffc870', .6]);
  const lave = coulees(ile, P.LAVES); G.add(k.groupe(), lave, lueurs(ile, L), halos(A)); await respire(); T.finir(); await respire();
  /* --- la nature des planètes --- */
  semis(ile); await respire(); await gazon(ile, { n: allege() ? 2600 : 6000, h: .26 }); await respire(); cailloux(ile, { n: 30, s: [.12, .4], zone: (x, z) => P.planetes(x, z).tatooine + P.planetes(x, z).endor > .5 ? 1 : 0 });
  eaux(ile, { couleur: '#3a5a2c', fond: '#0c180a', berges: false }); nenuphars(ile, { n: allege() ? 6 : 11, couleur: '#e8dc8a', graine: 5 }); aura(ile, this.couleur); const majD = debris(ile, { n: 18 }); poussiere(ile, { n: allege() ? 60 : 120, couleur: '#ffe2b0', haut: 4 });
  fumee(G, 16.3, H(16.3, -6.3) + .5, -6.3, { couleur: '#3a3034', taille: 1.3, monte: 3.4, n: 12, opacite: .4 }); etincelles(G, 16.3, H(16.3, -6.3) + .3, -6.3, { n: allege() ? 14 : 28, couleur: '#ffb050', taille: .14, monte: 2.6, rayon: .7 });
  etincelles(G, 17.0, H(17.0, 4.6) + .2, 4.6, { n: allege() ? 12 : 24, couleur: '#ff9a3a', taille: .12, monte: 1.6, rayon: 1.6 }); for (const [x, z] of [[P.MARAIS.x, P.MARAIS.z], [-7.6, 8.6], [-2.4, 3.6]]) fumee(G, x, .15, z, { couleur: '#c4d4b0', taille: 1.8, monte: .35, n: 7, opacite: .2, vent: .2 }); fumee(G, P.HUTTE[0] - .4, H(P.HUTTE[0], P.HUTTE[1]) + .95, P.HUTTE[1] - .2, { couleur: '#b8b0a4', taille: .3, monte: 1.4, n: 6, opacite: .35 });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: { soleils: { cible: [-17.2, 2.4, -5.0], dist: 14, az: 6, el: 12 }, jawas: { cible: [-14.2, 1.0, -6.4], dist: 9.5, az: -4, el: 18 }, dunes: { cible: [-16.9, .8, 5.6], dist: 10.5, az: 8, el: 22 }, hoth: { cible: [-7.6, 1.8, -7.0], dist: 14, az: 0, el: 19 },
    wampa: { cible: [-10.6, 1.0, 5.0], dist: 8.5, az: 0, el: 16 }, dagobah: { cible: [-5.2, 1.0, 6.2], dist: 10, az: 4, el: 31 }, endor: { cible: [1.8, 3.4, -8.0], dist: 15, az: -2, el: 10 }, etoile: { cible: [2.4, 8.0, -9.6], dist: 21, az: 0, el: 6 },
    ewoks: { cible: [3.4, .9, 8.6], dist: 10.5, az: -4, el: 22 }, bespin: { cible: [10.1, 3.2, -7.0], dist: 14, az: -4, el: 10 }, carbonite: { cible: [10.4, .9, 6.3], dist: 8, az: 0, el: 24 }, mustafar: { cible: [17.4, 1.6, 1.4], dist: 15, az: -8, el: 18 } } };
} };
