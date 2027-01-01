/* CONTINENT « FILMS DEPUIS 2000 » : le tour du monde des héros seuls. L'île est une carte du monde en relief où chaque film a posé un bout de son pays, et dans chacun un héros tient tête au monde entier :
   la neige de l'Alaska, le canyon de l'Utah, le désert, Hollywood en 1969, le lagon du naufragé, la Floride, le fleuve de New York, l'aéroport, l'Irlande, Paris, Londres, le village minier anglais et Bombay.
   Un avion de ligne fait le tour du monde au-dessus. Le plan est dans film_depuis_2000/plan.js, un fichier par lieu à côté. */
import { creerIle, gazon, eaux, aura, debris, distPolyligne } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, Ampoules, lueurs, halos, faisceaux, allege, fumee, avion, PI, sin, cos } from './film_depuis_2000/communs.js';
import * as P from './film_depuis_2000/plan.js';
import { alaska, FUMEE as FUMEE_BUS } from './film_depuis_2000/alaska.js';
import { canyon } from './film_depuis_2000/canyon.js';
import { van, FEU as FEU_VAN } from './film_depuis_2000/van.js';
import { hollywood } from './film_depuis_2000/hollywood.js';
import { naufrage, FEU as FEU_ILOT } from './film_depuis_2000/naufrage.js';
import { floride } from './film_depuis_2000/floride.js';
import { fleuve } from './film_depuis_2000/fleuve.js';
import { scene, POURSUITES } from './film_depuis_2000/scene.js';
import { batterie } from './film_depuis_2000/batterie.js';
import { aeroport } from './film_depuis_2000/aeroport.js';
import { irlande, CHEMINEE } from './film_depuis_2000/irlande.js';
import { gare, VAPEUR } from './film_depuis_2000/gare.js';
import { micro } from './film_depuis_2000/micro.js'; import { mine } from './film_depuis_2000/mine.js';
import { bombay } from './film_depuis_2000/bombay.js';
import { patinoire, tennis } from './film_depuis_2000/sports.js';
import { arbres, semis } from './film_depuis_2000/flore.js';
export default { id: 'film_depuis_2000', nom: 'Films depuis 2000', couleur: '#3fe0a0', async construire() {
  await respire(); const ile = await creerIle({ graine: 20, bosses: 0, profondeur: 11.5, lianes: .5, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.LAC], rivieres: [{ pts: P.FLEUVE, largeur: 2.2, creux: .8 }], palette: { herbe: '#58a83c', herbe2: '#a6cf4a', foret: '#3f8a3a', terre: '#c58a52', roche: '#cf7350', roche2: '#5a3f7a', sable: '#eac47c', neige: '#f4f8ff', dalle: '#b4aca6', pave: '#e8c27a', mousse: '#7ab83e', cristal: '#3fe0a0' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(20), T = new Troupe(G), A = new Ampoules(); k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of P.PRIS) ile.reserver(x, z, r); for (let i = 0; i < 9; i++) { const a = .25 + i * .33; ile.reserver(P.LAC.x + cos(a) * P.LAC.rx * 1.06, P.LAC.z + sin(a) * P.LAC.rz * 1.06, .55); } // pas de roseaux devant le lagon const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); };
  /* --- l'Ouest américain --- */
  await ici(P.ALASKA, () => alaska(k, T)); await ici(P.CANYON, () => canyon(k, T));
  await ici(P.VAN, () => van(k, T, A)); await ici(P.HOLLY, () => hollywood(k, T));
  /* --- le lagon, la Floride, New York --- */
  await ici([...P.ILOT, 0, 0], () => naufrage(k, T)); await ici(P.FLORIDE, () => floride(k, T)); fleuve(k, T, H); await respire();
  await ici(P.SCENE, () => scene(k, T, A)); await ici(P.BATTERIE, () => batterie(k, T)); await ici(P.AEROPORT, () => aeroport(k, T));
  /* --- l'Europe et l'Inde --- */
  await ici(P.IRLANDE, () => irlande(k, T)); await ici(P.GARE, () => gare(k, T)); await ici(P.MICRO, () => micro(k, T)); await ici(P.MINE, () => mine(k, T)); await ici(P.BOMBAY, () => bombay(k, T));
  /* --- au bord de la carte, deux terrains de sport --- */
  await ici(P.PATIN, () => patinoire(k, T)); await ici(P.TENNIS, () => tennis(k, T));
  /* --- l'avion du tour du monde --- */
  const av = T.piece(null, q => avion(q, { derive: '#e8402c' }), { s: .34 }); T.anime(t => { const u = t * .16; av.position.set(19 * cos(u), 7.6 + .4 * sin(u * 2), -2.5 + 9.5 * sin(u)); av.rotation.set(0, Math.atan2(-19 * sin(u), 9.5 * cos(u)), -.32); });
  const ici3 = ([x, z, h, ry = 0], [a, b, c]) => [x + a * cos(ry) + c * sin(ry), h + b, z - a * sin(ry) + c * cos(ry)], fv = ici3(P.VAN, FEU_VAN), fi = ici3([...P.ILOT, 0, 0], FEU_ILOT), pi = ici3(P.HOLLY, [-.5, 0, .55]);
  G.add(k.groupe(), A.maille(), lueurs(ile, [[fv[0], fv[2], 1.1, '#ff9a3a', .9], [fi[0], fi[2], .8, '#ff9a3a', .8], [pi[0], pi[2], 1.6, '#4fd0ee', .5]]), halos([[fv[0], fv[1] + .3, fv[2], .9, '#ff9a3a', .8, 7], [fi[0], fi[1] + .25, fi[2], .7, '#ff9a3a', .7, 8]]), faisceaux(POURSUITES.map(([a, b]) => [ici3(P.SCENE, a), ici3(P.SCENE, b), .32, '#fff0d0', .55, .05]))); await respire(); T.finir(); await respire();
  /* --- la nature --- */
  arbres(ile); semis(ile); await respire(); await gazon(ile, { n: allege() ? 3500 : 7600, h: .27 }); await respire(); eaux(ile, { couleur: '#3fa6d8', fond: '#124a7a' }); 
  for (const [L, p, o] of [[P.IRLANDE, CHEMINEE, { couleur: '#d8d4cc', taille: .6, monte: 1.5, n: 6, opacite: .3 }], [P.GARE, VAPEUR, { couleur: '#f4f4f8', taille: .8, monte: 1.4, n: 7, opacite: .35 }]]) fumee(G, ...ici3(L, p), o);
  fumee(G, ...ici3(P.ALASKA, FUMEE_BUS), { couleur: '#d8dce6', taille: .9, monte: 1.8, n: 8, opacite: .3 });
  aura(ile, this.couleur); const majD = debris(ile, { n: 18, mousse: false });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: P.VUES };
} };
