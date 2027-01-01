/* OTTOMANS, MOGHOLS, QING ET EDO : QUATRE PALAIS, UNE SEULE LUNE. D'Istanbul à Edo, quatre empires font la fête le même soir, sous la même lune énorme où un lapin pile le riz ; à chacun sa couleur de lanternes, turquoise, or, rouge ou rose. Devant la lune, le Taj Mahal. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe, Voiles, Bassins, feux } from './empires_asie_moderne/base.js';
import * as P from './empires_asie_moderne/plan.js';
import * as LU from './empires_asie_moderne/lune.js';
import * as IS from './empires_asie_moderne/istanbul.js';
import * as CA from './empires_asie_moderne/cafe.js';
import * as KA from './empires_asie_moderne/karagoz.js';
import * as TU from './empires_asie_moderne/tulipes.js';
import * as JA from './empires_asie_moderne/janissaires.js';
import * as AG from './empires_asie_moderne/agra.js';
import * as PE from './empires_asie_moderne/peintres.js';
import * as PO from './empires_asie_moderne/porcelaine.js';
import * as CI from './empires_asie_moderne/cite.js';
import * as OP from './empires_asie_moderne/opera.js';
import * as KB from './empires_asie_moderne/kabuki.js';
import * as FU from './empires_asie_moderne/fuji.js';
import * as BA from './empires_asie_moderne/baie.js';
import * as SU from './empires_asie_moderne/sumo.js';
import * as TA from './empires_asie_moderne/tapis.js';
import * as PA from './empires_asie_moderne/paon.js';
import * as HA from './empires_asie_moderne/haiku.js';
import * as VI from './empires_asie_moderne/vie.js';
export default { id: 'empires_asie_moderne', nom: 'Ottomans, Moghols, Qing et Edo', couleur: '#27c4ba', async construire() {
  await respire(); const ile = await creerIle({ graine: 67, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, lianes: .5, racines: .4, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#63b48e', herbe2: '#a4d8a8', foret: '#ffabc8', terre: '#e6b49a', roche: '#c3aed0', roche2: '#7d6aa6', sable: '#f8dfc8', neige: '#fff8fb', dalle: '#f7e9e2', pave: '#e39a92', mousse: '#62b89a', cristal: '#6ff0e4' }, rivieres: [], lacs: [P.LAC] });
  await VI.reserves(ile);
  const G = ile.groupe, H = ile.hauteur, k = new Kit(67); k.eclat = 1.35; const fins = sansOmbre(k), roc = new Kit(68), V = new Voiles(), B = new Bassins(), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } };
  await lieu([P.LUNE[0], P.LUNE[2], P.LUNE[1], 0], LU.lune, LU.lapin);
  await lieu(P.SULEY, IS.mosquee); await lieu(P.CAFE, q => CA.salon(q, V), CA.vapeur, CA.clients); await lieu(P.KARAGOZ, KA.castelet, KA.ombres, KA.public_);
  await lieu(P.KIOSQUE, TU.kiosque); await lieu(P.TULIPES, TU.massifs, TU.tortues, TU.jardiniers); await lieu(P.JANIS, q => JA.camp(q, V), JA.vapeur, JA.regiment);
  for (const f of AG.taj) await lieu(P.TAJ, f); await lieu(P.TAJ, null, AG.laveur); await lieu(P.MIROIR, q => AG.miroir(q, B), AG.singe); await lieu(P.PEINTRES, PE.page, PE.maitres);
  await lieu(P.PORCELAINE, PO.boutique, PO.scenette); await lieu(P.CITE, CI.palais, CI.encens, CI.cour, CI.cerfvolant, CI.empereur); await lieu(P.OPERA, OP.scene_, OP.acteurs);
  await lieu(P.KABUKI, q => KB.theatre(q, V), KB.troupe_); await respire(); FU.montagne(k, ile, roc); pose(FU.ceinture(k)); await lieu([17.6, -1.0, H(17.6, -1.0), 0], FU.chevalet, FU.maitre);
  await lieu(P.DEJIMA, q => { BA.dejima(q); BA.pavillon(q, V); }, BA.comptoir); await lieu(P.VAGUE, null, () => { const r = BA.vague(); r.groupe.position.set(P.VAGUE[0], 0, P.VAGUE[1]); return r; }); await lieu(P.SUMO, SU.cercle, SU.combat);
  await lieu(P.TAPIS, TA.metier, TA.vente); await lieu(P.PAON, null, PA.larcin); await lieu(P.HAIKU, q => HA.mare(q, B), HA.poete);
  await respire(); VI.lanternes(k, ile); VI.betail(k, ile); pose(VI.passants(k)); await lieu([20.2, .9, H(20.2, .9), -.3], VI.nappe_, VI.pique); pose(VI.petales()); pose(feux([[-14.0, .3, 2.0, .5], [-13.85, .3, 1.55, .5], [-8.2, .22, 7.3, 1.1], [-8.5, .2, 7.0, .9], [-7.9, .2, 7.05, .9]])); pose(LU.artifice([[11.4, 8.6, -10.5, 1.9, '#ff7ab0', '#ffd24a'], [15.2, 10.2, -10, 2.3, '#4ff0e0', '#fff0b0'], [18.9, 8.9, -9.2, 1.9, '#ffb02a', '#ff4a5a']]));
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), roc.groupe({ ombre: false }), V.maille(), B.maille());
  await VI.verdure(ile); await respire(); fleurs(ile, { n: 110, zone: (x, z) => z > -1 ? .8 : .3, couleurs: ['#ffb0cb', '#ffffff', '#f2719f', '#8ff0e2'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 20, s: [.1, .22], graine: 7 });
  await gazon(ile, { n: 1900, h: .22 });
  await respire(); eaux(ile, { couleur: '#2f86d8', fond: '#163f96', berges: false }); berges(ile, { galets: .3, roseaux: .1 });
  aura(ile, this.couleur); const d = debris(ile, { n: 5 }); ile.groupe.traverse(o => { if (o.name === 'debris') o.castShadow = false; });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  taj: { cible: [-3.0, 4.2, -6.0], dist: 18, az: 0, el: 13 }, istanbul: { cible: [-13.9, 2.9, -5.4], dist: 15, az: 0, el: 17 }, cafe: { cible: [-12.6, .8, 1.5], dist: 10.5, az: 0, el: 20 }, tulipes: { cible: [-14.4, .6, 6.4], dist: 10.5, az: 0, el: 25 }, janissaires: { cible: [-8.6, .7, 8.0], dist: 10, az: 0, el: 22 },
  porcelaine: { cible: [1.9, 1.0, 5.1], dist: 9, az: 0, el: 30 }, cite: { cible: [6.7, 2.6, -4.6], dist: 15, az: 0, el: 20 }, opera: { cible: [6.5, .9, 7.0], dist: 8.5, az: 0, el: 20 }, kabuki: { cible: [13.0, 1.6, -3.6], dist: 11, az: 0, el: 17 }, baie: { cible: [14.2, 1.3, 6.4], dist: 12.5, az: 0, el: 17 }
};

