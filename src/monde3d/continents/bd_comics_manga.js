/* BD, COMICS ET MANGAS : une planche de bande dessinée devenue un pays. Tout est cerné d'encre ; la route et les gouttières de papier séparent les cases,
   et chaque case a son style : ligne claire, super-héros, manga en noir et blanc, gaulois, Far West, science-fiction.
   Les clins d'œil sont francs et se lisent de loin, à égalité entre franco-belge, comics et manga : silhouettes, couleurs, grands accessoires.
   Aucun mot, aucun titre, aucun logo, aucun visage de personne réelle.
   Le plan est dans bd_comics_manga/plan.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles, fumee } from '../socle/index.js';
import { Kit, Bassins, B, ici, placer } from './bd_comics_manga/communs.js';
import { PLANCHE, PARVIS, FESTIVAL, VILLE, RUE, MANGA, GAULOIS, TABLE, PRESSE, ENCRIER, OUEST, ESPACE, FEUILLE, KIOSQUE, RIVIERE, PLATS, relief, sol, depuis } from './bd_comics_manga/plan.js';
import { gauche, droite, pages, reliure, espace, fusee, main, jungle, queue, mer, bateau, lignes, impact, nuit, tisseur, robot, tete, bois, autrice, Y0 } from './bd_comics_manga/planche.js';
import { rues, grandeTour, tours, proue, nuage, heroine, vieDeRue, kiosque } from './bd_comics_manga/ville.js';
import { maisonAuChat, chat, gargote, baguettes, ecole, ruelle, velo, lecture, petales, volumes, bambous, dragon } from './bd_comics_manga/manga.js';
import { facades, terrasse, bacs, enquete, mobilier, paperasse } from './bd_comics_manga/rue.js';
import { tapis, planchette, outils, encrier, pontRegle, imprimerie, vieImprimerie } from './bd_comics_manga/table.js';
import { maisons, palissade, marmite, menhirs, sanglier, harpe, banquet, barde } from './bd_comics_manga/village.js';
import { saloon, prison, bagnards, plaine, virevoltant } from './bd_comics_manga/ouest.js';
import { sol as solRose, vaisseau, rencontre, planete } from './bd_comics_manga/espace.js';
import { scene, lecteurs } from './bd_comics_manga/festival.js';
import { marge, gouttieres, aplats, surAplat, coins, grandeFeuille, avions, nuages, bulles, BULLES, arbres, buissons, lampes, reserves } from './bd_comics_manga/abords.js';
import { respire } from '../socle/respire.js';
export default { id: 'bd_comics_manga', nom: 'BD, comics et mangas', couleur: '#ff4fa3', async construire() {
  await respire(); const ile = await creerIle({ graine: 83, bosses: 0, amplitude: -2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#3f9a4e', herbe2: '#8ccf5c', foret: '#2f7d55', terre: '#b98a5c', roche: '#e6d3dc', roche2: '#6b4f8c', sable: '#f5b563', neige: '#f4f1f4', dalle: '#dccfe8', pave: '#f0dcb2', mousse: '#62b558', cristal: '#ff5fae' }, rivieres: [{ pts: RIVIERE, largeur: 1.9, creux: .6 }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(23), eau = new Bassins(); k.eclat = 1.25;
  await reserves(ile);
  /* --- la grande planche --- */
  ici(k, PLANCHE, pages, GRAND);
  ici(k, PLANCHE, reliure, GRAND);
  await respire(); ici(k, PLANCHE, q => gauche(q, espace), GRAND);
  ici(k, PLANCHE, q => gauche(q, main), GRAND);
  await respire(); ici(k, PLANCHE, q => gauche(q, jungle), GRAND);
  ici(k, PLANCHE, q => gauche(q, mer), GRAND);
  await respire(); ici(k, PLANCHE, q => droite(q, lignes), GRAND);
  ici(k, PLANCHE, q => droite(q, nuit), GRAND);
  await respire(); ici(k, PLANCHE, q => droite(q, robot), GRAND);
  ici(k, PLANCHE, q => droite(q, bois), GRAND);
  await respire(); ici(k, PLANCHE, q => droite(q, autrice), GRAND);
  await respire(); ici(k, PLANCHE, q => gauche(q, bassin(eau)), GRAND);
  ici(k, FESTIVAL, scene);
  ici(k, PARVIS, lecteurs);
  /* --- la ville des super-héros --- */
  ici(k, VILLE, rues);
  ici(k, VILLE, grandeTour);
  ici(k, VILLE, tours);
  ici(k, VILLE, proue);
  ici(k, VILLE, vieDeRue);
  ici(k, KIOSQUE, kiosque);
  /* --- la rue franco-belge --- */
  ici(k, RUE, facades);
  ici(k, RUE, terrasse);
  ici(k, RUE, bacs);
  ici(k, RUE, enquete);
  ici(k, RUE, mobilier);
  /* --- le quartier manga --- */
  ici(k, CHAT, maisonAuChat);
  ici(k, BOL, gargote);
  ici(k, ECOLE, ecole);
  ici(k, RUELLE, ruelle);
  await respire(); k.dans(-13.1, H(-13.1, 9.4) + .04, 9.4, .1, 1, () => volumes(k));
  await respire(); k.dans(-15.8, H(-15.8, 6.25), 6.25, .2, .8, () => bambous(k));
  await respire(); k.dans(-10.15, H(-10.15, 5.5), 5.5, -.35, 1, () => lecture(k, -1));
  await respire(); k.dans(-9.85, H(-9.85, -3.2), -3.2, -.25, 1, () => lecture(k, 1, B.papier));
  /* --- le village gaulois --- */
  ici(k, GAULOIS, palissade);
  ici(k, GAULOIS, maisons);
  ici(k, GAULOIS, marmite);
  ici(k, GAULOIS, menhirs);
  ici(k, GAULOIS, sanglier);
  ici(k, GAULOIS, banquet);
  await harpe(k, -8.35, .62, 10.85);
  await respire(); k.dans(-8.72, H(-8.72, 10.5) - .02, 10.5, .2, 1, () => barde(k));
  /* --- la table du dessinateur, l'imprimerie --- */
  ici(k, TABLE, tapis);
  ici(k, TABLE, planchette);
  ici(k, TABLE, outils);
  ici(k, ENCRIER, encrier);
  await respire(); k.dans(7.95, H(6.6, 9.1), 9.05, .06, 1, pontRegle);
  ici(k, PRESSE, imprimerie, .88);
  ici(k, FEUILLE, grandeFeuille);
  /* --- le Far West, la science-fiction --- */
  ici(k, OUEST, saloon);
  ici(k, OUEST, prison);
  ici(k, OUEST, bagnards);
  ici(k, OUEST, plaine);
  ici(k, ESPACE, solRose);
  ici(k, ESPACE, vaisseau);
  ici(k, ESPACE, rencontre);
  /* --- le papier, les arbres --- */
  await marge(k, ile);
  await aplats(k, ile);
  await coins(k, ile, [[2.02, 1.0, '#ffd84a']]);
  await gouttieres(k, ile);
  await lampes(k, ile);
  await arbres(k, ile);
  await buissons(k, ile);
  /* --- ce qui bouge --- */
  const mobiles = [];
  await respire(); mobiles.push(placer(k, PLANCHE, q => dans(q, gauche, fusee), GRAND), placer(k, PLANCHE, q => dans(q, gauche, queue), GRAND), placer(k, PLANCHE, q => dans(q, gauche, bateau), GRAND), placer(k, PLANCHE, q => dans(q, droite, impact), GRAND), placer(k, PLANCHE, q => dans(q, droite, tete), GRAND), placer(k, PLANCHE, q => dans(q, droite, tisseur), GRAND));
  await respire(); mobiles.push(placer(k, VILLE, nuage), placer(k, VILLE, heroine), placer(k, CHAT, chat), placer(k, BOL, baguettes), placer(k, RUELLE, velo), placer(k, MANGA, dragon));
  await respire(); mobiles.push(placer(k, RUE, paperasse), placer(k, PRESSE, vieImprimerie, .88), placer(k, OUEST, virevoltant), planete(k, PLANETE), petales(ile, [[-19.7, 2.2, 1.8], [-10.9, 2.35, 1.7], [-10.4, 9, 1.9], [-15.3, 8.65, 1.8]]));
  await respire(); mobiles.push(bulles(k, BULLES[0], 0), bulles(k, BULLES[1], 1), bulles(k, BULLES[2], 2));
  mobiles.push(avions(k), nuages(k));
  for (const m of mobiles) G.add(m.groupe);
  G.add(k.groupe(), eau.maille());
  /* --- végétation, eau, air --- */
  await respire(); fleurs(ile, { n: 300, couleurs: ['#ffffff', '#ffd22e', '#ff4fa3', '#28b8e6'], graine: 6, s: [.5, .85], zone: (x, z) => ile.dedans(x, z) > .065 && horsCase(x, z) });
  await respire(); cailloux(ile, { n: 26, s: [.1, .28], graine: 7, zone: (x, z) => ile.dedans(x, z) > .065 && horsCase(x, z) });
  await respire(); await gazon(ile, { n: 9000, h: .25, zone: (x, z) => ile.dedans(x, z) > .065 && horsCase(x, z) });
  await respire(); eaux(ile, { couleur: '#1f3fe0', fond: '#0c1270', ecume: '#cfd8ff', berges: false });
  await respire(); fumee(G, GAULOIS[0], 1.2, GAULOIS[1] + .75, { couleur: '#d6ffb0', taille: .8, monte: 2.2, n: 10, opacite: .22 });
  fumees(G);
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); lucioles(ile, { n: 30, couleur: '#ffd0ea', taille: .09, haut: 2.4 });
  return { ile, groupe: G, maj(t) { d(t); for (const m of mobiles) m.maj(t); }, vues: { planche: { cible: [-1.2, 5.0, -6.6], dist: 23, az: 4, el: 14 }, ville: { cible: [14.2, 4.2, -6.2], dist: 23, az: -12, el: 18 }, manga: { cible: [-14.7, 4.1, 5.4], dist: 18.5, az: 6, el: 15 }, rue: { cible: [-14.4, 1.8, -5.0], dist: 15, az: 8, el: 20 }, table: { cible: [3.0, .7, 7.4], dist: 15, az: 4, el: 38 }, gaulois: { cible: [-5.6, .8, 8.6], dist: 12, az: 4, el: 32 }, ouest: { cible: [12.0, .8, 7.6], dist: 12, az: -8, el: 26 }, espace: { cible: [17.6, 1.2, 5.9], dist: 11.5, az: -14, el: 24 } } };
} };
const GRAND = 1.08, horsCase = (x, z) => !surAplat(x, z);
const CHAT = [-17.2, 5.0, .12, .1], BOL = [-13.95, 4.9, .12, 0], ECOLE = [-11.75, 4.0, .12, -.12], RUELLE = [-13.75, 7.35, .1, -.03], PLANETE = [21.6, 2.35, 7.4];
/* Un objet mobile posé dans le repère d'une page */
const dans = (k, page, f) => { let r; page(k, q => { r = f(q || k); }); return r; };
/* Le bassin où tombe la mer de papier, avec sa margelle */
const bassin = eau => k => { k.trait = .03; const y = -Y0 + .02; k.tore('lisse', B.papier, 1.75, .13, -2.9, y + .06, 1.55, { rx: Math.PI / 2, n: 34, sz: 1 }); k.trait = 0; eau.disque(k, -2.9, y + .1, 1.55, 1.72, 26); k.avec(0, () => { for (const [x, z, r] of [[-3.9, .95, .2], [-3.4, .85, .24], [-2.8, .9, .22], [-2.2, .85, .24], [-1.8, 1.0, .18]]) k.boule('lisse', B.blanc, r, x, y + .1, z, { n: 9, sy: .7 }); }); };
const fumees = G => { for (const [u, y, v] of [[-3.3, 4.6, -1.1], [.55, 4.9, -1.1]]) { const [x, z] = depuis(RUE, u, v); fumee(G, x, y, z, { taille: .55, monte: 1.7, n: 7, opacite: .2 }); } };
