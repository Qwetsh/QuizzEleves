/* FÊTES ET TRADITIONS : une année de fêtes, de janvier à décembre, de gauche à droite. Au fond, la grande roue des douze mois et le village de Noël (le père Noël est coincé) ; à gauche, le carnaval et le dragon du Nouvel An lunaire ;
   devant, le printemps, l'été, l'automne et la place des lumières. Le plan est dans fetes_traditions_symboles/plan.js, un fichier par saison à côté ; toutes les fêtes du monde y ont le même soin et la même taille. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { Kit, ici, sansOmbre, troupe } from './fetes_traditions_symboles/base.js';
import * as P from './fetes_traditions_symboles/plan.js';
import { pieds, treizieme, roue } from './fetes_traditions_symboles/roue.js';
import { maisons, sapin, salon, perenoel, rennes, marche, lumieres } from './fetes_traditions_symboles/noel.js';
import { nicolas, chandelier, toupie, creche } from './fetes_traditions_symboles/decembre.js';
import { place, dragon } from './fetes_traditions_symboles/dragon.js';
import { geants, char, bouffon, masques, echassier } from './fetes_traditions_symboles/carnaval.js';
import { galette, creperie, sauteuse, crepe, cornemuse, notes } from './fetes_traditions_symboles/janvier.js';
import { poissonnier, holi, poudres, paques, fuite, terrier, dormeuse } from './fetes_traditions_symboles/printemps.js';
import { pieceMontee, bal, valseurs, artificier, fusee, anniversaire } from './fetes_traditions_symboles/ete.js';
import { autel, musiciens, potager, fantome, cour, pinata } from './fetes_traditions_symboles/automne.js';
import { pavillon, rangoli, assemblee, petilles, flottantes, lanceurs, lacher, iftar } from './fetes_traditions_symboles/lumieres.js';
import { songkran, jet, foyer, flammes, feuilles, plongeur } from './fetes_traditions_symboles/bord.js';
import { arbres, buissons, lampes, tulipes, neige } from './fetes_traditions_symboles/vie.js';
import { respire } from '../socle/respire.js';
export default { id: 'fetes_traditions_symboles', nom: 'Fêtes et traditions', couleur: '#ff3b4a', async construire() {
  await respire(); const ile = await creerIle({ graine: 91, bosses: 0, amplitude: 2.3, profondeur: 11.5, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#6fa83a', herbe2: '#a8c04a', foret: '#b5622a', terre: '#a5744c', roche: '#9a7f86', roche2: '#5a4468', sable: '#e6c65a', dalle: '#cdb898', pave: '#c8a27a', neige: '#f3f6ff', mousse: '#8a9a4a', cristal: '#ff5a6a' }, rivieres: [{ pts: P.RUISSEAU, largeur: .9, creux: .4 }], lacs: [P.BASSIN] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(29); k.eclat = 1.35; await respire(); const fins = sansOmbre(k), vifs = [], pose = r => { G.add(r.groupe); vifs.push(r.maj); };
  await respire(); await reserves(ile);
  /* --- la grande roue des douze mois --- */
  await respire(); ici(k, P.ROUE, pieds);
  await respire(); ici(k, P.ROUE, treizieme);
  await respire(); ici(k, P.ROUE, q => pose(roue(q)));
  /* --- le village de Noël --- */
  await respire(); ici(k, P.NOEL, maisons);
  await respire(); ici(k, P.NOEL, sapin);
  await respire(); ici(k, P.NOEL, salon);
  await respire(); ici(k, P.NOEL, rennes);
  await respire(); ici(k, P.NOEL, marche);
  await respire(); ici(k, P.NOEL, lumieres);
  await respire(); ici(k, P.NOEL, q => pose(perenoel(q)));
  await respire(); ici(k, P.NOEL, q => pose(neige(q)));
  await respire(); ici(k, P.NICOLAS, nicolas);
  await respire(); ici(k, P.CHANDELIER, chandelier);
  await respire(); ici(k, P.CHANDELIER, q => pose(toupie(q)));
  await respire(); ici(k, P.CRECHE, creche);
  /* --- le Nouvel An lunaire et le carnaval --- */
  await respire(); ici(k, P.DRAGON, place);
  await respire(); ici(k, P.DRAGON, q => pose(dragon(q)));
  await respire(); ici(k, P.CARNAVAL, char);
  await respire(); ici(k, P.CARNAVAL, masques);
  await respire(); ici(k, P.CARNAVAL, q => pose(geants(q)));
  await respire(); ici(k, P.CARNAVAL, q => pose(bouffon(q)));
  await respire(); ici(k, P.CARNAVAL, q => pose(echassier(q)));
  /* --- janvier et février --- */
  await respire(); ici(k, P.GALETTE, galette);
  await respire(); ici(k, P.CREPES, creperie);
  await respire(); ici(k, P.CREPES, sauteuse);
  await respire(); ici(k, P.CREPES, q => pose(crepe(q)));
  await respire(); ici(k, P.COLLINE, cornemuse);
  await respire(); ici(k, P.COLLINE, q => pose(notes(q)));
  await respire(); ici(k, P.TERRIER, terrier);
  await respire(); ici(k, P.TERRIER, q => pose(dormeuse(q)));
  /* --- le printemps --- */
  await respire(); ici(k, P.POISSONS, poissonnier);
  await respire(); ici(k, P.HOLI, holi);
  await respire(); ici(k, P.HOLI, q => pose(poudres(q)));
  await respire(); ici(k, P.PAQUES, paques);
  await respire(); ici(k, P.PAQUES, q => pose(fuite(q)));
  /* --- l'été --- */
  await respire(); ici(k, P.GATEAU, pieceMontee);
  await respire(); ici(k, P.BAL, bal);
  await respire(); ici(k, P.BAL, artificier);
  await respire(); ici(k, P.BAL, q => pose(valseurs(q)));
  await respire(); ici(k, P.BAL, q => pose(fusee(q)));
  await respire(); ici(k, P.SURPRISE, anniversaire);
  /* --- l'automne et les lumières --- */
  await respire(); ici(k, P.AUTEL, autel);
  await respire(); ici(k, P.AUTEL, musiciens);
  await respire(); ici(k, P.CITROUILLES, potager);
  await respire(); ici(k, P.CITROUILLES, q => pose(fantome(q)));
  await respire(); ici(k, P.PINATA, cour);
  await respire(); ici(k, P.PINATA, q => pose(pinata(q)));
  await respire(); ici(k, P.LUMIERES, pavillon);
  await respire(); ici(k, P.LUMIERES, rangoli);
  await respire(); ici(k, P.LUMIERES, assemblee);
  await respire(); ici(k, P.LUMIERES, q => pose(petilles(q)));
  await respire(); ici(k, P.LACHER, lanceurs);
  await respire(); ici(k, P.LACHER, q => pose(lacher(q)));
  await respire(); ici(k, P.IFTAR, iftar);
  /* --- le premier plan --- */
  await respire(); ici(k, P.SONGKRAN, songkran);
  await respire(); ici(k, P.SONGKRAN, q => pose(jet(q)));
  await respire(); ici(k, P.FEU, foyer);
  await respire(); ici(k, P.FEU, q => pose(flammes(q)));
  await respire(); ici(k, P.FEUILLES, feuilles);
  await respire(); ici(k, P.FEUILLES, q => pose(plongeur(q)));
  await respire(); pose(flottantes(k, P.BASSIN.y - .1));
  await respire(); lampes(k, H, P.zRoute);
  await respire(); await buissons(k, H);
  await respire(); await tulipes(k, H);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await respire(); arbres(ile);
  await respire(); fleurs(ile, { n: 320, couleurs: ['#ffffff', '#ff8ab8', '#ffd24a', '#c9a8f0'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 36, s: [.1, .3], graine: 7 });
  await gazon(ile, { n: 9000, h: .27 });
  await respire(); eaux(ile, { couleur: '#2f8fa8', fond: '#1a3f78', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); troupe(G);
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  roue: { cible: [-1.4, 5.4, -8], dist: 20, az: 0, el: 9 }, noel: { cible: [14, 2.5, -6.8], dist: 16, az: 0, el: 16 }, cheminee: { cible: [17.2, 3.1, -8], dist: 9.6, az: -8, el: 11 }, dragon: { cible: [-13.4, 1.2, 5.8], dist: 12, az: 0, el: 24 }, carnaval: { cible: [-14.2, 2.3, -5.5], dist: 13, az: 0, el: 13 },
  lumieres: { cible: [15.8, 1.2, 4.2], dist: 12, az: 0, el: 26 }, bal: { cible: [3.4, 1.2, 8], dist: 10.5, az: 0, el: 22 }, printemps: { cible: [-5.6, .7, 6.2], dist: 9.4, az: 0, el: 33 }, crepes: { cible: [-8.2, 1.5, -5.2], dist: 7.4, az: 14, el: 5 },
  autel: { cible: [6.4, 2.2, -7.4], dist: 9, az: 0, el: 16 }, partage: { cible: [6.9, 1.1, -2.6], dist: 10, az: 0, el: 22 }, citrouilles: { cible: [10.8, .8, 8.4], dist: 9, az: 0, el: 20 }, eau: { cible: [-6.3, .7, 11.3], dist: 10.6, az: 0, el: 20 }
};
/* Rien ne pousse sur les places, les tapis ni les chemins */
async function reserves(ile) {
  await respire(); for (const [p, r] of [[P.CREPES, 1.7], [P.POISSONS, 1.6], [P.HOLI, 1.9], [P.PAQUES, 1.7], [P.GATEAU, 1.3], [P.CITROUILLES, 1.6], [P.PINATA, 1.3], [P.SURPRISE, 1.3], [P.CHANDELIER, 1.5], [P.CRECHE, 1.7], [P.NICOLAS, 1.4], [P.COLLINE, 1.3], [P.GALETTE, 1.4], [P.TERRIER, 1.2], [P.LACHER, .9], [P.IFTAR, 1.9], [P.SONGKRAN, 1.5], [P.FEU, 1.1], [P.FEUILLES, 1.3]]) ile.reserver(p[0], p[1], r);
  await respire(); for (const [p, a, b] of [[P.CARNAVAL, 4.6, 3.4], [P.DRAGON, 5, 2.7], [P.LUMIERES, 3.2, 2.6], [P.BAL, 2.6, 1.7], [P.AUTEL, 2.4, 2], [P.NOEL, 4.6, 3.4], [P.ROUE, 4.2, 2.4]]) for (let x = -a; x <= a; x += 1.1) for (let z = -b; z <= b; z += 1.1) if ((x / a) ** 2 + (z / b) ** 2 < 1.05) ile.reserver(p[0] + x, p[1] + z, .8);
  await respire(); for (const { p, l } of P.CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5 + .1);
}
