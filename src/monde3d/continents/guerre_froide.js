/* GUERRE FROIDE : UN MONDE COUPÉ EN DEUX, ET UNE SEULE LUNE. Un mur peint partage l'île en biais : d'un côté l'herbe, le bleu, les néons et les voitures à ailerons ; de l'autre la neige, le gris, le rouge et les bulbes dorés. Deux fusées se font face, deux messieurs se crient dans le même téléphone rouge, et au bout de la route, en 1989, le mur est en morceaux et quelqu'un joue du violoncelle. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, ici, sansOmbre, troupe, ancre } from './guerre_froide/base.js';
import * as P from './guerre_froide/plan.js';
import * as LU from './guerre_froide/lune.js';
import * as SA from './guerre_froide/saturne.js';
import * as MU from './guerre_froide/mur.js';
import * as BL from './guerre_froide/ballon.js';
import * as BU from './guerre_froide/bureaux.js';
import * as RO from './guerre_froide/rouge.js';
import * as VO from './guerre_froide/vostok.js';
import * as AB from './guerre_froide/abri.js';
import * as PA from './guerre_froide/pont.js';
import * as EC from './guerre_froide/echecs.js';
import * as FE from './guerre_froide/fete.js';
import * as CU from './guerre_froide/cuba.js';
import * as ES from './guerre_froide/espions.js';
import * as TI from './guerre_froide/corde.js';
import * as TE from './guerre_froide/tele.js';
import * as VI from './guerre_froide/vie.js';
export default { id: 'guerre_froide', nom: 'Guerre froide', couleur: '#3f7fe8', async construire() {
  await respire(); const ile = await creerIle({ graine: 61, bosses: 0, amplitude: P.AMPLITUDE, ondes: P.ONDES, profondeur: 11, lianes: .6, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.LAC], palette: { herbe: '#5fae3a', herbe2: '#9ccc4a', foret: '#4a9440', terre: '#b98a5c', roche: '#8f93ac', roche2: '#565a7c', sable: '#e2cfa0', neige: '#eef2fc', dalle: '#c3c6d2', pave: '#b4b6c6', mousse: '#6fa84a', cristal: '#ff3f48' } });
  await VI.reserves(ile);
  const G = ile.groupe, H = ile.hauteur, k = new Kit(61); k.eclat = 1.35; k.varie = .035; const fins = sansOmbre(k); fins.varie = .03; const vifs = [], pose = r => { if (r.groupe !== G && r.groupe.parent !== G) G.add(r.groupe); vifs.push(r.maj); }, lieu = async (p, fixe, ...anime) => { await respire(); if (fixe) ici(k, p, fixe); for (const f of anime) { await respire(); ici(k, p, q => pose(f(q))); } }, echelle = (s, f) => q => { q.pousse(0, 0, 0, 0, s); const r = f(q); q.tire(); return r; }, pt = (x, z, ry = 0, dy = 0) => [x, z, H(x, z) + dy, ry];
  await lieu([P.LUNE[0], P.LUNE[2], P.LUNE[1], 0], LU.lune, LU.marcheur, LU.marmite, q => LU.orbites(ancre(q)));
  await lieu(P.SATURNE, q => { SA.saturne(q); SA.vapeurs(q, G); }, SA.bras, SA.equipage); await lieu(P.CINE, SA.voitures, SA.service); await lieu(P.ENSEIGNE, SA.enseigne, SA.neons);
  await respire(); MU.mur(k, ile, P.MUR, { motifs: [[1, .1, 'tete', '#ffd23a', '#f4403f', 1.06], [1, .27, 'tete', '#ff8ab8', '#8a5fe0', 1.06], [1, .45, 'arc'], [1, .66, 'tete', '#7ac943', '#ff5fa2', 1.06], [1, .84, 'soleil'], [2, .5, 'coeur', '#f4403f'], [0, .9, 'fleur', '#ff8a2a'], [0, .78, 'tete', '#4aa8ff', '#ff8a2a', 1.06]] });
  await respire(); MU.mur(k, ile, P.MUR2, { motifs: [[0, .3, 'fleur', '#ff5fa2'], [0, .7, 'coeur', '#ffffff'], [1, .09, 'tete', '#4aa8ff', '#ffd23a', 1.06], [1, .24, 'tete', '#ff8a2a', '#2cc0bd', 1.06], [1, .45, 'colombe'], [1, .67, 'coeur', '#f4403f'], [1, .88, 'nez']] });
  await respire(); MU.mur(k, ile, P.RUINE, { garder: i => [3, 4, 8, 9].includes(i) });
  await lieu(P.POSTE, MU.poste, MU.barrieres, MU.gardes); await lieu(P.BERLIN, MU.berlin); await lieu(pt(-5.3, -6.5), MU.mirador, MU.guetteur); pose(BL.ballon(G));
  await lieu(P.BUREAU_O, q => BU.bureau(q, 0), q => BU.patron(q, 0)); await lieu(P.BUREAU_E, q => BU.bureau(q, 1), q => BU.patron(q, 1)); await lieu(P.TELEPHONE, BU.socle, BU.appareil);
  await respire(); BU.cordon(k, [P.TELEPHONE[0] - .7, 1.95, P.TELEPHONE[1] + .5], [P.BUREAU_O[0] + .55, .84, P.BUREAU_O[1] + .35], .25, 20); BU.cordon(k, [P.TELEPHONE[0] + .85, 1.95, P.TELEPHONE[1] + .3], [P.BUREAU_E[0] - .6, .84, P.BUREAU_E[1] + .5], .3, 24);
  await lieu(P.ROUGE, RO.cathedrale); await lieu([4.5, -8.4, P.ROUGE[2], .1], RO.kremlin, RO.aiguilles); await lieu([0, -9.3, .14, 0], q => { RO.rempart(q, 5.1, 6.7, 0); RO.rempart(q, 10.3, 12.3, 0); }); await lieu(P.PARADE, null, RO.parade); await lieu([4.98, -5.35, .14, .1], null, RO.poupees); await lieu(P.CESSNA, RO.avion, RO.atterri);
  await lieu(P.VOSTOK, q => { VO.pas2tir(q); VO.givre(q, G); }, VO.petales, VO.heros);
  await lieu(P.ABRI, q => { AB.abri(q); AB.fumet(q, G); }, AB.famille); await lieu(P.PONT, PA.quartier, PA.ravitaillement, PA.enfants); await lieu(P.ECHECS, EC.echiquier, EC.partie);
  const mi = [4.7, 4.9, .12, -Math.atan2(.6, 5.4)]; await lieu(mi, FE.decor, FE.surLeMur, FE.auPied); await lieu([4.5, 6.75, .12, .05], echelle(1.22, FE.chaise), echelle(1.22, FE.rostro)); await respire(); FE.fouillis(k, ile); pose(FE.passage(G, ile));
  const petit = f => echelle(.88, f); await lieu([P.CUBA[0] + 1.25, P.CUBA[1] - .3, 0, 0], petit(CU.ilot), petit(CU.bras)); await lieu([P.CUBA[0] - 1.75, P.CUBA[1] + .75, .0, .1], null, petit(CU.sousmarin));
  await lieu(P.CORDE, TI.boue, TI.corde); await lieu(P.JUKE, TI.jukebox, TI.danse); await lieu(P.TELE, TE.poste, TE.famille); await lieu(P.BONHOMME, TE.bonhomme);
  await lieu(P.ESPIONS, ES.banc, ES.filature); await lieu(P.PINGPONG, ES.table, ES.echange); pose(VI.oies());
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await VI.verdure(ile); await respire(); const O = (x, z) => P.est(x, z) < -.4; fleurs(ile, { n: 240, zone: (x, z) => O(x, z) ? .9 : 0, couleurs: ['#ff4f5a', '#ffd23a', '#ffffff', '#4aa8ff', '#ff8ab8'], graine: 6, s: [.5, .85] }); cailloux(ile, { n: 22, s: [.1, .24], graine: 7 });
  await gazon(ile, { n: 3600, h: .22, zone: (x, z) => O(x, z) ? 1 : 0 });
  await respire(); eaux(ile, { couleur: '#2a9ccc', fond: '#14548a', berges: false });
  aura(ile, this.couleur); const d = debris(ile, { n: 8 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  mur: { cible: [-.6, 1.8, -3.2], dist: 14.5, az: 0, el: 20 }, lune: { cible: [1.6, 9.4, -8.0], dist: 11, az: 0, el: 10 }, saturne: { cible: [-12.6, 4.5, -5.6], dist: 18.5, az: 0, el: 12 }, place_rouge: { cible: [8.0, 2.1, -6.2], dist: 13.5, az: 0, el: 16 }, vostok: { cible: [15.6, 3.5, -5.6], dist: 16, az: 0, el: 13 },
  abri: { cible: [-16.2, 1.2, 6.6], dist: 9, az: 0, el: 14 }, pont_aerien: { cible: [-9.6, 2.0, 6.6], dist: 11.5, az: -4, el: 19 }, echecs: { cible: [-1.0, .8, 8.9], dist: 14, az: 0, el: 30 }, novembre_89: { cible: [5.2, 1.3, 6.0], dist: 10.5, az: 0, el: 18 }, cuba: { cible: [12.4, .9, 5.4], dist: 12, az: 0, el: 25 }
};
