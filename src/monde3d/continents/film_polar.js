/* CONTINENT « POLARS, GANGSTERS ET THRILLERS » : le grand tableau de l'enquête. Une ville de nuit, ses flaques et ses réverbères, où un fil rouge tendu de punaise géante en punaise géante relie les scènes de crime ;
   un inspecteur en imperméable le suit, loupe à la main, et le cambrioleur file toujours une scène plus loin. Au fond, le tableau de liège de la brigade, New York sous la pluie (métro aérien, taxi jaune, miroir),
   la pyramide du Louvre, l'Orient-Express pris dans la neige et la voiture de police du Minnesota, les collines de San Francisco et leur poursuite ; devant, la grange amish, la banque de Bonnie et Clyde, le diner des gangsters,
   la séance d'identification, le faux pilote et ses hôtesses, le jardin du Parrain et le rocher d'Alcatraz dans sa baie. Le plan est dans film_polar/plan.js, un fichier par lieu à côté. */
import { creerIle, gazon, aura, debris, cailloux, distPolyligne, poussiere, eaux } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, Ampoules, lueurs, halos, faisceaux, allege, fumee, averse } from './film_polar/communs.js';
import * as P from './film_polar/plan.js';
import { tableau } from './film_polar/tableau.js';
import { metro } from './film_polar/metro.js';
import { taxi } from './film_polar/taxi.js';
import { orient } from './film_polar/orient.js';
import { fargo } from './film_polar/fargo.js';
import { louvre } from './film_polar/louvre.js';
import { frisco } from './film_polar/frisco.js';
import { grange } from './film_polar/grange.js';
import { banque } from './film_polar/banque.js';
import { diner } from './film_polar/diner.js';
import { suspects } from './film_polar/suspects.js';
import { parrain } from './film_polar/parrain.js';
import { alcatraz, cellule } from './film_polar/alcatraz.js';
import { cabine } from './film_polar/cabine.js';
import { aeroport } from './film_polar/aeroport.js';
import { enquete } from './film_polar/enquete.js';
import { ville } from './film_polar/ville.js';
import { arbres, semis } from './film_polar/flore.js';
/* Ce que l'herbe, les cailloux et les arbres contournent : [x, z, rayon] */
const PRIS = [[P.TABLEAU[0], P.TABLEAU[1] - .3, 3.2], [P.TABLEAU[0] + 1.4, P.TABLEAU[1] + 2.1, 1.2], [P.METRO[0], P.METRO[1], 3.4], [P.METRO[0] - 4, P.METRO[1] - .4, 2.4], [P.METRO[0] + 4, P.METRO[1] - .4, 2.4], [P.TAXI[0], P.TAXI[1], 2], [P.LOUVRE[0], P.LOUVRE[1] + .4, 2.2], [P.ORIENT[0] - 1.8, P.ORIENT[1], 2.2], [P.ORIENT[0] + 1.8, P.ORIENT[1], 2.4], [P.FARGO[0], P.FARGO[1], 1.9], [P.FARGO[0] - 2.6, P.FARGO[1] + .4, .8],
  [11.2, -6.2, 1.6], [13.2, -6.2, 1.6], [15.2, -6.2, 1.6], [17.2, -6.0, 1.5], [14.8, -5.1, 1.0], [17.8, -5.1, 1.0], [P.CABINE[0], P.CABINE[1], .8], [P.GRANGE[0] - .1, P.GRANGE[1], 2.3], [P.GRANGE[0] + 2.4, P.GRANGE[1] + .3, 1.1], [P.GRANGE[0] + 1.3, P.GRANGE[1] + 1.7, 1.2], [P.GRANGE[0] - 2.1, P.GRANGE[1] - .9, 1.1],
  [P.BANQUE[0], P.BANQUE[1] - .6, 1.6], [P.BANQUE[0] + .5, P.BANQUE[1] + 1.2, 1.3], [P.DINER[0], P.DINER[1] - 1.7, 2.4], [P.DINER[0] - 2.9, P.DINER[1] + .6, 1.1], [P.DINER[0] + 2.8, P.DINER[1] + .7, 1.0], [P.DINER[0], P.DINER[1] + 1.9, 1.9], [P.SUSPECTS[0], P.SUSPECTS[1] - .3, 2.1],
  [P.PARRAIN[0] - 1.2, P.PARRAIN[1] + .2, 1.4], [P.PARRAIN[0] + 1.5, P.PARRAIN[1] + .2, 1.2], [P.PARRAIN[0], P.PARRAIN[1] - 1.4, 1.5], [P.CELLULE[0], P.CELLULE[1], 1.0], [P.AEROPORT[0] + .3, P.AEROPORT[1] - .7, 2.0], [P.AEROPORT[0] - .2, P.AEROPORT[1] + .6, 1.6], [P.AEROPORT[0] + 2.2, P.AEROPORT[1] + .6, 1.2]];
/* Un point du repère d'un lieu [x, z, h, ry], dans le repère de l'île */
const versIle = ([x, z, h, ry = 0], [a, b, c]) => [x + a * Math.cos(ry) + c * Math.sin(ry), h + b, z - a * Math.sin(ry) + c * Math.cos(ry)];
export default { id: 'film_polar', nom: 'Polars, gangsters et thrillers', couleur: '#9a8cff', async construire() {
  await respire(); const ile = await creerIle({ graine: 59, bosses: 0, profondeur: 11.5, lianes: .4, plats: P.PLATS, relief: P.relief, sol: P.sol, lacs: [P.BAIE], palette: { herbe: '#3a7566', herbe2: '#6c9866', foret: '#2f6a58', terre: '#7a6458', roche: '#7c76a2', roche2: '#3d3966', sable: '#c9b48c', neige: '#f1f6ff', dalle: '#70748f', pave: '#a59bb8', mousse: '#4f8a6a', cristal: '#ff4a6a' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(23), T = new Troupe(G), A = new Ampoules(), FX = [], HL = [], L = []; k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && distPolyligne(P.SENTIER, x, z)[0] > .4 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); };
  /* --- le tableau --- */
  await ici(P.TABLEAU, () => { for (const [a, b, ...r] of tableau(k)) FX.push([versIle(P.TABLEAU, a), versIle(P.TABLEAU, b), ...r]); });
  /* --- New York, la neige, San Francisco --- */
  let egout, cheminee; await ici(P.METRO, () => metro(k, T)); await ici(P.TAXI, () => { egout = taxi(k, T); }); await ici(P.LOUVRE, () => louvre(k)); await ici(P.ORIENT, () => { cheminee = orient(k, T); }); await ici(P.FARGO, () => fargo(k));
  frisco(k, T, H); await respire(); await ici(P.CABINE, () => cabine(k, T));
  /* --- le devant : la grange, la banque, le diner, les suspects, le Parrain, Alcatraz --- */
  await ici(P.GRANGE, () => grange(k, T)); await ici(P.BANQUE, () => banque(k, T));
  await ici(P.DINER, () => { const m = versIle(P.DINER, diner(k, T, A)); HL.push([m[0], m[1] + .1, m[2], .7, '#ffc83a', .9, 2.2]); FX.push([[m[0], m[1], m[2]], [m[0] - .2, m[1] + 1.3, m[2] + .45], .3, '#ffd65a', .45, .1]); });
  await ici(P.SUSPECTS, () => { for (const [a, b, ...r] of suspects(k, T)) FX.push([versIle(P.SUSPECTS, a), versIle(P.SUSPECTS, b), ...r]); });
  await ici(P.PARRAIN, () => parrain(k, T, A)); await ici(P.CELLULE, () => cellule(k)); await ici(P.AEROPORT, () => aeroport(k, T));
  const ROC = [P.ALCATRAZ[0], P.ALCATRAZ[1], -.12, 0]; await ici(ROC, () => { const f = versIle(ROC, alcatraz(k, T)); HL.push([...f, .7, '#fff0b0', .9, 1.5]); FX.push([f, [f[0] - 3.2, -.1, f[2] + .6], .9, '#fff2c0', .3, .08]); });
  /* --- le fil rouge, l'inspecteur et le cambrioleur ; les réverbères et les flaques --- */
  enquete(k, T, H, ile); const V = ville(k, H); HL.push(...V.HL); L.push(...V.L); for (const [x, z, r] of [...V.becs, ...V.flaques]) ile.reserver(x, z, r); await respire();
  G.add(k.groupe(), A.maille(), lueurs(ile, L), halos(HL.length ? HL : [[0, -50, 0, .1, '#000000', 0]]), faisceaux(FX)); await respire(); T.finir(); await respire();
  /* --- la nature, la pluie --- */
  arbres(ile); semis(ile); await respire(); await gazon(ile, { n: allege() ? 3000 : 6400, h: .25 }); await respire(); cailloux(ile, { n: 30, s: [.12, .4], mousse: false }); fumee(G, ...versIle(P.TAXI, egout), { couleur: '#e8ecf4', taille: 1.0, monte: 1.8, n: 8, opacite: .3 }); fumee(G, ...versIle(P.ORIENT, cheminee), { couleur: '#cfd2dc', taille: 1.1, monte: 2.2, n: 8, opacite: .3 }); eaux(ile, { couleur: '#3f6fb8', fond: '#1a2a5a', ecume: '#dfe8ff' });
  G.add(averse(allege() ? 420 : 700, [-13, 3.5, 0, 6.5, -12.5, -3.8], { c: '#b8ccff', f: .45, l: .45, v: 7 }), averse(allege() ? 160 : 260, [-20.5, -10.5, 0, 5, -9.2, -1.6], { c: '#ffffff', f: .7, l: .06, v: 1.1 }));
  poussiere(ile, { n: 90, couleur: '#ffe2b0' }); aura(ile, this.couleur); const majD = debris(ile, { n: 18, mousse: false });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: {
    tableau: { cible: [4.8, 2.4, -10.2], dist: 11, az: 0, el: 12 },
    newyork: { cible: [-6.4, 1.6, -7.6], dist: 11, az: 0, el: 16 },
    neige: { cible: [-15.4, 1.0, -4.6], dist: 11, az: -8, el: 20 },
    louvre: { cible: [1.4, .8, -5.0], dist: 8, az: 0, el: 25 },
    frisco: { cible: [14.4, 1.6, -5.8], dist: 10, az: 6, el: 14 },
    grange: { cible: [-15.6, 1.2, 6.8], dist: 9, az: -10, el: 22 },
    diner: { cible: [-6.0, 1.0, 8.0], dist: 9.5, az: 0, el: 24 },
    suspects: { cible: [.6, 1.1, 10.2], dist: 7.5, az: 0, el: 14 },
    parrain: { cible: [6.6, 1.0, 8.8], dist: 7.5, az: 8, el: 26 },
    alcatraz: { cible: [14.6, .8, 5.4], dist: 9, az: 10, el: 26 },
    bonnie: { cible: [-11.6, .8, 10.4], dist: 7, az: -6, el: 20 },
    aeroport: { cible: [1.4, .5, 5.0], dist: 7, az: 0, el: 48 },
} };
} };
