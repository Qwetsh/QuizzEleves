/* PRÉHISTOIRE : LE FEU QUI PASSE DE MAIN EN MAIN. La foudre l'offre à la savane, au pied du volcan ; six coureurs se le relaient derrière la route, devant la grotte ornée, le glacier bleu et ses mammouths géants, jusqu'au four des potiers du premier village. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe } from './prehistoire/base.js';
import * as P from './prehistoire/plan.js';
import * as SA from './prehistoire/savane.js';
import * as FO from './prehistoire/foudre.js';
import * as RE from './prehistoire/relais.js';
import * as GR from './prehistoire/grotte.js';
import * as GL from './prehistoire/glacier.js';
import * as OT from './prehistoire/otzi.js';
import * as CH from './prehistoire/chasse.js';
import * as CA from './prehistoire/camp.js';
import * as LO from './prehistoire/loup.js';
import * as CE from './prehistoire/cercle.js';
import * as HU from './prehistoire/hutte.js';
import * as FR from './prehistoire/four.js';
import * as AU from './prehistoire/aurochs.js';
import * as TI from './prehistoire/tissage.js';
import * as PI from './prehistoire/pilotis.js';
import * as VL from './prehistoire/village.js';
import * as DO from './prehistoire/carnac.js';
import * as RI from './prehistoire/riziere.js';
import * as VI from './prehistoire/vie.js';
export default { id: 'prehistoire', nom: 'Préhistoire', couleur: '#e0562e', async construire() {
  await respire(); const ile = await creerIle({ graine: 47, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#a3a23e', herbe2: '#d6a848', foret: '#7f8a38', terre: '#c4643a', roche: '#cf7a4e', roche2: '#8e3f30', sable: '#eab05a', neige: '#eef6ff', dalle: '#b3a5a2', pave: '#d6a070', mousse: '#9a9a42', cristal: '#58c4ff' }, rivieres: [{ pts: P.COULEE, largeur: 1.5, creux: .7 }], lacs: [P.LAC, P.MARE] });
  await VI.reserves(ile);
  const G = ile.groupe, H = ile.hauteur, k = new Kit(47); k.eclat = 1.35; const fins = sansOmbre(k), roc = new Kit(48), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } }, en = (x, z, ry = 0) => [x, z, H(x, z), ry];
  await respire(); SA.cone(k, ile, roc); SA.panache(G); SA.cendres(k, ile); await lieu(P.LAETOLI, SA.empreintes, SA.marcheurs); await lieu(en(-13.9, -3.7), q => SA.acacia(q, 2.3, 1)); await lieu(en(-20.0, -.9), q => SA.acacia(q, 1.9, 2));
  await lieu(P.FOUDRE, q => { FO.arbre(q); FO.fumees(q, G); FO.roti(q); }, FO.flammes, FO.decouverte); pose(RE.relais(ile));
  await respire(); await lieu(P.GROTTE, q => { GR.colline(q, ile, memeLieu(roc, q)); }); await lieu(P.GROTTE, q => { GR.parois(q); GR.echafaudage(q); GR.squelette(q); GR.poule(q); }, GR.lampes, GR.artistes, GR.perplexes);
  await respire(); GL.front(k, ile); GL.fonte(G); await respire(); pose(GL.plouf(ile)); pose(GL.harde(ile));
  await respire(); OT.montagne(k, ile, roc); OT.bouquetins(k, ile); pose(OT.otzi(ile));
  await lieu(P.HUTTE, q => HU.hutte(q, G), HU.foyer, HU.couture); await lieu(P.FOUR, q => FR.four(q, G), FR.gueule, FR.rugit);
  await lieu(P.CHASSE, CH.stand, CH.tireurs); await lieu(P.CAMP, CA.decor, CA.feuCamp, CA.gensCamp); await lieu(P.LOUP, LO.decor, LO.scenette); await lieu(P.CERCLE, CE.pierres, CE.dresseurs, CE.hale);
  await lieu(P.CARNAC, DO.rangs, DO.dominos); await lieu(P.RIZ, RI.bassins, RI.repiquage);
  await lieu(P.AUROCHS, AU.enclos, AU.lecon); await lieu(P.TISSAGE, TI.metier, TI.fileuses); TI.champ(k, ile, 10.9, .55, 1.9, 1.0); await respire(); PI.maisons(k, G); pose(PI.pirogue()); await lieu([P.LAC.x, P.LAC.z, 0, 0], null, PI.pecheurs); await lieu(P.VILLAGE, q => VL.maisons(q, G), VL.habitants);
  await lieu(en(-13.9, -3.7), null, q => { q.pousse(.75, 2.44, .35); const r = SA.singe(q); q.tire(); return r; }); VI.curieux(k, ile); pose(VI.oies()); await lieu(en(-6.9, .0 - .9), null, VI.marmotte);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), roc.groupe({ ombre: false }));
  await VI.verdure(ile); await respire(); fleurs(ile, { n: 200, zone: (x, z) => z > 0 ? .8 : .1, couleurs: ['#ff6a3a', '#ffd23a', '#ffffff', '#c05ad0'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 24, s: [.1, .24], graine: 7 });
  await gazon(ile, { n: 2300, h: .23 });
  await respire(); eaux(ile, { couleur: '#3fb4d8', fond: '#1a6a9a', berges: false }); berges(ile, { galets: .35, roseaux: .2 });
  aura(ile, this.couleur); const d = debris(ile, { n: 8 }); await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const memeLieu = (roc, q) => { roc.M = q.M; return roc; };
const VUES = {
  grotte: { cible: [-6.6, 2.0, -5.0], dist: 13.5, az: 0, el: 14 }, mammouths: { cible: [4.3, 2.4, -5.6], dist: 14.5, az: 0, el: 14 }, savane: { cible: [-16.0, 1.3, -2.0], dist: 11.0, az: 0, el: 17 }, otzi: { cible: [15.3, 2.9, -4.8], dist: 16, az: 0, el: 14 }, village: { cible: [16.9, .9, 3.2], dist: 9, az: 0, el: 24 },
  pilotis: { cible: [10.4, .8, 7.3], dist: 10.5, az: 0, el: 20 }, cercle: { cible: [.6, .8, 8.0], dist: 11, az: 0, el: 20 }, camp: { cible: [-7.0, .5, 8.0], dist: 14, az: 0, el: 25 }, chasse: { cible: [-15.3, .7, 5.3], dist: 9, az: 0, el: 20 }, tissage: { cible: [7.2, .7, 1.9], dist: 10, az: 0, el: 22 }
};
