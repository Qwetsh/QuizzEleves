/* CONTINENT « CHIMIE » : un village-laboratoire où la verrerie est plus grande que les maisons. Au fond, de gauche à droite : échelle de pH, distillerie de lavande, laboratoire et son montage de distillation (phare), électrolyse, saline, cristal de sel géant ;
   au milieu, le tableau périodique en terrasse ; devant : teinturerie, serre aux indicateurs, chromatographie, classe en plein air, balance, molécules, tests de flamme, volcan de mousse, savonnerie. Détails : chimie/*.js ; les places : plan.js */
import { creerIle, gazon, fleurs, eaux, aura, debris, lucioles, lisse, fbm } from '../socle/index.js';
import { AMONT, AVAL, BASSIN, surChemin, dansPlace, relief } from './chimie/plan.js';
import { Kit } from './chimie/communs.js';
import { laboratoire, montage, fumeesLabo, rochersLabo } from './chimie/labo.js';
import { tableau, visiteurs } from './chimie/tableau.js';
import { echellePH } from './chimie/ph.js';
import { alambics, lavande } from './chimie/alambics.js';
import { cristalSel, loupe, saline } from './chimie/sel.js';
import { electrolyse } from './chimie/electrolyse.js';
import { classe, balance, chromatographie } from './chimie/classe.js';
import { jardinMolecules } from './chimie/molecules.js';
import { testsDeFlamme } from './chimie/flammes.js';
import { volcanDeMousse } from './chimie/mousse.js';
import { savonnerie } from './chimie/savons.js';
import { serre, carreDeChoux } from './chimie/serre.js';
import { buse, lampes, balises, terrarium, cristalBleu, arbres, rochers, hortensias, buis, banc, teinturerie } from './chimie/abords.js';
import { respire } from '../socle/respire.js';
export default { id: 'chimie', nom: 'Chimie', couleur: '#7df0ff', async construire() {
  await respire(); const ile = await creerIle({ graine: 41, bosses: .25, lianes: .7, racines: .8, filons: 1.5, relief, lacs: [BASSIN], rivieres: [{ pts: AMONT, largeur: 1.05, creux: .45, chute: false }, { pts: AVAL, largeur: 1.3, creux: .55 }],
    palette: { herbe: '#558d55', herbe2: '#8fb665', foret: '#4c5a40', terre: '#8f7a68', roche: '#8c97ae', roche2: '#454f78', sable: '#d9cdb4', dalle: '#d6c8ae', pave: '#c8b594', mousse: '#6f9a4e', cristal: '#7df0ff' },
    sol: (x, z) => { const s = {}, b = .16 * (fbm(x * 2, z * 2) - .5); s.dalle = 1.7 * (1 - lisse(.46, .66, surChemin(x, z) + b)) + 1.9 * (1 - lisse(-.12, .16, dansPlace(x, z) + b)); s.foret = .6 * lisse(-7.5, -10, z) * lisse(.4, .6, fbm(x * .5 + 2, z * .5, 3)); return s; } });
  await respire(); const G = ile.groupe, sol = ile.hauteur, k = new Kit(11), bouge = []; k.varie = .035; k.eclat = 1.35; ile.terrain.castShadow = ile.dessous.castShadow = false;
  /* le phare */
  await laboratoire(k, sol); bouge.push(montage(k, G, sol)); await fumeesLabo(k, G); await rochersLabo(k, sol);
  /* le fond et le milieu */
  bouge.push(tableau(k, G, sol)); await visiteurs(k, sol); await echellePH(k, sol); bouge.push(alambics(k, G, sol)); lavande(ile, sol); bouge.push(cristalSel(k, G, sol)); loupe(k, sol); saline(k, sol); bouge.push(electrolyse(k, G, sol));
  /* le devant */
  bouge.push(classe(k, G, sol)); bouge.push(balance(k, G, sol)); await chromatographie(k, sol); bouge.push(jardinMolecules(k, G, sol)); bouge.push(testsDeFlamme(k, G, sol)); bouge.push(volcanDeMousse(k, G, sol)); bouge.push(savonnerie(k, G, sol)); serre(k, sol); await carreDeChoux(ile, sol);
  /* les abords */
  buse(k, sol, -9.32, -2.55, PI); buse(k, sol, -9.28, .32, 0); await terrarium(k, sol, 2.6, 10.4); await cristalBleu(k, sol); await lampes(ile, k, sol); await balises(k, sol); bouge.push(teinturerie(k, G, sol));
  for (const b of BANCS) banc(k, sol, ...b); rochers(k, sol, ROCHERS); G.add(k.groupe());
  await respire(); for (const [x, z, r] of RESERVES) ile.reserver(x, z, r);
  await arbres(ile, sol, ARBRES); await hortensias(ile, sol, HORTENSIAS); buis(ile, sol, BUIS); await respire(); fleurs(ile, { n: 260, couleurs: ['#ffffff', '#ffe27a', '#8fd8ff', '#c7a2ff'], graine: 5, zone: (x, z) => lisse(.4, .6, fbm(x * .7 + 5, z * .7)) * (surChemin(x, z) > .75) * (dansPlace(x, z) > .2) });
  await gazon(ile, { n: 9000, h: .26 });
  await respire(); eaux(ile, { couleur: '#46c3dd', fond: '#1a7496' }); aura(ile, this.couleur); lucioles(ile, { n: 40, couleur: '#9af4ff' }); const d = debris(ile, { n: 12 });
  return { ile, groupe: G, maj(t, dt) { d(t); for (const f of bouge) f(t, dt); }, vues: { labo: { cible: [-1.6, 5.6, -7.5], dist: 23, az: 4, el: 20 }, tableau: { cible: [5.6, .9, -2.6], dist: 13, az: 2, el: 40 }, alambics: { cible: [-13, 1.8, -5.6], dist: 15, az: 8, el: 24 }, sel: { cible: [14.6, 2.4, -5.8], dist: 16, az: -10, el: 22 } } };
} };
const { PI } = Math, RESERVES = [[-6, -8.3, 2.6], [-2, -8.3, 3.4], [2.2, -8.3, 2.8], [2.6, -2.6, 2.3], [5.6, -2.6, 2.9], [8.6, -2.6, 2.3], [-17.4, -3.6, 2.9], [-15.4, -7.4, 1.6], [-13.1, -7.0, 3], [-11.5, -2.6, 1.6], [15.4, -6, 3], [12.5, -3.7, 1], [12, -8.7, 2.2], [8.6, -8.4, 2.2], [-4.6, 2.6, 2.7], [-7.6, 3, 1.1], [1.3, 5, 1.2], [-6.8, 7.6, 1.1], [-2.4, 8.6, 2.5], [5.6, 7.4, 2.2], [10.4, 4.6, 2.2], [12.5, 3.9, .6], [16.2, 3.4, 2.5], [18, 2.6, 1.6], [-15.2, 6.2, 2.4], [2.6, 10.4, .9], [10.2, 9.2, 1.1], [-18.7, 4.8, 1.7], [17.2, 5.7, 1], [15.7, 5.4, .9]];
/* arbres : [essence, variante, x, z, taille] ; ils encadrent le fond et les angles, jamais juste devant la route */
const ARBRES = [['sapin', 0, -17.9, -6.3, .85], ['sapin', 1, -16.6, -8.0, 1.0], ['sapin', 0, -19.4, -4.6, .62], ['sapin', 1, -10.6, -10.3, .8], ['sapin', 0, -7.7, -11.3, .95], ['sapin', 0, 5.0, -11.4, .9], ['sapin', 0, 6.0, -11.9, .66], ['sapin', 1, 11.4, -10.6, .82], ['sapin', 0, 14.2, -9.6, .9], ['bouleau', 0, 18.9, -4.9, .7], ['bouleau', 0, -12.7, 9.0, .72], ['bouleau', 0, 14.2, 8.3, .7], ['bouleau', 0, 19.0, 4.9, .62], ['bouleau', 0, -20.6, 3.2, .5]];
/* bordure du devant : [x, z, teinte 0 (sol acide, bleu) à 4 (sol basique, rose), taille], par bouquets inégaux */
const HORTENSIAS = [[-8.3, 10.7, 0, 1.15], [-7.6, 11.35, 0, .85], [-7.0, 11.25, 0, 1.2], [-6.2, 11.9, 0, .9], [-5.7, 11.65, 0, 1.1], [-4.0, 12.2, 0, 1.2], [-3.3, 12.65, 1, .85], [-2.9, 12.15, 1, 1.05], [-2.1, 12.6, 1, 1.2], [-.4, 12.5, 1, 1.0], [.3, 12.85, 2, 1.2], [1.0, 12.4, 2, .9], [1.6, 12.8, 2, 1.1], [3.6, 12.75, 2, 1.15], [4.3, 12.45, 3, .85], [5.0, 12.75, 3, 1.1], [5.6, 12.2, 3, 1.2], [7.4, 12.15, 3, 1.2], [8.1, 11.7, 3, .9], [8.7, 11.85, 4, 1.1], [10.2, 11.3, 4, 1.2], [10.9, 10.8, 4, .85], [11.5, 10.75, 4, 1.15], [12.6, 9.95, 4, 1.05], [13.4, 9.5, 4, 1.2]];
const BUIS = [[-7.6, -5.2], [-6.9, -5.1, .85], [-6.2, -5.15], [-3.0, -5.1], [-2.3, -5.05, .85], [-1.6, -5.1], [-.9, -5.05, .85], [-.2, -5.1], [-14.6, 8.9, .8], [7.9, 8.4, .9], [8.4, 8.8, .7], [3.3, 7.4, .9], [3.1, 8.0, .7], [13.4, 2.6, .9], [13.2, 3.1, .7], [-1.3, 4.7, .9], [-1.5, 5.2, .7]];
const BANCS = [[-.6, 10.55, .05], [6.9, 9.9, -.15], [-12.2, 3.0, .5], [12.9, 6.9, -.5]];
const ROCHERS = [[-11.6, 9.9, .5, 2], [-8.4, 7.2, .42, 4], [-12.0, 3.9, .35, 6], [-17.7, 6.9, .45, 1], [17.4, 6.6, .55, 5], [18.6, 5.9, .4, 3], [15.8, 7.6, .4, 7], [-13.8, 10.0, .4, 5], [19.6, -2.9, .5, 2], [6.7, -11.2, .5, 4], [-14.9, -9.4, .5, 1]];
