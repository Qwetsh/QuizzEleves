/* MONDE CONTEMPORAIN : une ville d'aujourd'hui et ses drôles d'habitudes. Une tour verticale où un chat géant chasse la nacelle des laveurs de carreaux, une station spatiale amarrée au pas de tir, un immeuble en télétravail ouvert comme une maison de poupée,
   la grande place des peuples et sa dernière part de pizza, un mur tombé devenu aire de pique-nique, et des téléphones partout. Le plan est dans monde_contemporain/plan.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { Kit, ici, vivants } from './monde_contemporain/base.js';
import { TOUR, TELE, PLACE, PAS, FUSEE, BANQUISE, BOUTIQUE, MUR, MARCHE, SELFIE, ETANG, CHASSE, BANC, CHAT, DANSE, FEU, TRI, TRAM, TAS, AUTO, POTAGER, FLEURS, PLAT, LIVRE, RESEAU, MOUTON, BORNES, LACS, RUISSEAU, CHEMINS, PLATS, relief, sol } from './monde_contemporain/plan.js';
import { socleTour, hautTour, vertTour, ecran, chasseNacelle, torsade, vertTorsade, percee, passerelles, viaduc, terminus, train } from './monde_contemporain/ville.js';
import { aire, portique, station, cible, fusee } from './monde_contemporain/espace.js';
import { mats, pales, glacon, rallonge } from './monde_contemporain/nord.js';
import { carcasse, toitTele, visio, doublure, papa, salon, anneau, colis, virtuel, pizzas, draps, robot } from './monde_contemporain/teletravail.js';
import { dallage, hemicycle, fauteuils, delegues, sommet, piece, cabine } from './monde_contemporain/place.js';
import { cube, vendeur, premier, file } from './monde_contemporain/boutique.js';
import { debout, couches, gensMur, glissade } from './monde_contemporain/mur.js';
import { camionnette, epingle, chasseurs, creatures, banc, papillon, piste, danseurs } from './monde_contemporain/parc.js';
import { voie, quai, tram, tas, voiture, canetons, ruban, garde_corps, pictos, cyclistes, bornes } from './monde_contemporain/transports.js';
import { estrade, vedette, admirateurs, foyer, veilleurs, pedaleuse, roueMamie, poubelles, perplexes, doute, potager, perchiste, demande, marcheurs, meneuse, drones } from './monde_contemporain/gags.js';
import { repas, livre, reseau, barres, mouton, tondeuse, coeurTondu } from './monde_contemporain/flanerie.js';
import { reserves, arbres, massifs, lampes, passants } from './monde_contemporain/vie.js';
import { respire } from '../socle/respire.js';
export default { id: 'monde_contemporain', nom: 'Monde contemporain', couleur: '#ffb020', async construire() {
  await respire(); const ile = await creerIle({ graine: 61, bosses: 0, amplitude: 2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#5f9246', herbe2: '#a8ae56', foret: '#4f6a34', terre: '#9a7452', roche: '#9c94a4', roche2: '#4c5480', sable: '#d8c49c', dalle: '#c9c2bc', pave: '#c2b49c', mousse: '#6f9a44', cristal: '#ffb84a' }, lacs: LACS, rivieres: [{ pts: RUISSEAU, largeur: 1.25, creux: .5 }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(23); k.eclat = 1.35; await respire(); k.fondre({ ecorce: 'bois', tissu: 'lisse', terre: 'platre' }); await respire(); const fins = vivants(k), sur = ([x, z, , ry]) => [x, z, H(x, z), ry], vifs = [], pose = r => { G.add(r.groupe); vifs.push(r.maj); };
  await respire(); await reserves(ile);
  /* --- la ville verticale --- */
  await respire(); ici(k, TOUR, socleTour);
  await respire(); ici(k, TOUR, hautTour);
  await respire(); ici(k, TOUR, vertTour);
  await respire(); ici(k, TOUR, ecran);
  await respire(); ici(k, TOUR, q => pose(chasseNacelle(q)));
  await respire(); ici(k, [-6.0, -9.9, .2], torsade);
  await respire(); ici(k, [-6.0, -9.9, .2], vertTorsade);
  await respire(); ici(k, [3.0, -10.2, .2], percee);
  await respire(); ici(k, TOUR, passerelles);
  await respire(); await viaduc(k, H);
  await respire(); terminus(k, 0, H);
  await respire(); terminus(k, 90, H);
  await respire(); pose(train());
  /* --- la base spatiale --- */
  await respire(); ici(k, PAS, aire);
  await respire(); ici(k, PAS, portique);
  await respire(); ici(k, PAS, q => pose(station(q)));
  await respire(); ici(k, FUSEE, cible);
  await respire(); ici(k, FUSEE, q => pose(fusee(q)));
  /* --- le vent et la banquise --- */
  await respire(); await mats(k, H);
  await respire(); pose(pales(k, H));
  await respire(); ici(k, BANQUISE, q => pose(glacon(q)));
  await respire(); await rallonge(k, H);
  /* --- l'immeuble en télétravail --- */
  await respire(); ici(k, TELE, carcasse, 1.12);
  await respire(); ici(k, TELE, toitTele, 1.12);
  await respire(); ici(k, TELE, visio, 1.12);
  await respire(); ici(k, TELE, doublure, 1.12);
  await respire(); ici(k, TELE, papa, 1.12);
  await respire(); ici(k, TELE, salon, 1.12);
  await respire(); ici(k, TELE, q => pose(anneau(q)), 1.12);
  await respire(); ici(k, TELE, colis, 1.12);
  await respire(); ici(k, TELE, virtuel, 1.12);
  await respire(); ici(k, TELE, pizzas, 1.12);
  await respire(); ici(k, TELE, draps, 1.12);
  await respire(); ici(k, TELE, q => pose(robot(q)), 1.12);
  /* --- la place des peuples --- */
  await respire(); ici(k, PLACE, dallage);
  await respire(); ici(k, PLACE, hemicycle);
  await respire(); ici(k, PLACE, fauteuils);
  await respire(); ici(k, PLACE, delegues);
  await respire(); ici(k, PLACE, sommet);
  await respire(); ici(k, PLACE, cabine);
  await respire(); ici(k, PLACE, q => pose(piece(q)));
  /* --- la boutique et sa file --- */
  await respire(); ici(k, BOUTIQUE, cube);
  await respire(); ici(k, BOUTIQUE, vendeur);
  await respire(); await premier(k, H);
  await respire(); await file(k, H);
  /* --- le mur tombé --- */
  await respire(); ici(k, MUR, debout);
  await respire(); ici(k, MUR, couches);
  await respire(); ici(k, MUR, gensMur);
  await respire(); ici(k, MUR, q => pose(glissade(q)));
  /* --- le parc --- */
  await respire(); ici(k, ETANG, camionnette);
  await respire(); ici(k, ETANG, q => pose(epingle(q)));
  await respire(); ici(k, CHASSE, chasseurs);
  await respire(); ici(k, CHASSE, q => pose(creatures(q)));
  await respire(); ici(k, BANC, banc);
  await respire(); ici(k, BANC, q => pose(papillon(q)));
  await respire(); ici(k, DANSE, piste);
  await respire(); ici(k, DANSE, q => pose(danseurs(q)));
  /* --- les transports doux --- */
  await respire(); ici(k, TRAM, voie);
  await respire(); ici(k, TRAM, quai);
  await respire(); ici(k, TRAM, q => pose(tram(q)));
  await respire(); ici(k, TAS, tas);
  await respire(); ici(k, AUTO, voiture);
  await respire(); ici(k, AUTO, q => pose(canetons(q)));
  await respire(); await ruban(k, H);
  await respire(); await garde_corps(k, H);
  await respire(); await pictos(k, H);
  await respire(); pose(cyclistes(H));
  await respire(); ici(k, [BORNES[0], BORNES[1], Math.max(...[-1.4, -.7, 0, .7, 1.4].map(u => H(BORNES[0] + u, BORNES[1] - .17 * u - .22))) + .02, BORNES[3]], bornes);
  /* --- les gags --- */
  await respire(); ici(k, CHAT, estrade);
  await respire(); ici(k, CHAT, q => pose(vedette(q)));
  await respire(); ici(k, CHAT, admirateurs);
  await respire(); ici(k, FEU, foyer);
  await respire(); ici(k, FEU, veilleurs);
  await respire(); ici(k, FEU, pedaleuse);
  await respire(); ici(k, FEU, q => pose(roueMamie(q)));
  await respire(); ici(k, TRI, poubelles);
  await respire(); ici(k, TRI, perplexes);
  await respire(); ici(k, TRI, q => pose(doute(q)));
  await respire(); ici(k, POTAGER, potager);
  await respire(); ici(k, SELFIE, perchiste);
  await respire(); ici(k, FLEURS, demande);
  await respire(); ici(k, MARCHE, marcheurs);
  await respire(); ici(k, MARCHE, q => pose(meneuse(q)));
  await respire(); ici(k, sur(PLAT), repas);
  await respire(); ici(k, sur(LIVRE), livre);
  await respire(); ici(k, sur(RESEAU), reseau);
  await respire(); ici(k, sur(RESEAU), q => pose(barres(q)));
  await respire(); await coeurTondu(k, H);
  await respire(); ici(k, sur(MOUTON), mouton);
  await respire(); ici(k, sur(MOUTON), q => pose(tondeuse(q, H, H(MOUTON[0], MOUTON[1]))));
  await respire(); pose(drones());
  /* --- la verdure et les passants --- */
  await respire(); lampes(k, H);
  await respire(); await passants(k, H);
  await respire(); await massifs(k, H);
  G.add(k.groupe(), fins.maille());
  await respire(); arbres(ile);
  await respire(); fleurs(ile, { n: 260, couleurs: ['#ffffff', '#ffd042', '#f27a9a', '#a996e8'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 34, s: [.1, .32], graine: 7 });
  await gazon(ile, { n: 8000, h: .27 });
  await respire(); eaux(ile, { couleur: '#3aa8c8', fond: '#1a5080', berges: false });
  aura(ile, this.couleur, { force: .45 });
  const d = debris(ile, { n: 7 });
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  chatgeant: { cible: [-1.7, 5.5, -7.2], dist: 13, az: 0, el: 6 }, teletravail: { cible: [-10.9, 2.15, -6.2], dist: 10.4, az: 0, el: 13 }, place: { cible: [6.7, 1.7, -4.2], dist: 13, az: 0, el: 25 },
  station: { cible: [14.8, 4.9, -7.6], dist: 17, az: -5, el: 8 }, fusee: { cible: [17, 1.5, -4.7], dist: 8, az: -8, el: 14 }, ours: { cible: [-16.4, 1.1, -3.2], dist: 7, az: 0, el: 16 },
  mur: { cible: [-13.5, 1.1, 7.5], dist: 9, az: 0, el: 20 }, livreur: { cible: [-5.0, 1.6, 4.1], dist: 8.6, az: 0, el: 22 }, vedette: { cible: [2, 1.05, 8.4], dist: 8, az: 0, el: 20 },
  feudecamp: { cible: [7.9, .8, 5.7], dist: 6, az: 0, el: 31 }, poubelles: { cible: [7, .7, 8.9], dist: 5.2, az: 0, el: 20 }, trottinettes: { cible: [15.2, .8, 6.8], dist: 6.4, az: 0, el: 22 }, danse: { cible: [-3.5, .9, 9.1], dist: 5.6, az: 0, el: 18 }
};
