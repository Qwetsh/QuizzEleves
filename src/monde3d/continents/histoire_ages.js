/* À TRAVERS LES ÂGES : LA FLAMME QU'ON SE PASSE. Dix mille générations empilées en une seule tour, et le monde entier autour.
   Au fond, LA TOUR DES ÂGES : une rampe en colimaçon monte de la grotte aux mains peintes à la brique de Babylone, au marbre d'Alexandrie et aux faïences de Bagdad, aux caractères de métal coréens et à la presse de Mayence, à la machine d'Ada Lovelace et aux fioles de Marie Curie. Quatre coureurs s'y passent la même flamme, de la torche à l'ampoule ; quand elle arrive en haut, elle allume une fusée.
   À gauche, la grande jonque de Zheng He débarque une girafe, sous le nez d'une minuscule caravelle. À droite de la tour, un moaï « marche » tiré par ses cordes, puis le cadran solaire géant de Jaipur, où les astronomes de tous les pays se retrouvent, et l'ambassade de la reine Nzinga, debout.
   Devant la route : la caravane d'or de Mansa Musa, les archéologues de l'an 3000 devant une manette, la grande table des siècles et son chat voleur, vingt siècles de chapeaux envolés, sept façons de dormir et la réveilleuse à sarbacane, le manège des cavalières, l'armée gonflable de 1944.
   Dans le vide, là où vont les explorateurs : la pirogue du Pacifique sous l'hameçon de Maui, la Lune et son empreinte sous cordon, l'Endurance dans les glaces, le pont d'herbe des Andes ; et au ciel, le ballon de 1783 et ses trois passagers, Léonard qui vole enfin, Bessie Coleman et son ruban.
   Un fichier par lieu dans histoire_ages/ ; plan.js dit où tout se trouve, gens.js habille tout le monde. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe, ancre } from './histoire_ages/base.js';
import * as P from './histoire_ages/plan.js';
import { tour } from './histoire_ages/tour.js';
import { habitants } from './histoire_ages/habitants.js';
import { pasDeTir, relais } from './histoire_ages/relais.js';
import { jonque, quai, quaiGens } from './histoire_ages/jonque.js';
import { jaipur, astronomes } from './histoire_ages/jaipur.js';
import { ambassade, negociation } from './histoire_ages/nzinga.js';
import { mosquee, oasis, changeur, caravane } from './histoire_ages/caravane.js';
import { table, convives, chatVoleur } from './histoire_ages/table.js';
import { socleManege, manege, file } from './histoire_ages/manege.js';
import { chambre, ronfleurs } from './histoire_ages/nuit.js';
import { fouilles, archeologues } from './histoire_ages/fouilles.js';
import { moai } from './histoire_ages/moai.js';
import { camp, ruse } from './histoire_ages/leurre.js';
import { pirogue, lune, banquise, andes, chasqui } from './histoire_ages/ailleurs.js';
import { ballon, machine, biplan, chasse } from './histoire_ages/ciel.js';
export default { id: 'histoire_ages', nom: 'À travers les âges', couleur: '#ff6aa0', async construire() {
  await respire(); const ile = await creerIle({ graine: 71, bosses: 0, amplitude: P.AMPLITUDE, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#86b83e', herbe2: '#c2cf55', foret: '#5f9a48', terre: '#c98a62', roche: '#e08f92', roche2: '#83487c', sable: '#f5cb8c', neige: '#f3f7ff', dalle: '#f0c6a4', pave: '#e6bd96', mousse: '#8ab24a', cristal: '#ff8ac0' }, rivieres: [{ pts: P.SORTIE, largeur: 2.2, creux: .9 }], lacs: [P.LAC] });
  for (const [x, z, r] of P.RESERVES) ile.reserver(x, z, r);
  const G = ile.groupe, k = new Kit(71); k.eclat = 1.35; const fins = sansOmbre(k), vifs = [], pose = r => { G.add(r.groupe); vifs.push(r.maj); };
  await respire(); ici(k, P.TOUR, tour); await respire(); ici(k, P.TOUR, q => { for (const r of habitants(q)) pose(r); }); await respire(); ici(k, P.TOUR, q => { pasDeTir(q); const g = ancre(q), r = relais(q); g.add(r.groupe); pose({ groupe: g, maj: r.maj }); });
  await respire(); ici(k, P.QUAI, quai); ici(k, P.JAIPUR, jaipur); ici(k, P.NZINGA, ambassade); ici(k, P.MOSQUEE, mosquee, 1.05); ici(k, P.CARAVANE, oasis);
  await respire(); ici(k, P.TABLE, table); ici(k, P.TABLE, chatVoleur); ici(k, P.MANEGE, socleManege); ici(k, P.NUIT, chambre); ici(k, P.FOUILLES, fouilles); ici(k, P.LEURRE, camp); const surPont = andes(k, P.ANDES, P.PONT);
  await respire(); pose(jonque(P.JONQUE)); await respire(); ici(k, P.QUAI, q => pose(quaiGens(q))); ici(k, P.JAIPUR, q => pose(astronomes(q))); ici(k, P.NZINGA, q => pose(negociation(q)));
  await respire(); ici(k, P.CARAVANE, q => pose(changeur(q))); pose(caravane(P.CARAVANE));
  await respire(); ici(k, P.MOAI, q => { const g = ancre(q), r = moai(); g.add(r.groupe); pose({ groupe: g, maj: r.maj }); }); ici(k, P.TABLE, q => pose(convives(q))); await respire(); pose(manege(P.MANEGE)); ici(k, P.MANEGE, q => pose(file(q)));
  await respire(); ici(k, P.NUIT, q => pose(ronfleurs(q))); await respire(); ici(k, P.FOUILLES, q => pose(archeologues(q))); ici(k, P.LEURRE, q => pose(ruse(q)));
  await respire(); pose(pirogue(P.PIROGUE)); pose(lune(P.LUNE)); await respire(); pose(banquise(P.BANQUISE)); pose(chasqui(surPont, P.ANDES, k));
  await respire(); pose(ballon(P.BALLON)); pose(machine([P.TOUR[0], P.TOUR[1], 7.6])); pose(biplan([8.8, -9.5, 8.3])); pose(chasse(P.CHASSE));
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await respire(); fleurs(ile, { n: 220, couleurs: ['#ff8ab8', '#ffffff', '#ffd84a', '#b48cf0'], graine: 6, s: [.5, .9] });
  await respire(); cailloux(ile, { n: 30, s: [.1, .28], graine: 7 });
  await gazon(ile, { n: 5200, h: .25 });
  await respire(); eaux(ile, { couleur: '#1fa8c8', fond: '#0f4a84', berges: false }); berges(ile, { galets: 1, roseaux: .2 });
  aura(ile, this.couleur); const d = debris(ile, { n: 10 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = { tour: { cible: [-4.3, 6.2, -6.7], dist: 25, az: 0, el: 12 }, grotte: { cible: [-4.3, 1.3, -3.6], dist: 9, az: 0, el: 14 }, jonque: { cible: [-15.4, 2.6, -6.6], dist: 15, az: 5, el: 13 }, jaipur: { cible: [9.3, 2.3, -6.6], dist: 13.5, az: 4, el: 17 }, nzinga: { cible: [17.2, .9, -3.1], dist: 6.5, az: -8, el: 15 }, caravane: { cible: [-13.2, 1, 6.6], dist: 13, az: -4, el: 22 }, table: { cible: [2.9, .9, 4.4], dist: 10.5, az: 0, el: 20 }, manege: { cible: [11, 1.7, 7.6], dist: 11, az: 0, el: 12 }, nuit: { cible: [-1.2, .6, 10.8], dist: 9.5, az: 0, el: 26 }, leurre: { cible: [16.9, .8, 5.7], dist: 7.5, az: 0, el: 18 } };
