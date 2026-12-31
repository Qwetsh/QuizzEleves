/* CONTINENT « AFFICHES DE FILMS » : un boulevard d'affiches qui débordent de leur cadre. Partout, des colleurs en bleu de travail tapissent colonnes Morris et grands panneaux ;
   et sur les plus grandes affiches, la scène peinte à plat sort du papier et devient vraie devant elle. Le plan est dans cinema_affiches/plan.js, un fichier par lieu à côté. */
import { creerIle, gazon, eaux, aura, debris, cailloux, poussiere, cascade, fleurs, distPolyligne } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, lueurs, halos, allege } from './cinema_affiches/communs.js';
import * as P from './cinema_affiches/plan.js';
import { interstellar } from './cinema_affiches/interstellar.js';
import { fantomes } from './cinema_affiches/fantomes.js';
import { futur } from './cinema_affiches/futur.js';
import { pandora, CHUTES } from './cinema_affiches/pandora.js';
import { inception } from './cinema_affiches/inception.js';
import { truman } from './cinema_affiches/truman.js';
import { jurassic } from './cinema_affiches/jurassic.js';
import { colleurs } from './cinema_affiches/colleurs.js';
import { gladiateur } from './cinema_affiches/gladiateur.js';
import { budapest } from './cinema_affiches/budapest.js';
import { edward } from './cinema_affiches/edward.js';
import { pi } from './cinema_affiches/pi.js';
import { agneaux } from './cinema_affiches/agneaux.js';
import { colonne } from './cinema_affiches/boulevard.js';
import { DEVANT, poser } from './cinema_affiches/devant.js';
/* Les colonnes Morris du boulevard, toutes derrière la route : [x, z, affiches, avec un colleur ?] */
const COLONNES = [[-19.4, -1.4, ['robot', 'lapin', 'chocolat'], false], [-13.4, -1.1, ['mars', 'pomme', 'dedale'], true], [-5.0, -4.4, ['noirs', 'geai', 'spartiate'], false], [2.7, -2.5, ['gravite', 'legende', 'rapsodie'], true], [9.0, -1.5, ['pomme', 'robot', 'mars'], false], [15.0, -4.4, ['lapin', 'noirs', 'gravite'], false]];
/* Ce que l'herbe, les cailloux et les arbres contournent : [x, z, rayon] */
const PRIS = [...COLONNES.map(([x, z]) => [x, z, 1.1]), ...DEVANT.map(([x, z]) => [x, z, .7]), [P.INTER[0], P.INTER[1], 2.4], [-16.1, -4.0, 2.6], [P.INCEP[0], P.INCEP[1], 3], [P.FANTO[0], P.FANTO[1], 3.2], [P.PANDO[0], P.PANDO[1], 3.2], [P.TRUMAN[0], P.TRUMAN[1] + .6, 3], [P.JURA[0], P.JURA[1], 2.6], [P.COLLEURS[0], P.COLLEURS[1], 2], [P.GLADIA[0], P.GLADIA[1], 3.1], [P.FUTUR[0], P.FUTUR[1], 3.5], [P.BUDA[0], P.BUDA[1], 3.1], [P.EDWARD[0], P.EDWARD[1], 3.0], [P.PI[0], P.PI[1], 2.7], [P.AGNEAUX[0], P.AGNEAUX[1], 2]];
export default { id: 'cinema_affiches', nom: 'Affiches de films', couleur: '#ff2fd0', async construire() {
  await respire(); const ile = await creerIle({ graine: 66, bosses: 0, profondeur: 11.5, lianes: .4, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.LAC_INTER, P.LAC_PANDO, P.LAC_TRUMAN, P.LAC_PI], palette: { herbe: '#5cb83c', herbe2: '#a8d64a', foret: '#1f6a76', terre: '#c98a4a', roche: '#e06a9e', roche2: '#5a2f8a', sable: '#ecc777', neige: '#dde9f0', dalle: '#cdc4d6', pave: '#e9b96c', mousse: '#8ac83e', cristal: '#ff6ad8' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(29), T = new Troupe(G), A = [], L = []; k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0, s = 1], f) => { k.dans(x, h, z, ry, s, f); await respire(); }, loc = ([X, Z, h, ry = 0, s = 1]) => ([x, y, z, r, ...o]) => [X + s * (x * Math.cos(ry) + z * Math.sin(ry)), h + s * y, Z + s * (-x * Math.sin(ry) + z * Math.cos(ry)), ...(r === undefined ? [] : [r * s]), ...o];
  const halo = (p, l) => { const f = loc(p); for (const a of l) A.push(f(a)); };
  /* --- derrière la route : les grands panneaux --- */
  { const a = []; await ici(P.INTER, () => interstellar(k, T, a)); halo(P.INTER, a); }
  { const a = []; await ici(P.INCEP, () => inception(k, T, a)); halo(P.INCEP, a); }
  { const a = []; await ici(P.FANTO, () => fantomes(k, T, a)); halo(P.FANTO, a); }
  { const a = []; await ici(P.PANDO, () => pandora(k, T, a)); halo(P.PANDO, a); }
  { const a = []; await ici(P.TRUMAN, () => truman(k, T, a)); halo(P.TRUMAN, a); }
  { const a = []; await ici(P.JURA, () => jurassic(k, T, a)); halo(P.JURA, a); }
  for (const [x, z, noms, e] of COLONNES) k.dans(x, H(x, z) - .02, z, 0, 1, () => colonne(k, T, noms, { echelle: e })); await respire();
  /* --- devant : les affiches collées par terre --- */
  { const a = []; await ici(P.COLLEURS, () => colleurs(k, T, a, G, loc(P.COLLEURS))); halo(P.COLLEURS, a); }
  { const a = []; await ici(P.GLADIA, () => gladiateur(k, T, a)); halo(P.GLADIA, a); }
  { const a = []; await ici(P.FUTUR, () => futur(k, T, a)); halo(P.FUTUR, a); }
  { const a = []; await ici(P.BUDA, () => budapest(k, T, a)); halo(P.BUDA, a); }
  { const a = []; await ici(P.EDWARD, () => edward(k, T, a)); halo(P.EDWARD, a); }
  { const a = []; await ici(P.PI, () => pi(k, T, a)); halo(P.PI, a); }
  { const a = []; await ici(P.AGNEAUX, () => agneaux(k, T, a)); halo(P.AGNEAUX, a); }
  for (const d of DEVANT) k.dans(d[0], H(d[0], d[1]), d[1], 0, 1, () => poser(k, d)); await respire();
  G.add(k.groupe(), lueurs(ile, L), halos(A)); await respire(); T.finir(); await respire();
  /* --- la nature --- */
  await gazon(ile, { n: allege() ? 3500 : 7600, h: .27 }); await respire(); fleurs(ile, { n: allege() ? 120 : 260, couleurs: ['#ffffff', '#ffd23a', '#ff5fae', '#5ab8ff'], graine: 6, s: [.5, .85] }); await respire(); cailloux(ile, { n: allege() ? 14 : 30, s: [.12, .4], mousse: false }); eaux(ile, { couleur: '#3fb0d8', fond: '#14558a' }); for (const [x, y, z, h, l] of CHUTES) { const [X, Y, Z] = loc(P.PANDO)([x, y, z]); cascade(G, { x: X, y: Y, z: Z, dx: 0, dz: 1, largeur: l, hauteur: h, couleur: '#7fe0ff', fond: '#1f6a8a', brume: true }); } poussiere(ile, { n: allege() ? 40 : 100, couleur: '#ffd8f0' }); aura(ile, this.couleur); const majD = debris(ile, { n: allege() ? 9 : 18, mousse: false });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: {
    interstellar: { cible: [-16.0, 2.2, -5.4], dist: 12, az: 8, el: 14 },
    inception: { cible: [-9.4, 1.8, -7.0], dist: 11, az: -10, el: 20 },
    fantomes: { cible: [-2.6, 2.2, -8.4], dist: 12, az: 0, el: 14 },
    pandora: { cible: [5.0, 2.8, -7.6], dist: 13, az: 6, el: 16 },
    truman: { cible: [12.6, 1.8, -9.2], dist: 11, az: -8, el: 16 },
    jurassic: { cible: [17.4, 2.2, -5.0], dist: 11, az: -24, el: 14 },
    colleurs: { cible: [-17.6, .9, 5.4], dist: 8, az: 24, el: 26 },
    gladiateur: { cible: [-11.4, .8, 5.8], dist: 9, az: 0, el: 34 },
    futur: { cible: [-4.3, .7, 5.3], dist: 10, az: 0, el: 30 },
    budapest: { cible: [1.6, 1.1, 6.6], dist: 9, az: 0, el: 26 },
    edward: { cible: [7.9, .9, 6.8], dist: 9, az: 0, el: 30 },
    pi_agneaux: { cible: [16.0, .9, 4.6], dist: 11, az: -12, el: 30 },
  } };
} };
