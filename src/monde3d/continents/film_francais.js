/* CONTINENT « CINÉMA FRANÇAIS » : la France en une île, posée à plat comme une carte. Chaque région accueille ses films : la Bretagne et Cherbourg sous la pluie, le beffroi du Nord,
   Paris et Montmartre, la Bourgogne, les Alpes enneigées ; devant, Rochefort, la campagne, l'internat, le chantier égyptien au bord de la mer, Saint-Tropez et la villa sur son cap.
   Le plan est dans film_francais/plan.js, un fichier par lieu à côté. */
import { creerIle, gazon, eaux, aura, debris, poussiere, distPolyligne, fumee } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, lueurs, allege } from './film_francais/communs.js';
import * as P from './film_francais/plan.js';
import { cherbourg, phare } from './film_francais/cherbourg.js';
import { bergues } from './film_francais/bergues.js';
import { sacre, amelie } from './film_francais/montmartre.js';
import { cyrano } from './film_francais/cyrano.js';
import { eiffel } from './film_francais/eiffel.js';
import { ciel } from './film_francais/ciel.js';
import { vadrouille } from './film_francais/vadrouille.js';
import { chalet, manchots } from './film_francais/alpes.js';
import { bronzes } from './film_francais/bronzes.js';
import { envol, parapente } from './film_francais/intouchables.js';
import { rochefort } from './film_francais/rochefort.js';
import { soupe } from './film_francais/soupe.js';
import { visiteurs } from './film_francais/visiteurs.js';
import { choristes } from './film_francais/choristes.js';
import { gum } from './film_francais/gum.js';
import { cleopatre } from './film_francais/cleopatre.js';
import { grandBleu } from './film_francais/grandbleu.js';
import { tropez, pointus } from './film_francais/tropez.js';
import { mepris } from './film_francais/mepris.js';
import { flore } from './film_francais/flore.js';
/* Ce que les cailloux, l'herbe et la flore doivent contourner : [x, z, rayon] */
const PRIS = [[P.PHARE[0], P.PHARE[1], 1.3], [P.CHERBOURG[0], P.CHERBOURG[1], 2.6], [P.BERGUES[0], P.BERGUES[1], 2.7], [P.SACRE[0], P.SACRE[1], 1.8], [P.AMELIE[0], P.AMELIE[1], 2.0], [P.CYRANO[0], P.CYRANO[1], 1.5], [P.EIFFEL[0], P.EIFFEL[1], 2.6], [P.EIFFEL[0], P.EIFFEL[1] + 3.6, 1.7],
  [P.VADROUILLE[0], P.VADROUILLE[1], 2.6], [P.BELLE[0], P.BELLE[1] - .3, 2.0], [P.BAS[0], P.BAS[1], 1.1], [P.HAUT[0], P.HAUT[1], 1.1], [12.85, -4.87, .8], [13.98, -5.75, .8], [15.7, -5.4, 1.0], [P.GUM[0], P.GUM[1], 1.6], [P.INTOUCH[0], P.INTOUCH[1], 1.2],
  [P.ROCHEFORT[0], P.ROCHEFORT[1], 2.6], [P.SOUPE[0], P.SOUPE[1], 2.4], [P.VISITEURS[0], P.VISITEURS[1], 2.2], [P.CHORISTES[0], P.CHORISTES[1], 2.3], [P.CLEOPATRE[0], P.CLEOPATRE[1], 2.5], [P.TROPEZ[0], P.TROPEZ[1], 2.3], [P.VILLA[0], P.VILLA[1], 2.0], [16.3, 3.5, .8]];
export default { id: 'film_francais', nom: 'Cinéma français', couleur: '#2f5bff', async construire() {
  await respire(); const ile = await creerIle({ graine: 33, bosses: 0, profondeur: 11.5, lianes: .4, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.BAIE], rivieres: [P.DEBORD], palette: { herbe: '#62ad3c', herbe2: '#a9d04e', foret: '#3c7d3a', terre: '#b98552', roche: '#cdc4b4', roche2: '#6f6585', sable: '#efd9a0', neige: '#f5f8ff', dalle: '#bdb6c2', pave: '#ecd8a6', mousse: '#86c048', cristal: '#6fa8ff' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(29), T = new Troupe(G); k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); };
  /* --- le nord-ouest : Bretagne, Cherbourg, le beffroi --- */
  await ici(P.PHARE, () => phare(k, T)); await ici(P.CHERBOURG, () => cherbourg(k, T)); await ici(P.BERGUES, () => bergues(k, T));
  /* --- Paris : Montmartre, le balcon, la tour en allumettes, le ciel --- */
  await ici(P.SACRE, () => sacre(k)); await ici(P.AMELIE, () => amelie(k, T)); await ici(P.CYRANO, () => cyrano(k, T)); await ici(P.EIFFEL, () => eiffel(k, T)); ciel(T, [-3.0, -7.4, 3.2, 1.5, 6.0], [-1.0, -8.2, 5.4, 2.1, 7.4]); await respire();
  /* --- la Bourgogne et les Alpes --- */
  await ici(P.VADROUILLE, () => vadrouille(k, T)); await ici(P.BELLE, () => chalet(k, T)); bronzes(k, T, H, [P.BAS[0], P.BAS[1], P.BAS[2]], [P.HAUT[0], P.HAUT[1], P.HAUT[2]]); await respire();
  manchots(T, H, [[15.6, -8.1], [16.5, -7.6], [17.5, -7.5], [17.5, -8.3], [16.4, -8.7]]); await ici(P.INTOUCH, () => envol(k, T)); parapente(T, [16.4, 6.6, -6.4]); await respire();
  /* --- devant la route : l'Atlantique, la campagne, la mer --- */
  await ici(P.ROCHEFORT, () => rochefort(k, T)); await ici(P.SOUPE, () => soupe(k, T)); await ici(P.VISITEURS, () => visiteurs(k, T)); await ici(P.CHORISTES, () => choristes(k, T)); await ici(P.GUM, () => gum(k, T)); await ici(P.CLEOPATRE, () => cleopatre(k, T));
  grandBleu(k, T, P.BAIE); await ici(P.TROPEZ, () => tropez(k, T)); pointus(T, [[11.5, 10.0, .4], [11.2, 11.1, -.5], [12.0, 10.6, 1.2]], P.BAIE.y - .12); await ici(P.MEPRIS, () => mepris(k, T));
  fumee(G, P.SOUPE[0], P.SOUPE[2] + .74, P.SOUPE[1], { couleur: '#f6f2ea', taille: .35, monte: .9, n: 6, opacite: .3 });
  const L = [[P.AMELIE[0], P.AMELIE[1] + .5, 1.5, '#ffb060', .5], [P.CHERBOURG[0], P.CHERBOURG[1] - 1.2, 1.4, '#ff8ac0', .45], [P.BERGUES[0] + 1.6, P.BERGUES[1] + .9, 1.0, '#ffd070', .4], [P.CYRANO[0], P.CYRANO[1] + .3, 1.0, '#ffd08a', .35], [P.PHARE[0], P.PHARE[1], 1.2, '#fff0b0', .4]];
  /* --- la nature (les arbres bâtis dans le kit doivent y entrer avant qu'il ne soit fondu) --- */
  flore(ile, k); await respire(); G.add(k.groupe(), lueurs(ile, L)); await respire(); T.finir(); await respire(); await gazon(ile, { n: allege() ? 3000 : 6000, h: .27 }); await respire(); eaux(ile, { couleur: '#2fc0d8', fond: '#0d5a96' }); poussiere(ile, { n: 90, couleur: '#fff0c0' }); aura(ile, this.couleur); const majD = debris(ile, { n: 6, mousse: false, gravier: 0 });
  G.traverse(o => { if (o.name === 'debris') o.castShadow = false; }); // les rochers flottants ne jettent leur ombre sur rien : autant d'appels épargnés
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: { paris: { cible: [-2.4, 2.4, -8.0], dist: 15, az: 0, el: 22 }, eiffel: { cible: [.9, 2.8, -8.8], dist: 10.5, az: -10, el: 14 }, montmartre: { cible: [-5.6, 1.4, -7.4], dist: 9, az: 8, el: 18 }, nord: { cible: [-10.4, 1.8, -8.0], dist: 9, az: 4, el: 16 },
    cherbourg: { cible: [-16.4, 1.3, -5.0], dist: 10, az: 10, el: 22 }, bourgogne: { cible: [5.6, 1.4, -6.6], dist: 10, az: -4, el: 20 }, alpes: { cible: [13.6, 2.8, -6.4], dist: 14, az: -8, el: 14 }, rochefort: { cible: [-15.6, .8, 5.4], dist: 8.5, az: 6, el: 24 },
    campagne: { cible: [-8.8, .9, 6.6], dist: 10.5, az: 0, el: 24 }, internat: { cible: [-2.8, .9, 9.0], dist: 10, az: 0, el: 26 }, egypte: { cible: [6.6, .8, 8.6], dist: 11, az: 0, el: 26 }, azur: { cible: [15.4, 1.0, 5.8], dist: 11, az: -10, el: 24 } } };
} };
