/* TENNIS ET RAQUETTES : le village du tournoi. Au fond, le grand court de terre battue et sa raquette géante, la halle du tennis de table, la montagne de balles et sa machine folle, le club aux trophées de fer-blanc ;
   devant, le vieux jeu à deux barres, le gazon et ses fraises, le match commencé il y a trois jours, le quartier des autres raquettes, la cuisine et le mur. Tous les échanges sont de vraies trajectoires (tennis_raquettes/echange.js) : la balle passe le filet, rebondit dans le terrain, la raquette est là. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { Kit, ici, sansOmbre, troupe } from './tennis_raquettes/base.js';
import * as P from './tennis_raquettes/plan.js';
import { GRAND, GAZON, BAD, SQUASH, PADEL } from './tennis_raquettes/matchs.js';
import * as C from './tennis_raquettes/grand.js';
import * as M from './tennis_raquettes/montagne.js';
import * as T from './tennis_raquettes/halle.js';
import * as V from './tennis_raquettes/gazon.js';
import * as Q from './tennis_raquettes/quartier.js';
import * as U from './tennis_raquettes/club.js';
import * as B from './tennis_raquettes/betes.js';
import * as S from './tennis_raquettes/gags.js';
import * as D from './tennis_raquettes/devant.js';
import { arbres, buissons, lampes, taillis, lisiere } from './tennis_raquettes/vie.js';
import { respire } from '../socle/respire.js';
export default { id: 'tennis_raquettes', nom: 'Tennis et raquettes', couleur: '#c8e62e', async construire() {
  await respire(); const ile = await creerIle({ graine: 47, bosses: 0, amplitude: -2.1, profondeur: 11.5, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#5f9e3c', herbe2: '#9cc04a', foret: '#4c8a38', terre: '#c9743c', roche: '#e8dcc8', roche2: '#a89a9c', sable: '#e2c58a', dalle: '#e2c9a0', pave: '#d9a066' }, rivieres: [{ pts: P.RUISSEAU, largeur: .8, creux: .36 }], lacs: [P.SOURCE] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(29); k.eclat = 1.35; await respire(); const fins = sansOmbre(k), vifs = [], pose = r => { G.add(r.groupe); vifs.push(r.maj); };
  await respire(); const EG = GRAND.faire(), EH = GAZON.faire(), EB = BAD.faire(), ES = SQUASH.faire(), EP = PADEL.faire();
  await respire(); await reserves(ile);
  /* --- le grand court --- */
  await respire(); ici(k, P.GRAND, C.aire);
  await respire(); ici(k, P.GRAND, C.gradins);
  await respire(); ici(k, P.GRAND, C.facade);
  await respire(); ici(k, P.GRAND, C.fleuri);
  await respire(); ici(k, P.GRAND, C.tableau);
  await respire(); ici(k, P.GRAND, C.drapeaux);
  await respire(); ici(k, P.GRAND, C.geante);
  await respire(); ici(k, P.GRAND, C.cordage);
  await respire(); ici(k, P.GRAND, C.nacelle);
  await respire(); ici(k, P.GRAND, C.distraite);
  await respire(); ici(k, P.GRAND, C.pied);
  await respire(); ici(k, P.GRAND, C.officiels);
  await respire(); ici(k, P.GRAND, q => pose(C.public_(q, EG)));
  await respire(); ici(k, P.GRAND, q => pose(C.echangeGrand(q, EG)));
  await respire(); ici(k, P.GRAND, q => pose(C.arbitre(q, EG)));
  await respire(); ici(k, [P.GRAND[0] - 1.05, P.GRAND[1] - 2.25, .22, .15], q => pose(B.labrador(q, EG, [-1.05, -2.25])));
  /* --- le club --- */
  await respire(); ici(k, P.CLUB, U.pavillon);
  await respire(); ici(k, P.CLUB, U.toit);
  await respire(); ici(k, P.CLUB, U.trophees);
  await respire(); ici(k, P.CLUB, U.vainqueur);
  await respire(); ici(k, P.CLUB, q => pose(U.aiguilles(q)));
  await respire(); ici(k, P.CORDEUR, U.echoppe);
  await respire(); ici(k, P.CORDEUR, U.metier);
  await respire(); ici(k, P.CORDEUR, q => pose(U.tisseuse(q)));
  /* --- la halle du tennis de table --- */
  await respire(); ici(k, P.HALLE, T.sol);
  await respire(); ici(k, P.HALLE, T.tables);
  await respire(); ici(k, P.HALLE, T.charpente);
  await respire(); ici(k, P.HALLE, T.toile);
  await respire(); ici(k, P.HALLE, T.enseigne);
  await respire(); ici(k, P.HALLE, T.bords);
  await respire(); ici(k, P.HALLE, q => pose(T.gauche(q)));
  await respire(); ici(k, P.HALLE, q => pose(T.droite(q)));
  await respire(); ici(k, P.HALLE, q => pose(T.robot(q)));
  /* --- la montagne de balles --- */
  await respire(); ici(k, P.MONTAGNE, M.coeur);
  await respire(); ici(k, P.MONTAGNE, q => G.add(M.tas(q)));
  await respire(); ici(k, P.MONTAGNE, M.cordee);
  await respire(); ici(k, P.MONTAGNE, M.enseveli);
  await respire(); ici(k, P.MONTAGNE, M.technicien);
  await respire(); ici(k, P.MONTAGNE, M.ramasse);
  await respire(); ici(k, P.MONTAGNE, q => pose(M.machine(q)));
  await respire(); ici(k, P.MONTAGNE, q => pose(M.luge(q)));
  /* --- le gazon et ses fraises --- */
  await respire(); ici(k, P.GAZON, V.pelouse);
  await respire(); ici(k, P.GAZON, V.haies);
  await respire(); ici(k, P.GAZON, V.abri);
  await respire(); ici(k, P.GAZON, q => pose(V.invites(q, EH)));
  await respire(); ici(k, P.GAZON, q => pose(V.joueurs(q, EH)));
  await respire(); ici(k, P.GAZON, q => pose(V.chat(q, EH)));
  await respire(); ici(k, P.GAZON, q => pose(V.nuage(q)));
  await respire(); ici(k, P.FRAISES, V.kiosque);
  await respire(); ici(k, P.FRAISES, V.gourmands);
  await respire(); ici(k, P.VERS, q => pose(V.vers(q)));
  /* --- les autres raquettes --- */
  await respire(); ici(k, P.BAD, Q.badminton);
  await respire(); ici(k, P.BAD, q => pose(Q.plumistes(q, EB)));
  await respire(); ici(k, P.SQUASH, Q.cage);
  await respire(); ici(k, P.SQUASH, Q.colle);
  await respire(); ici(k, P.SQUASH, q => pose(Q.cogneurs(q, ES)));
  await respire(); ici(k, P.PADEL, Q.padel);
  await respire(); ici(k, P.PADEL, q => pose(Q.padelistes(q, EP)));
  await respire(); ici(k, P.BLEU, Q.bleu);
  await respire(); ici(k, P.BLEU, Q.eternels);
  await respire(); ici(k, [P.BLEU[0], P.BLEU[1] + 1.95, .1], Q.bouteilles);
  await respire(); ici(k, P.TOURNANTE, q => pose(Q.tournante(q)));
  /* --- les petites scènes --- */
  await respire(); ici(k, P.ECRAN, U.poste);
  await respire(); ici(k, P.ECRAN, q => pose(U.ecran(q)));
  await respire(); ici(k, P.ECRAN, q => pose(U.papis(q)));
  await respire(); ici(k, P.FILE, S.campement);
  await respire(); ici(k, P.FILE, q => pose(S.moustique(q)));
  await respire(); ici(k, P.CREPE, q => pose(S.crepe(q)));
  await respire(); ici(k, P.PSY, S.clinique);
  await respire(); ici(k, P.LOUPE, S.trace);
  await respire(); ici(k, P.LOUPE, q => pose(S.fantome(q)));
  await respire(); ici(k, P.LOB, S.socleLob);
  await respire(); ici(k, P.LOB, q => pose(S.lob(q)));
  await respire(); ici(k, P.MUR, S.mur);
  await respire(); ici(k, P.MUR, q => pose(S.acharne(q)));
  await respire(); ici(k, P.CUISINE, S.cuisine);
  await respire(); ici(k, P.CUISINE, S.temoins);
  await respire(); ici(k, P.CUISINE, q => pose(S.famille(q)));
  await respire(); ici(k, P.NID, q => pose(B.couveuse(q)));
  await respire(); ici(k, P.CIMETIERE, D.cimetiere);
  await respire(); ici(k, P.CABANE, D.cabane);
  await respire(); ici(k, P.TAUPES, q => pose(D.taupes(q)));
  await respire(); pose(D.herissons(k, H));
  /* --- la verdure --- */
  await respire(); lampes(k, H, P.zRoute);
  await respire(); await buissons(k, H);
  await respire(); await taillis(k, H);
  await respire(); await lisiere(k, H, ile.libre);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await respire(); arbres(ile);
  await respire(); fleurs(ile, { n: 300, couleurs: ['#ffffff', '#fff27a', '#ffffff', '#ffb35a'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 30, s: [.1, .28], graine: 7 });
  await gazon(ile, { n: 8000, h: .25 });
  await respire(); eaux(ile, { couleur: '#3f9fc8', fond: '#1a4f88', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  grand: { cible: [-4.6, 2.1, -6.6], dist: 15, az: 0, el: 20 }, club: { cible: [-15.8, 1.7, -5.2], dist: 11, az: 4, el: 14 }, halle: { cible: [7.7, 1.2, -7.2], dist: 11.5, az: 0, el: 22 }, montagne: { cible: [16, 3.4, -5.2], dist: 14.5, az: 0, el: 13 },
  ecran: { cible: [-17.8, 1.3, 5.2], dist: 8.4, az: 4, el: 14 }, gazon: { cible: [-9, .6, 8.7], dist: 12, az: 0, el: 27 }, fraises: { cible: [-13.6, .7, 9.6], dist: 8, az: 0, el: 22 }, eternel: { cible: [.4, .7, 10.4], dist: 8.6, az: 0, el: 22 }, raquettes: { cible: [8, .8, 5.6], dist: 12.5, az: 0, el: 30 },
  cuisine: { cible: [17, 1, 5.4], dist: 9, az: 0, el: 20 }, dehors: { cible: [2.6, .7, .4], dist: 6, az: 0, el: 20 }, file: { cible: [-6.6, .8, -.7], dist: 8.6, az: 0, el: 18 }, cabane: { cible: [8.8, .7, 11.1], dist: 9.5, az: 0, el: 20 }
};
/* Rien ne pousse sur les terrains, les places ni les chemins */
async function reserves(ile) {
  await respire(); for (const [p, r] of [[P.CORDEUR, 1.9], [P.FRAISES, 1.8], [P.TOURNANTE, 1.9], [P.CREPE, 1.6], [P.LOUPE, 1.4], [P.VERS, 1.1], [P.CIMETIERE, 1.7], [P.CABANE, 1.3], [P.TAUPES, 1.4], [P.NID, .8], [P.LOB, 1.6]]) ile.reserver(p[0], p[1], r);
  await respire(); for (const [p, a, b] of [[P.GRAND, 7.8, 5.4], [P.HALLE, 3.8, 3.4], [P.MONTAGNE, 4.6, 4.2], [P.CLUB, 3.4, 3.2], [P.ECRAN, 2.9, 2.4], [P.GAZON, 4.6, 2.9], [P.BLEU, 3.5, 2.6], [P.BAD, 3.3, 1.9], [P.PADEL, 3.1, 1.8], [P.SQUASH, 1.6, 2.2], [P.CUISINE, 2.3, 1.8], [P.MUR, 2.2, 1.6], [P.FILE, 4.8, 1.3], [P.PSY, 2.3, 1.2]]) for (let x = -a; x <= a; x += .9) for (let z = -b; z <= b; z += .9) ile.reserver(p[0] + x, p[1] + z, .62);
  await respire(); for (const { p, l } of P.CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5 + .1);
}
