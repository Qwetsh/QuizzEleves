/* CONTINENT « ACTION ET AVENTURE » : le repaire du méchant. Au milieu, le volcan creux d'où sort la fusée ; tout autour, les plus grandes cascades des agents secrets et des aventuriers,
   avec des explosions joyeuses et des cascadeurs qui volent partout. Le plan est dans film_action_aventure/plan.js, un fichier par lieu à côté. */
import { creerIle, gazon, eaux, aura, debris, cailloux, poussiere, distPolyligne } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, Ampoules, lueurs, allege, boum, voltige } from './film_action_aventure/communs.js';
import * as P from './film_action_aventure/plan.js';
import { volcan } from './film_action_aventure/volcan.js';
import { tour } from './film_action_aventure/tour.js';
import { desert } from './film_action_aventure/desert.js';
import { mine } from './film_action_aventure/mine.js';
import { troisMats } from './film_action_aventure/perle.js';
import { autocar } from './film_action_aventure/autocar.js';
import { labo } from './film_action_aventure/labo.js';
import { course } from './film_action_aventure/course.js';
import { coffre } from './film_action_aventure/coffre.js';
import { barrage } from './film_action_aventure/barrage.js';
import { costumes } from './film_action_aventure/costumes.js';
import { karate } from './film_action_aventure/karate.js';
import { poseidon } from './film_action_aventure/poseidon.js';
import { crique } from './film_action_aventure/crique.js';
import { speed } from './film_action_aventure/speed.js';
import { ferme } from './film_action_aventure/ferme.js';
import { papillon } from './film_action_aventure/papillon.js';
import { ciel } from './film_action_aventure/ciel.js';
import { flore, semis } from './film_action_aventure/flore.js';
/* Ce que l'herbe, les cailloux et les arbres contournent : [x, z, rayon] */
const PRIS = [[P.VOLCAN[0], P.VOLCAN[1], 4.8], [P.TOUR[0], P.TOUR[1], 2.4], [P.TOUR[0] + .3, P.TOUR[1] + 2.8, 1.5], [P.MINE[0], P.MINE[1], 3.0], [-18.2, -7.4, 2.2], [P.PERLE[0], P.PERLE[1], 1.6], [P.MINIS[0], P.MINIS[1], 1.4], [-15.4, 8.0, 1.7], [P.LABO[0], P.LABO[1], 2.0], [P.COFFRE[0], P.COFFRE[1], 1.9],
  [-5.6, 12.4, 1.2], [-3.2, 12.2, .9], [-8.0, 12.0, .9], [P.KARATE[0], P.KARATE[1], 1.3], [P.KARATE[0] + 1.8, P.KARATE[1] - 1.0, 1.1], [P.LAGUNE.x, P.LAGUNE.z, 3.1], [P.CRIQUE[0], P.CRIQUE[1], .9], [P.SPEED[0], P.SPEED[1], 1.4], [P.SPEED[0] - 1.9, P.SPEED[1] - .85, 1.3], [P.SPEED[0] + 1.9, P.SPEED[1] + .85, 1.3], [16.4, 7.4, 1.5],
  [P.FERME[0], P.FERME[1], .9], [P.FERME[0] + 1.2, P.FERME[1] + .9, 1.0], [P.COURSE[0] + 1.0, P.COURSE[1], 1.0], [P.COURSE[0] + 2.6, P.COURSE[1], 1.0], [P.COURSE[0] + 3.8, P.COURSE[1], .9], [P.COSTUMES[0], P.COSTUMES[1], .8], [P.COSTUMES[0] + .7, P.COSTUMES[1], 1.0]];
/* Point du bord et sa normale vers le large, pour l'angle a de ile.bord */
const bordN = (ile, a) => { const b = ile.bord(a), c = ile.bord(a + .01), l = Math.hypot(c.x - b.x, c.z - b.z); return [b, { x: (c.z - b.z) / l, z: -(c.x - b.x) / l }]; };
export default { id: 'film_action_aventure', nom: 'Action et aventure', couleur: '#ffe03a', async construire() {
  await respire(); const ile = await creerIle({ graine: 61, bosses: 0, profondeur: 11.5, lianes: .5, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.LAC, P.LAGUNE], rivieres: [{ pts: P.RIVIERE, largeur: 2.3, creux: .9 }], palette: { herbe: '#5aa83a', herbe2: '#a8cf48', foret: '#2f7a3a', terre: '#8a5a3e', roche: '#9a6a52', roche2: '#5a3a48', sable: '#ecc27a', neige: '#f4f8ff', dalle: '#a9a6b0', pave: '#d9b46a', mousse: '#7fb83e', cristal: '#ffd23a' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(23), T = new Troupe(G), A = new Ampoules(), l = allege(); k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); };
  /* au fond : le désert, la tour, le volcan, la mine, le trois-mâts */
  await ici(P.VOLCAN, () => volcan(k, T)); await ici(P.TOUR, () => tour(k, T, A)); await ici(P.MINE, () => mine(k, T, H, P.MINE)); desert(k, T, H); await respire(); await ici(P.PERLE, () => troisMats(k, T));
  /* devant, de gauche à droite */
  { const [b, n] = bordN(ile, P.A_AUTOCAR); autocar(k, T, H, b, n, P.MINIS); } await ici(P.LABO, () => labo(k, T)); await ici(P.COURSE, () => course(k, T)); await ici(P.COFFRE, () => coffre(k, T)); barrage(k, T, ile, P.A_BARRAGE, P.LAC); await respire();
  await ici(P.COSTUMES, () => costumes(k, T)); await ici(P.KARATE, () => karate(k, T, H, P.KARATE)); await ici([P.LAGUNE.x, P.LAGUNE.z, 0, 0], () => poseidon(k, T)); await ici(P.CRIQUE, () => crique(k, T, H, P.CRIQUE)); await ici(P.SPEED, () => speed(k, T)); await ici(P.FERME, () => ferme(k, T));
  { const [b, n] = bordN(ile, .654), x = b.x - n.x * .9, z = b.z - n.z * .9; papillon(k, T, { x, y: H(x, z), z }, n); } ciel(T); await respire();
  /* explosions joyeuses et cascadeurs, çà et là dans l'herbe */
  for (const [x, z, d, a, b] of [[-8.6, 1.2, 0, -1.2, .6], [6.0, 4.3, .4, 1.3, .5], [13.4, 2.4, .7, -1.0, .9]]) { const y = H(x, z); boum(T, null, [x, y + .1, z], { s: .9, periode: 7.5, decal: d }); voltige(T, null, [x, y, z], [x + a, H(x + a, z + b), z + b], { h: 1.4, periode: 7.5, decal: d - .02 }); }
  flore(ile, k); await respire();
  G.add(k.groupe(), A.maille(), lueurs(ile, [[P.VOLCAN[0], P.VOLCAN[1] + 1.4, 2.6, '#ff8a3a', .45], [P.TOUR[0] + 1.7, P.TOUR[1] + 2.4, 1.4, '#ffd84a', .5], [P.LABO[0], P.LABO[1], 1.6, '#5ae0ff', .3], [P.SPEED[0] + 2.8, P.SPEED[1] + 1.2, 1.2, '#ff7a2a', .4]])); await respire(); T.finir(); await respire();
  await gazon(ile, { n: l ? 3000 : 5200, h: .27 }); await respire(); semis(ile); await respire(); cailloux(ile, { n: 26, s: [.12, .36], mousse: false }); eaux(ile, { couleur: '#2fa6d8', fond: '#0d4a86' }); poussiere(ile, { n: l ? 50 : 100, couleur: '#ffe2b0' }); aura(ile, this.couleur); const majD = debris(ile, { n: l ? 10 : 16, mousse: false });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: {
    volcan: { cible: [3.6, 2.6, -7.0], dist: 15, az: 0, el: 16 }, tour: { cible: [-5.4, 3.8, -7.6], dist: 18, az: -14, el: 12 }, desert: { cible: [-15.6, 1.2, -5.8], dist: 12, az: -25, el: 22 }, mine: { cible: [11.4, 1.0, -7.4], dist: 9, az: 18, el: 22 },
    trois_mats: { cible: [14.8, 1.2, -6.4], dist: 8, az: 30, el: 18 }, autocar: { cible: [-16.4, -.1, 8.8], dist: 8.5, az: 62, el: 12 }, atelier: { cible: [-10.6, .8, 7.0], dist: 10, az: -5, el: 30 }, barrage: { cible: [-5.6, -1.0, 11.6], dist: 12, az: 8, el: 10 },
    salle_blanche: { cible: [-5.0, .8, 4.2], dist: 8, az: 10, el: 30 }, plage: { cible: [2.2, .4, 9.8], dist: 10, az: 0, el: 20 }, autoroute: { cible: [9.6, .8, 6.6], dist: 10, az: 8, el: 22 }, radeau: { cible: [16.2, .2, 8.2], dist: 9, az: 35, el: 14 } } };
} };
