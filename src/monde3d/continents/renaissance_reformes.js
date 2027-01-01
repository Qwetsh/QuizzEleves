/* RENAISSANCE & RÉFORMES : LES FEUILLES QUI S'ENVOLENT. La presse de Gutenberg tourne, le vent emporte les pages, et toute l'Europe se met à lire, à peindre, à bâtir, à débattre. Au milieu, la grande coupole rouge de Florence, encore ouverte sur deux pans, sa grue et ses bœufs ; autour, Chambord, Mona Lisa vue de face et son tableau vu de dos, le David dans sa cage, la voûte aux deux mains, la porte de Wittenberg, les saucisses de Zurich, Venise, le Camp du Drap d'or, la ronde de Copernic, le rhinocéros de Dürer, le jeu de paume et le banquet des fraises.
   Le plan est dans renaissance_reformes/plan.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { THREE, Kit, ici, sansOmbre, troupe, Voiles } from './renaissance_reformes/base.js';
import * as P from './renaissance_reformes/plan.js';
import * as FL from './renaissance_reformes/florence.js';
import * as CH from './renaissance_reformes/chambord.js';
import * as AT from './renaissance_reformes/atelier.js';
import * as DA from './renaissance_reformes/david.js';
import * as SI from './renaissance_reformes/sixtine.js';
import * as PR from './renaissance_reformes/presse.js';
import * as LU from './renaissance_reformes/luther.js';
import * as VE from './renaissance_reformes/venise.js';
import * as DR from './renaissance_reformes/drap.js';
import * as CO from './renaissance_reformes/copernic.js';
import * as DU from './renaissance_reformes/durer.js';
import * as FR from './renaissance_reformes/fraises.js';
import * as PA from './renaissance_reformes/paume.js';
import * as VI from './renaissance_reformes/vie.js';
/* Petites pièces posées bas : leur dessous, que personne ne voit d'en haut, est retiré */
function rase(g) { for (const o of g.children) { const b = o.geometry, p = b.attributes.position, n = b.attributes.normal, c = b.attributes.color, P = [], N = [], C = []; for (let i = 0; i < p.count; i += 3) { if (p.getY(i) < 1.3 && n.getY(i) + n.getY(i + 1) + n.getY(i + 2) < -2.6) continue; for (let j = i; j < i + 3; j++) { P.push(p.getX(j), p.getY(j), p.getZ(j)); N.push(n.getX(j), n.getY(j), n.getZ(j)); C.push(c.getX(j), c.getY(j), c.getZ(j)); } } for (const [nom, L] of [['position', P], ['normal', N], ['color', C]]) b.setAttribute(nom, new THREE.BufferAttribute(new Float32Array(L), 3)); } return g; }
export default { id: 'renaissance_reformes', nom: 'Renaissance & Réformes', couleur: '#e2603a', async construire() {
  await respire(); const ile = await creerIle({ graine: 77, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, lianes: .5, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#7fae45', herbe2: '#aebf5c', foret: '#4f8a46', terre: '#dca670', roche: '#dfa274', roche2: '#a8553a', sable: '#f3d690', neige: '#f6f2ea', dalle: '#f4d9b0', pave: '#dcae84', mousse: '#6f9a48', cristal: '#ff9a5a' }, rivieres: [{ pts: P.CANAL, largeur: P.LCANAL, creux: .7 }], lacs: [P.LAC] });
  await VI.reserves(ile);
  const G = ile.groupe, k = new Kit(77); k.eclat = 1.35; const fins = sansOmbre(k), V = new Voiles(), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } };
  await lieu(P.DOME, FL.coupole, FL.grue, FL.macons); await lieu([8.9, -7.0, .18, 0], FL.campanile); await lieu(P.BOEUFS, FL.treuil, FL.manege); await lieu(P.OEUF, FL.tableOeuf, FL.oeuf);
  await lieu(P.CHAMBORD, q => { CH.chateau(q); CH.cour(q); }, CH.cacheCache); await lieu(P.ATELIER, AT.loggia, AT.seance, AT.vis); pose(AT.volant());
  await lieu(P.DAVID, DA.statue, DA.chantier); await lieu(P.SIXTINE, SI.chapelle, SI.gens); await lieu(P.HANNO, null, SI.hanno, SI.arroses);
  await lieu(P.PRESSE, q => PR.maison(q, V), PR.ouvriers); await lieu(P.LUTHER, LU.eglise, LU.these); await lieu(P.SAUCISSES, LU.zurich, LU.feuGril, LU.careme, LU.preuves);
  await lieu(P.PALAIS, q => { VE.palais(q); VE.pieux(q); }, VE.gondoles, VE.carnaval); await lieu(P.PONT, VE.pont);
  await lieu(P.DRAP, q => DR.camp(q, V), DR.lutte, DR.spectateurs); await lieu(P.COPERNIC, CO.parquet, CO.ronde, CO.maitre);
  await lieu(P.DURER, DU.bete, DU.tete, DU.graveur); await lieu(P.FRAISES, q => { FR.table(q); FR.gourmand(q); }, FR.convives); await lieu(P.PAUME, PA.salle, PA.partie); await lieu(P.VIGNE, PA.vigne);
  await respire(); VI.pots(k, ile); await VI.verdure(ile, k); pose(VI.envol());
  await respire(); G.add(k.groupe(), rase(fins.groupe({ ombre: false }))); if (V.P.length) G.add(V.maille());
  await respire(); fleurs(ile, { n: 130, zone: (x, z) => z > -1 ? .8 : .3, couleurs: ['#e8352a', '#ffffff', '#ffd23a', '#e88ab0'], graine: 8, s: [.45, .8] }); cailloux(ile, { n: 22, s: [.1, .22], graine: 9 });
  await gazon(ile, { n: 2600, h: .23 });
  await respire(); eaux(ile, { couleur: '#2fa8b8', fond: '#1a6a78', berges: false }); berges(ile, { galets: .2, roseaux: .05 });
  aura(ile, this.couleur); const d = debris(ile, { n: 6 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  florence: { cible: [2.9, 4.5, -5.8], dist: 20, az: 0, el: 14 }, chambord: { cible: [-15.3, 3.1, -5.6], dist: 14, az: 4, el: 17 }, joconde: { cible: [-7.1, 1.6, -5.4], dist: 9.5, az: 2, el: 14 }, michelange: { cible: [13.5, 2.2, -3.6], dist: 14, az: 0, el: 13 },
  mayence: { cible: [-16.6, 1.1, 4.2], dist: 9.5, az: 4, el: 18 }, wittenberg: { cible: [-11.4, 1.1, 6.0], dist: 11.5, az: 2, el: 18 }, venise: { cible: [-4.5, 1.1, 6.6], dist: 12, az: 0, el: 21 }, drap: { cible: [5.7, .8, 8.7], dist: 14, az: -3, el: 24 }, copernic: { cible: [11.5, .9, 7.4], dist: 10.5, az: 0, el: 26 }, rhinoceros: { cible: [17.2, 1.0, 4.4], dist: 8.5, az: -4, el: 16 }
};
