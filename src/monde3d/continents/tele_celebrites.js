/* LA TÉLÉ ET SES CÉLÉBRITÉS : la grande fête d'un samedi soir, où l'on reconnaît d'un coup d'œil les émissions à leur décor et à leurs rituels : la roue, les fauteuils rouges, le fort, les poteaux et le conseil, le fauteuil des millions, la villa et son confessionnal, la grille aux carrés rouges, le journal de vingt heures… Jamais un visage connu, jamais un logo, jamais un titre. Le plan est dans tele_celebrites/plan.js, un fichier par quartier à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles } from '../socle/index.js';
import { Kit, ici, vivants } from './tele_celebrites/base.js';
import { PLATEAU, PUBLIC, METEO, FAUTEUILS, LOTO, FORT, MER, LAGON, CABANE, CAMP, CONSEIL, JOURNAL, MILLIONS, CUISINE, VILLA, DANSE, TAPIS, LABO, ACHAT, ARENE, CIRE, GRUE, TOTEM, LOGE, DOUBLURE, GRILLE, RUS, PLATS, relief, sol } from './tele_celebrites/plan.js';
import { scene, televiseur, roue, confettis, candidats, gradins, publicTele } from './tele_celebrites/plateau.js';
import { murs, tresor, tigres, vigie, terrasse, enigme, vagues, tyrolienne } from './tele_celebrites/fort.js';
import { poteaux, requin, cabane, totem, camp, conseil, flammes } from './tele_celebrites/aventuriers.js';
import { millions, faisceaux } from './tele_celebrites/millions.js';
import { villa, bouee } from './tele_celebrites/villa.js';
import { rangee, retourne, notes, pluie } from './tele_celebrites/fauteuils.js';
import { tapis, vedette, photographes, flashs, buisson, limousine, cire } from './tele_celebrites/tapis.js';
import { meteo, nuageMeteo, journal, cuisine, gateau, piste, danseurs, achat, produits } from './tele_celebrites/studios.js';
import { loto, boules, grille, arene, poursuite, labo, bulles, grue, bras, loge, doublure } from './tele_celebrites/gags.js';
import { reserves, palmeraie, vegetation, lampadaires, etoiles, guirlande } from './tele_celebrites/ciel.js';
import { respire } from '../socle/respire.js';
export default { id: 'tele_celebrites', nom: 'Télé et célébrités', couleur: '#e055d8', async construire() {
  await respire(); const ile = await creerIle({ graine: 41, bosses: 0, amplitude: -2.3, profondeur: 11, plats: PLATS, relief, sol, palette: { herbe: '#5f9f4c', herbe2: '#b5b850', foret: '#d9708e', terre: '#8f6250', roche: '#b896a8', roche2: '#6a4a84', sable: '#f5d59c', dalle: '#f2d3c4', pave: '#eabf8e', mousse: '#5f9455', cristal: '#ff9ce8' },
    lacs: [{ x: MER[0], z: MER[1], rx: 5.9, rz: 4.1, y: .46, creux: 1.2 }, { x: LAGON[0], z: LAGON[1], rx: 2.7, rz: 1.75, y: 0, creux: .8 }], rivieres: RUS.map((pts, i) => ({ pts, largeur: i ? 1.9 : 1.5, creux: .7 })) });
  await respire(); const G = ile.groupe, k = new Kit(23), H = ile.hauteur; k.eclat = 1.35; k.fondre({ terre: 'platre' }); await respire(); const fins = vivants(k), vifs = [], eau = [LAGON[0], LAGON[1], 0, 0];
  await respire(); await reserves(ile);
  /* --- le grand jeu de la roue --- */
  await respire(); ici(k, PLATEAU, scene, 1.06);
  await respire(); ici(k, PLATEAU, televiseur, 1.06);
  await respire(); ici(k, PLATEAU, candidats, 1.06);
  await respire(); ici(k, PLATEAU, q => { vifs.push(roue(q), confettis(q)); }, 1.06);
  await respire(); ici(k, PUBLIC, gradins);
  await respire(); ici(k, PUBLIC, publicTele);
  await respire(); ici(k, GRUE, grue);
  await respire(); ici(k, GRUE, q => { vifs.push(bras(q)); });
  /* --- le fort --- */
  await respire(); ici(k, FORT, murs, .95);
  await respire(); ici(k, FORT, tresor, .95);
  await respire(); ici(k, FORT, tigres, .95);
  await respire(); ici(k, FORT, vigie, .95);
  await respire(); ici(k, FORT, terrasse, .95);
  await respire(); ici(k, FORT, q => { vifs.push(enigme(q), vagues(q), tyrolienne(q)); }, .95);
  /* --- l'île des aventuriers --- */
  await respire(); ici(k, eau, poteaux);
  await respire(); ici(k, CABANE, cabane);
  await respire(); ici(k, TOTEM, totem);
  await respire(); ici(k, CAMP, camp);
  await respire(); ici(k, CONSEIL, conseil);
  await respire(); ici(k, CONSEIL, q => { vifs.push(flammes(q)); });
  await respire(); ici(k, eau, q => { vifs.push(requin(q)); });
  /* --- les studios --- */
  await respire(); ici(k, FAUTEUILS, rangee);
  await respire(); ici(k, FAUTEUILS, q => { vifs.push(retourne(q), notes(q), pluie(q, -.33, .95, -1.65, { haut: 1.1, r: .13, n: 8, v: 1.3 })); });
  await respire(); ici(k, METEO, meteo, 1.05);
  await respire(); ici(k, METEO, q => { vifs.push(nuageMeteo(q)); }, 1.05);
  await respire(); ici(k, JOURNAL, journal, 1.05);
  await respire(); ici(k, CUISINE, cuisine);
  await respire(); ici(k, CUISINE, q => { vifs.push(gateau(q)); });
  await respire(); ici(k, DANSE, piste);
  await respire(); ici(k, DANSE, q => { vifs.push(danseurs(q)); });
  await respire(); ici(k, ACHAT, achat);
  await respire(); ici(k, ACHAT, q => { vifs.push(produits(q)); });
  /* --- le tapis rouge --- */
  await respire(); ici(k, TAPIS, tapis);
  await respire(); ici(k, TAPIS, vedette);
  await respire(); ici(k, TAPIS, photographes);
  await respire(); ici(k, TAPIS, q => buisson(q, -4.05, .95, .5));
  await respire(); ici(k, [TAPIS[0] - .1, TAPIS[1] + 2.75, .2, 0], limousine);
  await respire(); ici(k, TAPIS, q => { vifs.push(flashs(q)); });
  await respire(); ici(k, CIRE, cire);
  /* --- les gags --- */
  await respire(); ici(k, VILLA, villa);
  await respire(); ici(k, VILLA, q => { vifs.push(bouee(q)); });
  await respire(); ici(k, LOTO, loto);
  await respire(); ici(k, LOTO, q => { vifs.push(boules(q)); });
  await respire(); ici(k, [GRILLE[0], GRILLE[1], H(GRILLE[0], GRILLE[1]) - .04, GRILLE[2]], grille);
  await respire(); ici(k, ARENE, arene);
  await respire(); ici(k, ARENE, q => { vifs.push(poursuite(q)); });
  await respire(); ici(k, LABO, labo);
  await respire(); ici(k, LABO, q => { vifs.push(bulles(q)); });
  await respire(); ici(k, MILLIONS, millions);
  await respire(); ici(k, MILLIONS, q => { vifs.push(faisceaux(q)); });
  await respire(); ici(k, LOGE, loge);
  await respire(); ici(k, DOUBLURE, doublure);
  await respire(); await etoiles(ile, k);
  await respire(); await lampadaires(ile, k);
  await respire(); await palmeraie(ile, k);
  await respire(); await guirlande(ile, k);
  for (const v of vifs) G.add(v.groupe);
  G.add(k.groupe(), fins.maille());
  /* --- végétation, eau, air --- */
  await respire(); await vegetation(ile);
  await respire(); fleurs(ile, { n: 300, couleurs: ['#ff9ac0', '#fff2d0', '#ffd84a', '#d9a0ff'], graine: 6, s: [.6, 1] });
  await respire(); cailloux(ile, { n: 36, s: [.1, .3], graine: 7 });
  await gazon(ile, { n: 9500, h: .26 });
  await respire(); eaux(ile, { couleur: '#2fa6c8', fond: '#145a8a', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 4 });
  await respire(); lucioles(ile, { n: 40, couleur: '#ffd98a', taille: .1, haut: 2.6 });
  return { ile, groupe: G, maj(t) { d(t); for (const v of vifs) v.maj(t); }, vues: {
    roue: { cible: [-6.6, 3.9, -7.6], dist: 20, az: 6, el: 14 }, public: { cible: [-14.4, 1.5, -5.2], dist: 9, az: 42, el: 20 }, fort: { cible: [13.4, 3.2, -6.8], dist: 17, az: -6, el: 18 },
    fauteuils: { cible: [2.7, 1.3, -8.0], dist: 8.5, az: 0, el: 18 }, mot: { cible: [6.5, 1.5, -5.3], dist: 7.2, az: 2, el: 16 }, meteo: { cible: [-1.6, 1.0, -2.7], dist: 6.2, az: 6, el: 18 }, aventuriers: { cible: [-15.6, .9, 4.9], dist: 9, az: 8, el: 26 },
    conseil: { cible: [-12.2, .8, 8.1], dist: 6.6, az: 6, el: 24 }, journal: { cible: [-9.0, .9, 5.3], dist: 6.4, az: 4, el: 20 }, millions: { cible: [-9.1, 1.1, 9.4], dist: 7.2, az: 8, el: 22 }, cuisine: { cible: [-4.3, .85, 6.7], dist: 6.4, az: 0, el: 20 }, villa: { cible: [-3.5, .7, 10.3], dist: 8.6, az: 0, el: 27 },
    tapis: { cible: [4.6, .8, 8.6], dist: 9.6, az: 0, el: 24 }, danse: { cible: [3.4, 1.0, 2.6], dist: 7, az: -20, el: 25 }, achat: { cible: [11.0, 1.0, 9.2], dist: 6.2, az: 6, el: 18 }, arene: { cible: [14.8, .8, 5.9], dist: 8.6, az: 4, el: 26 } } };
} };
