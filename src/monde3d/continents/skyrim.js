/* SKYRIM : la province nordique du thème, dessinée pour le jeu (motifs génériques, aucun emblème ni personnage repris) : halle aux têtes de dragon, vieux dragon des cimes, cheval grimpeur à lunettes de soleil,
   montagne et moine au souffle, port, hameau, horloge et son araignée, mur aux signes, ossements, deux camps, caravane, géant, et des clins d'œil (skyrim/gags.js). Le plan est dans skyrim/plan.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles } from '../socle/index.js';
import { mouettes } from './villes_monuments/vie.js';
import { Kit, Voiles, ici, sansOmbre } from './skyrim/outils.js';
import { HALLE, PARVIS, PERCHOIR, MONT, LAC, ARCHE, RUS, RUISSEAU, SOURCE, AUBERGE, FORGE, GRENIER, CHAUMINE, OSSEMENTS, MUR, HORLOGE, CAMPS, LANDE, TRAINEAU, TRACE, PLATS, CHEMINS, relief, sol } from './skyrim/plan.js';
import { terrasses, escalier, parvis, murs, toit, porche, lanterne, girouette, tentures } from './skyrim/halle.js';
import { dragon, perchoir } from './skyrim/dragon.js';
import { cheval } from './skyrim/cheval.js';
import { attelage } from './skyrim/attelage.js';
import { corpsNu } from './skyrim/equide.js';
import { massif, escalierDuVent, cascadeGelee, refuge, lanterneDePierre } from './skyrim/montagne.js';
import { navire, quai, hangar, cabane, sechoir, arche } from './skyrim/port.js';
import { auberge, forge, soufflet, grenier, chaumine, chevre, cour, cloture } from './skyrim/village.js';
import { cadran, bati, mecanique, visiteurs } from './skyrim/horloge.js';
import { lande, source, traineau } from './skyrim/petits.js';
import { moine, SOUFFLE, mur, traits, ossements, camps, caravane, farces, fleursBleues, dragonNoir } from './skyrim/clins.js';
import { surcharge, plainte, charrette, vent, gourmand, messager, meule, juges, geant } from './skyrim/gags.js';
import { aurore, vegetation, feux, fumees } from './skyrim/ciel.js';
import { respire } from '../socle/respire.js';
export default { id: 'skyrim', nom: 'Skyrim', couleur: '#8fc7e8', async construire() {
  await respire(); const ile = await creerIle({ graine: 71, bosses: 0, amplitude: -2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#8a9268', herbe2: '#bfa873', foret: '#80688c', terre: '#8d6a4c', roche: '#8f99ab', roche2: '#4c5678', sable: '#b9b4a6', neige: '#eef4ff', dalle: '#a3a9b4', pave: '#b3aa98', mousse: '#87906a', cristal: '#6fe6d6' },
    lacs: [{ x: LAC[0], z: LAC[1], rx: 3.0, rz: 2.3, y: 0, creux: 1.1 }, { x: SOURCE[0], z: SOURCE[1], rx: 1.45, rz: 1.1, y: .12, creux: .55 }], rivieres: [{ pts: RUS, largeur: 2.4, creux: .9 }, { pts: RUISSEAU, largeur: 1.1, creux: .5 }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(17), V = new Voiles(), HP = 2.7; k.eclat = 1.35; await respire(); k.fondre({ ardoise: 'pierre', terre: 'platre' }); const fins = sansOmbre(k);
  await reserves(ile);
  /* --- la Halle-Carène --- */
  ici(k, HALLE, terrasses);
  await respire(); k.dans(HALLE[0], HALLE[2], HALLE[1] + 3.45, 0, 1, escalier);
  ici(k, PARVIS, parvis);
  ici(k, HALLE, murs);
  ici(k, HALLE, toit);
  ici(k, HALLE, porche);
  ici(k, HALLE, lanterne);
  ici(k, HALLE, q => tentures(q, V));
  /* --- le perchoir, la Dent du Vent --- */
  ici(k, PERCHOIR, q => perchoir(q, HP));
  await massif(k);
  await escalierDuVent(k);
  await cascadeGelee(k);
  ici(k, MONT, refuge);
  ici(k, MONT, moine);
  /* --- le port --- */
  await quai(k);
  k.dans(-18.15, -.05, -5.5, 1.0, .9, hangar);
  k.dans(-12.6, -.05, -5.1, -.75, .92, cabane);
  await respire(); k.dans(-17.9, H(-17.9, -3.1), -3.1, .45, 1, sechoir);
  ici(k, ARCHE, arche);
  /* --- le hameau --- */
  ici(k, AUBERGE, auberge);
  ici(k, FORGE, forge, .9);
  ici(k, GRENIER, grenier, .8);
  ici(k, CHAUMINE, chaumine);
  await respire(); await chevre(k, CHAUMINE[0] - .5, CHAUMINE[2] + 2.12, CHAUMINE[1] + .28, .9, .95);
  await cour(k, H);
  await respire(); cloture(k, [[-16.8, 7.8], [-16.3, 9.0], [-14.3, 9.95]], H);
  /* --- l'horloge des saisons --- */
  ici(k, HORLOGE, cadran);
  ici(k, HORLOGE, bati);
  ici(k, HORLOGE, visiteurs);
  /* --- les petits lieux --- */
  ici(k, MUR, mur);
  ici(k, OSSEMENTS, ossements);
  lande(k, H);
  ici(k, CAMPS, camps);
  await source(k, H, SOURCE);
  ici(k, TRAINEAU, traineau);
  ici(k, TRAINEAU, caravane);
  await farces(k, H);
  await respire(); await fleursBleues(k, H, [[11.0, 10.15, 1.0, 1], [7.75, 9.75, .85, 2], [10.55, 11.35, .9, 3], [8.1, 10.9, .75, 4], [11.7, 8.2, .7, 5], [-17.9, -4.55, .9, 2], [-13.0, -3.35, .8, 4]]);
  /* --- les clins d'œil --- */
  corpsNu(); await respire(); const trait = attelage(), p = (x, z) => [x, H(x, z), z]; k.dans(...p(-.1, 5.6), .3, 1, surcharge); await plainte(k, p); await respire(); k.dans(...p(-3.2, 10.75), -.06, 1, q => charrette(q, trait)); k.dans(...p(-5.75, 11.9), .05, 1, vent); k.dans(...p(-2.05, 12.0), .05, 1, gourmand); k.dans(...p(.2, 7.6), .55, 1, messager); await meule(k, H); await juges(k, p); const colosse = geant(k, H); G.add(colosse.groupe, trait.groupe);
  await lanternes(ile, k);
  /* --- ce qui bouge --- */
  const bete = dragon(); await respire(); bete.groupe.position.set(PERCHOIR[0], PERCHOIR[2] + HP, PERCHOIR[1]); bete.groupe.rotation.y = PERCHOIR[3]; const grimpeur = cheval(); G.add(bete.groupe, grimpeur.groupe);
  let vane, meca, sf; ici(k, HALLE, q => { vane = girouette(q); }); await respire(); ici(k, HORLOGE, q => { meca = mecanique(q); }); await respire(); ici(k, FORGE, q => { sf = soufflet(q); }, .9); vane.groupe.userData.vif = true; const noir = dragonNoir(); await respire(); G.add(vane.groupe, meca.groupe, sf.groupe, noir.groupe);
  const bat = navire(); bat.position.set(-15.2, -.32, -5.75); bat.userData.vif = true; G.add(bat);
  await respire(); G.add(aurore([MONT[0] + SOUFFLE[0], MONT[2] + SOUFFLE[1], MONT[1] + SOUFFLE[2]], [.42, .72, .55], traits(), [MUR[0], MUR[2], MUR[1]]));
  const vol = mouettes(ile);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), V.maille());
  /* --- végétation, eau, air --- */
  await vegetation(ile);
  await respire(); fleurs(ile, { n: 420, couleurs: ['#c98ad8', '#ffffff', '#9a6ac0', '#ffd24a'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 46, s: [.1, .34], graine: 7 });
  await gazon(ile, { n: 9800, h: .27 });
  await respire(); eaux(ile, { couleur: '#3fa9c4', fond: '#174a78', berges: false });
  await respire(); feux(ile, [[-8.75, 2.25, -2.85, 1], [-4.45, 2.25, -2.85, 1], [-11.15, 1.08, 5.6, .75]]);
  /* fumées courtes : la caméra regarde la route par-dessus les toits, une longue fumée voilerait les pions */
  await respire(); fumees(ile, [[-13.75, 3.2, 4.4, .5, '#d5cfe0', .75], [-11.2, 3.15, 5.45, .5, '#d5cfe0', .75], [-17.6, 3.0, 4.95, .45, '#d5cfe0', .7], [2.95, 2.65, 1.55, .5, '#f2f4fa', .8], [5.35, 2.6, 1.55, .5, '#f2f4fa', .8], [SOURCE[0], .25, SOURCE[1] - .75, 1.0, '#f2f6ff', 1.5]]);
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); lucioles(ile, { n: 36, couleur: '#a8fff0', taille: .09, haut: 2.4 });
  return { ile, groupe: G, maj(t) { d(t); bete.maj(t); grimpeur.maj(t); trait.maj(t); vane.maj(t); meca.maj(t); noir.maj(t); sf.maj(t); colosse.maj(t); vol(t); bat.position.y = -.32 + .035 * Math.sin(t * .9); bat.rotation.set(.025 * Math.sin(t * .7), .26 + .02 * Math.sin(t * .31), .018 * Math.sin(t * .8 + 1)); }, vues: { halle: { cible: [-6.6, 4.4, -7], dist: 24, az: 12, el: 17 }, dragon: { cible: [5.0, 5.6, -7.1], dist: 17, az: -12, el: 15 }, montagne: { cible: [13.4, 4.4, -6], dist: 22, az: -12, el: 20 }, cheval: { cible: [11.1, 3.75, -3.4], dist: 10, az: -6, el: 16 }, hameau: { cible: [-13.8, .9, 6], dist: 15, az: 8, el: 27 }, horloge: { cible: [4.6, .9, 4.8], dist: 12.5, az: -8, el: 30 }, mur: { cible: [-5.4, 1, 8.4], dist: 15, az: 4, el: 28 }, camps: { cible: [2.6, .8, 10.4], dist: 9, az: 6, el: 28 }, caravane: { cible: [10.6, .8, 4.6], dist: 9.5, az: -8, el: 27 }, geant: { cible: [14.2, 1.6, 7.9], dist: 11, az: -4, el: 25 }, puits: { cible: [-11.9, 1.0, 8.6], dist: 7.5, az: 4, el: 30 }, charrette: { cible: [-2.4, .9, 10.9], dist: 7, az: 2, el: 25 }, vent: { cible: [-5.9, .6, 11.8], dist: 5.5, az: 4, el: 22 } } };
} };
/* Rien ne pousse sur les bâtiments ni les chemins */
async function reserves(ile) {
  await respire(); for (const [x, z, r] of [[-6.6, -3.4, 3.6], [PERCHOIR[0], PERCHOIR[1], 2.9], [-15.3, -4, 1.4], [-13.6, -4, 1.2], [-16.8, -4, 1.2], [-18.1, -5.5, 1.8], [-12.6, -5.1, 1.5], [-17.9, -3.1, 1.1], [-17.6, -8.7, 1.1], [-13.9, -8.7, 1.1], [-15.4, 5.3, 2.2], [-13.8, 5.5, 1.9], [-10.6, 6.0, 1.9], [-19.5, 3.1, 1.1], [-18, 5.5, 1.6], [-12.4, 8.2, 1.7], [-15.3, 8.5, 1.5], [-14.4, 7.4, 1.2], [-11.2, 12.0, 1.1], [-9.4, 12.2, 1.2], [-7.6, 12.0, 1.1], [9.4, 10.4, 1.1], [11.3, 9.8, 1], [15, 9.4, 1.1], [2.6, 12.6, 1.3], [-3.6, 9.6, 1.4], [HORLOGE[0], HORLOGE[1], 3.1], [HORLOGE[0], HORLOGE[1] - 3.1, 2.1], [CAMPS[0], CAMPS[1], 2.0], [CAMPS[0] - 1.8, CAMPS[1], 1.3], [CAMPS[0] + 1.8, CAMPS[1], 1.3], [SOURCE[0], SOURCE[1], 1.9], [11.4, 8.8, .7], [-7.5, 6.8, 1.2], [-4.15, -.6, .6], [9.9, 5.0, 1.3], [11.9, 5.1, 1.2], [TRAINEAU[0], TRAINEAU[1], 1.6], [12.2, 3.3, 1.1], [17.35, 6.3, 1.7], [14.6, 8, 1], [15.2, 6.2, 1.4], [-.1, 5.5, .85], [-4.4, 11.8, .7], [-3.2, 11.7, .6], [-4.0, 10.75, .8], [-3.1, 10.8, .9], [-1.9, 10.75, .85], [-6.75, 11.9, .6], [-5.4, 11.95, .7], [-2.6, 12.0, .6], [-1.3, 12.0, .6], [.2, 7.6, .45], [12.6, 7.4, .8], [13.9, 8.65, .8], [14.8, 9.3, .55], [15.45, 8.5, .85], [12.1, 10.0, .4], [12.85, 10.15, .4], [13.4, 9.6, .5], [16.1, 5.0, .7], [-12.9, 7.5, .4], [-10.8, 9.3, .4]]) ile.reserver(x, z, r);
  await respire(); for (let a = 0; a < 14; a++) ile.reserver(HALLE[0] + 5 * Math.cos(a / 14 * 6.283), HALLE[1] + 2.7 * Math.sin(a / 14 * 6.283), 1.6); ile.reserver(HALLE[0], HALLE[1], 4);
  await respire(); for (let i = -3; i <= 3; i++) { await respire(); ile.reserver(MUR[0] + i * .9, MUR[1] - .2, 1.3); ile.reserver(OSSEMENTS[0] + i * .95, OSSEMENTS[1], .75); }
  await respire(); for (const [x, z] of TRACE) ile.reserver(x, z, .7); await respire(); for (const { p, l } of CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5 + .1);
}
async function lanternes(ile, k) { await respire(); for (const [t, s] of [[.05, 1], [.2, -1], [.3, 1], [.44, -1], [.56, 1], [.69, -1], [.8, 1], [.95, -1]]) { await respire(); const p = ile.route.point(t), q = ile.route.tangente(t), x = p.x - q.z * s * 1.42, z = p.z + q.x * s * 1.42; if (ile.occupe(x, z, .1)) continue; ile.reserver(x, z, .35); lanterneDePierre(k, x, ile.hauteur(x, z), z, 1.0); } }
