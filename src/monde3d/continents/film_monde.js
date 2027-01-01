/* CONTINENT « CINÉMAS DU MONDE » : le tour du monde du cinéma en une île. C'est un petit planisphère : les Amériques à l'ouest, l'Europe et l'Afrique au milieu, l'Asie et l'Océanie à l'est, le Nord enneigé au fond, les déserts du Sud devant.
   Chaque pays montre son film le plus célèbre et plante son drapeau ; la route les relie comme une ligne de voyage, et un petit avion de brousse fait le tour du monde au-dessus. Le plan est dans film_monde/plan.js, un fichier par escale à côté. */
import { creerIle, gazon, eaux, aura, debris, cailloux, poussiere, distPolyligne } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, lueurs, faisceaux, allege, drapeau, ici3 } from './film_monde/communs.js';
import * as P from './film_monde/plan.js';
import { favela } from './film_monde/favela.js';
import { sousMarin } from './film_monde/atlantique.js';
import { sceau, danse } from './film_monde/sceau.js';
import { colisee } from './film_monde/colisee.js';
import { trevi } from './film_monde/trevi.js';
import { berlin } from './film_monde/berlin.js';
import { odessa } from './film_monde/odessa.js';
import { cloche, eglise } from './film_monde/cloche.js';
import { paradiso, RAYON } from './film_monde/paradiso.js';
import { touki } from './film_monde/touki.js';
import { mosquee, foot } from './film_monde/mosquee.js';
import { kalahari } from './film_monde/kalahari.js';
import { wadjda } from './film_monde/wadjda.js';
import { rashomon } from './film_monde/rashomon.js';
import { inde } from './film_monde/inde.js';
import { bambous, lanternes } from './film_monde/bambous.js';
import { parasite, soussol } from './film_monde/parasite.js';
import { godzilla, tokyo } from './film_monde/godzilla.js';
import { hachiko } from './film_monde/hachiko.js';
import { angkor } from './film_monde/angkor.js';
import { dundee } from './film_monde/dundee.js';
import { avion } from './film_monde/avion.js';
import { flore } from './film_monde/flore.js';
/* Ce que l'herbe, les cailloux et les arbres contournent : [x, z, rayon] */
const PRIS = [[-18.4, 5.6, 2.7], [-15.0, 5.8, 1.5], [P.SCEAU[0], P.SCEAU[1], 1.9], [P.COLISEE[0], P.COLISEE[1], 2.5], [P.TREVI[0], P.TREVI[1] - .3, 2.2], [P.BERLIN[0], P.BERLIN[1], 2.5], [P.PARADISO[0], P.PARADISO[1], 1.9], [2.6, -6.4, 2.0], [2.6, -8.9, 2.0], [P.CLOCHE[0], P.CLOCHE[1], 2.1], [P.EGLISE[0], P.EGLISE[1], 1.4],
  [P.WADJDA[0], P.WADJDA[1], 2.1], [P.TOUKI[0], P.TOUKI[1], 1.9], [P.MOSQUEE[0] - .9, P.MOSQUEE[1] - .2, 1.7], [P.FOOT[0], P.FOOT[1], 1.9], [P.KALAHARI[0], P.KALAHARI[1], 2.3], [P.RASHOMON[0], P.RASHOMON[1], 2.1], [P.INDE[0], P.INDE[1], 3.0], [P.INDE[0], P.INDE[1] + 2.7, 1.6],
  [P.BAMBOUS[0], P.BAMBOUS[1], 1.9], [P.LANTERNES[0], P.LANTERNES[1], 1.5], [P.PARASITE[0], P.PARASITE[1] - .3, 1.8], [13.2, -6.9, .9], [P.SOUSSOL[0], P.SOUSSOL[1], 1.3], [P.TOKYO[0], P.TOKYO[1], 1.2], [P.ANGKOR[0], P.ANGKOR[1], 1.9], [P.DUNDEE[0], P.DUNDEE[1], 2.0], [P.HACHIKO[0], P.HACHIKO[1], 1.7]];
/* Les drapeaux de chaque escale [x, z, motif] et les lumières au sol de chaque pays [x, z, rayon, couleur, force] */
const DRAPEAUX = [[-16.2, 8.0, 'bresil'], [-11.0, -4.2, 'suede'], [-4.3, -7.7, 'italie'], [-9.9, -8.3, 'allemagne'], [4.5, -9.2, 'russie'], [-13.9, 7.0, 'senegal'], [-10.0, 2.9, 'mali'], [2.0, 9.9, 'botswana'], [2.6, 6.2, 'inde'], [9.2, -7.7, 'chine'], [14.0, -5.2, 'coree'], [17.0, 4.4, 'japon'], [10.7, -3.2, 'japon'], [10.3, 5.8, 'cambodge']];
const LUEURS = [[-18.2, 5.8, 3.0, '#ffb24a', .5], [P.COLISEE[0], P.COLISEE[1], 2.4, '#ffd08a', .4], [P.TREVI[0], P.TREVI[1] + .4, 1.9, '#7fe0e8', .45], [P.PARADISO[0], P.PARADISO[1], 1.8, '#ffd890', .5], [P.LANTERNES[0], P.LANTERNES[1], 1.8, '#ff3a2a', .6], [P.TOKYO[0], P.TOKYO[1], 1.4, '#8ad8ff', .45], [P.INDE[0], P.INDE[1], 3.2, '#ffb84a', .3], [P.HACHIKO[0], P.HACHIKO[1], 1.5, '#ffe6a0', .4]];
export default { id: 'film_monde', nom: 'Cinémas du monde', couleur: '#7ad13a', async construire() {
  await respire(); const ile = await creerIle({ graine: 61, bosses: 0, profondeur: 11.5, lianes: .6, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.ATLANTIQUE, P.BAIE], palette: { herbe: '#5fa83e', herbe2: '#a9cf52', foret: '#3f8a3a', terre: '#c0683e', roche: '#9a8f8a', roche2: '#5a4f6a', sable: '#e8c47c', neige: '#eef3fb', dalle: '#cdbfa6', pave: '#e6b45a', mousse: '#5d9a3e', cristal: '#9cff5a' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(29), T = new Troupe(G); k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); };
  /* --- les Amériques et l'Atlantique --- */
  favela(k, T, H); await respire(); sousMarin(T, [P.ATLANTIQUE.x, P.ATLANTIQUE.z]);
  /* --- l'Europe --- */
  await ici(P.SCEAU, () => sceau(k, T)); danse(T, H); await ici(P.COLISEE, () => colisee(k, T)); await ici(P.TREVI, () => trevi(k, T)); await ici(P.BERLIN, () => berlin(k, T)); await ici(P.ODESSA, () => odessa(k, T)); await ici(P.CLOCHE, () => cloche(k, T)); await ici(P.EGLISE, () => eglise(k)); await ici(P.PARADISO, () => paradiso(k, T));
  /* --- l'Afrique et le Moyen-Orient --- */
  await ici(P.TOUKI, () => touki(k, T)); await ici(P.MOSQUEE, () => mosquee(k)); await ici(P.FOOT, () => foot(k, T)); await ici(P.KALAHARI, () => kalahari(k, T)); await ici(P.WADJDA, () => wadjda(k, T));
  /* --- l'Asie et l'Océanie --- */
  await ici(P.RASHOMON, () => rashomon(k, T)); await ici(P.INDE, () => inde(k, T)); await ici(P.BAMBOUS, () => bambous(k, T)); await ici(P.LANTERNES, () => lanternes(k)); await ici(P.PARASITE, () => parasite(k, T)); await ici(P.SOUSSOL, () => soussol(k, T)); await ici(P.TOKYO, () => tokyo(k));
  const gz = godzilla(T, [P.TOKYO[0], 2.1, P.TOKYO[1]]); gz.position.set(P.GODZILLA[0], P.GODZILLA[2], P.GODZILLA[1]); gz.userData.ry = -1.45; gz.scale.setScalar(1.25);
  await ici(P.HACHIKO, () => hachiko(k, T)); await ici(P.ANGKOR, () => angkor(k, T)); await ici(P.DUNDEE, () => dundee(k, T)); avion(T);
  for (const [x, z, m] of DRAPEAUX) drapeau(k, T, x, H(x, z) - .02, z, m, { h: 1.9 });
  G.add(k.groupe(), lueurs(ile, LUEURS), faisceaux([[ici3(P.PARADISO, RAYON[0]), ici3(P.PARADISO, RAYON[1]), .55, '#fff2c8', .8, .05]])); await respire(); T.finir(); await respire();
  /* --- la nature --- */
  flore(ile); await respire(); await gazon(ile, { n: allege() ? 3200 : 7000, h: .27 }); await respire(); cailloux(ile, { n: 26, s: [.12, .4], mousse: false }); eaux(ile, { couleur: '#2f8fd0', fond: '#123f7a' }); poussiere(ile, { n: allege() ? 50 : 100, couleur: '#fff0c0' }); aura(ile, this.couleur); const majD = debris(ile, { n: 18, mousse: false });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: {
    favela: { cible: [-17.0, 1.5, 5.8], dist: 8.5, az: 10, el: 24 }, sceau: { cible: [-9.2, .7, -6.4], dist: 8, az: -10, el: 24 }, berlin: { cible: [-12.0, 1.6, -9.6], dist: 9, az: 10, el: 22 }, rome: { cible: [-4.6, 1.0, -9.0], dist: 11, az: 0, el: 26 },
    odessa: { cible: [2.6, 1.2, -6.8], dist: 9, az: -10, el: 22 }, cloche: { cible: [7.3, 1.4, -10.2], dist: 9, az: 0, el: 22 }, sahel: { cible: [-9.4, .8, 5.8], dist: 11, az: 0, el: 26 }, afrique: { cible: [-1.2, .7, 6.0], dist: 9.5, az: 0, el: 30 },
    inde: { cible: [6.9, .9, 6.0], dist: 11, az: 0, el: 30 }, chine: { cible: [11.6, 1.4, -7.6], dist: 11, az: 0, el: 26 }, godzilla: { cible: [17.6, 1.9, -5.8], dist: 9.5, az: 20, el: 16 }, japon: { cible: [16.0, .8, 4.8], dist: 10, az: 0, el: 26 } } };
} };
