/* CONTINENT « JEUX DE SOCIÉTÉ » : la table d'un géant devenue un pays, chaque jeu y vit.
   Le plan est dans jeux_de_societe/plan.js, un fichier par famille de lieux à côté. Aucun mot : chiffres et symboles seulement. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles } from '../socle/index.js';
import { Kit, Bassins } from './jeux_de_societe/communs.js';
import { PLANETE, THERMO, PLATEAU, MARCHEUR, FERME, PETIT, CITES, BUIS, CAFE, PLACE, HEXAS, TRAINS, ZOMBIES, TOUR, VOLIERE, ECHECS, ARCHE, GRILLE, RIVIERE, CHEMINS, PLATS, relief, sol, depuis } from './jeux_de_societe/plan.js';
import { YC, globe, grille, tuilesPosees, pied, arcOxygene, piles, tableau, thermometre, vie } from './jeux_de_societe/planete.js';
import { jambes, ferme, scene, bles, cloture, sapinBlanc, vieMarcheurs } from './jeux_de_societe/marcheurs.js';
import { tuiles, pieces, cadre, pontons, vieHexas } from './jeux_de_societe/hexagones.js';
import { table, carteRelief, rails, reseau, paysage, vieTrain } from './jeux_de_societe/trains.js';
import { dalles, meubles, rue, barricade, survivants, vieZombies } from './jeux_de_societe/zombies.js';
import { posees, suivants, buisTaille, jardinier, derniereTuile } from './jeux_de_societe/cites.js';
import { maison, terrasse, goban, etal, voliere, nichoirs, fumeeMaison } from './jeux_de_societe/maison.js';
import { echiquier, dominos, tourADes, desGeants, vieDes, arche, chateau, piste, grille4 } from './jeux_de_societe/classiques.js';
import { bordAvant, enDedans, moulure, parcours, reserves, arbres, buissons, materiel, lampes } from './jeux_de_societe/abords.js';
import { respire } from '../socle/respire.js';
const ici = (k, [x, z, y, ry = 0], f, s = 1) => k.dans(x, y, z, ry, s, () => f(k));
export default { id: 'jeux_de_societe', nom: 'Jeux de société', couleur: '#f2b632', async construire() {
  await respire(); const ile = await creerIle({ graine: 79, bosses: 0, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#2f7f45', herbe2: '#5fa648', foret: '#2c6440', terre: '#a5713f', roche: '#b07a52', roche2: '#6b4a5c', sable: '#e6cf9a', neige: '#f3f7ff', dalle: '#dcc08a', pave: '#c79c62', mousse: '#3f8a4a', cristal: '#ffcf4a' }, rivieres: [{ pts: RIVIERE, largeur: 1.9, creux: .6 }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(19), eau = new Bassins(); k.eclat = 1.35;
  await reserves(ile);
  /* --- la planète --- */
  ici(k, PLANETE, pied);
  await respire(); k.dans(PLANETE[0], PLANETE[2] + YC, PLANETE[1], 0, 1, globe);
  await respire(); k.dans(PLANETE[0], PLANETE[2] + YC, PLANETE[1], 0, 1, grille);
  await respire(); k.dans(PLANETE[0], PLANETE[2] + YC, PLANETE[1], 0, 1, tuilesPosees);
  ici(k, PLANETE, arcOxygene);
  ici(k, PLANETE, piles);
  ici(k, PLATEAU, tableau);
  ici(k, THERMO, thermometre);
  /* --- les marcheurs et la ferme --- */
  ici(k, MARCHEUR, jambes);
  ici(k, FERME, ferme);
  await scene(k, H);
  foretBlanche(k, H);
  cloture(k, H, [[14.7, -2.9], [15.6, -3.2]]);
  /* --- l'île aux hexagones --- */
  await respire(); k.dans(HEXAS[0], HEXAS[2], HEXAS[1], 0, 1, () => cadre(k, eau));
  ici(k, HEXAS, tuiles);
  ici(k, HEXAS, pieces);
  ici(k, HEXAS, pontons);
  /* --- la table des trains --- */
  ici(k, TRAINS, table);
  ici(k, TRAINS, carteRelief);
  ici(k, TRAINS, rails);
  ici(k, TRAINS, reseau);
  ici(k, TRAINS, paysage);
  /* --- le quartier des zombies --- */
  ici(k, ZOMBIES, dalles);
  ici(k, ZOMBIES, meubles);
  ici(k, ZOMBIES, rue);
  ici(k, ZOMBIES, barricade);
  ici(k, ZOMBIES, survivants);
  /* --- cités en tuiles et bonhomme de buis --- */
  ici(k, CITES, posees);
  ici(k, CITES, suivants);
  ici(k, BUIS, buisTaille);
  ici(k, BUIS, jardinier);
  /* --- la maison des jeux et sa place --- */
  ici(k, CAFE, maison);
  ici(k, CAFE, terrasse);
  ici(k, PLACE, goban);
  await respire(); k.dans(-11.65, H(-11.65, -3.3), -3.3, -.2, .92, etal);
  await respire(); k.dans(-9.55, H(-9.55, 10.0), 10.0, .3, 1, () => chateau(k, .78));
  ici(k, VOLIERE, voliere);
  ici(k, VOLIERE, nichoirs);
  /* --- les classiques --- */
  ici(k, ECHECS, echiquier);
  ici(k, TOUR, tourADes);
  ici(k, TOUR, desGeants);
  ici(k, GRILLE, grille4, .82);
  ici(k, ARCHE, arche);
  await bordDeTable(k, ile);
  chemins(k, H);
  await materiel(k, H);
  lampes(k, H);
  /* --- ce qui bouge --- */
  await respire(); const mars = placer(k, PLANETE, q => vie(q, THERMO));
  const engins = marcheurs(k);
  const hexas = placer(k, HEXAS, vieHexas);
  const train = placer(k, TRAINS, vieTrain);
  const morts = placer(k, ZOMBIES, vieZombies);
  await respire(); const derniere = placer(k, CITES, derniereTuile);
  const jet = placer(k, TOUR, vieDes);
  await respire(); const file = dominos(ile, [2.82, 2.7, 2.58, 2.46, 2.34, 2.22, 2.1, 2.02].map(a => enDedans(ile, a, 1.12)));
  const mobiles = [mars, engins, hexas, train, morts, derniere, jet, file];
  for (const m of mobiles) G.add(m.groupe);
  const [fx, fz] = depuis(CAFE, -1.12, -.36); fumeeMaison(G, fx, 5.6, fz);
  G.add(k.groupe(), eau.maille());
  /* --- végétation et eau --- */
  await bles(ile);
  await arbres(ile);
  await buissons(ile);
  await respire(); fleurs(ile, { n: 300, couleurs: ['#ffffff', '#ffd23f', '#e8453a', '#6f8ff0'], graine: 6, s: [.5, .85], zone: (x, z) => x < 7 || z > -2 ? 1 : 0 });
  await respire(); cailloux(ile, { n: 30, s: [.1, .3], graine: 7 });
  await gazon(ile, { n: 10500, h: .25 });
  await respire(); eaux(ile, { couleur: '#2f9fd0', fond: '#125a86', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); lucioles(ile, { n: 36, couleur: '#ffe0a0', taille: .1, haut: 2.5 });
  return { ile, groupe: G, maj(t) { d(t); for (const m of mobiles) m.maj(t); }, vues: { planete: { cible: [.3, 4.0, -7.5], dist: 23, az: 6, el: 20 }, marcheur: { cible: [12.6, 3.4, -6.6], dist: 19, az: -10, el: 16 }, hexagones: { cible: [-5.5, .4, 5.2], dist: 14.5, az: 6, el: 42 }, trains: { cible: [6.2, .6, 8.7], dist: 13.5, az: -8, el: 36 }, zombies: { cible: [15.7, .3, 3.6], dist: 12.5, az: -6, el: 36 }, cites: { cible: [-12.6, 1.2, -6.4], dist: 17, az: 8, el: 30 } } };
} };
/* Pose un lieu animé : son groupe reçoit la place courante du kit */
const placer = (k, [x, z, y, ry = 0], f) => { let r; k.dans(x, y, z, ry, 1, () => { r = f(k); }); return r; };
function marcheurs(k) { const kp = new Kit(1); kp.pousse(PETIT[0], PETIT[2], PETIT[1], PETIT[3]); return placer(k, MARCHEUR, q => vieMarcheurs(q, kp)); }
function foretBlanche(k, H) { for (const [x, z, h] of [[14.9, -9.7, 2.3], [16.0, -9.1, 1.7], [18.9, -6.9, 1.9], [19.9, -5.8, 1.5], [15.2, -7.8, 1.4], [20.4, -3.2, 1.3], [17.9, -8.0, 2.0]]) sapinBlanc(k, x, H(x, z), z, h); }
async function bordDeTable(k, ile) { await moulure(k, ile); const L = [], z = x => bordAvant(ile, x, 1.05); await respire(); for (let x = -3.5; x < 10.6;) { await respire(); const a = z(x), b = z(x + .2), t = Math.atan2(-(b - a), .2); L.push([x, a, t]); x += .62 * Math.cos(t); } await piste(k, ile.hauteur, L, 1); await respire(); for (const [x, y] of L.map(p => p)) ile.reserver(x, y, .45); }
function chemins(k, H) { for (const [i, pas] of [[0, .8], [2, .78], [3, .78], [4, .78], [5, .78], [7, .78], [10, .78]]) parcours(k, H, CHEMINS[i].p, pas, i); }
