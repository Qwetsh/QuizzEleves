/* CONTINENT « COMÉDIES, ROMANCES ET COMÉDIES MUSICALES » : une comédie musicale à ciel ouvert, où tout le monde chante et danse et où des notes lumineuses montent de partout.
   À l'ouest les romances, devant une immense toile peinte de crépuscule rose et mauve, réverbères allumés ; à l'est les comédies et leurs gags, en plein soleil, sous un grand soleil de théâtre en carton doré.
   Au-dessus de tout, le cabriolet rouge de la fin de Grease fait des tours dans le ciel. Le plan est dans film_comedie_romance/plan.js, un fichier par lieu à côté. */
import { creerIle, gazon, aura, debris, distPolyligne, poussiere, eaux } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, Ampoules, lueurs, allege, barre, etoile, disque, lum } from './film_comedie_romance/communs.js';
import * as P from './film_comedie_romance/plan.js';
import { colline, toile } from './film_comedie_romance/lalaland.js';
import { prairie, sommets } from './film_comedie_romance/melodie.js';
import { moulin, elephant } from './film_comedie_romance/moulin.js';
import { empire } from './film_comedie_romance/empire.js';
import { chapiteau } from './film_comedie_romance/chapiteau.js';
import { soeurs } from './film_comedie_romance/soeurs.js';
import { bobsleigh } from './film_comedie_romance/bobsleigh.js';
import { chapelle } from './film_comedie_romance/mammamia.js';
import { porte, pontCouvert, photographe } from './film_comedie_romance/lac.js';
import { westside } from './film_comedie_romance/westside.js';
import { tiffany } from './film_comedie_romance/tiffany.js';
import { fete, envol } from './film_comedie_romance/grease.js';
import { combi } from './film_comedie_romance/combi.js';
import { kevin } from './film_comedie_romance/kevin.js';
import { blues } from './film_comedie_romance/blues.js';
import { graal } from './film_comedie_romance/graal.js';
import { nottingHill } from './film_comedie_romance/nottinghill.js';
import { bowling } from './film_comedie_romance/bowling.js';
import { bainTigre } from './film_comedie_romance/tigre.js';
import { flashdance } from './film_comedie_romance/flashdance.js';
import { arbres, semis } from './film_comedie_romance/flore.js';
/* Ce que l'herbe, les cailloux et les arbres contournent : [x, z, rayon] */
const PRIS = [[P.LALA[0], P.LALA[1], 1.6], [P.MELODIE[0], P.MELODIE[1] + .2, 2.0], [P.ELEPHANT[0] + .2, P.ELEPHANT[1], 1.9], [P.MOULIN[0], P.MOULIN[1], 2.0], [P.EMPIRE[0], P.EMPIRE[1], 2.0], [P.CHAPITEAU[0], P.CHAPITEAU[1], 2.9], [P.CHAPITEAU[0] - 3.1, P.CHAPITEAU[1] + .3, .9], [P.SOEURS[0], P.SOEURS[1], 2.2], [P.SOEURS[0] + 1.5, P.SOEURS[1] - 1.4, .7], [P.MAMMA[0], P.MAMMA[1], 1.5],
  [P.MADISON[0], P.MADISON[1], 1.7], [P.LAC.x, P.LAC.z, 2.0], [-13.4, 4.0, .6], [P.WESTSIDE[0], P.WESTSIDE[1] + .6, 2.4], [P.TIFFANY[0], P.TIFFANY[1] + .5, 2.2], [P.GREASE[0], P.GREASE[1], 2.4], [P.COMBI[0], P.COMBI[1], 2.8], [P.KEVIN[0], P.KEVIN[1] + .3, 2.4], [P.BLUES[0], P.BLUES[1], 2.1], [P.GRAAL[0], P.GRAAL[1], 2.0], [P.GRAAL[0] - .8, P.GRAAL[1] + 1.4, 1.4], [12.9, -4.0, 1.2], [6.8, -11.4, .6], [P.NOTTING[0] + .5, P.NOTTING[1] + .2, 1.7], [P.BOWLING[0], P.BOWLING[1], 2.0], [P.TIGRE[0], P.TIGRE[1], 1.3], [P.FLASH[0], P.FLASH[1], 1.0]];
export default { id: 'film_comedie_romance', nom: 'Comédies, romances et comédies musicales', couleur: '#ff7ab0', async construire() {
  await respire(); const ile = await creerIle({ graine: 52, bosses: 0, profondeur: 11.5, lianes: .4, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.LAC], rivieres: [{ pts: P.RIVIERE, largeur: 1.3, creux: .7 }], palette: { herbe: '#5cb04a', herbe2: '#a6d65a', foret: '#3f8f45', terre: '#d39a62', roche: '#e8889a', roche2: '#6a4a9a', sable: '#f2dca8', neige: '#f6f8ff', dalle: '#c9b8c8', pave: '#f5b8c8', mousse: '#8ac83e', cristal: '#ff8ad0' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(23), T = new Troupe(G), A = new Ampoules(); k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre, [ax, az, au, av] = P.ANNEAU; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7 && Math.abs(Math.hypot((x - ax) / au, (z - az) / av) - 1) * av > .45 + r * .5;
  const ici = async ([x, z, h, ry = 0, e = 1], f) => { k.dans(x, h, z, ry, e, f); await respire(); };
  /* --- les romances, au crépuscule --- */
  toile(k, G, ile, [[-21.0, -2.4], [-20.4, -4.8], [-19.0, -6.7], [-17.0, -7.8], [-15.0, -8.2], [-13.4, -8.0]]); await respire();
  await ici(P.LALA, () => colline(k, T)); await ici(P.MELODIE, () => prairie(k, T)); sommets(k, H); await respire(); await ici([...P.ELEPHANT, 1.12], () => elephant(k, T)); await ici([...P.MOULIN, 1.15], () => moulin(k, T, A)); await ici(P.EMPIRE, () => empire(k, T));
  await ici([P.LAC.x, P.LAC.z, -.12, 0], () => porte(k, T, H, P.LAC.x, P.LAC.z)); await ici(P.MADISON, () => pontCouvert(k, T)); await ici([-17.5, 3.95, H(-17.5, 3.95) - .02, -.75], () => photographe(k)); await ici(P.WESTSIDE, () => westside(k, T)); await ici(P.TIFFANY, () => tiffany(k, T));
  /* --- les comédies, en plein soleil --- */
  await ici(P.CHAPITEAU, () => chapiteau(k, T, A)); await ici(P.SOEURS, () => soeurs(k, T)); bobsleigh(k, T, ile); await respire(); await ici(P.MAMMA, () => chapelle(k, T));
  await ici(P.GREASE, () => fete(k, T)); combi(k, T, H); await respire(); await ici(P.KEVIN, () => kevin(k, T, A)); await ici(P.BLUES, () => blues(k, T)); await ici(P.GRAAL, () => graal(k, T)); envol(T);
  /* --- tout devant, au plus près des joueurs --- */
  await ici(P.NOTTING, () => nottingHill(k, T)); await ici(P.BOWLING, () => bowling(k, T)); await ici(P.TIGRE, () => bainTigre(k, T)); await ici(P.FLASH, () => flashdance(k, T));
  /* le grand soleil de théâtre, en carton doré, planté au fond de l'est */
  const [sx, sz] = [6.8, -11.4], sy = H(sx, sz); barre(k, 'bois', '#8a6040', [sx, sy - .1, sz], [sx, sy + 4.6, sz], .1, 6); for (const v of [-1, 1]) barre(k, 'bois', '#b98a58', [sx + v * .9, sy - .05, sz - .5], [sx, sy + 2.4, sz - .05], .07);
  const soleil = T.piece(null, q => { lum(q, 1.25, r => { r.plaque('lumineux', '#ffc21a', etoile(1.55, 1.05, 14), .06, 0, 0, 0); r.plaque('lumineux', '#ffe25a', disque(.95, 28), .1, 0, 0, .03); }); }, { x: sx, y: sy + 5.0, z: sz + .12 }); T.anime(t => { soleil.rotation.z = t * .12; });
  arbres(ile, k); await respire();
  const L = [[-17.4, -4.0, 4.2, '#ff7ad0', .5], [-11.2, -6.2, 3.2, '#c08aff', .35], [-15.4, 5.4, 3.6, '#c08aff', .4], [-9.4, 8.0, 2.6, '#ffb0e0', .35], [-4.3, 8.0, 2.2, '#ffe2b0', .3], [-5.0, -6.4, 2.8, '#ff6a8a', .45], [4.3, -5.4, 3.2, '#ffd08a', .35], [11.1, 7.6, 2.4, '#ffd8a0', .35], [1.0, 8.4, 2.6, '#ff9ad0', .35]];
  G.add(k.groupe(), A.maille(), lueurs(ile, L)); await respire(); const B = T.lots.lisse, M = T.lots.metal; if (B && M) { for (const n of 'pnci') for (const v of M[n]) B[n].push(v); delete T.lots.metal; } T.finir(); await respire();
  /* --- la nature --- */
  semis(ile); await respire(); await gazon(ile, { n: allege() ? 3500 : 6400, h: .27 }); await respire(); eaux(ile, { couleur: '#5ab8e8', fond: '#2a4aa0' });
  poussiere(ile, { n: allege() ? 60 : 120, couleur: '#ffd0f0' }); aura(ile, this.couleur); const majD = debris(ile, { n: 18, mousse: false });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: { colline: { cible: [-17.3, 1.9, -4.3], dist: 8, az: 10, el: 14 }, prairie: { cible: [-11.0, 1.6, -6.8], dist: 9, az: 0, el: 16 }, moulin: { cible: [-5.4, 2.0, -6.9], dist: 11, az: 0, el: 14 }, gratteciel: { cible: [-.6, 3.2, -9.6], dist: 11, az: 0, el: 12 },
    chapiteau: { cible: [4.0, 1.8, -6.5], dist: 11, az: 0, el: 15 }, religieuses: { cible: [9.9, 1.4, -6.2], dist: 8, az: 0, el: 15 }, bobsleigh: { cible: [15.2, 1.4, -6.4], dist: 10, az: -12, el: 22 }, chapelle: { cible: [20.6, 1.4, -3.7], dist: 8, az: -24, el: 18 },
    lac: { cible: [-16.6, .6, 5.6], dist: 9.5, az: 6, el: 20 }, quartier: { cible: [-7.0, 1.3, 8.0], dist: 11, az: 0, el: 15 }, fete: { cible: [3.6, 1.6, 8.4], dist: 11, az: 0, el: 20 }, noel: { cible: [14.5, 1.0, 5.6], dist: 11, az: -8, el: 20 } } };
} };
