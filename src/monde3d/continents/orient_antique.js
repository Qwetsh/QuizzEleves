/* MÉSOPOTAMIE, PERSE, INDE & CHINE : D'UN FLEUVE À L'AUTRE. L'Euphrate lapis, l'Indus turquoise et le fleuve Jaune coupent l'île ; la route les passe sur trois ponts, et chaque rive a son empire : la ziggourat et la porte bleue de Babylone, les colonnes de Persépolis, le stupa et les lions d'Ashoka, l'armée de terre cuite et la Grande Muraille. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, berges } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe, Voiles, Bassins, arcPont, legere } from './orient_antique/base.js';
import * as P from './orient_antique/plan.js';
import * as ZI from './orient_antique/ziggourat.js';
import * as PO from './orient_antique/porte.js';
import * as JA from './orient_antique/jardins.js';
import * as TA from './orient_antique/taureaux.js';
import * as LO from './orient_antique/lois.js';
import * as CU from './orient_antique/cuivre.js';
import * as PE from './orient_antique/persepolis.js';
import * as IN from './orient_antique/indus.js';
import * as CP from './orient_antique/champ.js';
import * as AS from './orient_antique/inde.js';
import * as FO from './orient_antique/fosse.js';
import * as MU from './orient_antique/muraille.js';
import * as SO from './orient_antique/soie.js';
import * as FL from './orient_antique/fleuves.js';
import * as VI from './orient_antique/vie.js';
const TEINTES = [['#1f62d8', '#123a94'], ['#1fb4b8', '#0f6478'], ['#f2b32a', '#b5701a']]; // lapis, turquoise, limon
export default { id: 'orient_antique', nom: 'Mésopotamie, Perse, Inde & Chine', couleur: '#1d4fd2', async construire() {
  await respire(); const ile = await creerIle({ graine: 67, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#8fb444', herbe2: '#c2c658', foret: '#5f9440', terre: '#d9a262', roche: '#dba065', roche2: '#9a5a44', sable: '#f4d188', neige: '#fff6e0', dalle: '#f2d9a6', pave: '#dcb680', mousse: '#8fae4c', cristal: '#3f7cff' }, rivieres: P.FLEUVES.map(pts => ({ pts, largeur: P.LF, creux: .7 })) });
  const pt = ile.route.point; ile.route.point = t => { const p = pt(t); for (const [X, L] of P.PONTS) p.y = Math.max(p.y, arcPont(p.x, X, L)); return p; }; // la route passe sur les ponts
  await VI.reserves(ile);
  const G = ile.groupe, H = ile.hauteur, k = new Kit(67).fondre({ terre: 'lisse', ecorce: 'lisse', bois: 'lisse', planches: 'lisse', tissu: 'lisse' }); k.eclat = 1.35; legere(k); const fins = legere(sansOmbre(k)), V = new Voiles(), B = new Bassins(), vifs = [], pose = r => { if (r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } };
  await lieu(P.ZIGGOURAT, q => { ZI.ziggourat(q, V); ZI.pied(q); }, ZI.vieZiggourat); await lieu(P.PORTE, q => PO.porte(q, V), PO.fete); await lieu(P.JARDINS, q => JA.jardins(q, B), q => JA.eauJardins(q, G));
  await lieu(P.TAUREAUX, q => { TA.portail(q); TA.spectateurs(q); }, TA.sculpteurs); await lieu(P.STELE, LO.stele, LO.voisins); await lieu(P.SCEAU, LO.argile, LO.rouleau); await lieu(P.CUIVRE, CU.echoppe, CU.reclamation); await lieu(P.UR, CU.plateau, CU.partie);
  await lieu(P.PERSE, q => { PE.palais(q, V); PE.gardes(q); }, PE.immortels, PE.cadeaux); await lieu(P.RELAIS, q => PE.relais(q, V), PE.courrier); await lieu(P.INDUS, q => IN.bain(q, B), IN.baigneurs);
  await lieu(P.CHAMP, CP.champ, CP.moisson); await lieu(P.STUPA, AS.stupa, AS.pelerins); await lieu([8.05, 10.8, .1, 0], q => q.dans(0, 0, 0, 0, .85, () => AS.figuier(q)), AS.moines); await lieu(P.PILIER, AS.pilier); await lieu(P.ELEPHANT, AS.roi, AS.douche); await lieu(P.EPICES, AS.epices, AS.marchande);
  await lieu(P.FOSSE, FO.fosse, FO.baille); FO.armee(ile); await lieu(P.POTIERS, FO.atelier, FO.potiers); await respire(); MU.mur(k, ile, V); await lieu(MU.sommet(ile, .93), null, MU.dameurs); pose(MU.alertes(k, ile));
  await lieu(P.SOIE, q => SO.sechoirs(q, V), SO.soyeuses, SO.feuSoie); await lieu(P.CLOCHES, q => q.dans(0, 0, 0, 0, .86, () => SO.portique(q)), q => { q.pousse(0, 0, 0, 0, .86); const r = SO.musiciens(q); q.tire(); return r; }); await lieu(P.SEISME, SO.seisme, SO.gardien);
  await respire(); FL.ponts(k); pose(FL.kouffa(k)); pose(FL.barque(k)); pose(FL.radeau(k)); VI.betail(k, ile); pose(VI.grues());
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), V.maille(), B.maille());
  await VI.verdure(ile); await respire(); fleurs(ile, { n: 140, zone: (x, z) => P.auFleuve(x, z) < 2.6 ? .9 : x > 6 ? .7 : .06, couleurs: ['#2f62e8', '#ffd23a', '#ff7fae'], graine: 6, s: [.45, .8] }); cailloux(ile, { n: 22, s: [.1, .24], graine: 7 });
  await gazon(ile, { n: 4200, h: .23 });
  await respire(); const R = ile.rivieres; R.forEach((r, i) => eaux({ ...ile, rivieres: [r], lacs: [] }, { couleur: TEINTES[i][0], fond: TEINTES[i][1], berges: false })); berges(ile, { galets: .2, roseaux: 0 });
  aura(ile, this.couleur); const d = debris(ile, { n: 4 });
  await respire(); troupe(G); G.traverse(o => { if (o.name === 'terrain') o.castShadow = false; }); // le sol reçoit les ombres sans en jeter : 58 000 triangles de moins
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  babylone: { cible: [-12.8, 3.35, -4.2], dist: 19, az: 0, el: 15 }, taureaux: { cible: [-16.2, 1.0, 6.6], dist: 9.5, az: 0, el: 18 }, lois: { cible: [-12.3, .8, 6.9], dist: 10.5, az: 0, el: 22 }, cuivre: { cible: [-8.9, .5, 6.9], dist: 9.5, az: 0, el: 24 }, persepolis: { cible: [.3, 2.5, -5.2], dist: 14, az: 0, el: 13 },
  indus: { cible: [.2, .4, 6.4], dist: 13, az: 0, el: 30 }, ashoka: { cible: [9.6, 1.7, -5.6], dist: 11.5, az: 0, el: 18 }, elephant: { cible: [9.8, .7, 5.0], dist: 10.5, az: 0, el: 22 }, fosse: { cible: [15.9, .1, 6.0], dist: 12, az: 0, el: 32 }, muraille: { cible: [17.3, 1.9, -4.6], dist: 13.5, az: 0, el: 20 }
};
