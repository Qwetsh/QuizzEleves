/* CONTINENT « FILMS D'ANIMATION » : le quartier qui s'est envolé. Un vieux monsieur a gonflé trop de ballons : sa maison est partie, et toute l'île avec, portée par des nuages d'été.
   Ici tout ce qui devrait rester tranquille se lève et marche : le château, les jouets, le palais qui pousse, la citrouille. Le long de la route, une frise de statuettes, une pose par image : un petit coureur y prend vie
   et traverse l'île en changeant de matière, du trait de crayon à l'image de synthèse. Le plan est dans film_animation/plan.js, un fichier par lieu à côté. */
import { creerIle, modele, semer, gazon, fleurs, eaux, aura, debris, cailloux, foret, fumee, etincelles, lucioles, distPolyligne } from '../socle/index.js';
import { Kit, Troupe, halos, lueurs, averse, allege } from './film_animation/communs.js';
import * as P from './film_animation/plan.js';
import { nuages, amarres } from './film_animation/nuages.js';
import { maisonAuxBallons } from './film_animation/maison.js';
import { chateau, CHEMINEES } from './film_animation/chateau.js';
import { bains, FUMEE_BAINS } from './film_animation/bains.js';
import { glace } from './film_animation/glace.js';
import { arret, pluieArret } from './film_animation/arret.js';
import { robot } from './film_animation/cubes.js';
import { vapeur, CHEMINEES_VAPEUR } from './film_animation/vapeur.js';
import { savane } from './film_animation/savane.js';
import { cuisine, VAPEUR_SOUPE } from './film_animation/cuisine.js';
import { lagon } from './film_animation/lagon.js';
import { chambre } from './film_animation/chambre.js';
import { carrosse, PANTOUFLE } from './film_animation/conte.js';
import { pate } from './film_animation/pate.js';
import { marais } from './film_animation/marais.js';
import { geant } from './film_animation/geant.js';
import { course } from './film_animation/course.js';
import { zootrope, roiSinge, moto } from './film_animation/tambour.js';
import { volants } from './film_animation/volants.js';
import { respire } from '../socle/respire.js';
/* Ce que les arbres, l'herbe et les fleurs doivent contourner : [x, z, rayon] */
const PRIS = [[P.CHATEAU[0], P.CHATEAU[1], 3.1], [P.ROBOT[0], P.ROBOT[1], 2.2], [P.ARRET[0], P.ARRET[1] + .6, 2.9], [P.MAISON[0], P.MAISON[1], 2.9], [P.MAISON[0], P.MAISON[1] + 2.4, 2.4], [P.TIRE[0] + .5, P.TIRE[1], 1.5], [P.BAINS[0], P.BAINS[1], 3.3], [11.6, -4.5, 2], [P.GLACE[0], P.GLACE[1], 2.9], [P.VAPEUR[0], P.VAPEUR[1], 2.3], [P.ROCHER[0], P.ROCHER[1], 3.4], [P.CUISINE[0], P.CUISINE[1], 1.9], [P.LAGON[0], P.LAGON[1], 3.6], [P.PATE[0], P.PATE[1], 1.5], [P.CHAMBRE[0], P.CHAMBRE[1], 2.7], [P.CARROSSE[0], P.CARROSSE[1], 1.8], [P.MARAIS[0], P.MARAIS[1], 2.7], [P.GEANT[0], P.GEANT[1], 2.2], [P.TAMBOUR[0], P.TAMBOUR[1] + .3, 1.4], [P.MOTO[0], P.MOTO[1], 1.3], [P.SINGE[0], P.SINGE[1], 1]];
export default { id: 'film_animation', nom: 'Films d’animation', couleur: '#7fc8ff', async construire() {
  await respire(); const ile = await creerIle({ graine: 41, bosses: 0, profondeur: 9.5, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: P.LACS, palette: { herbe: '#63b53a', herbe2: '#a5d84c', foret: '#4a7f3a', terre: '#b87f4e', roche: '#d9b08c', roche2: '#8a6aa8', sable: '#f3cd86', neige: '#eef6ff', dalle: '#5a5686', pave: '#f0cda4', mousse: '#7fc24a', cristal: '#ff9ad8' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(23), ciel = new Kit(24), T = new Troupe(G), L = [], A = []; k.eclat = 1.5; k.varie = .03;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); };
  /* --- le fond : ce qui marche, ce qui s'envole, ce qui pousse --- */
  await ici(P.CHATEAU, () => chateau(k, T)); await ici(P.MAISON, () => maisonAuxBallons(k, T, P.TIRE)); await ici(P.BAINS, () => bains(k, T, -.08 - P.BAINS[2])); await ici(P.GLACE, () => glace(k, T)); await ici(P.ARRET, () => arret(k, T)); await ici(P.ROBOT, () => robot(k, T));
  /* --- le devant : les scènes basses, d'ouest en est --- */
  await ici(P.VAPEUR, () => vapeur(k, T)); await ici(P.ROCHER, () => savane(k, T)); await ici(P.CUISINE, () => cuisine(k, T)); await ici(P.LAGON, () => lagon(k, T, G)); await ici(P.PATE, () => pate(k, T)); await ici(P.CHAMBRE, () => chambre(k, T)); await ici(P.CARROSSE, () => carrosse(k, T)); await ici(P.MARAIS, () => marais(k, T)); await ici(P.GEANT, () => geant(k, T)); await ici(P.TAMBOUR, () => zootrope(k, T)); await ici(P.SINGE, () => roiSinge(k, T)); await ici(P.MOTO, () => moto(k, T));
  course(k, T, ile); await respire(); volants(k, T); await respire();
  ciel.varie = .03; nuages(ciel, T, ile); amarres(k, T, ile); await respire();
  /* --- la pluie de l'arrêt, les fumées, les lumières --- */
  const loc = ([x, z, h, ry = 0], [a, b, c]) => [x + a * Math.cos(ry) + c * Math.sin(ry), h + b, z - a * Math.sin(ry) + c * Math.cos(ry)], pl = averse(allege() ? 90 : 170, pluieArret); pl.position.set(P.ARRET[0], P.ARRET[2], P.ARRET[1]); G.add(pl);
  for (const c of CHEMINEES) fumee(G, ...loc(P.CHATEAU, [c[0], c[1] + 2.2, c[2]]), { couleur: '#6a6474', taille: .55, monte: 2.2, n: 9, opacite: .5 }); fumee(G, ...loc(P.BAINS, FUMEE_BAINS), { couleur: '#e8e0ee', taille: .7, monte: 2.4, n: 9, opacite: .45 }); fumee(G, ...loc(P.VAPEUR, CHEMINEES_VAPEUR), { couleur: '#d8d4d0', taille: .4, monte: 1.4, n: 7, opacite: .55 }); fumee(G, ...loc(P.CUISINE, VAPEUR_SOUPE), { couleur: '#fff3e0', taille: .3, monte: .8, n: 6, opacite: .4 });
  etincelles(G, ...loc(P.CARROSSE, [-.3, 1, 0]), { n: allege() ? 14 : 30, couleur: '#ffe9a0', taille: .1, monte: 1.6, rayon: 1.5 }); etincelles(G, ...loc(P.GLACE, [0, 1.5, .5]), { n: allege() ? 14 : 30, couleur: '#d8f4ff', taille: .1, monte: 2.6, rayon: 1.8 });
  for (const [x, y, z] of [[-1.3, .3, 1.8], [0, 1.7, 2.2], [0, 3.2, 1.6]]) A.push([...loc(P.BAINS, [x, y, z]), 1.5, '#ff9a40', .32]); A.push([...loc(P.ARRET, [-1.22, 2.5, 1.55]), .9, '#ffe0a0', .5], [...loc(P.CARROSSE, PANTOUFLE), .6, '#bfeaff', .7, 2], [...loc(P.CARROSSE, [-.3, 1, .8]), 1.0, '#ffd070', .35], [...loc(P.MARAIS, [-.75, 1.1, .1]), 1.0, '#ffc060', .35], [...loc(P.GEANT, [0, 2.5, .3]), 1.0, '#fff0b0', .4]);
  L.push([P.BAINS[0], P.BAINS[1] + 2.6, 3, '#ff9a40', .8], [P.MARAIS[0] - .5, P.MARAIS[1] + .3, 1.6, '#ffb050', .7], [P.CARROSSE[0] - .3, P.CARROSSE[1] + 1, 1.3, '#ffd070', .6], [P.CUISINE[0] - .7, P.CUISINE[1] + .3, .9, '#ff9a40', .6]);
  G.add(k.groupe(), ciel.groupe({ ombre: false }), lueurs(ile, L), halos(A)); await respire(); T.finir(); await respire();
  await gazon(ile, { n: allege() ? 4000 : 9000, h: .26 }); await respire(); /* --- verdure : quelques grands arbres au fond, des buissons ronds sur les bords --- */
  const pose = (e, l) => { const L = l.filter(([x, z]) => ile.libre(x, z, .3)).map(([x, z, s], i) => ({ x, z, s, ry: i * 2.1 })); for (const v of [0, 1]) semer(ile, modele(e, v), L.filter((_, i) => i % 2 === v)); }; pose('pommier', [[-2.6, -9.6, 1.25], [6.6, -8.8, 1.2], [5.6, -10.4, 1.35], [-9.6, -9.6, 1.1], [-20.2, -2.6, .9]]); pose('buisson', [[-13.6, 10.4, 1], [-4.2, 12.6, 1.1], [-1.2, 12.6, .9], [3.4, 13, 1], [13.6, 10.6, 1], [17.6, 8.0, 1.1], [10.4, 7.4, .8], [-19.8, 3.0, 1], [-.9, -5.6, .9], [6.2, -5.6, .9], [20.6, 2.2, .8]]); await respire();
  cailloux(ile, { n: 34, s: [.1, .26] }); fleurs(ile, { n: allege() ? 120 : 220, couleurs: ['#ff5fa8', '#ffd23a', '#ffffff', '#5a8aff'] }); lucioles(ile, { n: 40, couleur: '#ffe0a0' }); await respire(); eaux(ile, { couleur: '#38c0e8', fond: '#1a64b8', berges: false }); aura(ile, this.couleur); const majD = debris(ile, { n: 14 });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: { vapeur: { cible: [-16.8, 1.1, 5.9], dist: 10, az: 0, el: 22 }, maison: { cible: [1.7, 5.0, -6.5], dist: 23, az: -6, el: 10 }, chateau: { cible: [-16.4, 3.0, -4.4], dist: 15, az: 8, el: 12 }, bains: { cible: [11.8, 2.8, -7], dist: 16, az: -6, el: 14 }, glace: { cible: [17.8, 2.2, -5.2], dist: 13, az: -12, el: 14 }, arret: { cible: [-6.4, 1.6, -4.6], dist: 11, az: 0, el: 14 }, savane: { cible: [-10.8, 1.4, 7.4], dist: 12, az: 6, el: 18 }, lagon: { cible: [-3.6, .9, 7.6], dist: 11.5, az: 0, el: 24 }, chambre: { cible: [5.8, 1.0, 8.6], dist: 12.5, az: 0, el: 24 }, marais: { cible: [14.8, 1.2, 6.2], dist: 13, az: 0, el: 20 } } };
} };
