/* MONGOLS ET ASIE MÉDIÉVALE : LA ROUTE DE LA SOIE EST UNE VRAIE SOIE. Un rouleau rouge tombe d'un chameau à Samarcande, se déroule, s'envole, devient dragon et survole toute l'Asie, de la yourte roulante de Gengis Khan au grand Bouddha de Kamakura, pour aller souffler le « vent divin » sur la flotte mongole.
   Un fichier par lieu dans asie_medievale/ ; plan.js dit où tout se trouve, gens.js habille tout le monde. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges, fumee } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe, Voiles, Bassins } from './asie_medievale/base.js';
import * as P from './asie_medievale/plan.js';
import * as YO from './asie_medievale/yourte.js';
import * as AR from './asie_medievale/arbre.js';
import * as PA from './asie_medievale/palais.js';
import * as PD from './asie_medievale/poudre.js';
import * as HO from './asie_medievale/horloge.js';
import * as BO from './asie_medievale/bouddha.js';
import * as GE from './asie_medievale/genji.js';
import * as SA from './asie_medievale/samarcande.js';
import * as LU from './asie_medievale/lutte.js';
import * as PO from './asie_medievale/pont.js';
import * as GO from './asie_medievale/goryeo.js';
import * as AN from './asie_medievale/angkor.js';
import * as DE from './asie_medievale/delhi.js';
import * as JO from './asie_medievale/go.js';
import * as PL from './asie_medievale/plage.js';
import { dragon } from './asie_medievale/dragon.js';
import * as VI from './asie_medievale/vie.js';
export default { id: 'asie_medievale', nom: 'Mongols & Asie médiévale', couleur: '#d0281e', async construire() {
  await respire(); const ile = await creerIle({ graine: 61, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#7fb03c', herbe2: '#b4c654', foret: '#4f8a44', terre: '#c99a62', roche: '#b98a68', roche2: '#7a5058', sable: '#f0d08a', neige: '#eef4fc', dalle: '#e6d4b4', pave: '#d8b88a', mousse: '#7fa84a', cristal: '#ff6a4a' }, rivieres: [{ pts: P.RIVIERE, largeur: P.LRIV, creux: .8 }], lacs: [P.LAC] });
  await VI.reserves(ile);
  const G = ile.groupe, H = ile.hauteur, k = new Kit(61); k.eclat = 1.35; const fins = sansOmbre(k), roc = new Kit(62), V = new Voiles(), B = new Bassins(), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } }, au = (x, z, ry = 0) => [x, z, H(x, z), ry];
  await lieu(P.YOURTE, YO.chariot, YO.maisonnee); await lieu(au(-18.3, -1.25), YO.moutons); await lieu(P.GALOP, null, YO.galop); await lieu(P.ARBRE, AR.arbre, AR.jets, AR.convives);
  await lieu(P.PALAIS, PA.terrasse); await lieu(P.PALAIS, PA.salle); await lieu(P.PALAIS, PA.atelier, PA.billets, PA.cour); await lieu(P.POUDRE, PD.laboratoire, PD.savant, PD.feuArtifice);
  await lieu(P.HORLOGE, HO.batiment, HO.mecanique, HO.horlogers); await lieu(P.BOUDDHA, BO.statue, BO.petales, BO.pelerins); await lieu(P.GENJI, GE.pavillon, GE.romanciere);
  await lieu(P.SAMARCANDE, SA.medina); await lieu(P.CARAVANE, SA.bazar, SA.marchands, SA.rouleau); await lieu(P.LUTTE, LU.pre, LU.combat); await lieu(P.PONT, q => { PO.arche(q); PO.brouette(q); }, PO.bateau, PO.badauds); await lieu(P.GORYEO, q => GO.imprimerie(q, V), GO.typographes);
  await lieu(P.ANGKOR, q => AN.temple(q, B)); await lieu(au(9.55, 11.0, -.3), AN.racines); await lieu(au(6.9, 11.5, .1), null, AN.bains, AN.fideles);
  await lieu(P.PLAGE, PL.mur, PL.guetteurs); pose(PL.tempete()); await lieu([18.0, 5.6, -.5, 0], PL.porteMarine);
  await lieu(P.RELAIS, VI.relais, VI.courrier); await lieu(au(P.DELHI[0] + 2.8, 11.0, .1), q => q.dans(0, 0, 0, 0, .86, () => DE.minar(q))); await lieu(P.GO, JO.table, JO.joueurs); await lieu(P.DELHI, DE.echiquier, DE.partie); await lieu(au(6.35, -5.2, .5), VI.panda); await respire(); VI.pics(roc, ile); pose(dragon(G)); pose(VI.vol());
  fumee(G, -17.35, 4.0, -5.6, { couleur: '#e8dccb', taille: .9, monte: 2.2 }); fumee(G, P.POUDRE[0], 1.2, P.POUDRE[1], { couleur: '#6a6070', taille: .8, monte: 2.4 });
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), roc.groupe({ ombre: false }), V.maille(), B.maille());
  await VI.verdure(ile); await respire(); fleurs(ile, { n: 190, zone: (x, z) => z > -1 || x < -8 ? .8 : .3, couleurs: ['#e8352a', '#ffd23a', '#ffffff', '#f6a8c4'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 26, s: [.1, .24], graine: 7 });
  await gazon(ile, { n: 2500, h: .23 });
  await respire(); eaux(ile, { couleur: '#2a9ccc', fond: '#14508a', berges: false }); berges(ile, { galets: .35, roseaux: .14 });
  aura(ile, this.couleur); const d = debris(ile, { n: 7 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  yourte: { cible: [-14.0, 1.7, -4.7], dist: 14, az: -14, el: 20 }, arbre: { cible: [-7.5, 2.3, -7.2], dist: 10.5, az: 0, el: 15 }, palais: { cible: [0, 2.2, -6.0], dist: 14, az: 0, el: 16 }, horloge: { cible: [7.6, 2.3, -6.2], dist: 12, az: 0, el: 15 }, bouddha: { cible: [15.2, 2.1, -5.6], dist: 12.5, az: -10, el: 19 },
  samarcande: { cible: [-13.6, 1.2, 7.6], dist: 12.5, az: 0, el: 20 }, khutulun: { cible: [-7.4, .7, 5.4], dist: 7.8, az: 0, el: 32 }, pont: { cible: [-1.0, .9, 7.9], dist: 11, az: 0, el: 22 }, delhi: { cible: [-6.6, 1.2, 9.9], dist: 10.5, az: 0, el: 20 }, angkor: { cible: [6.0, 1.2, 8.4], dist: 12.5, az: 0, el: 22 }, vent: { cible: [14.8, 2.0, 5.0], dist: 15, az: 0, el: 18 }
};
