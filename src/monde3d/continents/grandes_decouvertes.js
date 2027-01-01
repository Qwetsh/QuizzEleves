/* GRANDES DÉCOUVERTES : LA CARTE DU MONDE SE DESSINE TOUTE SEULE. À gauche, un parchemin plein de monstres où une plume géante trace la côte d'Amérique ; au milieu, une nao à croix rouges sur une vraie mer ; à droite, un globe complet dont la « Victoria » fait le tour. Un fichier par lieu dans grandes_decouvertes/. */
import { creerIle, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe } from './grandes_decouvertes/base.js';
import * as P from './grandes_decouvertes/plan.js';
import { mer } from './grandes_decouvertes/mer.js';
import * as LI from './grandes_decouvertes/lisbonne.js';
import * as EP from './grandes_decouvertes/epices.js';
import { nao } from './grandes_decouvertes/nao.js';
import * as CA from './grandes_decouvertes/cap.js';
import * as GL from './grandes_decouvertes/globe.js';
import * as FE from './grandes_decouvertes/feuille.js';
import * as EC from './grandes_decouvertes/ecole.js';
import * as RH from './grandes_decouvertes/rhino.js';
import * as TA from './grandes_decouvertes/tainos.js';
import * as CL from './grandes_decouvertes/calicut.js';
import * as BA from './grandes_decouvertes/balance.js';
import * as VL from './grandes_decouvertes/ville.js';
import * as DE from './grandes_decouvertes/detroit.js';
import * as PO from './grandes_decouvertes/porte.js';
import * as VI from './grandes_decouvertes/vie.js';
export default { id: 'grandes_decouvertes', nom: 'Grandes découvertes', couleur: '#2f62c8', async construire() {
  await respire(); const ile = await creerIle({ graine: 74, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#7fab45', herbe2: '#b4bf58', foret: '#4f8a3e', terre: '#cf9a62', roche: '#cfa67c', roche2: '#5a4a78', sable: '#f0d8a0', neige: '#eef5fd', dalle: '#e6d2aa', pave: '#dcb67e', mousse: '#82a14c', cristal: '#5a8cf0' } });
  const G = ile.groupe, H = ile.hauteur, libre0 = ile.libre; ile.libre = (x, z, r = .5) => P.rive(x, z) > .35 + r * .5 && libre0(x, z, r); VI.reserves(ile); FE.mesurer(ile);
  const k = new Kit(74); k.eclat = 1.35; const fins = sansOmbre(k), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } };
  await mer(ile);
  await lieu(P.BELEM, LI.tour); pose(LI.flotte(G, P.BELEM[0] - .75, P.BELEM[2] + 6.4, P.BELEM[1] - .5)); await lieu(P.ADIEUX, LI.rive, LI.adieux); await lieu(P.EPICES, EP.maison, EP.odeurs, EP.marchands);
  await respire(); { const n = nao(); n.groupe.position.set(P.NAO[0], P.NAO[2], P.NAO[1]); n.groupe.rotation.y = P.NAO[3]; pose(n); }
  await lieu(P.CAP, CA.cap, CA.tempete); await lieu(P.GLOBE, GL.pied, GL.pigafetta); await respire(); { const g = GL.boule(G); g.groupe.position.add({ x: P.GLOBE[0], y: P.GLOBE[2], z: P.GLOBE[1] }); pose(g); }
  await respire(); FE.feuille(k, ile); await respire(); pose(FE.plume(G, ile)); await respire(); pose(FE.monstres(G, ile));
  await lieu(P.ECOLE, EC.table, EC.maitres); await lieu(P.RHINO, RH.atelier, RH.scenette); await lieu(P.TAINOS, TA.village, TA.plage); await respire(); pose(TA.baie(G));
  await lieu(P.CALICUT, CL.palais, CL.cour); await lieu(P.BALANCE, BA.pied, BA.pesee); await lieu(P.VILLE, q => q.dans(0, 0, 0, 0, .86, () => { VL.pyramide(q); VL.copal(q, G); VL.codex(q); }), q => { q.pousse(0, 0, 0, 0, .86); const r = VL.peintres(q); q.tire(); return r; });
  const hD = (x, z) => H(P.DETROIT[0] + x, P.DETROIT[1] + z); await lieu(P.DETROIT, q => { DE.glaces(q); DE.socles(q); DE.rive(q, (x, z) => hD(x, z) - P.DETROIT[2]); }, DE.victoria((x, z) => hD(x, z) - P.DETROIT[2])); pose(DE.flammes(hD)); await lieu(P.PORTE, PO.mur, PO.souvenir);
  await respire(); VI.route(k); pose(VI.ciel());
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await VI.verdure(ile); await respire(); fleurs(ile, { n: 180, couleurs: ['#ff5f4a', '#ffd23a', '#ffffff', '#5a8cf0'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 24, s: [.1, .24], graine: 7 });
  await gazon(ile, { n: 3200, h: .23 });
  aura(ile, this.couleur); const d = debris(ile, { n: 5 });
  await respire(); troupe(G); const maj = t => { d(t); for (const f of vifs) f(t); }; maj(0);
  return { ile, groupe: G, maj, vues: VUES };
} };
const VUES = {
  lisbonne: { cible: [-13.2, 2.2, -4.0], dist: 15, az: -9, el: 15 }, nao: { cible: [-2.4, 3.2, -7.2], dist: 16, az: 0, el: 12 }, cap: { cible: [7.5, 3.1, -7.4], dist: 14.5, az: -4, el: 13 }, globe: { cible: [15.9, 3.1, -6.0], dist: 15, az: 0, el: 13 }, rhino: { cible: [-17.5, 1.1, 3.7], dist: 8.2, az: -10, el: 16 },
  carte: { cible: [-10.0, .8, 6.9], dist: 14, az: 0, el: 30 }, plage: { cible: [.9, .6, 7.9], dist: 12, az: -6, el: 20 }, calicut: { cible: [6.0, .8, 2.3], dist: 9.5, az: -15, el: 15 }, echange: { cible: [15.2, 1.4, 3.8], dist: 12, az: -3, el: 18 }, detroit: { cible: [11.6, .4, 8.4], dist: 12.5, az: 0, el: 21 }
};
