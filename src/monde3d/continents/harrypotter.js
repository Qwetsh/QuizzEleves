/* L'ÉCOLE DE MAGIE : une académie imaginée pour le jeu, avec ses habitants, ses créatures de conte et ses gags. Rien n'y est repris d'un livre ni d'un film. Le plan est dans harrypotter/plan.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles } from '../socle/index.js';
import { Kit, Voiles, ici, sansOmbre } from './harrypotter/base.js';
import { ECOLE, LAC, ARBRE, CABANE, CHORALE, CHAUDRON, CONTROLE, CHAPELIER, NUAGES, FOURNIL, ARRET, LEVITE, INVISIBLE, TERRAIN, MIROIR, GENIE, RHUME, CLINIQUE, MARE, RUS, PLATS, relief, sol } from './harrypotter/plan.js';
import { rochers, perron, pause, tourHorloge, bibliotheque, observatoire, logis, passerelle, verriere, aiguilles, lune, theieres, lunette, fanions, retardataires, TOUR } from './harrypotter/ecole.js';
import { foyer, marmite, mousse, baigneurs, chemin, cuillere, bulles } from './harrypotter/chaudron.js';
import { nid, cabane } from './harrypotter/cabane.js';
import { chapelier, lapinMagicien, boutiqueNuages, nuages, promenade, toutou, fournil, flamme } from './harrypotter/ruelle.js';
import { enclos, aspirateur, troupeau } from './harrypotter/balais.js';
import { maison, salle, rhume, dragonMalade } from './harrypotter/clinique.js';
import { lac, teteLac } from './harrypotter/lac.js';
import { arret, tapis, lecon, envol, invisibles, miroir, theiere, genie, mare, arbreProf, potager, chorale, tourControle, volants } from './harrypotter/scenes.js';
import { vegetation, reserves, lampadaires } from './harrypotter/ciel.js';
import { reserveGare, viaduc, anneauEtoiles, tourbillon, tunnel, quai, poste, guichetiere, facteurs, bougies, voyageurs, bagages, train } from './harrypotter/gare.js';
import { respire } from '../socle/respire.js';
export default { id: 'harrypotter', nom: 'École de magie', couleur: '#b04be0', async construire() {
  await respire(); const ile = await creerIle({ graine: 37, bosses: 0, amplitude: -2.3, profondeur: 11, plats: PLATS, relief, sol, palette: { herbe: '#4f8a4a', herbe2: '#86a850', foret: '#6a5a86', terre: '#8a6248', roche: '#a0909c', roche2: '#5c4f78', sable: '#e2c08c', dalle: '#d9bf94', pave: '#cfb184', mousse: '#5f9455', cristal: '#c78bff' },
    lacs: [{ x: LAC[0], z: LAC[1], rx: 3.1, rz: 2.3, y: 0, creux: 1.1 }, { x: MARE[0], z: MARE[1], rx: 1.5, rz: 1.05, y: .06, creux: .55 }], rivieres: [{ pts: RUS, largeur: 1.5, creux: .7 }] });
  await respire(); const G = ile.groupe, k = new Kit(23), V = new Voiles(), H = ile.hauteur; k.eclat = 1.35; k.fondre({ terre: 'platre' }); const fins = sansOmbre(k), vifs = [];
  await respire(); await reserves(ile);
  await respire(); reserveGare(ile);
  /* --- l'Académie --- */
  await respire(); ici(k, ECOLE, rochers);
  await respire(); ici(k, ECOLE, perron);
  await respire(); ici(k, ECOLE, pause);
  await respire(); ici(k, ECOLE, logis);
  await respire(); ici(k, ECOLE, tourHorloge);
  await respire(); ici(k, ECOLE, bibliotheque);
  await respire(); ici(k, ECOLE, observatoire);
  await respire(); ici(k, ECOLE, passerelle);
  await respire(); ici(k, ECOLE, verriere);
  await respire(); ici(k, ECOLE, retardataires);
  await respire(); ici(k, ECOLE, q => fanions(q, V));
  await respire(); ici(k, ECOLE, q => { vifs.push(aiguilles(q), lune(q, [TOUR[0] + .95, 9.15, TOUR[1] + .1]), theieres(q), lunette(q)); });
  /* --- le Grand Chaudron --- */
  await respire(); ici(k, CHAUDRON, foyer);
  await respire(); ici(k, CHAUDRON, marmite);
  await respire(); ici(k, CHAUDRON, mousse);
  await respire(); ici(k, CHAUDRON, chemin);
  await respire(); ici(k, CHAUDRON, baigneurs);
  await respire(); ici(k, CHAUDRON, q => { vifs.push(cuillere(q), bulles(q)); });
  /* --- la cabane qui couve --- */
  await respire(); ici(k, CABANE, nid);
  await respire(); ici(k, CABANE, q => { vifs.push(cabane(q)); });
  /* --- le lac, l'arbre-professeur, la chorale, la tour de contrôle --- */
  const eau = [LAC[0], LAC[1], 0, 0], pre = [MARE[0], MARE[1], .06, 0], P = (x, z, ry = 0) => [x, z, H(x, z), ry];
  await respire(); ici(k, eau, q => lac(q, (x, z) => H(LAC[0] + x, LAC[1] + z)));
  await respire(); ici(k, ARBRE, arbreProf);
  await respire(); ici(k, CHORALE, potager);
  await respire(); ici(k, CONTROLE, tourControle);
  /* --- la ruelle --- */
  await respire(); ici(k, CHAPELIER, chapelier, .84);
  await respire(); ici(k, P(-16.9, 8.1, .1), lapinMagicien);
  await respire(); ici(k, NUAGES, boutiqueNuages);
  await respire(); ici(k, P(-13.6, 9.2, 0), promenade);
  await respire(); ici(k, FOURNIL, fournil, .9);
  /* --- le terrain, la clinique --- */
  await respire(); ici(k, TERRAIN, enclos);
  await respire(); ici(k, P(.55, 5.0, 1.75), aspirateur);
  await respire(); ici(k, CLINIQUE, maison);
  await respire(); ici(k, CLINIQUE, salle);
  await respire(); ici(k, RHUME, rhume);
  /* --- les cours en plein air --- */
  await respire(); ici(k, ARRET, arret, 1.12);
  await respire(); ici(k, LEVITE, lecon, 1.18);
  await respire(); ici(k, INVISIBLE, invisibles, 1.15);
  await respire(); ici(k, MIROIR, miroir, 1.08);
  await respire(); ici(k, GENIE, theiere);
  await respire(); await lampadaires(ile, k);
  await respire(); ici(k, pre, q => mare(q, (x, z) => H(MARE[0] + x, MARE[1] + z) - .06));
  await respire(); ici(k, eau, q => { vifs.push(teteLac(q)); });
  await respire(); ici(k, CHORALE, q => { vifs.push(chorale(q)); });
  await respire(); ici(k, NUAGES, q => { vifs.push(nuages(q)); });
  await respire(); ici(k, P(-13.6, 9.2, 0), q => { vifs.push(toutou(q)); });
  await respire(); ici(k, FOURNIL, q => { vifs.push(flamme(q)); }, .9);
  await respire(); ici(k, TERRAIN, q => { vifs.push(troupeau(q)); });
  await respire(); ici(k, RHUME, q => { vifs.push(dragonMalade(q)); });
  await respire(); ici(k, GENIE, q => { vifs.push(genie(q)); });
  await respire(); ici(k, ARRET, q => { vifs.push(tapis(q)); }, 1.12);
  await respire(); ici(k, LEVITE, q => { vifs.push(envol(q)); }, 1.18);
  await respire(); vifs.push(volants(k, ECOLE, CONTROLE));
  /* --- la gare du bord du monde --- */
  await respire(); await viaduc(k);
  await respire(); await anneauEtoiles(k);
  await respire(); await tunnel(k);
  await respire(); await quai(k);
  await respire(); await poste(k);
  await respire(); await voyageurs(k);
  await respire(); vifs.push(tourbillon(k), guichetiere(), bougies(), bagages());
  await respire(); vifs.push(facteurs());
  await respire(); vifs.push(train());
  for (const v of vifs) G.add(v.groupe);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), V.maille());
  /* --- végétation, eau, air --- */
  await respire(); await vegetation(ile);
  await respire(); fleurs(ile, { n: 330, couleurs: ['#d9a0ff', '#fff2d0', '#ff9ac0', '#8fc4ff'], graine: 6, s: [.6, 1] });
  await respire(); cailloux(ile, { n: 40, s: [.1, .32], graine: 7 });
  await gazon(ile, { n: 9500, h: .28 });
  await respire(); eaux(ile, { couleur: '#2a8fa6', fond: '#12466a', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 4 });
  await respire(); lucioles(ile, { n: 44, couleur: '#ffe59a', taille: .1, haut: 2.6 });
  return { ile, groupe: G, maj(t) { d(t); for (const v of vifs) v.maj(t); }, vues: {
    gare: { cible: [12.4, .5, 12.0], dist: 12.5, az: -4, el: 17 }, hiboux: { cible: [9.6, 1.3, 11.6], dist: 7.5, az: 2, el: 14 },
    academie: { cible: [-7.0, 5.0, -7], dist: 25, az: 10, el: 16 }, chaudron: { cible: [13.8, 4.0, -6], dist: 20, az: -8, el: 18 }, cabane: { cible: [5.2, 2.2, -7.6], dist: 11, az: 4, el: 18 }, horloge: { cible: [-8.2, 8.0, -7], dist: 13, az: 8, el: 10 },
    serpent: { cible: [-15.8, 1.2, -4.4], dist: 10, az: 6, el: 20 }, ruelle: { cible: [-14.4, 1.1, 6.6], dist: 14.5, az: 4, el: 24 }, tapis: { cible: [-4.8, 1.1, 8.8], dist: 10.5, az: 4, el: 24 }, theiere: { cible: [4.9, 1.2, 11.3], dist: 11, az: 0, el: 19 }, balais: { cible: [5.2, .8, 5.5], dist: 12, az: -10, el: 30 }, clinique: { cible: [13.4, 1.0, 8.2], dist: 12.5, az: -6, el: 20 }, grenouilles: { cible: [-9, .5, 10.6], dist: 7, az: 4, el: 27 }, chorale: { cible: [5.0, 1.4, -5.4], dist: 13.5, az: 0, el: 19 }, avions: { cible: [19, 2.6, -2.4], dist: 12, az: -12, el: 14 } } };
} };
