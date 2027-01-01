/* RÉVOLUTION FRANÇAISE ET NAPOLÉON : DE LA BASTILLE À SAINTE-HÉLÈNE. Un seul ruban bleu, blanc, rouge se déroule du haut de la Bastille qu'on démonte, survole l'île dans le sens de la route, passe sous l'Arc de triomphe et finit dans la main d'un homme seul, sur un rocher hors du monde. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe, Voiles, Bassins, sansDessous } from './revolution_empire/base.js';
import * as P from './revolution_empire/plan.js';
import * as BA from './revolution_empire/bastille.js';
import * as PA from './revolution_empire/paume.js';
import * as BE from './revolution_empire/bernard.js';
import * as SA from './revolution_empire/sacre.js';
import * as AR from './revolution_empire/arc.js';
import * as RU from './revolution_empire/russie.js';
import * as GR from './revolution_empire/grille.js';
import * as LI from './revolution_empire/arbre.js';
import * as ME from './revolution_empire/metre.js';
import * as BL from './revolution_empire/ballon.js';
import * as TL from './revolution_empire/toussaint.js';
import * as EG from './revolution_empire/egypte.js';
import * as AU from './revolution_empire/austerlitz.js';
import * as EX from './revolution_empire/exil.js';
import * as VA from './revolution_empire/varennes.js';
import * as TI from './revolution_empire/tilsit.js';
import * as CO from './revolution_empire/code.js';
import * as VI from './revolution_empire/vie.js';
export default { id: 'revolution_empire', nom: 'Révolution française & Napoléon', couleur: '#2f62e0', async construire() {
  await respire(); const ile = await creerIle({ graine: 89, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#7fae46', herbe2: '#a8c45a', foret: '#5a8a40', terre: '#c9a06c', roche: '#b09a92', roche2: '#6a6488', sable: '#f2d08a', neige: '#f3f7ff', dalle: '#e8dcc6', pave: '#d8c8aa', mousse: '#7aa04e', cristal: '#4a7cff' }, lacs: [P.MER, P.NIEMEN] });
  await VI.reserves(ile);
  const G = ile.groupe, H = ile.hauteur, k = new Kit(89); k.eclat = 1.35; const fins = sansOmbre(k), roc = new Kit(90), V = new Voiles(), B = new Bassins(), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { const s = p[4] || 1; await respire(); if (fixe) ici(k, p, fixe, s); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q)), s); } };
  await lieu(P.BASTILLE, q => { BA.forteresse(q); BA.pavois(q, V); }, BA.chantier, BA.septieme); await lieu(P.BASTILLE, BA.sortie); await lieu([-18.4, -1.55, H(-18.4, -1.55), .12], BA.atelier, BA.palloy);
  await lieu(P.PAUME, q => PA.salle(q, V), PA.serment); await lieu(P.PAUME, PA.deputes);
  await respire(); BE.montagne(k, ile, roc); await respire(); ici(k, [3.6, -8.2, 3.55, .25], BE.hospice); pose(BE.caravane()); await lieu(P.TABLEAU, BE.tableau, BE.david);
  await lieu(P.SACRE, SA.cathedrale); await lieu(P.SACRE, q => { SA.estrade(q); SA.cour(q); }, SA.ceremonie); await lieu(P.ARC, q => AR.arc(q, V), AR.ouvriers); await lieu(P.ARC, AR.badauds);
  await lieu([19.2, -4.95, .3, 0], q => ici(roc, [19.2, -4.95, .3, 0], r => RU.banquise(q, r))); await lieu([19.7, -5.85, .28, -.2], RU.eglise); await lieu(P.RUSSIE, null, RU.retraite, RU.neige); await respire(); RU.bouleaux(k, [[17.5, -5.3, 1.05], [18.4, -6.1, 1.2], [21.1, -4.5, .95]].map(([x, z, s]) => [x, .28, z, s])); ici(k, [18.35, -5.25, .28, -1.3], q => RU.plantigrade(q, 0, 0, 0, 0));
  await lieu(P.GRILLE, q => { GR.grille(q); GR.famille(q); }, GR.meneuses); await lieu(P.ARBRE, q => { LI.arbre(q, V); LI.buveur(q); }, LI.farandole); await lieu(P.METRE, q => { ME.etalon(q); ME.client(q); }, ME.mesure); await lieu(P.BALLON, null, BL.ascension);
  await lieu(P.TOUSSAINT, q => TL.socle(q, V), TL.general); await lieu(P.EGYPTE, q => { EG.pierre(q); EG.caravane(q); }, EG.savants); await lieu(P.AUSTERLITZ, q => { AU.soleil(q); AU.garde1805(q, V); }, AU.empereur);
  await lieu(P.VARENNES, VA.berline, VA.arrestation); await lieu([...P.CODE, .8], CO.livre, CO.lecon); await lieu(P.TILSIT, TI.rives, TI.radeau);
  await respire(); EX.elbe(k, V); pose(EX.brick(ile)); await lieu(P.HELENE, q => EX.rocherPerdu(q, V, B), EX.exile);
  await respire(); VI.ruban(k, V); VI.parterres(k, H); pose(VI.vols());
  await respire(); G.add(sansDessous(k.groupe()), sansDessous(fins.groupe({ ombre: false }), -.78), sansDessous(roc.groupe({ ombre: false }), -.6), V.maille(), B.maille());
  await VI.verdure(ile); await respire(); const chaud = (x, z) => x > 16.2 && z < -1.2 ? 0 : z > -1 ? .8 : .3; fleurs(ile, { n: 170, zone: chaud, couleurs: ['#e0303a', '#ffffff', '#3a6ae0', '#ffd23a'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 24, s: [.1, .24], graine: 7 });
  await gazon(ile, { n: 2200, h: .22, zone: (x, z) => x > 16.4 && z < -1.4 ? 0 : 1 });
  await respire(); eaux(ile, { couleur: '#2a9ad0', fond: '#145a90', berges: false }); berges(ile, { galets: .35, roseaux: .1 });
  aura(ile, this.couleur); const d = debris(ile, { n: 8 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  bastille: { cible: [-14.3, 2.2, -4.0], dist: 13.5, az: 0, el: 17 }, paume: { cible: [-5.6, 1.5, -3.6], dist: 11, az: 0, el: 17 }, bernard: { cible: [.9, 1.9, -5.2], dist: 11.5, az: 0, el: 13 }, sacre: { cible: [8.0, 2.4, -6.2], dist: 14, az: 0, el: 14 }, arc: { cible: [16.5, 2.0, -5.4], dist: 13, az: 0, el: 15 }, austerlitz: { cible: [10.0, 1.0, 4.9], dist: 10, az: -6, el: 22 },
  liberte: { cible: [-14.4, .9, 6.4], dist: 11.5, az: 0, el: 20 }, code: { cible: [14.5, .7, 8.9], dist: 7, az: 0, el: 18 }, rosette: { cible: [2.4, 1.1, 5.7], dist: 8.6, az: 0, el: 22 }, helene: { cible: [17.1, -1.1, 12.3], dist: 9.5, az: -8, el: 18 }
};
