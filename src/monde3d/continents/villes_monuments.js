/* CONTINENT « VILLES ET MONUMENTS » : le tour du monde à pied, chaque quartier est un pays, chaque monument une grande maquette.
   Le plan est dans villes_monuments/plan.js, un fichier par ville à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles } from '../socle/index.js';
import { Kit, Voiles, Bassins, ici, gens, reverbere } from './villes_monuments/outils.js';
import { EIFFEL, TAJ, BEN, PONT, PAGODE, PETRA, COLISEE, PISE, LIBERTE, MAYA, PLACE, TAMISE, EXUTOIRE, CANAL, CANAL2, CHEMINS, CRETE, PLATS, relief, sol, depuis } from './villes_monuments/plan.js';
import { charpente, tour, ascenseurs, esplanade } from './villes_monuments/paris.js';
import { terrasse, mausolee, minarets, jardin, visiteursAgra } from './villes_monuments/agra.js';
import { horloge, westminster, pont, flaneursLondres } from './villes_monuments/londres.js';
import { gradinsRomains, colisee, visiteursRome, pise } from './villes_monuments/rome.js';
import { quais, palaisDuCanal, rialto, RIALTO, campo } from './villes_monuments/venise.js';
import { muraille } from './villes_monuments/chine.js';
import { pagode, jardinSec } from './villes_monuments/kyoto.js';
import { falaise, facade, parvis, dromadaire } from './villes_monuments/petra.js';
import { liberte, flotLiberte, maya, visiteursMaya } from './villes_monuments/ameriques.js';
import { roseDesVents, terrasses, kiosque, mats, car, promenade, longueVue } from './villes_monuments/place.js';
import { tamise, gondoles, mouettes, arbres, massifs, buissons } from './villes_monuments/vie.js';
import { respire } from '../socle/respire.js';
export default { id: 'villes_monuments', nom: 'Villes et monuments', couleur: '#18c4dc', async construire() {
  await respire(); const ile = await creerIle({ graine: 53, bosses: 0, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#5f9436', herbe2: '#97ad42', foret: '#57702e', terre: '#b98860', roche: '#cdbfae', roche2: '#7d7d9a', sable: '#e8c69c', dalle: '#d6bb8c', pave: '#bfa588', mousse: '#6f9a3e', cristal: '#3fe0ee' },
    rivieres: [{ pts: TAMISE, largeur: 4.6, creux: .8, chute: false }, { pts: EXUTOIRE, largeur: 2.6, creux: .7 }, { pts: CANAL, largeur: 2, creux: 1 }, { pts: CANAL2, largeur: 2, creux: 1, chute: false }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(17), V = new Voiles(), eau = new Bassins(); k.eclat = 1.35;
  await reserves(ile);
  /* --- Paris --- */
  ici(k, EIFFEL, tour);
  ici(k, EIFFEL, esplanade);
  const fers = charpente(); await respire(); fers.position.set(EIFFEL[0], EIFFEL[2], EIFFEL[1]); G.add(fers);
  /* --- Agra --- */
  ici(k, TAJ, terrasse);
  ici(k, TAJ, mausolee);
  ici(k, TAJ, minarets);
  ici(k, TAJ, q => jardin(q, eau, -.12));
  ici(k, TAJ, q => visiteursAgra(q, -.12));
  /* --- Londres --- */
  ici(k, BEN, horloge);
  await respire(); ici(k, [BEN[0] - .5, BEN[1] - .35, BEN[2], BEN[3]], westminster);
  ici(k, BEN, flaneursLondres);
  ici(k, PONT, pont);
  /* --- Kyoto, Pétra --- */
  ici(k, PAGODE, pagode);
  ici(k, PAGODE, q => jardinSec(q, 0));
  ici(k, PETRA, falaise);
  ici(k, PETRA, facade);
  ici(k, PETRA, parvis);
  await dromadaire(k, 16.2, H(16.2, -4.5), -4.5, .5);
  /* --- Rome, Pise --- */
  ici(k, COLISEE, gradinsRomains);
  ici(k, COLISEE, colisee);
  ici(k, COLISEE, visiteursRome);
  ici(k, PISE, pise, .84);
  /* --- Venise --- */
  await quais(k);
  await palaisDuCanal(k);
  await respire(); k.dans(RIALTO[0], 0, RIALTO[1], 0, 1, rialto);
  await campo(k, H);
  /* --- Grande Muraille, Amériques --- */
  await muraille(k, H);
  ici(k, LIBERTE, liberte);
  ici(k, LIBERTE, flotLiberte);
  ici(k, MAYA, maya);
  ici(k, MAYA, visiteursMaya);
  /* --- la place aux voyageurs --- */
  ici(k, PLACE, roseDesVents);
  ici(k, PLACE, terrasses);
  ici(k, PLACE, q => mats(q, V));
  await respire(); k.dans(.35, H(.35, 5.0), 5.0, 0, .92, kiosque);
  await respire(); k.dans(5.75, H(5.75, 4.55), 4.55, .12, .95, car);
  await respire(); await promenade(k, H, [[-1.6, 11.7], [-.4, 12.1], [1, 12.35], [2.5, 12.45], [4, 12.35], [5.2, 12.05]]);
  longueVue(k, 1.7, H(1.7, 12), 12.0, PI0); longueVue(k, 3.4, H(3.4, 12), 12.0, PI0);
  await lampadaires(ile, k);
  /* --- ce qui bouge --- */
  const asc = ascenseurs(k); await respire(); asc.groupe.position.set(EIFFEL[0], EIFFEL[2], EIFFEL[1]); G.add(asc.groupe);
  await respire(); const majPont = pontMobile(ile, k), majGondoles = gondoles(ile), majVol = mouettes(ile);
  G.add(k.groupe(), V.maille(), eau.maille());
  /* --- végétation --- */
  await arbres(ile);
  await massifs(ile, MASSIFS);
  await buissons(ile);
  await respire(); fleurs(ile, { n: 330, couleurs: ['#ffffff', '#ffd23f', '#ff7a6a', '#7ad0f0'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 36, s: [.1, .3], graine: 7 });
  await gazon(ile, { n: 10500, h: .27 });
  await respire(); eaux(ile, { couleur: '#2fb4d0', fond: '#125a86', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); lucioles(ile, { n: 40, couleur: '#ffe0a0', taille: .1, haut: 2.5 });
  return { ile, groupe: G, maj(t) { d(t); asc.maj(t); majPont(t); majGondoles(t); majVol(t); }, vues: { paris: { cible: [0, 4.6, -7], dist: 25, az: -14, el: 17 }, agra: { cible: [11.2, 2, -6], dist: 17, az: -12, el: 20 }, londres: { cible: [-12, 2, -6], dist: 19, az: 14, el: 20 }, venise: { cible: [-7.2, .8, 6.6], dist: 14.5, az: 10, el: 27 }, rome: { cible: [14.4, 1, 5.6], dist: 15.5, az: -8, el: 28 } } };
} };
const PI0 = Math.PI;
/* Massifs de tulipes : [centre, demi-axes, tons du cœur vers le bord] */
const CHAUD = ['#ffd23f', '#ff9a3a', '#ff5a4a'], FRAIS = ['#fff6e8', '#ff9ab8', '#b06ad8'], CLAIR = ['#ff5a6a', '#ffb0a0', '#fff6e8'], MASSIFS = [{ x: -5.6, z: -7.7, rx: .8, rz: .42, ry: .3, tons: FRAIS }, { x: -4.4, z: -3.4, rx: .7, rz: .34, ry: -.2, tons: CHAUD }, { x: .5, z: 10.9, rx: .95, rz: .38, ry: .25, tons: CHAUD }, { x: 3.6, z: 11.1, rx: 1.0, rz: .36, ry: -.12, tons: FRAIS }, { x: -2.6, z: 11.3, rx: .9, rz: .5, ry: .1, tons: CLAIR }, { x: -.6, z: 6.0, rx: .5, rz: .34, tons: CHAUD }, { x: 8.0, z: 3.4, rx: .7, rz: .4, ry: .1, tons: FRAIS }, { x: 6.3, z: -.6, rx: .8, rz: .36, ry: -.2, tons: CLAIR }, { x: 8.0, z: -1.4, rx: .5, rz: .32, tons: CHAUD }, { x: 19.6, z: 2.6, rx: .55, rz: .4, tons: FRAIS }, { x: 12.6, z: -2.6, rx: .6, rz: .34, ry: .2, tons: CHAUD }, { x: -11.6, z: 2.2, rx: .6, rz: .3, tons: FRAIS }];
const pontMobile = (ile, k) => { let f; k.dans(PONT[0], PONT[2], PONT[1], PONT[3], 1, () => { f = tamise(ile, k); }); return f; };
/* Rien ne pousse sur les bâtiments, les chemins ni les places */
async function reserves(ile) {
  await respire(); for (const [x, z, r] of [[0, -8.5, 2.7], [-1.3, -4, 1.5], [1.3, -4, 1.5], [0, -2, 1.6], [0, -5.6, 1.6], [BEN[0], BEN[1], 1.1], [-8.6, -8.7, 1.1], [-9.8, -8.8, 1.1], [-10.6, -8.8, .9], [-10.4, -5.6, 1.1], [-9.4, -5.6, .9], [-18.6, -5, 1.1], [-19.6, -4.9, .7], [PAGODE[0], PAGODE[1], 1.5], [3.95, -4.75, 1.3], [PETRA[0], PETRA[1] - .6, 2.9], [16.9, -4.2, 1.6], [PISE[0], PISE[1], 1.5], [LIBERTE[0], LIBERTE[1], 1.6], [MAYA[0], MAYA[1], 2.3], [PLACE[0], PLACE[1], 3.2], [-.3, 9.1, 1.3], [5.9, 9.6, 1.3], [.35, 5, .8], [5.75, 4.5, 1.2], [2, 12, 1], [3.8, 12, 1], [0, 11.8, 1], [5, 11.8, .8]]) ile.reserver(x, z, r);
  await respire(); for (let u = -3; u <= 3; u += 1.5) for (let v = -3; v <= 7; v += 1.5) if (v < 4 || Math.abs(u) < 2) { const [x, z] = depuis(TAJ, u, v); ile.reserver(x, z, v < 4 ? 1.1 : .9); }
  await respire(); for (let a = 0; a < 14; a++) ile.reserver(COLISEE[0] + 2.9 * Math.cos(a / 14 * 6.283), COLISEE[1] + 2.3 * Math.sin(a / 14 * 6.283), 1.3); ile.reserver(COLISEE[0], COLISEE[1], 2.4);
  await respire(); for (let x = -11.3; x < -2.6; x += 1.1) { await respire(); ile.reserver(x, 3.1, .85); ile.reserver(x, 6.3, .6); } await respire(); for (let z = 6.6; z < 12; z += 1) { await respire(); ile.reserver(-6.2, z, .7); ile.reserver(-9.2, z, .7); } await respire(); for (const [x, z, r] of [[-10.6, 7.4, 1], [-10.6, 9.7, .8], [-4, 7.5, 1.1], [-5, 10.4, .9]]) ile.reserver(x, z, r);
  await respire(); for (const [x, z] of CRETE) ile.reserver(x, z, .8); await respire(); for (let i = 0; i + 1 < CRETE.length; i++) ile.reserver((CRETE[i][0] + CRETE[i + 1][0]) / 2, (CRETE[i][1] + CRETE[i + 1][1]) / 2, .75);
  await respire(); for (const { p, l } of CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5 + .1);
}
async function lampadaires(ile, k) { await respire(); for (const [t, s] of [[.07, 1], [.19, -1], [.31, 1], [.42, -1], [.57, 1], [.68, -1], [.8, 1], [.93, -1]]) { await respire(); const p = ile.route.point(t), q = ile.route.tangente(t), x = p.x - q.z * s * 1.42, z = p.z + q.x * s * 1.42; if (ile.occupe(x, z, .1)) continue; ile.reserver(x, z, .3); reverbere(k, x, ile.hauteur(x, z), z, 1.35); } }
