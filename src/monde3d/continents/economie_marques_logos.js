/* ÉCONOMIE ET MARQUES : une ville marchande où l'on suit une pièce d'or, du champ au coffre. Le grand coffre déborde dans sa piscine, la bourse a des colonnes en histogramme et des montagnes russes,
   le portique charge un cargo trop plein. Le plan est dans economie_marques_logos/plan.js, un fichier par lieu à côté. Aucune marque réelle : toutes les enseignes sont inventées. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, fumee } from '../socle/index.js';
import { Kit, ici, sansOmbre } from './economie_marques_logos/base.js';
import { COFFRE, PISCINE, PARADIS, BAS, BOURSE, CORBEILLE, BASCULE, PORT, PORTIQUE, QUAI, PRE, USINE, TROC, MUSEE, NUAGE, INFLATION, FUITE, TRANCHE, OIE, MINE, RECLAME, DUCK, OFFRE, CODE, BOUTIQUES, LACS, CANAL, CHEMINS, PLATS, relief, sol } from './economie_marques_logos/plan.js';
import * as F from './economie_marques_logos/coffre.js';
import * as EP from './economie_marques_logos/epargne.js';
import * as B from './economie_marques_logos/bourse.js';
import * as P from './economie_marques_logos/port.js';
import * as U from './economie_marques_logos/usine.js';
import * as M from './economie_marques_logos/marche.js';
import * as S from './economie_marques_logos/enseignes.js';
import * as N from './economie_marques_logos/mine.js';
import * as V from './economie_marques_logos/vie.js';
import { respire } from '../socle/respire.js';
const boutiqueEn = i => { const [x, z, ry] = BOUTIQUES[i]; return [x, z, .16, ry]; };
export default { id: 'economie_marques_logos', nom: 'Économie et marques', couleur: '#e8b33a', async construire() {
  await respire(); const ile = await creerIle({ graine: 47, bosses: 0, amplitude: 2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#6f9f4a', herbe2: '#c2b54e', foret: '#4f7d44', terre: '#b98352', roche: '#b07a58', roche2: '#5b4a63', sable: '#ecd09a', dalle: '#dfa07c', cristal: '#ffce4a' }, lacs: LACS, rivieres: [{ pts: CANAL, largeur: 1.6, creux: .6 }] });
  await respire(); const G = ile.groupe, k = new Kit(29); k.eclat = 1.3; await respire(); const fins = sansOmbre(k), vifs = [], pose = r => { G.add(r.groupe); vifs.push(r.maj); };
  await respire(); await reserves(ile);
  /* --- 6. le grand coffre et sa piscine --- */
  await respire(); ici(k, COFFRE, F.corps);
  await respire(); ici(k, COFFRE, F.ferrures);
  await respire(); ici(k, COFFRE, F.tresor);
  await respire(); ici(k, COFFRE, F.avalanche);
  await respire(); ici(k, COFFRE, F.porte);
  await respire(); ici(k, COFFRE, F.toit);
  await respire(); ici(k, COFFRE, F.gardien);
  await respire(); ici(k, COFFRE, q => pose(F.plongeon(q)));
  await respire(); ici(k, COFFRE, q => pose(F.fuiteCapitaux(q)));
  await respire(); ici(k, COFFRE, q => pose(F.sourisCourt(q)));
  await respire(); ici(k, PISCINE, F.bassin);
  await respire(); ici(k, PISCINE, F.baigneurs);
  await respire(); ici(k, PARADIS, F.ilot);
  /* --- l'épargne --- */
  await respire(); ici(k, BAS, EP.basDeLaine);
  await respire(); ici(k, BAS, q => pose(EP.grandMere(q)));
  await respire(); ici(k, BAS, EP.petiteBanque);
  await respire(); ici(k, FUITE, EP.piste);
  await respire(); ici(k, FUITE, q => pose(EP.fuite(q)));
  /* --- 5. la bourse --- */
  await respire(); ici(k, BOURSE, B.socle);
  await respire(); ici(k, BOURSE, q => B.colonnes(q, 0, 4));
  await respire(); ici(k, BOURSE, q => B.colonnes(q, 4, 8));
  await respire(); ici(k, BOURSE, B.tableau);
  await respire(); ici(k, BOURSE, B.fleche);
  await respire(); ici(k, BOURSE, q => B.rails(q, 0, .5));
  await respire(); ici(k, BOURSE, q => B.rails(q, .5, 1));
  await respire(); ici(k, BOURSE, B.poteaux);
  await respire(); ici(k, BOURSE, q => pose(B.train(q)));
  await respire(); ici(k, CORBEILLE, B.corbeille);
  await respire(); ici(k, CORBEILLE, B.courtiers);
  await respire(); ici(k, CORBEILLE, B.telex);
  await respire(); ici(k, CORBEILLE, q => pose(B.conseiller(q)));
  await respire(); ici(k, BASCULE, B.pivot);
  await respire(); ici(k, BASCULE, q => pose(B.balancoire(q)));
  /* --- 3. le port --- */
  await respire(); ici(k, QUAI, P.quai);
  await respire(); ici(k, PORTIQUE, P.parc);
  await respire(); ici(k, PORTIQUE, P.portique);
  await respire(); ici(k, PORTIQUE, q => pose(P.chariot(q)));
  await respire(); ici(k, PORT, q => pose(P.cargo(q)));
  await respire(); ici(k, DUCK, P.caisseCanard);
  await respire(); ici(k, DUCK, P.gensQuai);
  await respire(); ici(k, [9.2, -4.3, .18, .1], q => pose(P.clandestine(q)));
  await respire(); ici(k, [12.6, -3.35, .18, .1], P.voyageuse);
  /* --- 1. le pré, 2. l'usine --- */
  await respire(); ici(k, PRE, U.cloture);
  await respire(); ici(k, PRE, U.troupeau);
  await respire(); ici(k, PRE, U.salon);
  await respire(); ici(k, PRE, U.coiffeur);
  await respire(); ici(k, PRE, U.brouette);
  await respire(); ici(k, USINE, U.tapis);
  await respire(); ici(k, USINE, U.filature);
  await respire(); ici(k, USINE, U.metier);
  await respire(); ici(k, USINE, U.laveuse);
  await respire(); ici(k, USINE, U.controle);
  await respire(); ici(k, USINE, U.equipe);
  await respire(); ici(k, USINE, q => pose(U.lattes(q)));
  await respire(); ici(k, USINE, q => pose(U.aiguilles(q)));
  await respire(); ici(k, USINE, q => pose(U.tambour(q)));
  await respire(); ici(k, USINE, q => pose(U.defile(q)));
  /* --- le marché et ses lois --- */
  await respire(); ici(k, TROC, M.troc);
  await respire(); ici(k, MUSEE, M.musee);
  await respire(); ici(k, NUAGE, M.client);
  await respire(); ici(k, NUAGE, q => pose(M.nuage(q)));
  await respire(); ici(k, INFLATION, M.boulangerie);
  await respire(); ici(k, INFLATION, M.brouetteBillets);
  await respire(); ici(k, INFLATION, q => pose(M.baguette(q)));
  await respire(); ici(k, TRANCHE, M.terrain);
  await respire(); ici(k, TRANCHE, q => pose(M.pileFace(q)));
  await respire(); ici(k, OIE, M.greve);
  await respire(); ici(k, OFFRE, M.balance);
  await respire(); ici(k, OFFRE, M.encheres);
  await respire(); ici(k, CODE, M.champ);
  await respire(); ici(k, CODE, M.voisinZebre);
  await respire(); ici(k, CODE, q => pose(M.lecteur(q)));
  /* --- 4. la rue des enseignes --- */
  await respire(); ici(k, boutiqueEn(0), S.the);
  await respire(); ici(k, boutiqueEn(1), S.escargot);
  await respire(); ici(k, boutiqueEn(2), S.sock);
  await respire(); ici(k, boutiqueEn(3), S.nuageBoite);
  await respire(); ici(k, boutiqueEn(4), S.cactus);
  await respire(); ici(k, boutiqueEn(4), q => pose(S.ballons(q)));
  await respire(); ici(k, [8.6, 10.75, .16, .1], q => pose(S.ruee(q)));
  await respire(); ici(k, [8.6, 10.75, .16, .1], S.badauds);
  await respire(); ici(k, [12.4, 9.5, .16, .3], S.sandwich);
  await respire(); ici(k, [5.0, 11.35, .16, .05], S.caisse);
  /* --- la mine et la réclame --- */
  await respire(); ici(k, MINE, N.butte);
  await respire(); ici(k, MINE, N.machines);
  await respire(); ici(k, MINE, N.mineurs);
  await respire(); ici(k, MINE, q => pose(N.ventilos(q)));
  await respire(); ici(k, MINE, q => pose(N.piocheur(q)));
  await respire(); ici(k, RECLAME, N.reclame);
  await respire(); ici(k, [18.0, 7.2, ile.hauteur(18, 7.2), -.2], N.inventeur);
  /* --- autour --- */
  const h = ile.hauteur;
  await respire(); V.massifs(k, h);
  await respire(); V.lampes(k, h, zRoute);
  await respire(); V.bornes(k, h);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await respire(); V.arbres(ile);
  await respire(); fleurs(ile, { n: 260, couleurs: ['#ffd24a', '#fffaf0', '#ff8a5a', '#e8537a'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 36, s: [.1, .32], graine: 7 });
  await gazon(ile, { n: 9000, h: .26 });
  await respire(); eaux(ile, { couleur: '#2fa9b8', fond: '#15607c', berges: false });
  await respire(); fumee(G, -5.7, 3.1, 9.05, { couleur: '#ffffff', taille: .8, monte: 2.0, n: 9 });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  coffre: { cible: [-12, 3.6, -5.6], dist: 19, az: 6, el: 16 }, offre: { cible: [-18, 1.3, -3.4], dist: 7, az: 4, el: 16 }, epargne: { cible: [-5.4, 1.6, -5.8], dist: 9.5, az: 4, el: 16 }, bourse: { cible: [2, 3.2, -8], dist: 17, az: 0, el: 14 }, corbeille: { cible: [2.4, .8, -3.7], dist: 7.5, az: 8, el: 24 },
  port: { cible: [14, 2.8, -6], dist: 17, az: 6, el: 16 }, barbier: { cible: [-17.4, .8, 5.6], dist: 6.4, az: -6, el: 20 }, usine: { cible: [-8.8, .9, 9.4], dist: 13, az: -6, el: 24 }, troc: { cible: [-9.9, .8, 4.8], dist: 10, az: 0, el: 42 }, inflation: { cible: [-1.3, 1.2, 7], dist: 8, az: 6, el: 18 },
  enseignes: { cible: [8, 1.2, 9.6], dist: 13, az: 4, el: 22 }, greve: { cible: [7.7, .7, 4.3], dist: 9, az: 0, el: 47 }, reclame: { cible: [17.1, 1.3, 5], dist: 10.5, az: 6, el: 18 }
};
/* Axe de la route */
const zRoute = x => 2.3 * Math.sin(x / 22 * 2 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
/* Rien ne pousse sur les bâtiments, les places ni les chemins */
async function reserves(ile) {
  await respire(); for (const [L, r] of [[BAS, 2.3], [CORBEILLE, 2.1], [BASCULE, 1.9], [PORTIQUE, 2.4], [PRE, 1.4], [TROC, 1.9], [MUSEE, 1.8], [NUAGE, 1.6], [INFLATION, 2.1], [FUITE, 1.7], [TRANCHE, 1.6], [OIE, 1.6], [MINE, 2.0], [RECLAME, 1.6], [PISCINE, 2.2], [OFFRE, 2.0]]) ile.reserver(L[0], L[1], r);
  await respire(); for (let x = -15.4; x < -8; x += 1.4) for (const z of [-9, -7.6, -6, -4.4, -2.8]) ile.reserver(x, z, 1.2); await respire(); for (let x = -3.4; x < 7.6; x += 1.4) for (const z of [-10, -8.6, -7.2, -6]) ile.reserver(x, z, 1.2);
  await respire(); for (let x = -14.6; x < -2; x += 1.1) ile.reserver(x, 8.9 + .15 * (x + 9.3), 1.35); await respire(); for (const [x, z] of BOUTIQUES) ile.reserver(x, z - .6, 1.4), ile.reserver(x, z + 1, 1.2); await respire(); for (let x = 2.6; x < 15; x += 1.2) ile.reserver(x, 11 - .05 * (x - 7) ** 2 * .6, 1.1); await respire(); for (let x = 9; x < 19; x += 1.2) for (const z of [-9.6, -8.3, -7, -5.6, -4.2]) ile.reserver(x, z, 1.1);
  await respire(); for (let x = -11.8; x < -5.4; x += 1) ile.reserver(x, 11, 1.1);
  ile.reserver(18, 7.2, 1.7); ile.reserver(3.6, -3.9, .6); ile.reserver(-.5, -3.9, .9);
  await respire(); for (const { p, l } of CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5 + .1);
}
