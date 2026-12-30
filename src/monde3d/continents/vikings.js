/* VIKINGS : LE JOUR DU DÉPART. Dans un fjord, un grand navire à voile rayée tire déjà sur son amarre, et toute l'île s'affaire autour de lui.
   Au fond : les parois enneigées et leurs cascades, le navire à quai, les séchoirs à morues, la halle en carène ouverte sur son banquet, l'église en bois debout. Devant : le chantier naval, la voilerie, une cantatrice qui s'est trompée de casque, un hnefatafl géant, le marché du comptoir, la pierre aux serpents, la forge, le navire de pierres, le bain du samedi.
   Dans le ciel, les terres de l'ouest (Islande, Groenland, Vinland) ; autour de l'île, le serpent-monde se mord la queue. Chaque lieu a son fichier dans vikings/ ; le plan commun est dans vikings/plan.js. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { Kit, ici, sansOmbre, troupe } from './vikings/base.js';
import * as P from './vikings/plan.js';
import { navire } from './vikings/navire.js';
import { serpent, peche } from './vikings/serpent.js';
import * as F from './vikings/fjord.js';
import * as Q from './vikings/quai.js';
import * as HA from './vikings/halle.js';
import * as E from './vikings/eglise.js';
import * as C from './vikings/chantier.js';
import * as TO from './vikings/toile.js';
import * as TA from './vikings/tafl.js';
import * as O from './vikings/opera.js';
import * as M from './vikings/marche.js';
import * as PI from './vikings/pierre.js';
import * as FO from './vikings/forge.js';
import * as N from './vikings/nef.js';
import * as B from './vikings/bains.js';
import * as VI from './vikings/vie.js';
import { berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
export default { id: 'vikings', nom: 'Vikings', couleur: '#38c6e0', async construire() {
  await respire(); const ile = await creerIle({ graine: 63, bosses: 0, amplitude: -2.1, profondeur: 11.5, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#5b9a45', herbe2: '#a7bd55', foret: '#7a6a8c', terre: '#a9794f', roche: '#93a0b6', roche2: '#4a5a80', sable: '#dccba4', neige: '#f4f8ff', dalle: '#b4b3b8', pave: '#c0ad8d', mousse: '#6a9a4c', cristal: '#6fe0ff' }, rivieres: [{ pts: P.SORTIE, largeur: 2.3, creux: 1.0 }], lacs: [P.LAC] });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(29); k.eclat = 1.35; const fins = sansOmbre(k), vifs = [], pose = r => { G.add(r.groupe); vifs.push(r.maj); };
  await VI.reserves(ile);
  await respire(); pose(navire(P.NAVIRE));
  await respire(); await F.parois(k, ile);
  F.chutes(G, ile); pose(F.skieur(ile)); pose(F.barque(P.BARQUE)); pose(F.ouest(G));
  await respire(); ici(k, P.QUAI, Q.quai); ici(k, P.QUAI, q => pose(Q.adieux(q)));
  await respire(); ici(k, P.SECHOIR, Q.sechoirs); ici(k, P.SECHOIR, q => pose(Q.voleur(q)));
  await respire(); ici(k, P.HALLE, HA.halle); ici(k, P.HALLE, q => pose(HA.banquet(q, G)));
  await respire(); k.dans(...EG, () => E.eglise(k)); k.dans(...EG, () => pose(E.clocher(k)));
  await respire(); ici(k, P.CHANTIER, C.chantier); ici(k, P.CHANTIER, q => pose(C.charpentiers(q, G)));
  await respire(); ici(k, P.METIER, TO.metier); ici(k, P.METIER, q => pose(TO.toiles(q))); ici(k, P.VOILERIE, q => pose(TO.couture(q)));
  await respire(); ici(k, P.OPERA, O.scene); ici(k, P.OPERA, q => pose(O.chant(q)));
  await respire(); ici(k, P.TAFL, TA.plateau); ici(k, P.TAFL, q => pose(TA.partie(q)));
  await respire(); ici(k, P.MARCHE, M.marche); ici(k, P.MARCHE, q => pose(M.balance(q)));
  await respire(); ici(k, P.PIERRE, PI.pierre); ici(k, P.PIERRE, q => pose(PI.graveur(q)));
  await respire(); ici(k, P.FORGE, FO.forge); ici(k, P.FORGE, q => pose(FO.forgeron(q, G)));
  await respire(); ici(k, P.NEF, N.nef); ici(k, P.NEF, q => pose(N.troupeau(q))); ici(k, P.PRE, N.chevaux);
  await respire(); ici(k, P.BAINS, B.bains); ici(k, P.BAINS, q => pose(B.baigneur(q, G)));
  await respire(); pose(VI.oiseaux()); VI.mats(k, G, ile);
  await respire(); const S = serpent(ile); pose(S);
  await respire(); pose(peche(k, ile, S));
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await VI.verdure(ile);
  await respire(); fleurs(ile, { n: 520, couleurs: ['#c77ad0', '#ffffff', '#ffd84a', '#a85fc4', '#ff9ab0'], graine: 6, s: [.5, .9] });
  await respire(); cailloux(ile, { n: 34, s: [.1, .28], graine: 7 });
  await gazon(ile, { n: 6000, h: .25 });
  await respire(); eaux(ile, { couleur: '#2f9fcc', fond: '#0f3f7c', berges: false }); berges(ile, { galets: 1, roseaux: .12 });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const EG = [P.EGLISE[0], P.EGLISE[2], P.EGLISE[1], P.EGLISE[3], 1.13]; // l'église, un peu plus grande que nature
const VUES = {
  navire: { cible: [-6.5, 2.6, -6.4], dist: 17, az: 0, el: 14 }, halle: { cible: [8.9, 1.6, -6.4], dist: 12, az: 0, el: 22 }, eglise: { cible: [16.4, 3.9, -5.6], dist: 15, az: 0, el: 12 }, ouest: { cible: [-15, 9.6, -17.5], dist: 15, az: 0, el: 10 }, chantier: { cible: [-14.7, .8, 6.2], dist: 11.5, az: 0, el: 24 },
  voilerie: { cible: [-7.4, .8, 7.4], dist: 11, az: 0, el: 24 }, tafl: { cible: [-1.7, .5, 8.2], dist: 8.5, az: 0, el: 32 }, marche: { cible: [4.5, .8, 3.2], dist: 10, az: 0, el: 22 }, forge: { cible: [13.6, .9, 7.2], dist: 12, az: 0, el: 22 }, serpent: { cible: [3.6, -1.2, 14.5], dist: 9, az: 0, el: 12 }
};
