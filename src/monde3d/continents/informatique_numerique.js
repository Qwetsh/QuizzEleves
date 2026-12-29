/* INFORMATIQUE ET NUMÉRIQUE : une ville bâtie sur une carte mère. On suit un message, de la touche du clavier jusqu'à l'autre bout du réseau. Aucun mot : chiffres et symboles seulement.
   Le plan est dans informatique_numerique/plan.js, un fichier par famille de lieux à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles } from '../socle/index.js';
import { Kit, T, ici, placer, courants, Voiles } from './informatique_numerique/communs.js';
import { S, CPU, RAM, DISQUE, PIXELS, PC, SOURIS, BOITE, HISTOIRE, TOUCHE, REGISTRE, BLOCS, TRI, RUBAN, FERME, COFFRES, PAREFEU, ETABLI, PORTES, RIVIERE, PLATS, relief, sol } from './informatique_numerique/plan.js';
import { plaque, lisere, contacts, pistes, jardins, arbres, composants, inscriptions, reserves, TRAJETS, CADRES } from './informatique_numerique/carte.js';
import { boitier, rempart, grandeTour, ailes, cadreVentilateur, fanions, vie as vieCitadelle } from './informatique_numerique/citadelle.js';
import { unite, moniteur, gradinsClavier, assis, souris, vie as vieOrdinateur } from './informatique_numerique/ordinateur.js';
import { registre, vieRegistre, clavier, vieTouche, socleTri, vieTri, tapis, vieBlocs, ruban, vieRuban } from './informatique_numerique/ateliers.js';
import { barrettes, vieMemoire, disque, vieDisque, mur as murPixels, viePixels } from './informatique_numerique/memoire.js';
import { marches, boulier, calculatrice, vieRoues, cartes, lampes, transistor, micro, visiteurs } from './informatique_numerique/histoire.js';
import { murs, baies, tuyaux, vie as vieFerme } from './informatique_numerique/ferme.js';
import { mer, cable, relais, parabole, boite, paquets, satellite, cablier } from './informatique_numerique/reseau.js';
import { mur as murFeu, viePareFeu, coffres, vieCoffres } from './informatique_numerique/surete.js';
import { etabli, portes, viePortes, cables, visiteurs as passants } from './informatique_numerique/abords.js';
import { respire } from '../socle/respire.js';
export default { id: 'informatique_numerique', nom: 'Informatique et numérique', couleur: '#3dff9a', async construire() {
  await respire(); const ile = await creerIle({ graine: 326, bosses: 0, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#2c9c62', herbe2: '#6fbf5a', foret: '#2c6a50', terre: '#a5713f', roche: '#7f8f92', roche2: '#48566a', sable: '#e6d3a0', neige: '#f3f7ff', dalle: '#dcd0b0', pave: '#d9b184', mousse: '#3f9a62', cristal: '#3dff9a' }, rivieres: [{ pts: RIVIERE, largeur: 1.7, creux: .6 }] });
  await respire(); const G = ile.groupe, k = new Kit(19), toiles = new Voiles();
  reserves(ile);
  /* --- la carte mère --- */
  await plaque(k, ile);
  await lisere(k, ile);
  await contacts(k, ile);
  await pistes(k);
  inscriptions(k, CADRES);
  await jardins(k, ile);
  await composants(k);
  /* --- le processeur-citadelle --- */
  ici(k, CPU, boitier);
  ici(k, CPU, rempart);
  ici(k, CPU, grandeTour);
  ici(k, CPU, ailes);
  ici(k, CPU, cadreVentilateur);
  ici(k, CPU, q => fanions(toiles, q));
  /* --- l'ordinateur géant --- */
  ici(k, PC, unite);
  ici(k, PC, moniteur);
  ici(k, PC, gradinsClavier);
  ici(k, PC, assis);
  ici(k, SOURIS, souris);
  /* --- la mémoire, le disque, les pixels --- */
  ici(k, RAM, barrettes);
  ici(k, DISQUE, disque);
  ici(k, PIXELS, murPixels);
  /* --- l'escalier de l'histoire --- */
  ici(k, HISTOIRE, marches);
  ici(k, HISTOIRE, boulier);
  ici(k, HISTOIRE, calculatrice);
  ici(k, HISTOIRE, cartes);
  ici(k, HISTOIRE, lampes);
  ici(k, HISTOIRE, transistor);
  ici(k, HISTOIRE, micro);
  ici(k, HISTOIRE, visiteurs);
  /* --- les ateliers --- */
  ici(k, TOUCHE, clavier);
  ici(k, REGISTRE, registre);
  ici(k, BLOCS, tapis);
  ici(k, TRI, socleTri);
  ici(k, RUBAN, ruban);
  /* --- la ferme de serveurs, la mer, le réseau --- */
  ici(k, FERME, murs);
  ici(k, FERME, baies);
  ici(k, FERME, tuyaux);
  await mer(k);
  cable(k);
  relais(k);
  await parabole(k);
  ici(k, BOITE, boite);
  /* --- la sûreté --- */
  ici(k, PAREFEU, murFeu);
  ici(k, COFFRES, coffres);
  /* --- les abords --- */
  ici(k, ETABLI, etabli);
  ici(k, PORTES, portes);
  await cables(k, ile);
  passants(k);
  /* --- ce qui bouge --- */
  const mobiles = [];
  await respire(); mobiles.push(placer(k, CPU, vieCitadelle), placer(k, PC, vieOrdinateur), placer(k, RAM, vieMemoire), placer(k, DISQUE, vieDisque), placer(k, PIXELS, viePixels), placer(k, HISTOIRE, vieRoues));
  await respire(); mobiles.push(placer(k, TOUCHE, vieTouche), placer(k, REGISTRE, vieRegistre), placer(k, BLOCS, vieBlocs), placer(k, TRI, vieTri), placer(k, RUBAN, vieRuban), placer(k, FERME, vieFerme));
  await respire(); mobiles.push(paquets(k), satellite(k), cablier(k), placer(k, PAREFEU, viePareFeu), placer(k, COFFRES, vieCoffres), placer(k, PORTES, viePortes));
  await respire(); mobiles.push(courants(k, Object.values(TRAJETS).map(pts => ({ pts: pts.map(([x, z]) => [x, S + .1, z]) }))));
  for (const m of mobiles) G.add(m.groupe);
  G.add(k.groupe(), toiles.maille());
  /* --- végétation, eau, air --- */
  await arbres(ile);
  await respire(); fleurs(ile, { n: 260, couleurs: ['#ffffff', '#ffcf4a', '#ff9a5a', '#7fe8dc'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 24, s: [.1, .28], graine: 7 });
  await gazon(ile, { n: 6500, h: .25 });
  await respire(); eaux(ile, { couleur: '#1fb6d6', fond: '#0d5a8a', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); lucioles(ile, { n: 34, couleur: '#a8ffd8', taille: .1, haut: 2.6 });
  return { ile, groupe: G, maj(t) { d(t); for (const m of mobiles) m.maj(t); }, vues: { processeur: { cible: [-4.7, 4.0, -7.4], dist: 23, az: 8, el: 20 }, cour: { cible: [-4.7, 1.2, -6.2], dist: 11, az: 6, el: 34 }, ordinateur: { cible: [13.0, 3.6, -6.4], dist: 22, az: -10, el: 18 }, registre: { cible: [-5.7, .9, 3.0], dist: 13, az: 0, el: 26 }, touche: { cible: [-13.6, .8, 6.6], dist: 13, az: 8, el: 34 }, reseau: { cible: [12.2, .8, 6.4], dist: 17, az: -4, el: 34 }, ferme: { cible: [2.9, 1.0, 7.6], dist: 11.5, az: 6, el: 28 }, histoire: { cible: [-14.6, 1.4, -5.0], dist: 13, az: 10, el: 22 }, coffres: { cible: [5.7, .9, 11.0], dist: 9, az: 4, el: 28 }, reparation: { cible: [-14.8, .9, -1.6], dist: 11, az: 0, el: 30 }, ateliers: { cible: [-6.0, .6, 8.6], dist: 14.5, az: 2, el: 36 }, memoire: { cible: [5.4, 1.4, -5.4], dist: 15, az: 2, el: 30 } } };
} };
