/* CONTINENT « MUSIQUE POPULAIRE » : le grand festival, au coucher du soleil ; chaque genre a son coin.
   Le plan est dans musique_populaire/plan.js, un fichier par lieu à côté. Les références se lisent à la tenue de scène, à la pose, à la pochette ou à l'instrument : passage piéton à quatre, prisme et mur blanc, gant blanc et dalles qui s'allument,
   combinaison blanche au casino, robots casqués dans la pyramide, veste jaune au poing levé, guitare en feu dans la boue, rockeur hélitreuillé, piste disco. Aucun visage, aucun nom, aucun logo, aucun titre. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles } from '../socle/index.js';
import { Kit, ici, troupe } from './musique_populaire/communs.js';
import { SCENE, GUITARE, AMPLI, SOUL, RADIO, TAMBOURS, JUKE, STUDIO, DISQUES, CAFE, BUS, HIPHOP, PLATINE, SYNTHES, AFRIQUE, CASQUE, FOLK, PONTONS, CUIVRES, SON, TENTES, LAGON, LAGUNE, PLATS, PASSAGE, TROTTOIR, CASINO, MUR, BOUE, PYRAMIDE, relief, sol, depuis } from './musique_populaire/plan.js';
import { plateau, arche, sonorisation, vie as vieScene } from './musique_populaire/scene.js';
import { foule, barrieres, regie, REGIE } from './musique_populaire/public.js';
import { socle as socleGuitare, corps, escalier, terrasse, cordes } from './musique_populaire/guitare.js';
import { ampli, scene as sceneRock, branchement, vie as vieRock } from './musique_populaire/rock.js';
import { club, enseigne, terrasse as terrasseSoul, vie as vieSoul } from './musique_populaire/soul.js';
import { socle as soclePlatine, bras, spectateurs, vie as viePlatine } from './musique_populaire/platine.js';
import { tapis, maisons, village, vie as vieTambours } from './musique_populaire/tambours.js';
import { murs, regie as regieStudio, cabine, magnetophone, abords as abordsStudio } from './musique_populaire/studio.js';
import { maison as maisonCafe, terrasse as terrasseCafe, vie as vieCafe } from './musique_populaire/cafe.js';
import { mur, poste, piste, vie as vieDanse, vieDJ, vieRap } from './musique_populaire/hiphop.js';
import { murDeSon, ponton, surf, vie as viePlage } from './musique_populaire/plage.js';
import { toile, cercle, vie as vieAfrique } from './musique_populaire/afrique.js';
import { synthes, vieSynthes, juke, disques, radio, ondes, bus, materiel, tente, casque, piquenique } from './musique_populaire/petits.js';
import { promenade, notes } from './musique_populaire/promenade.js';
import { reserves, plantes, mobilier, lisiere, campeurs } from './musique_populaire/abords.js';
import { passage } from './musique_populaire/passage.js';
import { trottoir, vie as vieTrottoir } from './musique_populaire/trottoir.js';
import { casino, vie as vieCasino } from './musique_populaire/casino.js';
import { pyramide, vie as viePyramide } from './musique_populaire/pyramide.js';
import { mur as murBlanc, vie as vieMur } from './musique_populaire/mur.js';
import { vie as vieHelico } from './musique_populaire/helico.js';
import { boue, vie as vieBoue } from './musique_populaire/boue.js';
import { piste as pisteDisco, vie as vieDisco } from './musique_populaire/disco.js';
import { respire } from '../socle/respire.js';
export default { id: 'musique_populaire', nom: 'Musique populaire', couleur: '#b45cff', async construire() {
  await respire(); const ile = await creerIle({ graine: 83, bosses: 0, amplitude: -2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#6fa83a', herbe2: '#a9c653', foret: '#6f8a4a', terre: '#b08a68', roche: '#b08a9e', roche2: '#6a4a86', sable: '#f2d29a', neige: '#f3f7ff', dalle: '#dcbfc4', pave: '#cda483', mousse: '#79ad46', cristal: '#d58cff' }, lacs: [{ x: LAGON[0], z: LAGON[1], rx: 1.9, rz: 1.0, y: -.02, creux: .8 }], rivieres: [{ pts: LAGUNE, largeur: 1.8, creux: .6 }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(29); k.eclat = 1.35;
  await reserves(ile);
  /* --- la grande scène et son public --- */
  ici(k, SCENE, plateau);
  ici(k, SCENE, arche);
  ici(k, SCENE, sonorisation);
  await barrieres(k, H);
  ici(k, REGIE, regie);
  /* --- la guitare-tour, l'ampli, le club de soul, la radio --- */
  ici(k, GUITARE, socleGuitare);
  ici(k, GUITARE, corps);
  ici(k, GUITARE, escalier);
  ici(k, GUITARE, terrasse);
  ici(k, AMPLI, ampli);
  ici(k, AMPLI, sceneRock);
  await branchement(k, H);
  ici(k, SOUL, club);
  ici(k, SOUL, enseigne);
  ici(k, SOUL, terrasseSoul);
  ici(k, RADIO, radio);
  await respire(); ici(k, [FOLK[0], FOLK[1], H(FOLK[0], FOLK[1]) + .03, FOLK[3]], piquenique);
  /* --- la batterie-village, le studio, le magasin, le juke-box --- */
  ici(k, TAMBOURS, tapis);
  ici(k, TAMBOURS, maisons);
  ici(k, TAMBOURS, village);
  ici(k, STUDIO, murs, .9);
  ici(k, STUDIO, regieStudio, .9);
  ici(k, STUDIO, cabine, .9);
  ici(k, STUDIO, abordsStudio, .9);
  ici(k, DISQUES, disques, .8);
  ici(k, JUKE, juke, .84);
  /* --- le café, le camping, la cour --- */
  ici(k, CAFE, maisonCafe);
  ici(k, CAFE, terrasseCafe);
  ici(k, BUS, bus, .92);
  ici(k, BUS, materiel);
  campement(k, H);
  await campeurs(k, -13.35, H(-13.35, 8.95), 8.95);
  await respire(); ici(k, HIPHOP, q => q.dans(0, 0, -1.95, 0, 1, () => mur(q)));
  await respire(); ici(k, HIPHOP, q => q.dans(-1.1, 0, -1.15, .1, .9, () => poste(q)));
  await respire(); ici(k, HIPHOP, q => q.dans(.35, 0, .75, 0, 1, () => piste(q)));
  /* --- la platine, les synthétiseurs, le casque, les percussions --- */
  ici(k, PLATINE, soclePlatine);
  ici(k, PLATINE, bras);
  ici(k, PLATINE, spectateurs);
  ici(k, SYNTHES, synthes);
  ici(k, CASQUE, casque, .82);
  ici(k, AFRIQUE, toile);
  ici(k, AFRIQUE, cercle);
  /* --- les clins d'œil entre les lieux --- */
  await respire(); ici(k, PASSAGE, passage);
  ici(k, TROTTOIR, trottoir);
  await respire(); ici(k, CASINO, casino);
  await respire(); ici(k, PYRAMIDE, pyramide);
  await respire(); ici(k, MUR, murBlanc);
  await respire(); ici(k, BOUE, boue);
  ici(k, CASQUE, pisteDisco, .82);
  /* --- la plage --- */
  ici(k, SON, murDeSon, .84);
  ici(k, PONTONS, ponton, .9);
  await respire(); await surf(k, H, [[19.75, 3.55, '#ff62a8', -.5], [19.95, 3.3, '#27b8bd', -.7]]);
  await mobilier(ile, k, H);
  /* --- ce qui bouge --- */
  const mobiles = [];
  mobiles.push(placer(k, SCENE, vieScene));
  mobiles.push(foule(ile));
  mobiles.push(placer(k, GUITARE, cordes));
  mobiles.push(placer(k, AMPLI, vieRock));
  mobiles.push(placer(k, SOUL, vieSoul));
  mobiles.push(placer(k, RADIO, ondes));
  mobiles.push(placer(k, PLATINE, viePlatine));
  await respire(); mobiles.push(placer(k, TAMBOURS, vieTambours));
  await respire(); mobiles.push(placer(k, STUDIO, magnetophone, .9));
  mobiles.push(placer(k, CAFE, vieCafe));
  await respire(); mobiles.push(placer(k, HIPHOP, q => ici2(q, .35, .75, 0, vieDanse)));
  await respire(); mobiles.push(placer(k, HIPHOP, q => ici2(q, -1.1, -1.15, .1, vieDJ, .9)));
  await respire(); mobiles.push(placer(k, HIPHOP, q => ici2(q, 1.75, -.95, -.35, vieRap)));
  mobiles.push(placer(k, AFRIQUE, vieAfrique));
  await respire(); mobiles.push(viePlage(k, f => ici(k, PONTONS, f, .9), f => ici(k, CUIVRES, f), [LAGON[0] - .3, LAGON[1] + .1, ile.eau?.(LAGON[0], LAGON[1]) ?? 0, .4]));
  mobiles.push(placer(k, SYNTHES, vieSynthes));
  await respire(); mobiles.push(placer(k, TROTTOIR, vieTrottoir));
  mobiles.push(placer(k, CASINO, vieCasino));
  await respire(); mobiles.push(placer(k, PYRAMIDE, viePyramide));
  mobiles.push(placer(k, MUR, vieMur));
  await respire(); mobiles.push(placer(k, AMPLI, vieHelico));
  await respire(); mobiles.push(placer(k, BOUE, vieBoue));
  await respire(); mobiles.push(placer(k, CASQUE, vieDisco, .82));
  mobiles.push(promenade(ile, k, H));
  for (const m of mobiles) G.add(m.groupe);
  await respire(); mobiles.push(notes(G, [[SCENE[0] - 2, 6.4, SCENE[1] + 3, '#ffd66b'], [SCENE[0] + 2.4, 6.4, SCENE[1] + 3, '#ff9fc6'], [GUITARE[0] - .8, 6.6, GUITARE[1] + 1.2, '#fff0dc'], [SOUL[0], 3.9, SOUL[1] + 1, '#ffc548'], [CAFE[0], 2.0, CAFE[1], '#ff8aa8'], [18.0, 2.0, 5.2, '#8ff0e0'], [TAMBOURS[0] + 1.5, 4.6, TAMBOURS[1], '#8ff0e0'], [AFRIQUE[0], 2.0, AFRIQUE[1], '#ffc548']]));
  G.add(k.groupe());
  await troupe(G);
  /* --- végétation, eau, air --- */
  await plantes(ile);
  await lisiere(ile);
  await respire(); fleurs(ile, { n: 420, couleurs: ['#c98ae8', '#fff6ea', '#ff7fb0', '#ffd24a'], graine: 6, s: [.55, .95] });
  await respire(); cailloux(ile, { n: 26, s: [.1, .28], graine: 7 });
  await gazon(ile, { n: 9800, h: .25 });
  await respire(); eaux(ile, { couleur: '#35c3d0', fond: '#136a8c', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); lucioles(ile, { n: 40, couleur: '#ffd0f0', taille: .1, haut: 3 });
  return { ile, groupe: G, maj(t) { d(t); for (const m of mobiles) m.maj(t); }, vues: { scene: { cible: [-3.3, 3.6, -7], dist: 21, az: 5, el: 22 }, guitare: { cible: [14.4, 4.4, -5.9], dist: 19, az: -12, el: 18 }, platine: { cible: [4.5, .7, 5.1], dist: 13, az: -8, el: 38 }, tambours: { cible: [-15, 2.2, -6.9], dist: 14, az: 10, el: 24 }, studio: { cible: [-13.9, .8, 3.6], dist: 11, az: 6, el: 34 }, rock: { cible: [9.9, 2.6, -4.3], dist: 12, az: -4, el: 18 }, casino: { cible: [5.7, .9, -1.9], dist: 10, az: 0, el: 26 }, prisme: { cible: [16.2, 1.6, -1.5], dist: 9.5, az: -10, el: 20 }, soul: { cible: [6, 1.9, -7.2], dist: 11, az: 0, el: 24 }, cafe: { cible: [-10.9, .8, 7.9], dist: 9.5, az: 4, el: 30 }, hiphop: { cible: [-4.9, .7, 6.5], dist: 9.5, az: 4, el: 32 }, passage: { cible: [-1.5, .8, 5.8], dist: 7.5, az: 0, el: 26 }, boue: { cible: [-5.5, .5, 9.75], dist: 6.5, az: 0, el: 30 }, pyramide: { cible: [8.0, 1.3, 9.8], dist: 8, az: -3, el: 22 }, disco: { cible: [10.95, 1.0, 10.3], dist: 6.5, az: -4, el: 24 }, percussions: { cible: [11.7, .8, 6.8], dist: 8.5, az: -6, el: 32 }, plage: { cible: [16.6, .7, 5], dist: 11, az: -14, el: 32 }, clavier: { cible: [.5, .3, 11], dist: 13, az: 0, el: 36 }, camping: { cible: [-14.4, .6, 9], dist: 10, az: 4, el: 32 } } };
} };
/* Pose un lieu animé : son groupe reçoit la place courante du kit */
function placer(k, P, f, s = 1) { let r; ici(k, P, q => { r = f(q); }, s); return r; }
function ici2(k, x, z, ry, f, s = 1) { let r; k.dans(x, 0, z, ry, s, () => { r = f(k); }); return r; }
function campement(k, H) { for (const [x, z, ry, c, c2] of TENTES) k.dans(x, H(x, z), z, ry, 1, () => tente(k, c, c2)); }
