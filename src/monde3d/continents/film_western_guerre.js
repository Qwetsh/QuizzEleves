/* CONTINENT « WESTERNS ET FILMS DE GUERRE » : une journée de tournage, de l'aube du désert au couchant de la jungle, et un train qui relie tous les films avec une équipe de cinéma sur son dernier wagon.
   Le plan est dans film_western_guerre/plan.js, un fichier par lieu à côté. */
import { creerIle, modele, semer, gazon, eaux, aura, debris, cailloux, poussiere, distPolyligne, cascade } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, lueurs, halos, allege } from './film_western_guerre/communs.js';
import * as P from './film_western_guerre/plan.js';
import { allumette, caravane } from './film_western_guerre/desert.js';
import { buttes, diligence, guetteur } from './film_western_guerre/vallee.js';
import { courbe, voie, train, gare } from './film_western_guerre/rail.js';
import { ville, tournage } from './film_western_guerre/ville.js';
import { pont, rocher, sentier, jungle } from './film_western_guerre/pont.js';
import { soleil, escadrille, rive } from './film_western_guerre/couchant.js';
import { bombe } from './film_western_guerre/bombe.js';
import { duel3, corbeaux } from './film_western_guerre/duel3.js';
import { camp, tunnels } from './film_western_guerre/camp.js';
import { prairie } from './film_western_guerre/prairie.js';
import { cheval3 } from './film_western_guerre/peplum.js';
import { tranchee } from './film_western_guerre/tranchee.js';
import { porte, boue } from './film_western_guerre/porte.js';
import { trone } from './film_western_guerre/trone.js';
import { flore, semis, virevoltants } from './film_western_guerre/flore.js';
/* Ce que les cailloux, l'herbe et la flore doivent contourner : [x, z, rayon] */
const PRIS = [[-16.6, -1.7, 1], [P.BUTTE[0], P.BUTTE[1], 3.2], [P.MESA[0], P.MESA[1], 3], [-13, -9, 1.3], [-10.8, -3.6, 1.3], [1.3, -4.4, 1.6], [-1.4, -3.5, 1], [.6, -2.8, 1.1], [7.1, -5.6, 3.8], [3.6, -5.2, 1.6], [2.0, -7.6, 1.5], [7.1, -10.4, 1.6], [7.4, -.4, 2.2], [14.8, -5.9, 3], [12.2, -3.7, 1.6], [17.4, -3.3, .8], [18.8, -2.8, .8], [19.4, -6.3, 2], [P.DUEL3[0], P.DUEL3[1], 3.4], [P.CAMP[0], P.CAMP[1], 2.2], [-9, 2.9, 1], [-3.2, 2.9, 1], [-10, 3.9, 1.7], [-11.2, 6, .9], [-3, 1.3, .6], [-1.5, 3.4, .6], [-4.4, 5.6, .5], [P.PORTE[0], P.PORTE[1], 2], [P.TRONE[0], P.TRONE[1], 1.9], [P.PRAIRIE[0], P.PRAIRIE[1], 1.9], [1.9, 8.2, 1.3], [3.6, 7.0, 1.3], [5.6, 7.4, 1.2], [7.6, 7.4, 1.8], [7.4, 9.6, 1.5], [P.CHEVAL[0], P.CHEVAL[1], 1.9], [18.4, 4.3, 1.6], [13.3, 9.4, 1.2], [11.2, 9.7, 1.4], [15.4, 8.6, 1.4], [13.4, 7.5, 1], [11.6, 8.1, .8], [15.4, 6.9, .8], [13.8, 10.0, 1.2]];
export default { id: 'film_western_guerre', nom: 'Westerns et films de guerre', couleur: '#ff9a2e', async construire() {
  await respire(); const ile = await creerIle({ graine: 74, bosses: 0, profondeur: 11.5, lianes: .4, plats: P.PLATS, relief: P.relief, sol: P.sol, rivieres: [{ pts: P.RIVIERE, largeur: 1.7, creux: 1.0 }], palette: { herbe: '#b8923e', herbe2: '#d9b052', foret: '#5d8238', terre: '#b8603a', roche: '#b05a3c', roche2: '#6a3048', sable: '#ecbf72', neige: '#6b4530', dalle: '#6e4c38', pave: '#d8b088', mousse: '#a8883c', cristal: '#ffb03a' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(23), T = new Troupe(G), L = []; k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const C = courbe(), rail = C.getSpacedPoints(60).map(p => [p.x, p.z]), libre0 = ile.libre, [a, b, u, v] = P.PISTE; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7 && distPolyligne(rail, x, z)[0] > .55 + r * .6 && Math.abs(Math.hypot((x - a) / u, (z - b) / v) - 1) * v > .5 + r * .5;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); };
  /* --- l'aube, la vallée rouge --- */
  await ici(P.AUBE, () => allumette(k, T, G)); caravane(T, H); await respire(); await buttes(k, respire); diligence(T, H); await respire(); await ici([-10.8, -3.55, H(-10.8, -3.55) - .05], () => guetteur(k, T));
  /* --- midi : le train, la gare, la ville --- */
  const long = voie(k, C, H); await respire(); train(T, C, long); await respire(); await ici(P.GARE, () => gare(k, T)); await ici(P.VILLE, () => ville(k, T)); await ici(P.TOURNAGE, () => tournage(k, T));
  /* --- le couchant : le pont, la jungle, les hélicoptères --- */
  const charge = pont(k, H); await respire(); rocher(k, H); sentier(k, T, H, charge); await respire(); jungle(k, ile); await respire(); soleil(G); escadrille(T); rive(k, T, H); await respire(); bombe(T);
  /* --- devant la route --- */
  await ici(P.DUEL3, () => duel3(k, T)); await ici(P.CAMP, () => camp(k, T)); tunnels(k, T, H); await respire(); await ici(P.PRAIRIE, () => prairie(k, T, H, P.PRAIRIE[0], P.PRAIRIE[1])); await ici(P.CHEVAL, () => cheval3(k, T)); tranchee(k, T, H); await respire(); await ici(P.PORTE, () => porte(k, T)); boue(k, T, H, P.SENTIERS[2]); await respire();
  await ici([...P.TRONE.slice(0, 2), H(...P.TRONE), P.TRONE[3]], () => trone(k, T)); corbeaux(T, -10.35, H(-10.2, 10.2) + 1.62, 10.3); virevoltants(T, H); flore(ile, k); await respire();
  L.push([P.AUBE[0], P.AUBE[1], 2, '#ffb45a', .5], [-17, -5.4, 3.4, '#ffb45a', .5], [7.1, -4.4, 3.4, '#ffc070', .5], [14.6, -8.2, 4, '#ff7a2c', .6], [P.PRAIRIE[0], P.PRAIRIE[1], 2.2, '#ff8a2a', .9], [P.DUEL3[0], P.DUEL3[1], 2.6, '#ffd08a', .35], [P.PORTE[0], P.PORTE[1] - 1.6, 1.8, '#ffdc9a', .6]);
  G.add(k.groupe(), lueurs(ile, L), halos([[P.PRAIRIE[0], P.PRAIRIE[2] + .4, P.PRAIRIE[1], 1.3, '#ff9a3a', .9, 6]])); await respire(); T.finir(); await respire();
  /* --- la nature --- */
  semer(ile, modele('mort', 0), [{ x: -10.2, z: 10.2, s: .85, ry: 1 }, { x: -13.6, z: -4.0, s: .6, ry: 3 }]); semis(ile); await respire(); await gazon(ile, { n: allege() ? 3500 : 7600, h: .27 }); await respire(); cailloux(ile, { n: 36, s: [.12, .42], mousse: false }); eaux(ile, { couleur: '#4f9a86', fond: '#1f4a4a' }); cascade(G, { x: 14.6, y: 1.2, z: -10.15, dx: .05, dz: 1, largeur: .95, hauteur: 1.4, couleur: '#5fae9a', fond: '#1f4a4a' }); poussiere(ile, { n: 120, couleur: '#ffd08a' }); aura(ile, this.couleur); const majD = debris(ile, { n: 18, mousse: false });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: { aube: { cible: [-16.8, 2.1, -3.4], dist: 13, az: 6, el: 13 }, vallee: { cible: [-8.4, 3.6, -7.0], dist: 20, az: -4, el: 15 }, gare: { cible: [1.0, 1.0, -3.8], dist: 10, az: -16, el: 22 }, ville: { cible: [6.9, 1.7, -4.6], dist: 14.5, az: -2, el: 20 }, pont: { cible: [14.8, 2.4, -5.6], dist: 15.5, az: -6, el: 14 }, evasion: { cible: [-6.2, .9, 3.0], dist: 11.5, az: 4, el: 22 }, trio: { cible: [-6.7, .5, 8.8], dist: 10, az: 0, el: 32 }, prairie: { cible: [3.0, .9, 8.8], dist: 14, az: 2, el: 22 }, peplum: { cible: [14.9, 1.0, 6.6], dist: 14.5, az: -8, el: 23 }, porte: { cible: [-15.4, .9, 6.9], dist: 10.5, az: 4, el: 15 } } };
} };
