/* PAYS ET CAPITALES : le tour du monde dans l'atelier d'un cartographe géant. Une carte murale déroulée au sol dont la mer déborde, une tour où chaque tour de vis est un continent, une étagère de boules à neige et son chat,
   une gare-aéroport réglée sur huit capitales, un marché, et des voyageurs partout. Le plan est dans pays_capitales/plan.js, les données exactes dans pays_capitales/capitales.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { Kit, ici, sansOmbre } from './pays_capitales/base.js';
import { TOUR, GARE, ETAGERE, CARTE, IGLOO, FEU, MARCHE, VILLES, BALLON, PISTE, RUISSEAU, CHEMINS, PLATS, relief, sol } from './pays_capitales/plan.js';
import { continents, mer, cadre, signes, epingles, fil } from './pays_capitales/carte.js';
import { vis, rue, perron, tramway, haut, NT } from './pays_capitales/tour.js';
import { sommet, igloo, MONTE } from './pays_capitales/pole.js';
import { meuble, boulesHaut, boulesBas, dessus, chat, plumeau } from './pays_capitales/etagere.js';
import { ailes, coucou, controle, train, tapis, bagages, attente, dormeurs, mecanique, douane, entree, avion } from './pays_capitales/gare.js';
import { chaussee, feu, taxi, triporteur, traineau, meharee, circulation } from './pays_capitales/rue.js';
import { epices, client, instruments, chapeaux, the, tapisRoules, envol, poivre, place } from './pays_capitales/marche.js';
import { cafe, caravelle, outils, loupeGeante, compas, pousseTour, perdus, photoNain, villes, etoileCapitale, ballon, habitants, FRONTIERE, frontiere, canards } from './pays_capitales/gags.js';
import { arbres, buissons, lampes, flaneurs } from './pays_capitales/vie.js';
import { respire } from '../socle/respire.js';
export default { id: 'pays_capitales', nom: 'Pays et capitales', couleur: '#2fd0e0', async construire() {
  await respire(); const ile = await creerIle({ graine: 87, bosses: 0, amplitude: 2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#7a9a44', herbe2: '#c2b25a', foret: '#5a6a3a', terre: '#a87c50', roche: '#b39a86', roche2: '#56668c', sable: '#e2c489', dalle: '#cdbb9a', pave: '#c9b088', mousse: '#7f9a4a', cristal: '#5fd8ee' }, rivieres: [{ pts: RUISSEAU, largeur: 1.3, creux: .5 }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(23); k.eclat = 1.35; await respire(); const fins = sansOmbre(k), vifs = [], pose = r => { G.add(r.groupe); vifs.push(r.maj); };
  await respire(); await reserves(ile);
  /* --- la carte du monde --- */
  await respire(); ici(k, CARTE, continents);
  await respire(); ici(k, CARTE, cadre);
  await respire(); ici(k, CARTE, signes);
  await respire(); ici(k, CARTE, epingles);
  await respire(); ici(k, CARTE, cafe);
  await respire(); ici(k, CARTE, q => pose(caravelle(q)));
  /* --- la tour des capitales --- */
  await respire(); ici(k, TOUR, vis);
  await respire(); ici(k, TOUR, q => rue(q, 0));
  await respire(); ici(k, TOUR, q => rue(q, 1));
  await respire(); ici(k, TOUR, q => rue(q, 2));
  await respire(); ici(k, TOUR, q => rue(q, 3));
  await respire(); ici(k, TOUR, q => rue(q, 4));
  await respire(); ici(k, TOUR, q => rue(q, 5));
  await respire(); ici(k, TOUR, perron);
  await respire(); ici(k, TOUR, habitants);
  await respire(); ici(k, [TOUR[0], TOUR[1], TOUR[2] + haut(NT) + MONTE, 0], sommet);
  /* --- l'étagère et son chat --- */
  await respire(); ici(k, ETAGERE, meuble);
  ici(k, ETAGERE, boulesHaut);
  ici(k, ETAGERE, boulesBas);
  await respire(); ici(k, ETAGERE, dessus);
  await respire(); ici(k, ETAGERE, q => pose(chat(q)));
  await respire(); ici(k, ETAGERE, q => pose(plumeau(q)));
  /* --- la gare-aéroport --- */
  await respire(); ici(k, GARE, ailes);
  await respire(); ici(k, GARE, coucou);
  await respire(); ici(k, GARE, controle);
  await respire(); ici(k, GARE, train);
  await respire(); ici(k, GARE, tapis);
  await respire(); ici(k, GARE, attente);
  await respire(); ici(k, GARE, entree);
  await respire(); ici(k, GARE, q => pose(bagages(q)));
  await respire(); ici(k, GARE, q => pose(dormeurs(q)));
  await respire(); ici(k, GARE, q => pose(douane(q)));
  await respire(); ici(k, GARE, q => pose(mecanique(q)));
  await respire(); ici(k, PISTE, q => pose(avion(q)));
  /* --- le carrefour --- */
  await respire(); ici(k, FEU, chaussee);
  await respire(); ici(k, FEU, feu);
  await respire(); ici(k, FEU, taxi);
  await respire(); ici(k, FEU, triporteur);
  await respire(); ici(k, FEU, traineau);
  await respire(); ici(k, FEU, meharee);
  await respire(); ici(k, FEU, q => pose(circulation(q)));
  /* --- le marché --- */
  await respire(); ici(k, etal(-2.35, -.75, .62), epices);
  await respire(); ici(k, etal(-2.35, -.75, .62), client);
  await respire(); ici(k, etal(-.35, -1.95, .1), instruments);
  await respire(); ici(k, etal(2.05, -1.45, -.35), chapeaux);
  await respire(); ici(k, etal(2.85, .75, -.85), the);
  await respire(); ici(k, etal(-2.65, 1.55, .35), tapisRoules);
  await respire(); ici(k, MARCHE, place);
  await respire(); ici(k, etal(.15, .75, 0), q => pose(envol(q)));
  await respire(); ici(k, etal(-2.35, -.75, .62), q => pose(poivre(q)));
  /* --- l'ambassade, les villes, le pré --- */
  await respire(); ici(k, IGLOO, igloo);
  await respire(); ici(k, VILLES, villes);
  await respire(); ici(k, VILLES, q => pose(etoileCapitale(q)));
  await respire(); ici(k, BALLON, q => pose(ballon(q)));
  await respire(); ici(k, FRONTIERE, frontiere);
  await respire(); ici(k, FRONTIERE, q => pose(canards(q)));
  await respire(); await outils(k);
  await respire(); await loupeGeante(k);
  await respire(); await compas(k);
  await respire(); await pousseTour(k);
  await respire(); await perdus(k);
  await respire(); await photoNain(k);
  await respire(); lampes(k, H, zRoute);
  await respire(); await flaneurs(k, H);
  await respire(); await buissons(k, H);
  /* --- ce qui bouge sur la carte et la tour --- */
  await respire(); const voyage = fil(), tram = tramway(); await respire(); voyage.groupe.position.set(CARTE[0], CARTE[2], CARTE[1]); await respire(); tram.groupe.position.set(TOUR[0], TOUR[2], TOUR[1]); pose(voyage); pose(tram);
  await respire(); ici(k, CARTE, q => { G.add(mer(q)); });
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await respire(); arbres(ile);
  await respire(); fleurs(ile, { n: 300, couleurs: ['#ffffff', '#5fc0e8', '#ffd24a', '#e8628a'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 40, s: [.1, .34], graine: 7 });
  await gazon(ile, { n: 9000, h: .27 });
  await respire(); eaux(ile, { couleur: '#2f9fc4', fond: '#134a80', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  carte: { cible: [-5.6, .4, 5.8], dist: 17, az: 0, el: 40 }, tour: { cible: [-13.2, 5.6, -5.8], dist: 23, az: 6, el: 16 }, sommet: { cible: [-13.2, 10.9, -5.6], dist: 7, az: 0, el: 15 },
  gare: { cible: [1.8, 2.7, -6.6], dist: 14, az: 0, el: 14 }, bagages: { cible: [1.65, 1.1, -5.1], dist: 9.4, az: 0, el: 20 }, chat: { cible: [11.6, 6.4, -7], dist: 13, az: -10, el: 8 }, boules: { cible: [13.4, 3.7, -7], dist: 12, az: 0, el: 6 },
  marche: { cible: [14.4, .9, 4.3], dist: 10.5, az: 0, el: 28 }, carrefour: { cible: [5.1, .9, 6.4], dist: 7.8, az: 0, el: 22 }, cafe: { cible: [-9.8, .8, 8], dist: 7.2, az: -14, el: 27 },
  ambassade: { cible: [-16.2, .9, 6.6], dist: 6.4, az: 8, el: 18 }, photo: { cible: [-12.35, 1.15, 3.4], dist: 5.4, az: -24, el: 1.5 }, jumelles: { cible: [8.7, .8, 10.8], dist: 6.4, az: 0, el: 22 }
};
/* Emplacement d'un étal dans le marché */
const etal = (x, z, ry) => [MARCHE[0] + x, MARCHE[1] + z, MARCHE[2], ry];
/* Axe de la route */
const zRoute = x => 2.3 * Math.sin(x / 22 * 2 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
/* Rien ne pousse sur les bâtiments, les places ni les chemins */
async function reserves(ile) {
  await respire(); for (const [x, z, r] of [[TOUR[0], TOUR[1], 4.9], [IGLOO[0], IGLOO[1], 2.4], [VILLES[0], VILLES[1], 2.1], [MARCHE[0], MARCHE[1], 3.6], [12, 4.6, 2], [16.8, 4.6, 2], [PISTE[0], PISTE[1], 1.7], [-12.8, 4.2, 1.2], [-13.1, 9.4, 1], [-13.2, 11, .8], [-4.6, 12.4, 1], [2, 11.1, 1.3], [.8, 9.8, .7], [13.7, 9.1, 1.6]]) ile.reserver(x, z, r);
  await respire(); for (let x = -12.2; x < 1.4; x += 1.2) for (let z = 2.2; z < 10; z += 1.2) ile.reserver(x, z, .9); await respire(); for (let x = 2.4; x < 8.2; x += 1) for (const z of [5.7, 7.2]) ile.reserver(x, z, .95);
  await respire(); for (let x = -3; x < 7; x += 1.5) for (const z of [-7.6, -5.6, -4.4]) ile.reserver(x, z, 1.5); await respire(); for (let x = 9.6; x < 17.6; x += 1.4) ile.reserver(x, -7.6, 1.6); ile.reserver(7.6, -6.9, 1.6);
  await respire(); for (const { p, l } of CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5 + .1);
}
