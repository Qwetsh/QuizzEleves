/* CONTINENT « SPORTS COLLECTIFS » : la cité des équipes, un jour de fête. Des parties entières se jouent, écrites en mètres sur des terrains aux tracés réglementaires.
   Le plan est dans sports_collectifs/plan.js, un fichier par lieu à côté. Aucun mot : chiffres et symboles seulement. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles, semer } from '../socle/index.js';
import { Kit, C, Fanions, sin, cos, PI, max, min, THREE } from './sports_collectifs/communs.js';
import { STADE, SALLE, COUPE, VEST, BUS, RUGBY, HAND, VOLLEY, CITY, FONTAINE, ARBITRE, ATELIER, BUVETTE, PIQUE, MARQUE_R, MARQUE_H, MARQUE_V, GRADIN_R, GRADIN_H, RIVIERE, GLACE_P, PLATS, relief, sol, reserver } from './sports_collectifs/plan.js';
import { Effectif, repereCorps } from './sports_collectifs/effectif.js';
import { Public } from './sports_collectifs/public.js';
import { Afficheurs } from './sports_collectifs/afficheur.js';
import { tribunes, places, arche, toit, tableau, parvis } from './sports_collectifs/stade.js';
import { terrainFoot, foot } from './sports_collectifs/football.js';
import { voute, gradinsSalle, tableauSalle, geant, vieGeant, TAB } from './sports_collectifs/salle.js';
import { parquet, match } from './sports_collectifs/basket.js';
import { terrainRugby, rugby } from './sports_collectifs/rugby.js';
import { terrainHand, hand } from './sports_collectifs/hand.js';
import { terrainVolley, volley } from './sports_collectifs/volley.js';
import { marque, gradin } from './sports_collectifs/petits.js';
import { Figurants } from './sports_collectifs/figurants.js';
import { dallage, coupe, podium, ballonsGeants, fete, coupeDeMain, confettis } from './sports_collectifs/coupe.js';
import { vestiaire, enseigneMaillot, causerie, car, depart } from './sports_collectifs/vestiaire.js';
import { sol3, panier3, murs, banquette, trois } from './sports_collectifs/quartier.js';
import { fontaine, granit, maisonArbitre, juge, carton, atelier, couture, buvette, clients, patinoire, patineurs, crosse, nappeCarreaux, goutes } from './sports_collectifs/avant.js';
import { MASSIFS, massifs, haies, lampes, fanions, talus, slalom, SLALOM, verdure, dirigeable } from './sports_collectifs/abords.js';
import { respire } from '../socle/respire.js';
const ici = (k, [x, z, y, ry = 0], f, s = 1) => k.dans(x, y, z, ry, s, () => f(k));
export default { id: 'sports_collectifs', nom: 'Sports collectifs', couleur: '#ff8a1f', async construire() {
  await respire(); const ile = await creerIle({ graine: 83, bosses: 0, amplitude: -2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#3f8a34', herbe2: '#93b441', foret: '#3a6a35', terre: '#c26a36', roche: '#c08257', roche2: '#6f4552', sable: '#eccb8f', neige: '#f3f7ff', dalle: '#e2c79c', pave: '#d9a868', mousse: '#5a9a3e', cristal: '#ffb04a' }, rivieres: [{ pts: RIVIERE, largeur: 1.5, creux: .6 }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(23), F = new Fanions(), E = new Effectif(), foule = new Public(), A = new Afficheurs(); k.eclat = 1.35; k.varie = .03;
  /* --- le grand stade --- */
  ici(k, STADE, terrainFoot);
  ici(k, STADE, tribunes);
  ici(k, STADE, arche);
  ici(k, STADE, toit);
  ici(k, STADE, tableau);
  ici(k, STADE, parvis);
  const sieges = []; await respire(); ici(k, STADE, q => sieges.push(...places(q, foule)));
  const partieF = foot(k, E, A, STADE);
  /* --- la salle de basket --- */
  ici(k, SALLE, parquet);
  ici(k, SALLE, voute);
  ici(k, SALLE, q => gradinsSalle(q, foule));
  ici(k, SALLE, tableauSalle);
  ici(k, SALLE, geant);
  const partieB = match(k, E, A, SALLE, TAB);
  const panier = placer(k, SALLE, vieGeant);
  /* --- rugby, handball, volley --- */
  ici(k, RUGBY, terrainRugby);
  await respire(); ici(k, MARQUE_R, q => marque(q, '#2bb3e6', '#c4274a'));
  await respire(); ici(k, GRADIN_R, q => gradin(q, foule, GRADIN_R[4], 3, C.orange));
  await respire(); const partieR = rugby(k, E, A, RUGBY, MARQUE_R);
  ici(k, HAND, terrainHand);
  await respire(); ici(k, MARQUE_H, q => marque(q, C.rouge, C.vert));
  await respire(); ici(k, GRADIN_H, q => gradin(q, foule, GRADIN_H[4], 3, C.rouge));
  await respire(); const partieH = hand(k, E, A, HAND, MARQUE_H);
  ici(k, VOLLEY, terrainVolley);
  await respire(); ici(k, MARQUE_V, q => marque(q, C.or, C.violet));
  await respire(); const partieV = volley(k, E, A, VOLLEY, MARQUE_V);
  /* --- place de la Coupe, vestiaire et car --- */
  const T = new Figurants(E); let porteur;
  ici(k, COUPE, dallage);
  ici(k, COUPE, coupe);
  ici(k, COUPE, podium);
  ici(k, COUPE, ballonsGeants);
  await respire(); ici(k, COUPE, q => { porteur = fete(q, T); });
  await respire(); T.tenu(porteur, coupeDeMain(), (p, V) => [[V[0], V[1] + .02, V[2]], [V[0], V[1] + .27, V[2]]], .24);
  const fetons = placer(k, COUPE, confettis);
  ici(k, VEST, vestiaire);
  ici(k, VEST, enseigneMaillot);
  ici(k, VEST, q => causerie(q, T));
  ici(k, BUS, car);
  ici(k, BUS, q => depart(q, T));
  /* --- terrain du quartier --- */
  ici(k, CITY, sol3);
  ici(k, CITY, murs);
  ici(k, CITY, panier3);
  ici(k, CITY, q => banquette(q, foule));
  ici(k, CITY, q => trois(q, T));
  /* --- fontaine et bord de l'île --- */
  ici(k, FONTAINE, fontaine);
  const boule = granit(); await respire(); boule.groupe.position.set(FONTAINE[0], FONTAINE[2] + .86, FONTAINE[1]);
  ici(k, ARBITRE, maisonArbitre);
  await respire(); ici(k, ARBITRE, q => { const p = juge(q, T); T.tenu(p, carton(), (p, V) => { repereCorps(2, V); return [[V[0], V[1], V[2]], [V[0], V[1] + .13, V[2]]]; }); });
  ici(k, ATELIER, atelier);
  ici(k, ATELIER, q => couture(q, T));
  ici(k, BUVETTE, buvette);
  ici(k, BUVETTE, q => clients(q, T));
  ici(k, GLACE_P, patinoire);
  await respire(); ici(k, GLACE_P, q => T.balle(patineurs(q, T, crosse()), 'palet', 'glace', .032));
  ici(k, PIQUE, nappeCarreaux);
  ici(k, PIQUE, q => goutes(q, T));
  /* --- abords --- */
  await massifs(k, H);
  await haies(k, H);
  await lampes(k, H);
  await fanions(k, F, H);
  await talus(k, foule, H);
  await slalom(k, T, H);
  const ballonVolant = dirigeable();
  G.add(k.groupe(), F.maille());
  T.fabriquer(G); E.fabriquer(G); foule.maille(G); A.maille(G);
  const jeux = [partieF, partieB, partieR, partieH, partieV]; for (const j of jeux) G.add(...j.objets); await respire(); G.add(panier.groupe, fetons.groupe, boule.groupe, ballonVolant.groupe);
  await respire(); semer(ile, siege(), sieges, { ombre: false });
  reserver(ile); await respire(); for (const [x, z, r] of MASSIFS) ile.reserver(x, z, r); await respire(); ile.reserver(SLALOM[0] - .8, SLALOM[1] + .2, .8); await respire(); ile.reserver(SLALOM[0] + .6, SLALOM[1] + .2, .8);
  await verdure(ile);
  await gazon(ile, { n: 9000, h: .25 });
  await respire(); fleurs(ile, { n: 260, couleurs: ['#ffffff', '#ffb02e', '#ff7a1c', '#5a8cff', '#ffd84a'], s: [.7, 1.15] });
  await respire(); cailloux(ile, { n: 34, couleur: '#c9a184', s: [.1, .3] });
  await respire(); eaux(ile, { couleur: '#2f9fd0', fond: '#125a86', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  return { ile, groupe: G, maj(t) { d(t); for (const j of jeux) j(t, foule); panier.maj(t); fetons.maj(t); boule.maj(t); ballonVolant.maj(t); T.maj(t); E.peindre(); }, vues: { stade: { cible: [-4.9, 2.4, -6], dist: 25, az: 0, el: 32 }, salle: { cible: [13.4, 3.0, -4.2], dist: 19, az: -10, el: 16 }, rugby: { cible: [5.7, .4, 5], dist: 14, az: 4, el: 36 }, handball: { cible: [-14.4, .3, 3.6], dist: 12.5, az: 6, el: 36 }, volley: { cible: [-6.5, .4, 6.6], dist: 10, az: 6, el: 32 }, quartier: { cible: [15.7, .6, 5.5], dist: 11, az: -8, el: 30 } } };
} };
/* Pose un lieu animé : son groupe reçoit la place courante du kit */
const placer = (k, [x, z, y, ry = 0], f) => { let r; k.dans(x, y, z, ry, 1, () => { r = f(k); }); return r; };
function siege() { const k = new Kit(2); k.varie = 0; k.add('lisse', new THREE.BoxGeometry(.17, .03, .13), '#ffffff', { y: .05, z: .02 }); k.add('lisse', new THREE.BoxGeometry(.17, .14, .025), '#ffffff', { y: .11, z: -.05 }); return k.groupe(); }
