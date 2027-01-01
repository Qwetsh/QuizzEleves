/* GRÈCE ANTIQUE : LA COULEUR REVIENT. On l'imagine toute blanche, elle était peinte. Une équipe de peintres en bandeau rouge remet l'île en couleurs, du Parthénon (à moitié fini) à l'œil de la trière ; un coureur traverse tout pour annoncer Marathon. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe, Bassins, pav } from './grece_antique/base.js';
import * as P from './grece_antique/plan.js';
import * as AC from './grece_antique/acropole.js';
import * as DE from './grece_antique/delphes.js';
import * as TH from './grece_antique/theatre.js';
import * as SP from './grece_antique/sparte.js';
import * as PO from './grece_antique/port.js';
import * as AG from './grece_antique/agora.js';
import * as VA from './grece_antique/potier.js';
import * as VE from './grece_antique/vendanges.js';
import * as PN from './grece_antique/pnyx.js';
import * as OL from './grece_antique/olympie.js';
import * as AR from './grece_antique/archimede.js';
import * as VI from './grece_antique/vie.js';
export default { id: 'grece_antique', nom: 'Grèce antique', couleur: '#2f8fe8', async construire() {
  await respire(); const ile = await creerIle({ graine: 61, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, lianes: .2, racines: .6, levre: .7, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#98ab48', herbe2: '#cdbf62', foret: '#74924a', terre: '#e6b47c', roche: '#ecd6b4', roche2: '#b08a72', sable: '#f8dc9a', neige: '#ffffff', dalle: '#faeed4', pave: '#ecd8ae', mousse: '#9aac54', cristal: '#3aa8ff' }, lacs: [P.LAC] });
  VI.elaguer(ile); await VI.reserves(ile);
  const G = ile.groupe, k = new Kit(61); k.eclat = 1.35; const fins = sansOmbre(k); fins.boite = (m, c, ...d) => pav(fins, c, d[0], d[1], d[2], d[3] || 0, d[4] || 0, d[5] || 0, d[6] || 0, d[7] || 0, d[8] || 0, m); const roc = new Kit(62), B = new Bassins(), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } };
  await respire(); AC.rocherSacre(k, ile, roc); await lieu(P.TEMPLE, AC.parthenon, AC.peintres); await lieu(P.ATHENA, AC.athena); pose(AC.procession(ile));
  await respire(); DE.falaises(k, ile, roc, G); await lieu(P.DELPHES, DE.tholos, DE.oracle);
  await lieu(P.THEATRE, TH.gradins, TH.feuAutel, TH.public_); await lieu(P.THEATRE, TH.grue, TH.spectacle);
  await respire(); SP.defile(k, ile, roc, G); await lieu(P.SPARTE, q => { SP.bivouac(q, B); SP.cachette(q); }, SP.phalange);
  await lieu(P.QUAI, PO.quai, PO.dockers); await respire(); pose(PO.triere()); pose(PO.barque()); await lieu(P.XERXES, PO.trone, PO.fouet);
  await lieu(P.DIOGENE, q => { AG.jarre(q); AG.chienChat(q); }, AG.diogene); await lieu(P.SOCRATE, AG.portique, AG.lecon); await lieu(P.TESSONS, AG.urne, AG.votants);
  await lieu(P.POTIER, q => { VA.atelier(q); VA.fumeeFour(q, G); }, VA.braise, VA.vase, VA.tourneur); await lieu(P.VENDANGES, VE.cuve, VE.fouleurs); await lieu(P.PNYX, PN.tribune, PN.assemblee);
  await lieu(P.STADE, q => { OL.stade(q); OL.podium(q); }, OL.course, OL.concours); await lieu(P.ARCHI, q => AR.bain(q, B), AR.levier);
  await respire(); VI.chevres(k, ile); pose(VI.cigale(ile)); pose(VI.marathon(ile)); pose(VI.baie());
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), roc.groupe({ ombre: false }), B.maille());
  await VI.verdure(ile); await respire(); fleurs(ile, { n: 110, zone: (x, z) => z > -1 ? .8 : .3, couleurs: ['#e8281c', '#ffffff', '#ffd23a', '#4a8ae0'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 18, s: [.1, .26], graine: 7 });
  await gazon(ile, { n: 1700, h: .22 });
  await respire(); eaux(ile, { couleur: '#1f9ad8', fond: '#0f4f9a', berges: false }); berges(ile, { galets: .4, roseaux: .05 });
  aura(ile, this.couleur); const d = debris(ile, { n: 8 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  parthenon: { cible: [-6.6, 4.6, -6.0], dist: 14, az: 0, el: 12 }, delphes: { cible: [-15.8, 1.7, -4.3], dist: 11.5, az: 0, el: 15 }, theatre: { cible: [6.5, 1.6, -5.8], dist: 15, az: 0, el: 24 }, thermopyles: { cible: [15.9, 1.0, -4.3], dist: 10, az: 0, el: 15 }, triere: { cible: [-10.5, 1.2, 8.0], dist: 11.5, az: 0, el: 17 },
  xerxes: { cible: [-15.7, .8, 6.3], dist: 9.5, az: 0, el: 17 }, agora: { cible: [-.9, .8, 4.1], dist: 11, az: 0, el: 22 }, potier: { cible: [1.0, 1.0, 9.6], dist: 11.5, az: 0, el: 19 }, stade: { cible: [10.6, .6, 5.6], dist: 14, az: 0, el: 27 }, archimede: { cible: [17.4, 1.1, 2.7], dist: 9, az: 0, el: 16 }
};
