/* CONTINENT « COULISSES, RÉALISATEURS ET MUSIQUES » : l'envers du décor. Un grand studio pendant la fabrication d'un film, vu du côté de ceux qu'on ne voit jamais à l'écran :
   chaque métier a son atelier et chaque truc est montré en train de marcher (le fil, la perche, le matelas, le tamis). D'ouest en est, on prépare, on tourne, puis on finit et on fête.
   Le plan est dans film_coulisses/plan.js, un fichier par lieu à côté. */
import { creerIle, gazon, aura, debris, cailloux, distPolyligne, poussiere } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, lueurs, halos, faisceaux, eclairs, allege, fumee, etincelles } from './film_coulisses/communs.js';
import * as P from './film_coulisses/plan.js';
import { verre } from './film_coulisses/verre.js';
import { maquette, FUMEE_MAQ } from './film_coulisses/maquette.js';
import { bureau } from './film_coulisses/bureau.js';
import { maquillage } from './film_coulisses/maquillage.js';
import { costumes } from './film_coulisses/costumes.js';
import { cascade, torche } from './film_coulisses/cascade.js';
import { mocap } from './film_coulisses/mocap.js';
import { travelling } from './film_coulisses/travelling.js';
import { requin, ETINCELLES } from './film_coulisses/requin.js';
import { neige, TAMIS } from './film_coulisses/neige.js';
import { bruitage } from './film_coulisses/bruitage.js';
import { audito } from './film_coulisses/audito.js';
import { lunettes, ODEURS, RAYONS } from './film_coulisses/lunettes.js';
import { cannes, FLASHS } from './film_coulisses/cannes.js';
import { oscar, cesar, CIEL } from './film_coulisses/oscar.js';
import { arbres, decors, semis } from './film_coulisses/flore.js';
/* Ce que l'herbe, les cailloux et les arbres contournent : [x, z, rayon] */
const PRIS = [[P.VERRE[0], P.VERRE[1], 2.7], [P.BUREAU[0], P.BUREAU[1], 1.6], [P.MAQUETTE[0], P.MAQUETTE[1], 2.9], [P.CASCADE[0], P.CASCADE[1], 1.6], [-5.4, -6.6, 2.0], [P.TORCHE[0], P.TORCHE[1], 1.9], [P.MOCAP[0], P.MOCAP[1], 2.9], [P.AUDITO[0], P.AUDITO[1], 3.3], [P.CANNES[0], P.CANNES[1], 3.0], [15.0, -4.2, 1.6], [P.OSCAR[0], P.OSCAR[1], 2.0],
  [P.MAQUILLAGE[0], P.MAQUILLAGE[1], 2.0], [P.COSTUMES[0], P.COSTUMES[1], 2.4], [P.REQUIN[0], P.REQUIN[1], 2.6], [P.TRAVELLING[0], P.TRAVELLING[1], 3.0], [.6, 9.9, 1.8], [P.NEIGE[0], P.NEIGE[1], 2.3], [P.BRUITAGE[0], P.BRUITAGE[1], 2.3], [P.LUNETTES[0], P.LUNETTES[1], 2.1], [P.CESAR[0], P.CESAR[1], 1.3]];
export default { id: 'film_coulisses', nom: 'Coulisses, réalisateurs et musiques', couleur: '#f5ead2', async construire() {
  await respire(); const ile = await creerIle({ graine: 52, bosses: 0, profondeur: 11.5, lianes: .4, plats: P.PLATS, relief: P.relief, sol: P.sol, palette: { herbe: '#5cae3e', herbe2: '#a8d24c', foret: '#3f8f3a', terre: '#c9a070', roche: '#d29a72', roche2: '#7a5a9a', sable: '#e8c87a', neige: '#f6f9ff', dalle: '#aeacbb', pave: '#e0c070', mousse: '#8ac83e', cristal: '#ffd24a' } });
  const G = ile.groupe, k = new Kit(29), T = new Troupe(G); k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); }, ici3 = ([x, z, h, ry = 0], [a, b, c]) => [x + a * Math.cos(ry) + c * Math.sin(ry), h + b, z - a * Math.sin(ry) + c * Math.cos(ry)];
  /* --- on prépare --- */
  await ici(P.VERRE, () => verre(k, T)); await ici(P.MAQUETTE, () => maquette(k, T)); await ici(P.BUREAU, () => bureau(k, T)); await ici(P.MAQUILLAGE, () => maquillage(k, T)); await ici(P.COSTUMES, () => costumes(k, T));
  /* --- on tourne --- */
  await ici(P.CASCADE, () => cascade(k, T)); await ici(P.TORCHE, () => torche(k, T)); await ici(P.MOCAP, () => mocap(k, T)); await ici(P.TRAVELLING, () => travelling(k, T)); await ici(P.REQUIN, () => requin(k, T)); await ici(P.NEIGE, () => neige(k, T));
  /* --- on finit, on fête --- */
  await ici(P.BRUITAGE, () => bruitage(k, T)); await ici(P.AUDITO, () => audito(k, T)); await ici(P.LUNETTES, () => lunettes(k, T)); await ici(P.CANNES, () => cannes(k, T)); await ici(P.OSCAR, () => oscar(k, T)); await ici(P.CESAR, () => cesar(k, T));
  decors(k, ile); await respire();
  /* --- lumières : lueurs au sol, halos, faisceaux des projecteurs, flashs des photographes --- */
  const cn = ici3(P.CANNES, [0, 0, 1.6]), L = [[P.TORCHE[0], P.TORCHE[1], 2.0, '#ff8a2a', .6], [P.VERRE[0], P.VERRE[1] + 1, 2.4, '#ffe9b0', .4], [P.MOCAP[0], P.MOCAP[1] - .6, 2.6, '#7a5aff', .45], [P.AUDITO[0], P.AUDITO[1] - 1.2, 3.0, '#ffb070', .45], [P.BRUITAGE[0], P.BRUITAGE[1] - .8, 2.0, '#ffc46a', .4], [P.LUNETTES[0], P.LUNETTES[1], 2.2, '#ff4a6a', .35], [cn[0], cn[2], 2.4, '#ff3a4a', .4], [P.OSCAR[0], P.OSCAR[1], 2.2, '#ffd86a', .5]];
  const F = [...RAYONS.map(([a, b], i) => [ici3(P.LUNETTES, a), ici3(P.LUNETTES, b), .75, i ? '#4aa8ff' : '#ff4a5a', .55, .07]), ...CIEL.map(([a, b]) => [ici3(P.OSCAR, a), ici3(P.OSCAR, b), 1.3, '#fff2c8', .45, .27])];
  G.add(k.groupe(), lueurs(ile, L), faisceaux(F), eclairs(FLASHS.map(p => ici3(P.CANNES, p))), halos([[P.TORCHE[0], .9, P.TORCHE[1], 1.6, '#ff7a2a', .7, 9], [...ici3(P.BRUITAGE, [1.2, .45, 1.05]), .8, '#ff4a2a', .8, 7], [...ici3(P.LUNETTES, [0, 1.1, -1.3]), 1.6, '#a8c8ff', .4, 0]])); await respire(); T.finir(); await respire();
  /* --- la nature --- */
  arbres(ile); await respire(); await gazon(ile, { n: allege() ? 3000 : 6400, h: .27 }); await respire(); semis(ile, PRIS); cailloux(ile, { n: 30, s: [.12, .4], mousse: false });
  /* --- fumées, étincelles, flocons, parfums --- */
  etincelles(G, ...ici3(P.REQUIN, ETINCELLES), { n: allege() ? 10 : 22, couleur: '#ffd27a', taille: .1, monte: .9, rayon: .25 }); etincelles(G, ...ici3(P.NEIGE, TAMIS), { n: allege() ? 24 : 60, couleur: '#ffffff', taille: .09, monte: -1.7, rayon: .32 });
  fumee(G, ...ici3(P.MAQUETTE, FUMEE_MAQ), { couleur: '#9a96a8', taille: .45, monte: 1.2, n: 7, opacite: .3 }); ODEURS.forEach((o, i) => fumee(G, ...ici3(P.LUNETTES, o), { couleur: i ? '#ffb0e0' : '#b0ffc8', taille: .4, monte: 1.0, n: allege() ? 4 : 7, opacite: .35 }));
  poussiere(ile, { n: allege() ? 50 : 110, couleur: '#ffe8c0' }); aura(ile, this.couleur); const majD = debris(ile, { n: 18, mousse: false });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: {
    verre: { cible: [-15.6, 1.3, -3.0], dist: 11, az: 12, el: 18 }, maquette: { cible: [-11.2, 1.0, -8.2], dist: 9, az: 4, el: 30 }, ateliers: { cible: [-14.4, 1.0, 6.4], dist: 10.5, az: 10, el: 26 }, cascade: { cible: [-3.6, 2.2, -7.4], dist: 14, az: 4, el: 16 },
    mocap: { cible: [3.6, 1.2, -8.6], dist: 9, az: 0, el: 20 }, requin: { cible: [-5.9, 1.1, 6.3], dist: 8, az: 8, el: 22 }, travelling: { cible: [.6, .9, 7.6], dist: 10, az: 0, el: 26 }, neige: { cible: [6.0, .9, 10.0], dist: 7.5, az: -4, el: 22 },
    audito: { cible: [9.6, 1.4, -8.4], dist: 10, az: -4, el: 22 }, finitions: { cible: [13.8, 1.0, 5.8], dist: 11, az: -10, el: 24 }, cannes: { cible: [15.0, 1.0, -6.2], dist: 10, az: -10, el: 20 }, gloire: { cible: [19.2, 1.2, -.9], dist: 10, az: 25, el: 22 } } };
} };
