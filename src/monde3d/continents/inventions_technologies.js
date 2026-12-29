/* CONTINENT « INVENTIONS ET TECHNOLOGIES » : le village des inventeurs, où tout marche… presque. Laiton, bois, vert-de-gris et bleu de plan. Machines, gens et bêtes dessinés pour le jeu.
   Le plan est dans inventions_technologies/plan.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles, fumee, THREE } from '../socle/index.js';
import { Kit, Voiles, ici, legers, troupe } from './inventions_technologies/outils.js';
import * as P from './inventions_technologies/plan.js';
import * as mac from './inventions_technologies/machine.js';
import * as hor from './inventions_technologies/horloge.js';
import * as env from './inventions_technologies/envol.js';
import * as imp from './inventions_technologies/imprimerie.js';
import * as gag from './inventions_technologies/gags.js';
import * as rue from './inventions_technologies/rue.js';
import * as cal from './inventions_technologies/calcul.js';
import * as foi from './inventions_technologies/foire.js';
import * as vie from './inventions_technologies/vie.js';
import { respire } from '../socle/respire.js';
export default { id: 'inventions_technologies', nom: 'Inventions et technologies', couleur: '#22b8ff', async construire() {
  await respire(); const ile = await creerIle({ graine: 31, bosses: 0, amplitude: -2.3, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#5f9e3c', herbe2: '#a3b548', foret: '#5a7a38', terre: '#a5774a', roche: '#8f8a92', roche2: '#565a78', sable: '#e2c48c', neige: '#f3f7ff', dalle: '#cdb794', pave: '#c9a878', mousse: '#5f9a48', cristal: '#3fc4ff' }, rivieres: [{ pts: P.RUISSEAU, largeur: 1.4, creux: .55 }], lacs: [P.MARE] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(17), V = new Voiles(), M = []; k.eclat = 1.35; await respire(); k.fondre({ terre: 'platre', os: 'lisse', chaume: 'tissu', ecorce: 'bois' }); await respire(); const fins = legers(k); await respire(); vie.reserves(ile);
  const mobile = (o, [x, z, y, ry = 0], dx = 0, dy = 0, dz = 0, r = 0) => { const c = Math.cos(ry), s = Math.sin(ry); o.groupe.position.add({ x: x + dx * c + dz * s, y: y + dy, z: z - dx * s + dz * c }); o.groupe.rotation.y += ry + r; G.add(o.groupe); M.push(o); return o; };
  /* --- la machine du petit déjeuner --- */
  await respire(); ici(k, P.MACHINE, mac.socleMachine);
  await respire(); ici(k, P.MACHINE, mac.corpsMachine);
  await respire(); ici(k, P.MACHINE, mac.mecaMachine);
  await respire(); ici(k, P.MACHINE, mac.dejeuner);
  await respire(); mobile(mac.rouages(), P.MACHINE);
  /* --- l'horloge et la place --- */
  await respire(); ici(k, P.HORLOGE, hor.maison);
  await respire(); ici(k, P.PLACE, q => hor.place(q, [P.HORLOGE[0] - P.PLACE[0], P.HORLOGE[2] - P.PLACE[2], P.HORLOGE[1] - P.PLACE[1]]));
  await respire(); mobile(hor.savant(), P.HORLOGE);
  await respire(); mobile(hor.nuage(), P.HORLOGE, -.3, 12.3, -.4);
  await respire(); const auto = mobile(hor.voiture(), P.PLACE); G.add(auto.eclair, auto.etinc); await respire(); auto.eclair.position.set(P.HORLOGE[0] - .1, P.HORLOGE[2] + 11.0, P.HORLOGE[1] - .25); auto.eclair.scale.setScalar(.2);
  /* --- le champ d'envol --- */
  await respire(); ici(k, P.BALLON, env.amarres);
  await respire(); mobile(env.ballon(), P.BALLON);
  await respire(); ici(k, P.TREMPLIN, env.tremplin);
  await respire(); mobile(env.icare(), P.TREMPLIN);
  await respire(); ici(k, P.VITRUVE, env.peintre);
  await respire(); mobile(env.vitruve(), P.VITRUVE);
  await respire(); ici(k, P.AEROPLANE, env.aerodrome);
  await respire(); mobile(env.biplan(), P.AEROPLANE);
  await respire(); ici(k, P.FUSEE, env.pas);
  await respire(); mobile(env.fusee(), P.FUSEE);
  await respire(); ici(k, P.CABINES, env.cabines);
  await respire(); mobile(env.arc(), P.CABINES);
  await respire(); mobile(env.remise(), P.REMISE);
  await respire(); ici(k, P.PLANCHE, env.eleve);
  await respire(); mobile(env.planche(), P.PLANCHE);
  /* --- les premiers inventeurs, l'imprimerie, les brevets --- */
  await respire(); ici(k, P.CAVERNE, imp.caverne);
  await respire(); mobile(imp.chariot(), P.CAVERNE);
  await respire(); ici(k, P.IMPRIMERIE, imp.imprimerie);
  await respire(); mobile(imp.presse(), P.IMPRIMERIE);
  await respire(); ici(k, P.COPISTE, imp.copiste);
  await respire(); ici(k, P.MODELE, gag.modele);
  await respire(); ici(k, P.BREVETS, imp.brevets);
  await respire(); mobile(imp.tampon(), P.BREVETS);
  /* --- le quotidien des inventeurs --- */
  await respire(); ici(k, P.BAIN, gag.bain);
  await respire(); mobile(gag.eureka(), P.BAIN);
  await respire(); ici(k, P.TABLE, gag.tableBeurre);
  await respire(); mobile(gag.robotBeurre(), P.TABLE);
  await respire(); ici(k, P.MACHINE_LAVER, gag.lessive);
  await respire(); mobile(gag.machineLaver(), P.MACHINE_LAVER);
  await respire(); ici(k, P.CHAT, gag.salon);
  await respire(); mobile(gag.aspirateur(), P.CHAT);
  await respire(); ici(k, P.PORTAILS, gag.portails);
  await respire(); mobile(gag.voyageur(), P.PORTAILS);
  await respire(); mobile(gag.grillePain(), [0, 0, 0]);
  /* --- la lumière et le son --- */
  await respire(); ici(k, P.AMPOULE, rue.ampouleGeante);
  await respire(); mobile(rue.papillons(), P.AMPOULE);
  await respire(); ici(k, P.PHONO, rue.phono);
  await respire(); mobile(rue.disque(), P.PHONO);
  await respire(); ici(k, P.RADIO, rue.radio);
  await respire(); ici(k, P.POTS, rue.pots);
  await respire(); ici(k, P.TELEGRAPHE, rue.telegraphe);
  await respire(); mobile(rue.pivert(), P.TELEGRAPHE);
  await respire(); ici(k, P.MUSEE, rue.musee);
  /* --- les cerveaux --- */
  await respire(); ici(k, P.CALCUL, cal.ordinateur);
  await respire(); mobile(cal.bobines(), P.CALCUL);
  await respire(); ici(k, P.ROBOT, cal.borne_);
  await respire(); mobile(cal.suspect(), P.ROBOT);
  await respire(); ici(k, P.IMPRIMANTE, cal.imprimante);
  await respire(); mobile(cal.tetes(), P.IMPRIMANTE);
  await respire(); ici(k, P.ECHECS, cal.echecs);
  await respire(); mobile(cal.brasAutomate(), P.ECHECS);
  /* --- la foire des inventeurs --- */
  await respire(); ici(k, P.PISTE, q => foi.circuit(q, V, (x, z) => H(P.PISTE[0] + x, P.PISTE[1] + z) - P.PISTE[2]));
  await respire(); mobile(foi.coureurs(), P.PISTE);
  await respire(); ici(k, P.PALAN, foi.palan);
  await respire(); mobile(foi.elephant(), P.PALAN);
  await respire(); mobile(foi.sousMarin(), P.SOUS_MARIN);
  await respire(); ici(k, P.PARAPLUIES, foi.etalage);
  await respire(); mobile(foi.volants(), P.PARAPLUIES);
  await respire(); ici(k, P.TONDEUSE, foi.enclos);
  await respire(); mobile(foi.poursuite(), P.TONDEUSE);
  await respire(); ici(k, P.PERPETUEL, foi.perpetuel);
  await respire(); mobile(foi.roueFolle(), P.PERPETUEL);
  await respire(); vie.lampes(k, H);
  await respire(); vie.jardin(k, H);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), V.maille());
  await respire(); vie.verdure(ile);
  await respire(); fleurs(ile, { n: 260, couleurs: ['#8ec4f2', '#ffffff', '#ffd24a', '#ff9a6a'], graine: 6, s: [.5, .85] });
  await gazon(ile, { n: 9000, h: .25 });
  await respire(); eaux(ile, { couleur: '#4fc3e8', fond: '#1a6fae', berges: false });
  aura(ile, this.couleur);
  await respire(); lucioles(ile, { n: 50, couleur: '#ffe08a', taille: .13, haut: 3 });
  await respire(); fumee(G, -14.25, 8.3, -9.2, { couleur: '#e8e2f0', taille: .9, monte: 3.2, n: 10, opacite: .34 });
  await respire(); fumee(G, -8.1, 9.4, -8.2, { couleur: '#fff6ea', taille: .7, monte: 2.4, n: 9, opacite: .34 });
  const d = debris(ile, { n: 12 });
  await respire(); await troupe(G);
  await respire(); const FIL = new THREE.CatmullRomCurve3([[14.6, 11.4, -7.55], [14.6, 9.5, -6.2], [16.1, 5.65, -5.85], [15.0, 3.6, -5.4], [12.6, 2.07, -4.65], [12.6, 1.9, -3.3]].map(p => new THREE.Vector3(...p)));
  return { ile, groupe: G, maj(t) { d(t); for (const m of M) m.maj(t, FIL); }, vues: {
    machine: { cible: [-8.6, 4.4, -6.2], dist: 19, az: 6, el: 14 },
    'petit déjeuner': { cible: [-6.6, 1.5, -4.2], dist: 9, az: 4, el: 18 },
    horloge: { cible: [14.6, 6.2, -6.4], dist: 19, az: -6, el: 12 },
    'voiture temporelle': { cible: [17.0, 1.0, -3.2], dist: 8.5, az: -10, el: 16 },
    'champ d’envol': { cible: [3.4, 3.4, -8.0], dist: 18, az: 0, el: 14 },
    'cabines jumelles': { cible: [9.6, 1.4, -5.4], dist: 7, az: 6, el: 14 },
    imprimerie: { cible: [-16.0, 1.5, -4.2], dist: 9.5, az: 4, el: 18 },
    'roues têtues': { cible: [-15.9, .9, 7.0], dist: 7.5, az: 4, el: 22 },
    'bain et sous-marin': { cible: [-6.3, .9, 7.6], dist: 8.5, az: 10, el: 24 },
    'l’éléphant d’un doigt': { cible: [-.4, 1.3, 5.6], dist: 9.5, az: 4, el: 18 },
    'la grande course': { cible: [1.4, .6, 11.2], dist: 11, az: 0, el: 24 },
    'parapluies et portails': { cible: [8.2, .9, 10.4], dist: 11, az: 0, el: 24 },
    'le 42': { cible: [15.8, 1.3, 8.0], dist: 9, az: -14, el: 18 } } };
} };
