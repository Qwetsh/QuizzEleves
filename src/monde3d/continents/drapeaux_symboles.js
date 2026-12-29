/* DRAPEAUX ET SYMBOLES : le port des pavillons et la citadelle des blasons. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { Kit, ici, sansOmbre } from './drapeaux_symboles/base.js';
import { COLLINE, ATELIER, CITADELLE, PLACE, TOURNOI, LUNE, LAC, RUISSEAU, PLATS, relief, sol } from './drapeaux_symboles/plan.js';
import { Etoffes } from './drapeaux_symboles/etoffe.js';
import { terrasses, hampes, grandMat, grandPavillon, SOMMET } from './drapeaux_symboles/colline.js';
import { courtines, toursBasses, toursHautes, cimiers, cimiers2, donjon, visiere } from './drapeaux_symboles/citadelle.js';
import { maison, bobine, grandeToile, porteurs, couturiere, teinture, etendoir } from './drapeaux_symboles/atelier.js';
import { quai, phare, faisceau, lessive, telegraphe, bras, matelote, navire, pavois, pirate, minuscule, flotter, capitaine, canard, officier, naufrage, fatras, PHARE, TELEGRAPHE } from './drapeaux_symboles/port.js';
import { lice, jouteurs, tribune, arbitre, heraut, ratelier } from './drapeaux_symboles/tournoi.js';
import { rose, balance, fleau, batons, socle, colombe, panneaux, coureur, decorOeuf, oeufSoleil } from './drapeaux_symboles/place.js';
import { socleLion, lion, essayage, lune, tringle, astronaute, defileFourmis, chevalierLicorne, vaincu, tentes, messagers, hisseurs, gardien } from './drapeaux_symboles/gags.js';
import { arbres, lampes, reserves } from './drapeaux_symboles/vie.js';
import { respire } from '../socle/respire.js';
const VUES = {
  colline: { cible: [-13, 4.7, -6], dist: 21, az: -6, el: 14 }, atelier: { cible: [1.4, 2.4, -5.8], dist: 14, az: 0, el: 17 }, citadelle: { cible: [12.6, 4.4, -7], dist: 17, az: 6, el: 14 }, lune: { cible: [-5.3, 7.7, -9.3], dist: 6.5, az: 8, el: 8 },
  port: { cible: [-7, 1, 6.8], dist: 14, az: 0, el: 26 }, naufrage: { cible: [-10.8, 1.6, 8.3], dist: 8, az: 6, el: 16 }, pirate: { cible: [-5, 1.5, 7.4], dist: 6, az: 4, el: 15 }, lion: { cible: [-16.6, 1.3, 6.4], dist: 7, az: -10, el: 15 },
  place: { cible: [4, 1.1, 7.8], dist: 11.5, az: 0, el: 30 }, soleil: { cible: [4, 1, 11.2], dist: 5.5, az: 6, el: 14 }, tournoi: { cible: [14, 1, 3.4], dist: 12, az: 0, el: 20 }, messagers: { cible: [13, 1, 8.4], dist: 9, az: 4, el: 24 }, taureau: { cible: [-2.8, .9, 12], dist: 5.5, az: 0, el: 15 }
};
export default { id: 'drapeaux_symboles', nom: 'Drapeaux et symboles', couleur: '#3aa0ff', async construire() {
  await respire(); const ile = await creerIle({ graine: 61, bosses: 0, amplitude: 2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#5b9a3c', herbe2: '#9dbb4a', foret: '#4a6a3a', terre: '#a5805a', roche: '#b7b2ae', roche2: '#5f7298', sable: '#ecd49c', dalle: '#dccfb6', pave: '#d9c49a', mousse: '#6da048', cristal: '#3aa0ff' }, rivieres: [{ pts: RUISSEAU, largeur: 1.5, creux: .5 }], lacs: [LAC] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(61); k.eclat = 1.35; await respire(); const fins = sansOmbre(k), V = new Etoffes(), vifs = [], pose = r => { G.add(r.groupe); vifs.push(r.maj); };
  await respire(); await terrasses(k);
  await respire(); hampes(k, V, H, 0);
  await respire(); hampes(k, V, H, 1);
  await respire(); hampes(k, V, H, 2);
  await respire(); hampes(k, V, H, 3);
  await respire(); hampes(k, V, H, 4);
  await respire(); k.dans(COLLINE[0], SOMMET, COLLINE[1], 0, 1, grandMat);
  await respire(); const pavillon = grandPavillon(new Kit(5)), hune = new Kit(1).groupe(); await respire(); hune.position.set(COLLINE[0], SOMMET, COLLINE[1]); hune.add(pavillon.groupe); G.add(hune); vifs.push(pavillon.maj);
  /* --- la citadelle des blasons --- */
  await respire(); ici(k, CITADELLE, courtines);
  await respire(); ici(k, CITADELLE, q => toursBasses(q, V));
  await respire(); ici(k, CITADELLE, q => toursHautes(q, V));
  await respire(); ici(k, CITADELLE, cimiers);
  await respire(); ici(k, CITADELLE, cimiers2);
  await respire(); ici(k, CITADELLE, donjon);
  await respire(); ici(k, CITADELLE, q => pose(visiere(q)));
  /* --- l'atelier des tisserandes --- */
  await respire(); ici(k, ATELIER, maison);
  await respire(); ici(k, ATELIER, bobine);
  await respire(); ici(k, ATELIER, q => grandeToile(q, V));
  await respire(); ici(k, ATELIER, porteurs);
  await respire(); ici(k, ATELIER, couturiere);
  await respire(); ici(k, ATELIER, teinture);
  await respire(); ici(k, ATELIER, q => etendoir(q, V));
  /* --- le port aux signaux --- */
  await respire(); await quai(k, H);
  await respire(); ici(k, PHARE, phare);
  await respire(); ici(k, PHARE, q => pose(faisceau(q)));
  await respire(); ici(k, PHARE, q => lessive(q, V));
  await respire(); ici(k, TELEGRAPHE, telegraphe);
  await respire(); ici(k, TELEGRAPHE, q => pose(bras(q)));
  await respire(); pose(matelote(k));
  await respire(); const bleu = navire(k), rouge = pirate(k), voilesB = new Etoffes(), voilesR = new Etoffes(), kv = new Kit(2); await respire(); await pavois(kv, voilesB); await respire(); minuscule(kv, voilesR); await respire(); bleu.g.add(voilesB.maille(), kv.groupe({ ombre: false })); rouge.g.add(voilesR.maille()); G.add(bleu.g, rouge.g); await respire(); vifs.push(t => { flotter(bleu.g, t, 0); flotter(rouge.g, t, 2, 1.3); });
  await respire(); await capitaine(k);
  await respire(); pose(canard(k));
  await respire(); await officier(k, H);
  await respire(); naufrage(k, V);
  await respire(); await fatras(k, H);
  /* --- le tournoi --- */
  await respire(); ici(k, TOURNOI, q => lice(q, V));
  await respire(); ici(k, TOURNOI, q => pose(jouteurs(q)));
  await respire(); ici(k, TOURNOI, tribune);
  await respire(); ici(k, TOURNOI, arbitre);
  await respire(); ici(k, TOURNOI, heraut);
  await respire(); ici(k, TOURNOI, ratelier);
  /* --- la place des symboles --- */
  await respire(); ici(k, PLACE, rose);
  await respire(); ici(k, PLACE, balance);
  await respire(); ici(k, PLACE, q => pose(fleau(q)));
  await respire(); ici(k, PLACE, batons);
  await respire(); ici(k, PLACE, socle);
  await respire(); ici(k, PLACE, q => pose(colombe(q)));
  await respire(); ici(k, PLACE, panneaux);
  await respire(); ici(k, PLACE, q => pose(coureur(q)));
  await respire(); ici(k, PLACE, decorOeuf);
  await respire(); ici(k, PLACE, q => pose(oeufSoleil(q)));
  /* --- petites scènes --- */
  await respire(); await socleLion(k, H);
  await respire(); pose(lion(k, H));
  await respire(); await essayage(k, H);
  await respire(); ici(k, LUNE, lune);
  await respire(); ici(k, LUNE, q => tringle(q, V));
  await respire(); ici(k, LUNE, q => pose(astronaute(q)));
  await respire(); await defileFourmis(k, H, V);
  await respire(); await chevalierLicorne(k, H);
  await respire(); await vaincu(k, H, V);
  await respire(); await tentes(k, H, V);
  await respire(); messagers(k, H);
  await respire(); ici(k, [COLLINE[0], COLLINE[1], SOMMET, 0], hisseurs);
  await respire(); ici(k, CITADELLE, gardien);
  await respire(); await lampes(k, H);
  await respire(); await arbres(ile);
  await respire(); await reserves(ile);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), V.maille(), V.ombres());
  await gazon(ile, { n: 9000, h: .25 });
  await respire(); fleurs(ile, { n: 320, couleurs: ['#ffffff', '#ffd24a', '#5fc0e8', '#e8628a'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 40, s: [.1, .32], graine: 7 });
  await respire(); eaux(ile, { couleur: '#2f9fd4', fond: '#114f92', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
