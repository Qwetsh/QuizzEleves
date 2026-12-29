/* CONTINENT « SPORTS MÉCANIQUES » : le grand week-end de course. Le circuit en huit et sa tribune, la montagne du rallye, le désert du rallye-raid, les karts et leur arc-en-ciel, les motos, et des clins d'œil partout.
   Le plan est dans sports_mecaniques/plan.js, un fichier par lieu à côté ; course.js fait rouler tout le monde. */
import { creerIle, eaux, aura, debris, gazon, fleurs, fumee } from '../socle/index.js';
import { Kit, Voiles, ici, sansOmbre, Roues } from './sports_mecaniques/outils.js';
import { BATI, TOUR, ECRAN, OASIS, PLATS, SONO, ROBOT, CAMP, PODIUM, TAXI, GEANT, DEPANNE, RONDE, TUNNEL, RALLYE, FOUS, relief, sol, montagne, desert } from './sports_mecaniques/plan.js';
import * as cir from './sports_mecaniques/circuit.js';
import * as mon from './sports_mecaniques/montagne.js';
import * as sta from './sports_mecaniques/stands.js';
import * as cou from './sports_mecaniques/course.js';
import * as des from './sports_mecaniques/desert.js';
import * as kar from './sports_mecaniques/karts.js';
import * as fou from './sports_mecaniques/fous.js';
import * as div from './sports_mecaniques/divers.js';
import * as bet from './sports_mecaniques/betes.js';
import * as vie from './sports_mecaniques/vie.js';
import { respire } from '../socle/respire.js';
export default { id: 'sports_mecaniques', nom: 'Sports mécaniques', couleur: '#ff5a36', async construire() {
  await respire(); const ile = await creerIle({ graine: 13, bosses: 0, amplitude: -2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#5f9e3a', herbe2: '#9dbb48', foret: '#4f8a3c', terre: '#b07a4c', roche: '#a88078', roche2: '#5d4a68', sable: '#eabb72', neige: '#f4f8ff', dalle: '#c9c0c0', pave: '#d8b98a', mousse: '#6f9a3e', cristal: '#ff8a4a' }, lacs: [{ x: OASIS[0], z: OASIS[1], rx: 1.5, rz: .95, y: .02, creux: .7 }], rivieres: [{ pts: [[-16.4, 8.3, .02], [-16.9, 9.4, 0], [-17.2, 11.5, -.05]], largeur: 1.0, creux: .45 }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(17), V = new Voiles(), M = [], roues = new Roues(); k.eclat = 1.35; await respire(); k.fondre({ ardoise: 'pierre', os: 'lisse', chaume: 'tissu', ecorce: 'lisse', bois: 'lisse', metal: 'lisse', sable: 'terre', planches: 'lisse' }); await respire(); const fins = sansOmbre(k); await respire(); vie.reserves(ile);
  const mobile = (o, [x, z, y = 0, ry = 0] = [0, 0], dx = 0, dy = 0, dz = 0, r = 0) => { const c = Math.cos(ry), s = Math.sin(ry); o.groupe.position.add({ x: x + dx * c + dz * s, y: y + dy, z: z - dx * s + dz * c }); o.groupe.rotation.y += ry + r; G.add(o.groupe); M.push(o); return o; };
  /* --- le circuit --- */
  await respire(); cir.piste(k);
  await respire(); cir.portique(k);
  await respire(); ici(k, BATI, sta.garages);
  await respire(); ici(k, BATI, sta.tribune);
  await respire(); ici(k, TOUR, sta.tour);
  await respire(); ici(k, ECRAN, sta.ecran);
  await respire(); sta.muret(k, H);
  await respire(); sta.gensDesStands(k);
  /* --- la montagne du rallye --- */
  await respire(); mon.massif(k);
  await respire(); mon.route(k);
  await respire(); mon.balcons(k);
  await respire(); mon.tunnel(k, .1, -1, true);
  await respire(); mon.tunnel(k, 1e3, 1, false);
  await respire(); k.dans(11.75, 0, -8.35, .5, 1, () => div.neigeux(k, montagne(11.75, -8.35) - .05));
  await respire(); k.dans(15.75, H(15.75, -1.5), -1.5, .1, 1, () => div.copilote(k));
  /* --- le désert --- */
  await respire(); des.traces(k, H);
  await respire(); ici(k, SONO, des.caravane);
  await respire(); k.dans(-11.7, H(-11.7, 7.35), 7.35, 0, 1, () => des.ensablee(k));
  await respire(); des.oasis(k, H);
  /* --- les karts, le robot, l'accélération --- */
  await respire(); kar.pisteKarts(k);
  await respire(); kar.arcEnCiel(k);
  await respire(); kar.banane(k);
  await respire(); ici(k, ROBOT, kar.robot);
  await respire(); kar.acceleration(k);
  await respire(); kar.starter(k);
  /* --- la course des fous --- */
  await respire(); cir.chaussee(k, FOUS, { c: '#c08d58', gomme: '#a87446', larg: .22, trait: false, bord: 0 });
  await respire(); ici(k, TUNNEL, fou.rocher);
  await respire(); fou.fleche(k, H);
  /* --- les motos, le camion géant --- */
  await respire(); mon.pisteMotos(k);
  await respire(); ici(k, GEANT, div.epaves);
  await respire(); k.dans(13.85, H(13.85, 6.5), 6.5, -.3, .95, () => div.pasteques(k));
  /* --- les petits lieux --- */
  await respire(); ici(k, PODIUM, div.podium);
  await respire(); ici(k, PODIUM, div.gerbe);
  await respire(); ici(k, TAXI, div.taxi);
  await respire(); ici(k, RONDE, div.admirateurs);
  await respire(); ici(k, DEPANNE, div.depannage);
  await respire(); k.dans(-6.1, H(-6.1, 4.0), 4.0, .06, 1, () => div.piste_escargot(k));
  await respire(); ici(k, CAMP, div.camp);
  await respire(); k.dans(5.3, H(5.3, -3.7), -3.7, -.35, 1, () => div.commissaire(k, V));
  await respire(); k.dans(2.75, H(2.75, 10.9), 10.9, -.35, 1, () => div.recharge(k));
  await respire(); k.dans(7.95, H(7.95, 11.1), 11.1, .3, 1, () => div.savon(k));
  await respire(); k.dans(12.6, H(12.6, 11.35), 11.35, .2, 1, () => div.tente(k));
  await respire(); k.dans(17.0, H(17.0, 8.05) + .02, 8.05, .1, .8, () => div.piquenique(k));
  await respire(); k.dans(-8.4, H(-8.4, 11.0), 11.0, 2.5, 1, () => div.photographe(k));
  await respire(); div.cones(k, H, [[-14.9, -5.0], [-13.9, -5.75], [-9.8, -6.3], [-12.0, -5.6], [3.6, 12.3], [7.35, 9.3], [9.5, 11.6], [-10.3, 11.2]]);
  await respire(); vie.decor(k, V, ile);
  await respire(); vie.lampes(ile, k);
  await respire(); vie.passants(k, ile);
  /* --- ce qui roule --- */
  await respire(); const gp = mobile(cou.grandPrix(roues));
  await respire(); const karts = mobile(cou.lesKarts(roues));
  await respire(); const motos = mobile(cou.lesMotos(roues));
  await respire(); const rallye = mobile(cou.leRallye(roues));
  await respire(); const raid = mobile(cou.leRaid(roues, H));
  await respire(); const fous = mobile(cou.lesFous(roues));
  await respire(); mobile(sta.public_());
  await respire(); mobile(sta.classement(gp.rangs));
  await respire(); mobile(sta.points_(gp.places));
  await respire(); mobile(sta.arret());
  await respire(); mobile(sta.repassage());
  await respire(); mobile(sta.sansCles());
  await respire(); mobile(div.tondeuse(roues));
  await respire(); mobile(div.geant(roues), GEANT);
  await respire(); mobile(div.leTaxi(roues), TAXI);
  await respire(); mobile(div.laRonde(roues), RONDE);
  await respire(); mobile(kar.feux());
  await respire(); const mamie = mobile(kar.mamie(roues));
  /* --- ce qui bouge --- */
  await respire(); mobile(kar.latortue());
  await respire(); mobile(kar.caisses());
  await respire(); mobile(kar.leBallon());
  await respire(); mobile(kar.robotVif(), ROBOT);
  await respire(); mobile(des.guitariste(), SONO, -.38, 1.38, 0);
  await respire(); mobile(des.rouePatine(), [-11.7, 7.35, H(-11.7, 7.35)]);
  await respire(); mobile(bet.chien(), [9.8, 2.75, H(9.8, 2.75), -.5]);
  await respire(); mobile(div.jus(), PODIUM);
  await respire(); mobile(div.lEscargot(), [-6.1, 4.0, H(-6.1, 4.0), .06]);
  await respire(); mobile(div.canards(), [3.35, -3.5, H(3.35, -3.5), .2]);
  await respire(); mobile(div.helico(gp.places));
  await respire(); for (const f of mon.foules(cou, H)) mobile(f, f.lieu);
  roues.monter(G);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }), V.maille()); G.children.at(-1).castShadow = false;
  /* --- la verdure, l'eau, l'air --- */
  await respire(); vie.vegetation(ile);
  await gazon(ile, { n: 9000, h: .22 });
  await respire(); fleurs(ile, { n: 260, couleurs: ['#ffffff', '#ffd84a', '#ff7a5a', '#8f7bff'], s: [.6, 1.1], zone: (x, z) => x > 8 && z < -2.4 || desert(x, z) ? 0 : 1 });
  await respire(); fumee(G, CAMP[0] - .85, .6, CAMP[1] + 1.05, { couleur: '#efe9f4', taille: .3, monte: 1.0, n: 5, opacite: .22 });
  await respire(); eaux(ile, { couleur: '#35bcd0', fond: '#157a9a', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 6 });
  return { ile, groupe: G, essais: { gp, karts, motos, rallye, raid, fous, mamie, roues }, maj(t) { d(t); for (const m of M) m.maj(t); roues.fini(); }, vues: { // un cadrage par lieu
    'stands': { cible: [-3.4, 1.0, -9.0], dist: 11.5, az: 0, el: 26 }, 'virage relevé': { cible: [-12.4, .8, -5.0], dist: 13, az: -8, el: 34 }, 'chicane': { cible: [4.6, .5, -4.6], dist: 9.5, az: 0, el: 34 }, 'montagne': { cible: [14, 3.6, -6], dist: 18, az: 0, el: 24 }, 'podium': { cible: [16.2, .8, -1.0], dist: 9, az: 0, el: 25 }, 'désert': { cible: [-15.4, .9, 4.4], dist: 12.5, az: 0, el: 30 }, 'oasis': { cible: [-14.2, .4, 7.4], dist: 9, az: 8, el: 34 }, 'karts': { cible: [-3.2, .7, 9.6], dist: 15, az: 0, el: 38 }, 'arc-en-ciel': { cible: [-2.9, .9, 13.4], dist: 9.5, az: 0, el: 24 }, 'course des fous': { cible: [6.4, .7, 2.2], dist: 8.5, az: 0, el: 28 }, 'accélération': { cible: [5.4, .8, 8.8], dist: 13, az: 22, el: 28 }, 'camion géant': { cible: [12.4, .9, 6.9], dist: 11, az: 0, el: 30 }, 'camping': { cible: [-.6, .7, 3.4], dist: 8.5, az: 0, el: 28 } } };
} };
