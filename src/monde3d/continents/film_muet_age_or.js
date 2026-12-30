/* CONTINENT « CINÉMA MUET ET ÂGE D'OR » : une tornade géante, plantée au milieu de l'île, repeint le monde en tournant. À l'ouest tout est en noir et blanc, jusqu'au sol, aux arbres et à la falaise ; à l'est, tout est en Technicolor.
   Le plan est dans film_muet_age_or/plan.js, la règle du gris et de la couleur dans couleur.js, un fichier par lieu à côté. */
import { creerIle, gazon, aura, debris, cailloux, distPolyligne, poussiere } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, Ampoules, lueurs, allege, fumee } from './film_muet_age_or/communs.js';
import * as P from './film_muet_age_or/plan.js';
import { creerCouleur, repeindreVoile } from './film_muet_age_or/couleur.js';
import { entonnoir, debrisDeFerme, plaine, porte } from './film_muet_age_or/tornade.js';
import { ecran, FUMEE } from './film_muet_age_or/ecran.js';
import { horloge } from './film_muet_age_or/horloge.js';
import { escalier } from './film_muet_age_or/piano.js';
import { usine, CHEMINEES } from './film_muet_age_or/usine.js';
import { cabane } from './film_muet_age_or/cabane.js';
import { jardin } from './film_muet_age_or/arroseur.js';
import { ruelle } from './film_muet_age_or/ruelle.js';
import { chandelles, miroir } from './film_muet_age_or/chandelles.js';
import { cafe, bouleNeige } from './film_muet_age_or/cafe.js';
import { revue } from './film_muet_age_or/revue.js';
import { villa } from './film_muet_age_or/villa.js';
import { ballet } from './film_muet_age_or/ballet.js';
import { champ } from './film_muet_age_or/champ.js';
import { cour } from './film_muet_age_or/cour.js';
import { ballon } from './film_muet_age_or/ballon.js';
import { peintres } from './film_muet_age_or/peintres.js';
import { arbres, semis } from './film_muet_age_or/flore.js';
/* Ce que l'herbe, les cailloux et les arbres contournent : [x, z, rayon] */
const PRIS = [[P.ECRAN[0], P.ECRAN[1], 2.8], [-16.4, -1.5, 1.5], [P.HORLOGE[0], P.HORLOGE[1], 2.5], [-12.4, -6.2, 1.8], [-8.9, -4.9, 1.3], [-11, -4.7, 1.2], [-13, -4.5, 1.2], [P.USINE[0], P.USINE[1], 2.8], [-4.3, -5.8, 2], [P.TORNADE[0], P.TORNADE[1], 2.2], [-1.6, -5.7, .6], [P.PORTE[0], P.PORTE[1], 1.5], [P.REVUE[0], P.REVUE[1], 4], [9.2, -5.6, 3], [6.2, -6.6, 1.2], [12.0, -6.6, 1.2], [P.VILLA[0], P.VILLA[1], 3], [16.4, -4.6, 2.2], [P.CABANE[0] + .4, P.CABANE[1], 2.3], [P.RUELLE[0], P.RUELLE[1], 2.7], [P.ARROSEUR[0], P.ARROSEUR[1], 1.8], [P.CHANDELLES[0], P.CHANDELLES[1], 2.2], [P.MIROIR[0], P.MIROIR[1], 1.9], [P.CAFE[0], P.CAFE[1], 2.5], [-.9, 5.0, 1.2], [P.BALLET[0], P.BALLET[1], 3.6], [P.CHAMP[0], P.CHAMP[1], 2.6], [P.COUR[0], P.COUR[1], 2.7], [16.9, 7.0, 1.8], [-1.7, 10.3, .8], [2.5, 11.4, 1.2], [1.4, 11.2, 1.1], [2.3, 12.7, .6], [1.2, 13, 1]];
export default { id: 'film_muet_age_or', nom: 'Cinéma muet et âge d’or', couleur: '#ff4f7a', async construire() {
  await respire(); const ile = await creerIle({ graine: 47, bosses: 0, profondeur: 11.5, lianes: .4, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#4fae3a', herbe2: '#a6d24a', foret: '#3f8f3a', terre: '#c98a4a', roche: '#d9706a', roche2: '#6a3f9a', sable: '#e2b85a', neige: '#f4f8ff', dalle: '#a39db4', pave: '#f2c53a', mousse: '#8ac83e', cristal: '#ff7ab8' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(23), T = new Troupe(G), A = new Ampoules(), couleur = creerCouleur(G); k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); };
  /* --- la tornade --- */
  let pied; await ici(P.TORNADE, () => { pied = T.ici(k); plaine(k, T); }); debrisDeFerme(T, pied); await respire(); await ici(P.PORTE, () => porte(k, T));
  /* --- le noir et blanc --- */
  await ici(P.ECRAN, () => ecran(k, T, G)); await ici(P.HORLOGE, () => horloge(k, T)); await ici(P.ESCALIER, () => escalier(k, T)); await ici(P.USINE, () => usine(k, T)); await ici(P.CABANE, () => cabane(k, T)); await ici(P.ARROSEUR, () => jardin(k, T)); await ici(P.RUELLE, () => ruelle(k, T)); await ici(P.CHANDELLES, () => chandelles(k, T)); await ici(P.MIROIR, () => miroir(k, T)); await ici(P.CAFE, () => cafe(k, T, G)); await ici([-.9, 5.0, H(-.9, 5.0), .2], () => bouleNeige(k, T));
  /* --- le Technicolor --- */
  await ici(P.REVUE, () => revue(k, T, A)); await ici(P.VILLA, () => villa(k, T, G)); await ici(P.BALLET, () => ballet(k, T, G)); await ici(P.CHAMP, () => champ(k, T, ile, P.CHAMP)); await ici(P.COUR, () => cour(k, T));
  peintres(k, T, ile); await respire();
  const majB = ballon(G, T, H, [[-11.4, 5.6], [-9.8, 6.3], [-8.2, 6.0], [-6.4, 5.0], [-6.1, 3.2], [-6.6, 1.4], [-8.4, .9], [-10.6, 1.2], [-11.4, 3.2]]);
  const L = [[P.REVUE[0], -5.6, 4.2, '#ffb0d0', .55], [P.VILLA[0], -5.6, 2.4, '#ffe9a0', .4], [P.COUR[0], 5.8, 2.6, '#ffc070', .5], [P.HORLOGE[0], -6.6, 2.4, '#ffffff', .25], [P.CHANDELLES[0], 8.8, 2.2, '#ffe0a0', .4], [P.CAFE[0], 9.0, 2.2, '#ffe0b0', .35]];
  G.add(k.groupe(), A.maille(), lueurs(ile, L)); await respire(); T.finir(); await respire(); entonnoir(G, couleur.uni, P.TORNADE);
  /* --- la nature --- */
  arbres(ile); semis(ile); await respire(); await gazon(ile, { n: allege() ? 3500 : 7600, h: .27 }); await respire(); cailloux(ile, { n: 34, s: [.12, .4], mousse: false });
  const ici3 = ([x, z, h, ry = 0], [a, b, c]) => [x + a * Math.cos(ry) + c * Math.sin(ry), h + b, z - a * Math.sin(ry) + c * Math.cos(ry)]; fumee(G, ...ici3(P.ECRAN, FUMEE), { couleur: '#e8ecf4', taille: 1.3, monte: 2.2, n: 9, opacite: .3 }); for (const c of CHEMINEES) fumee(G, ...ici3(P.USINE, c), { couleur: '#8a8896', taille: 1.1, monte: 2.4, n: 7, opacite: .3 });
  fumee(G, ...ici3(P.CAFE, [1.9, -.2, .1]), { couleur: '#eef2f8', taille: 1.7, monte: .5, n: 9, opacite: .22, vent: .8 }); poussiere(ile, { n: 110, couleur: '#ffe2b0' }); const voiles = aura(ile, this.couleur); const majD = debris(ile, { n: 18, mousse: false }); couleur.repeindre(); voiles.traverse(o => { if (o.isMesh) repeindreVoile(o, couleur.uni); });
  const maj = t => { T.maj(t); majB(t); majD(t); couleur.maj(); }; maj(0);
  return { ile, groupe: G, maj, vues: { tornade: { cible: [1.2, 5.0, -8.2], dist: 24, az: 4, el: 14 }, ecran: { cible: [-16.8, 1.5, -2.6], dist: 11, az: 14, el: 18 }, horloge: { cible: [-12.2, 3.6, -8.2], dist: 16, az: 8, el: 14 }, usine: { cible: [-4.4, 2.4, -7.0], dist: 13, az: 4, el: 14 }, gouffre: { cible: [-19.0, 1.2, 5.6], dist: 10, az: 8, el: 18 }, ombre: { cible: [-12.8, 1.7, 8.0], dist: 11, az: 4, el: 14 }, cafe: { cible: [-3.2, .9, 8.4], dist: 10, az: 2, el: 22 }, revue: { cible: [9.1, 2.6, -8.0], dist: 17, az: 0, el: 17 }, ballet: { cible: [5.4, .5, 8.1], dist: 12, az: 0, el: 48 }, cour: { cible: [16.9, 1.6, 5.4], dist: 12, az: -8, el: 18 } } };
} };
