/* ROIS, CHEVALIERS & CROISADES : LE FIL ROUGE. D'une rive à l'autre de la mer, de l'herbe grasse au sable blond, une même laine rouge brode Hastings à Bayeux, coud la croix des manteaux d'Aigues-Mortes, grimpe au drapeau du Krak et finit entre les pattes d'un chat, entre la tente de Richard et celle de Saladin.
   Au fond : la cathédrale en chantier et sa grue à cage d'écureuil, la tour de Constance et les nefs, l'adoubement, le Krak des Chevaliers. Devant : la broderie de Bayeux dont les cavaliers s'échappent, le chêne de Saint Louis, Jeanne devant les Tourelles, le barbier, le trébuchet qui lance des vaches par-dessus la route, le gant jeté, la quintaine, Robin des Bois, les deux tentes, la banque des Templiers. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe, Voiles, Bassins } from './chevaliers_croisades/base.js';
import * as P from './chevaliers_croisades/plan.js';
import * as KR from './chevaliers_croisades/krak.js';
import * as CA from './chevaliers_croisades/cathedrale.js';
import * as PO from './chevaliers_croisades/port.js';
import * as BA from './chevaliers_croisades/bayeux.js';
import * as TR from './chevaliers_croisades/trebuchet.js';
import * as TE from './chevaliers_croisades/tentes.js';
import * as CH from './chevaliers_croisades/chene.js';
import * as OR from './chevaliers_croisades/orleans.js';
import * as BR from './chevaliers_croisades/barbier.js';
import * as TP from './chevaliers_croisades/temple.js';
import * as AD from './chevaliers_croisades/adoubement.js';
import * as QU from './chevaliers_croisades/quintaine.js';
import * as SH from './chevaliers_croisades/sherwood.js';
import * as FI from './chevaliers_croisades/fil.js';
import * as VI from './chevaliers_croisades/vie.js';
export default { id: 'chevaliers_croisades', nom: 'Rois, chevaliers & croisades', couleur: '#d8281f', async construire() {
  await respire(); const ile = await creerIle({ graine: 67, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 10, lianes: .8, racines: .7, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#7fae3a', herbe2: '#aebf4e', foret: '#5a8f3a', terre: '#cf9a62', roche: '#dcae70', roche2: '#a8703e', sable: '#f4d28c', dalle: '#f0dcb0', pave: '#dcbc8a', mousse: '#8aa84a', cristal: '#4a8cff' }, lacs: [P.LAC] });
  await VI.reserves(ile);
  const G = ile.groupe, H = ile.hauteur, k = new Kit(67); k.eclat = 1.35; const fins = sansOmbre(k), V = new Voiles(), B = new Bassins(), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } };
  await lieu(P.KRAK, KR.dehors, KR.moulin); await lieu(P.KRAK, q => KR.dedans(q, V, B)); await respire(); KR.rampe(k); KR.rocaille(k, ile); pose(KR.livraison());
  await lieu(P.CATHEDRALE, CA.facade, CA.grue, CA.compagnons); await lieu(P.CATHEDRALE, q => { CA.nef(q); CA.echafaud(q); CA.parvis(q); });
  await lieu(P.CONSTANCE, q => PO.constance(q, V, ile)); pose(PO.feuConstance()); await lieu(P.PORT, PO.quai, PO.embarquement); await respire(); pose(PO.nefs());
  await lieu(P.ADOUBEMENT, q => AD.estrade(q, V), AD.ceremonie); await lieu(P.DEFI, null, AD.defi);
  await lieu(P.BAYEUX, q => { BA.toile(q); BA.corbeille(q); }, BA.charge, BA.brodeuses);
  await lieu([P.TREBUCHET[0], P.TREBUCHET[1], P.TREBUCHET[2], TR.RY], TR.chassis, TR.tir); await lieu(P.COUVERTURE, TR.TAS, q => KR.rattrapage(q, TR.onde));
  await lieu(P.RICHARD, q => TE.campRichard(q, V), TE.malade); await lieu(P.SALADIN, q => TE.campSaladin(q, V), TE.sultan); await respire(); pose(TE.navette());
  await lieu(P.CHENE, CH.arbre, CH.justice); await lieu(P.ORLEANS, q => OR.tourelles(q, V, B), OR.siege); await lieu(P.BARBIER, BR.echoppe, BR.metier); await lieu(P.QUINTAINE, QU.poteau, QU.exercice); await lieu(P.SHERWOOD, SH.clairiere, SH.bande); await lieu(P.TEMPLE, q => TP.comptoir(q, V), TP.banque);
  await respire(); FI.fil(k, ile); pose(FI.jeu(ile)); VI.monde(k, ile); pose(VI.vol());
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), V.maille(), B.maille());
  await VI.verdure(ile); const vert = (x, z) => 1 - P.desert(x, z); await respire(); fleurs(ile, { n: 130, zone: (x, z) => .9 * vert(x, z), couleurs: ['#e8352a', '#ffd23a', '#ffffff', '#4a7ae0'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 20, s: [.1, .24], graine: 7 });
  await gazon(ile, { n: 1900, h: .23 });
  await respire(); eaux(ile, { couleur: '#2490d0', fond: '#124f96', berges: false }); berges(ile, { galets: .3, roseaux: .08 });
  aura(ile, this.couleur); const d = debris(ile, { n: 6 });
  await respire(); troupe(G); void H; G.traverse(o => { if (o.isInstancedMesh && o.count > 2) o.castShadow = false; }); // petits arbres sans ombre portée : une trentaine d'appels de moins
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  krak: { cible: [11.9, 3.6, -5.2], dist: 19.5, az: 0, el: 20 }, cathedrale: { cible: [-12.6, 3.5, -5.4], dist: 18.5, az: 8, el: 14 }, nefs: { cible: [-3.2, 1.6, -5.2], dist: 13.5, az: 0, el: 20 }, bayeux: { cible: [-12.3, .9, 3.3], dist: 11.5, az: 4, el: 30 },
  trebuchet: { cible: [.3, 2.0, 7.0], dist: 13, az: 18, el: 18 }, tentes: { cible: [10.4, 1.0, 7.6], dist: 13.5, az: 0, el: 20 }, orleans: { cible: [-10.1, .9, 9.7], dist: 10, az: 0, el: 18 }, chene: { cible: [-16.0, 1.3, 6.3], dist: 10, az: -6, el: 14 }, temple: { cible: [17.7, .9, 4.5], dist: 9.5, az: 20, el: 20 }, quintaine: { cible: [-.2, 1.1, 10], dist: 14.5, az: 0, el: 20 }
};
