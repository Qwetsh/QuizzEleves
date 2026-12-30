/* ROME ANTIQUE : LE VOYAGE DE L'EAU. La neige des Alpes fond derrière Hannibal, court sur l'aqueduc, tombe au château d'eau, chauffe les thermes, rince les latrines et sort par le Grand Égout ; un petit bateau à voile rouge fait tout le trajet. Au milieu, le Colisée ouvert comme un gâteau. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe, Voiles, Bassins } from './rome_antique/base.js';
import * as P from './rome_antique/plan.js';
import * as AL from './rome_antique/alpes.js';
import * as AQ from './rome_antique/aqueduc.js';
import * as CO from './rome_antique/colisee.js';
import * as SO from './rome_antique/soleil.js';
import * as VE from './rome_antique/vesuve.js';
import * as TH from './rome_antique/thermes.js';
import * as IN from './rome_antique/insula.js';
import * as LE from './rome_antique/legion.js';
import * as LO from './rome_antique/louve.js';
import * as OI from './rome_antique/oies.js';
import * as VO from './rome_antique/voie.js';
import * as EC from './rome_antique/ecole.js';
import * as OS from './rome_antique/ostie.js';
import * as EG from './rome_antique/egout.js';
import * as BA from './rome_antique/banquet.js';
import * as SE from './rome_antique/senat.js';
import * as CI from './rome_antique/cirque.js';
import * as PO from './rome_antique/pompei.js';
import * as MU from './rome_antique/mur.js';
import * as VI from './rome_antique/vie.js';
export default { id: 'rome_antique', nom: 'Rome antique', couleur: '#e0452e', async construire() {
  await respire(); const ile = await creerIle({ graine: 53, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#86ab3c', herbe2: '#b9bf54', foret: '#5f8f3c', terre: '#d99a5e', roche: '#d98f5c', roche2: '#a4513c', sable: '#f3cd7e', neige: '#eef4fc', dalle: '#f0d6a8', pave: '#d9b98c', mousse: '#8aa84a', cristal: '#ff8a4a' }, rivieres: [{ pts: P.CANAL, largeur: P.LCANAL, creux: .7 }], lacs: [P.LAC] });
  await VI.reserves(ile);
  const G = ile.groupe, H = ile.hauteur, k = new Kit(53); k.eclat = 1.35; const fins = sansOmbre(k), roc = new Kit(54), V = new Voiles(), B = new Bassins(), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } };
  await respire(); AL.montagne(k, ile, roc); AL.source(k, ile, G, B); await respire(); pose(AL.hannibal(ile)); pose(AL.petitMarin(G));
  await respire(); AQ.aqueduc(k, ile, B); AQ.chateau(k, G, B); pose(AQ.fraude(k)); pose(AQ.petitBateau(G));
  await lieu(P.COLISEE, CO.gradinade); await lieu(P.COLISEE, CO.facade, CO.foule); await lieu(P.COLISEE, q => { CO.arene(q); CO.velum(q, V); }, CO.marins, CO.spectacle);
  await lieu(P.SOLEIL, SO.colosse, SO.doreurs); await lieu(P.PEINTRES, SO.atelier, SO.peintres);
  await respire(); VE.volcan(k, ile, roc); VE.panache(G); await lieu([18.7, -2.35, H(18.7, -2.35), 0], VE.cuve, VE.vignerons);
  await lieu(P.THERMES, q => { TH.thermes(q, B); TH.vapeur(q, G); }, TH.baigneurs); await lieu(P.INSULA, q => IN.insula(q, V), IN.habitants);
  await lieu(P.LEGION, q => { LE.camp(q); LE.sentinelle(q); }, LE.feuCamp, LE.tortue, LE.gamins); await lieu([-17.9, -1.5, H(-17.9, -1.5), -.4], AL.guetteurs(ile));
  await lieu(P.LOUVE, LO.louve, LO.jumeaux); await lieu(P.OIES, q => { OI.capitole(q); OI.dormeur(q); OI.cordes(q); }, OI.alerte);
  await lieu(P.VOIE, VO.chantier, VO.ouvriers); await lieu([-9.6, 4.35, H(-9.6, 4.35), 0], VO.groma); await lieu(P.ECOLE, q => EC.classe(q, V), EC.lecon);
  await lieu(P.PORT, OS.quai, OS.grue); pose(OS.cargo()); await lieu(P.TESSONS, OS.tessons, OS.lanceurs);
  await lieu(P.LATRINES, EG.latrines, EG.causeurs); await lieu(P.EGOUT, EG.cloaca); pose(EG.inspection());
  await lieu(P.BANQUET, BA.salle, BA.convives); await lieu(P.SENAT, SE.curie, SE.seance); await lieu(P.CIRQUE, q => { CI.piste(q); CI.gradinsCirque(q); CI.bords(q); }, CI.course, CI.arroseur);
  await lieu(P.POMPEI, q => { PO.rue(q, B); PO.soupe(q, G); }, PO.passants); await lieu(P.MUR, MU.ilot, MU.feuMur, MU.garnison, MU.averse);
  await respire(); await lieu([-1.9, 4.2, H(-1.9, 4.2), 0], VI.milliaire, VI.perdu); VI.betail(k, ile); pose(VI.vol());
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), roc.groupe({ ombre: false }), V.maille(), B.maille());
  await VI.verdure(ile); await respire(); fleurs(ile, { n: 220, zone: (x, z) => z > -1 ? .8 : .25, couleurs: ['#e8352a', '#ffd23a', '#ffffff', '#b05ad0'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 26, s: [.1, .24], graine: 7 });
  await gazon(ile, { n: 3800, h: .23 });
  await respire(); eaux(ile, { couleur: '#2aa8cc', fond: '#14648a', berges: false }); berges(ile, { galets: .35, roseaux: .12 });
  aura(ile, this.couleur); const d = debris(ile, { n: 8 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  colisee: { cible: [-4.7, 2.5, -4.4], dist: 14.5, az: 0, el: 20 }, alpes: { cible: [-15.4, 2.9, -4.4], dist: 14, az: 0, el: 16 }, thermes: { cible: [10.9, 2.1, -5.4], dist: 14.5, az: 0, el: 15 }, cirque: { cible: [8.6, .6, 7.4], dist: 12, az: 0, el: 27 },
  pompei: { cible: [16.9, .8, 3.0], dist: 9, az: 0, el: 22 }, senat: { cible: [8.2, .8, 1.6], dist: 10.5, az: 0, el: 24 }, ostie: { cible: [-7.2, 1.0, 7.8], dist: 12, az: 0, el: 22 }, egout: { cible: [.9, .4, 9.0], dist: 12, az: 0, el: 22 }, capitole: { cible: [-15.3, 1.3, 7.8], dist: 11.5, az: 0, el: 14 }, mur: { cible: [17.0, -2.3, 12.9], dist: 11, az: -8, el: 14 }
};
