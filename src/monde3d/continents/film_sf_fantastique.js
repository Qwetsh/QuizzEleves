/* CONTINENT « SCIENCE-FICTION ET FANTASTIQUE » : une planète rouge. La route la traverse comme une frise du temps, de l'aube de l'humanité et de son monolithe noir jusqu'à la mégapole de néons sous la pluie,
   en passant sous le vaisseau-mère suspendu au-dessus de la montagne en table. Le plan est dans film_sf_fantastique/plan.js, un fichier par lieu à côté. */
import { creerIle, modele, semer, gazon, eaux, aura, debris, cailloux, lucioles, fumee, etincelles, distPolyligne } from '../socle/index.js';
import { Kit, Ampoules, lueurs, Troupe, halos, allege, CYAN, FUCHSIA, AMBRE, NEON } from './film_sf_fantastique/communs.js';
import * as P from './film_sf_fantastique/plan.js';
import { aube, SOLEIL_AUBE } from './film_sf_fantastique/aube.js';
import * as sable from './film_sf_fantastique/ver.js';
import { montagne, vaisseau } from './film_sf_fantastique/vaisseau.js';
import { cite } from './film_sf_fantastique/cite.js';
import { trone } from './film_sf_fantastique/trone.js';
import { signal, puree } from './film_sf_fantastique/signal.js';
import { soucoupe } from './film_sf_fantastique/soucoupe.js';
import { statue, cavalier } from './film_sf_fantastique/plage.js';
import { labyrinthe } from './film_sf_fantastique/labyrinthe.js';
import { lune } from './film_sf_fantastique/lune.js';
import { visiteur, DOIGTS } from './film_sf_fantastique/visiteur.js';
import { code } from './film_sf_fantastique/code.js';
import { dragon } from './film_sf_fantastique/dragon.js';
import { armoire, LANTERNE } from './film_sf_fantastique/armoire.js';
import { flore, touffes, balises } from './film_sf_fantastique/flore.js';
import { respire } from '../socle/respire.js';
/* Ce que les cailloux, l'herbe et la flore doivent contourner : [x, z, rayon] */
const PRIS = [[...P.AUBE.slice(0, 2), 3.4], [P.VER[0], P.VER[1], 2.4], [P.BOSSE[0], P.BOSSE[1], 2.7], [-6.8, -5.2, 2.6], [P.MONT[0], P.MONT[1], 4.3], [P.SIGNAL[0], P.SIGNAL[1], 2.8], [P.PUREE[0], P.PUREE[1], 1.7], [P.CITE[0], P.CITE[1], 4.8], [12.2, -8.4, 2.4], [18.4, -4.8, 1.8], [P.TRONE[0], P.TRONE[1], 2], [P.SOUCOUPE[0], P.SOUCOUPE[1], 3.2], [-4.1, 6.4, 1.6], [-2.4, 4.9, 1.5], [-8.6, 6.4, 1.2], [P.LABY[0], P.LABY[1], 2.9], [-9.5, 10.4, 1], [P.LUNE[0], P.LUNE[1], 3], [P.VISITEUR[0], P.VISITEUR[1], 2.6], [P.CODE[0], P.CODE[1], 2.9], [P.STATUE[0], P.STATUE[1], 1.6], [-12.4, 9.8, 1.6], [P.CAVALIER[0], P.CAVALIER[1], 2], [P.ARMOIRE[0], P.ARMOIRE[1], 1.7]];
export default { id: 'film_sf_fantastique', nom: 'Science-fiction et fantastique', couleur: '#23dcc6', async construire() {
  await respire(); const ile = await creerIle({ graine: 58, bosses: 0, profondeur: 11.5, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.MER], rivieres: [{ pts: P.CHUTE, largeur: 1.5, creux: .5 }], palette: { herbe: '#a8404e', herbe2: '#d9705a', foret: '#3f7a5a', terre: '#a4553f', roche: '#c06a5a', roche2: '#6a3560', sable: '#ea9c66', neige: '#c9c1d8', dalle: '#4a5488', pave: '#9d94c4', mousse: '#c9505a', cristal: '#5ff0ff' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(17), T = new Troupe(G), amp = new Ampoules(), L = [], A = []; k.eclat = 1.5; k.varie = .035;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); }, halo = ([X, Z, h, ry = 0], [x, y, z], ...o) => A.push([X + x * Math.cos(ry) + z * Math.sin(ry), h + y, Z - x * Math.sin(ry) + z * Math.cos(ry), ...o]);
  /* --- le désert de l'ouest : l'aube, le ver, ses cavaliers --- */
  await ici(P.AUBE, () => aube(k, T)); halo(P.AUBE, [SOLEIL_AUBE[0], SOLEIL_AUBE[1], SOLEIL_AUBE[2] - .4], 3.6, '#ffb45a', .85);
  await ici(P.VER, () => sable.ver(k, T)); await ici(P.BOSSE, () => sable.dos(k, T)); await ici([-5.0, -5.9, H(-5.0, -5.9)], () => sable.marteleur(k, T)); sable.promeneur(k, T, H);
  /* --- la rencontre : la montagne, le vaisseau, le tableau de lumières, la purée --- */
  await ici(P.MONT, () => montagne(k)); await ici(P.MONT, () => vaisseau(k, T, G)); await ici(P.SIGNAL, () => signal(k, T)); await ici(P.PUREE, () => puree(k, T));
  /* --- le futur : la mégapole et la femme-machine --- */
  await ici(P.CITE, () => cite(k, T, G)); await ici(P.TRONE, () => trone(k, T));
  /* --- devant la route --- */
  await ici(P.SOUCOUPE, () => k.dans(0, 0, 0, .5, .93, () => soucoupe(k, T))); await ici(P.STATUE, () => statue(k, T)); cavalier(k, T, H, P.CAVALIER[0], P.CAVALIER[1]); await ici(P.LABY, () => labyrinthe(k, T)); await ici(P.LUNE, () => lune(k, T));
  await ici(P.VISITEUR, () => visiteur(k, T)); halo(P.VISITEUR, DOIGTS, .75, '#ffb45a', 1.1, 1.9); await ici(P.CODE, () => code(k, T, G)); await ici(P.ARMOIRE, () => armoire(k, T, G)); halo(P.ARMOIRE, LANTERNE, 1.1, '#ffb45a', .8);
  dragon(T); await respire(); balises(k, amp, ile); flore(ile, k); await respire();
  /* --- lueurs au sol : [x, z, rayon, couleur, force] --- */
  L.push([P.AUBE[0], -2.6, 3, '#ffb45a', .5], [13.2, -3.9, 1.7, FUCHSIA, .9], [15.6, -3.8, 1.8, CYAN, .7], [17.6, -4.2, 1.5, AMBRE, .8], [P.TRONE[0], P.TRONE[1], 2.4, CYAN, .7], [5, -1.6, 2.6, '#c9a0ff', .5], [-4.6, 5.2, 2.2, '#ffe0a0', .8], [P.SOUCOUPE[0], P.SOUCOUPE[1], 3.2, CYAN, .6], [P.CODE[0], P.CODE[1], 2.9, NEON, .5], [P.ARMOIRE[0] + .6, P.ARMOIRE[1] + .1, 1.7, '#ffb45a', .7], [P.VISITEUR[0], P.VISITEUR[1] + .4, 1.8, '#ffb45a', .6]);
  G.add(k.groupe(), amp.maille(), lueurs({ ...ile, hauteur: (x, z) => z < -2.9 && x > 11.3 ? H(x, z) + .06 : Math.hypot(x - P.CODE[0], z - P.CODE[1]) < 2.95 ? P.CODE[2] + .02 : H(x, z) }, L), halos(A)); await respire(); T.finir(); await respire();
  /* --- la nature de la planète --- */
  semer(ile, modele('sapin', 0), [[-1.75, -1.0, .42], [1.5, -1.35, .4], [-.3, -1.7, .36], [2.35, .9, .34]].map(([x, z, s], i) => ({ x: P.VISITEUR[0] + x, z: P.VISITEUR[1] + z, s, ry: i }))); touffes(ile); await respire();
  await gazon(ile, { n: allege() ? 3000 : 7000, h: .27 }); await respire(); cailloux(ile, { n: 34, s: [.12, .42] }); eaux(ile, { couleur: '#3fc4c8', fond: '#1d4f86', berges: false }); lucioles(ile, { n: 40, couleur: '#8ffff0' }); aura(ile, this.couleur); const majD = debris(ile, { n: 20 });
  fumee(G, P.CITE[0] - 1.9, .2, P.CITE[1] + 2.9, { couleur: '#b9a8e0', taille: .55, monte: 1.8, n: 8, opacite: .3 }); fumee(G, P.CITE[0] + .9, .8, P.CITE[1] + 1.7, { couleur: '#f0e4f4', taille: .3, monte: 1.1, n: 7, opacite: .35 }); fumee(G, P.VER[0], .5, P.VER[1] + .9, { couleur: '#f0b98a', taille: 1.5, monte: 1.0, n: 12, opacite: .32 }); fumee(G, P.LUNE[0] - 1.2, 1.15, P.LUNE[1] + 1.05, { couleur: '#fff3d8', taille: .4, monte: 1.0, n: 8, opacite: .35 }); etincelles(G, P.MONT[0], 5.7, P.MONT[1], { n: 26, couleur: '#ffe6a8', taille: .14, monte: 2.0, rayon: 1 });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: { aube: { cible: [-15.4, 3.0, -3.6], dist: 17, az: 8, el: 14 }, ver: { cible: [-7.6, 2.8, -7.6], dist: 17, az: -6, el: 16 }, vaisseau: { cible: [4.9, 6.2, -6.5], dist: 27, az: -8, el: 8 }, cite: { cible: [14.2, 3.6, -5.6], dist: 21, az: -4, el: 13 }, soucoupe: { cible: [-4.7, 1.0, 4.8], dist: 12.5, az: 8, el: 24 }, plage: { cible: [-14.0, 1.3, 7.6], dist: 12.5, az: 10, el: 18 }, labyrinthe: { cible: [-6.9, .9, 9.6], dist: 11.5, az: 6, el: 27 }, lune: { cible: [4.0, 1.4, 9.6], dist: 11.5, az: 4, el: 15 }, visiteur: { cible: [10.1, .8, 6.5], dist: 8.5, az: 0, el: 20 }, code: { cible: [15.0, 1.0, 6.1], dist: 10.5, az: -4, el: 20 } } };
} };
