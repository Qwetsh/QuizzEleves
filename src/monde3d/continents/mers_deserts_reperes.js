/* CONTINENT « MERS, DÉSERTS ET REPÈRES ». Le désert à gauche, l'océan en coupe à droite, le globe entre les deux.
   Le plan est dans mers_deserts_reperes/plan.js ; un fichier par lieu à côté. */
import { ridesDuVent, coulees, grains } from './mers_deserts_reperes/sables.js';
import { vegetationMarine, patates, laisseDeMer, PLANTES_MER } from './mers_deserts_reperes/rivage.js';
import { THREE, creerIle, aura, debris, gazon, fleurs, cailloux, lucioles, fumee, cascade, semer, points, modele, lisse } from '../socle/index.js';
import { Kit, finir, verser, dalles, palmier, humain } from './mers_deserts_reperes/communs.js';
import { ici } from './villes_monuments/outils.js';
import { herbage, OCEAN, CAP, GLOBE, ARCHE, BRUME, CRAIE, FOSSILE, CADRAN, BOUSSOLE, EPAVE, MARE, LACSEL, BIEF, Y_MER, Y_MARE, Y_SEL, PLATS, CHEMINS, relief, sol, mer, mare, lacSel, desert, froid, crete, dehors } from './mers_deserts_reperes/plan.js';
import { Eaux, nappeEau, matRai } from './mers_deserts_reperes/eau.js';
import { fennec, addax, ammonite, terrier, welwitschia, drinn, coloquinte, vipere, traces } from './mers_deserts_reperes/betes_sable.js';
import { relief as fondMarin, tranche, lumiere, peau, recif, cheminees, regle, socle, eteindre, H as HO } from './mers_deserts_reperes/ocean.js';
import { habitants } from './mers_deserts_reperes/faune.js';
import { falaise, escalier, tour, faisceaux, LANTERNE } from './mers_deserts_reperes/phare.js';
import { sphereEtMeridiens, monture, rose, YG } from './mers_deserts_reperes/globe.js';
import { cadran, boitier, aiguille } from './mers_deserts_reperes/reperes.js';
import { arche, caravane, champignonsDeCraie, fossile, roseSables } from './mers_deserts_reperes/desert.js';
import { dattiers, jardins, rigole, puits, campement, DATTIERS } from './mers_deserts_reperes/oasis.js';
import { steppe, observatoire, coupole, brume } from './mers_deserts_reperes/froid.js';
import { maconnerie, eaux as eauxCanal, vieEcluse } from './mers_deserts_reperes/ecluse.js';
import { quai, barques, epave, vieEpave, goelands } from './mers_deserts_reperes/port.js';
import { rivesSalees, baigneurs, marais } from './mers_deserts_reperes/sel.js';
import { respire } from '../socle/respire.js';
export default { id: 'mers_deserts_reperes', nom: 'Mers, déserts et repères', couleur: '#28d0c4', async construire() {
  await respire(); const ile = await creerIle({ graine: 41, ondes: 1, amplitude: -2.3, bosses: .2, lianes: .35, plats: PLATS, relief, sol, palette: { herbe: '#5c9c62', herbe2: '#a9c47c', foret: '#2c7a66', terre: '#e2783f', roche: '#bd8f72', roche2: '#2c5f7d', sable: '#ecb05c', neige: '#fae6dd', dalle: '#e2bd8c', pave: '#cda274', mousse: '#6fa558', cristal: '#4af0e0' } });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(17), eau = new Eaux(), M = []; k.eclat = 1.35;
  await reserves(ile);
  sansGlace(ile);
  /* --- l'océan en coupe et son phare --- */
  const bloc = new THREE.Group(); await respire(); bloc.position.set(OCEAN[0], OCEAN[2], OCEAN[1]); G.add(bloc);
  const ko = new Kit(31); ko.eclat = 1.35;
  fondMarin(ko);
  await recif(ko);
  await cheminees(ko);
  eteindre(ko, HO);
  await tranche(ko);
  await respire(); await verser(k, ko, OCEAN[0], OCEAN[2], OCEAN[1], ['roche']);
  await respire(); bloc.add(finir(ko, { ombre: false }), lumiere(), peau());
  M.push(habitants(bloc, matRai()));
  fumeurs(bloc);
  ici(k, OCEAN, regle);
  ici(k, OCEAN, socle);
  ici(k, CAP, falaise);
  ici(k, CAP, escalier);
  ici(k, CAP, tour);
  M.push(lanterne(G));
  /* --- le globe et les repères --- */
  ici(k, GLOBE, rose);
  ici(k, GLOBE, monture);
  M.push(globe(G));
  ici(k, CADRAN, cadran);
  ici(k, BOUSSOLE, boitier);
  const ai = boussole(k); G.add(ai.groupe); M.push(ai.maj);
  /* --- le grand désert --- */
  ici(k, ARCHE, arche);
  await ridesDuVent(k, H);
  await coulees(k, H);
  M.push(grains(G, H));
  M.push(caravane(G, H));
  ici(k, CRAIE, champignonsDeCraie);
  ici(k, FOSSILE, fossile);
  rosesDesSables(k, H);
  betesDuSable(k, H);
  plantesDuSable(k, H);
  tracesDeVipere(k, H);
  /* --- l'oasis --- */
  dattiers(k, H);
  await jardins(k, H);
  await rigole(k, H, eau);
  puitsOasis(k, H);
  await campement(k, H);
  /* --- désert froid, désert de brume --- */
  await steppe(k, H);
  poeles(G, H);
  ici(k, BRUME, observatoire);
  const co = domeObservatoire(k); G.add(co.groupe); M.push(co.maj);
  await brume(k, H);
  nuee(G, H);
  /* --- le canal, le port, l'épave --- */
  await maconnerie(k);
  G.add(eauxCanal());
  M.push(vieEcluse(G));
  await quai(k);
  M.push(barques(G));
  ici(k, EPAVE, epave);
  M.push(vieEpave(G, EPAVE), goelands(G));
  /* --- le sel --- */
  await rivesSalees(k, H);
  await baigneurs(k, H);
  await marais(k, eau, H);
  /* --- chemins, promeneurs, eaux --- */
  chemins(k, H);
  await promeneurs(k, H);
  await vegetationMarine(k, H);
  await patates(k, H);
  await laisseDeMer(k, ile);
  cocotiers(k, H);
  G.add(finir(k), eau.maille());
  await respire(); G.add(nappeEau(ile, { x0: 7.9, x1: 21.5, z0: 2.6, z1: 15, y: Y_MER, dans: (x, z) => mer(x, z) + .5, houle: .05, pas: .2 }));
  await respire(); G.add(nappeEau(ile, { x0: -12.9, x1: -8, z0: 5.9, z1: 9.1, y: Y_MARE, dans: (x, z) => 1.35 - mare(x, z), pas: .14 }));
  await respire(); G.add(nappeEau(ile, { x0: -6.4, x1: -1.1, z0: 7.1, z1: 11.1, y: Y_SEL, dans: (x, z) => 1.5 - lacSel(x, z), sorte: 2, pas: .14 }));
  await chutes(G);
  /* --- végétation --- */
  buissons(ile);
  await respire(); fleurs(ile, { n: 240, couleurs: ['#fff6ea', '#ff8f7a', '#ffd24a', '#7fd8e8'], graine: 6, s: [.5, .85], zone: (x, z) => herbage(x, z) });
  await respire(); cailloux(ile, { n: 46, s: [.1, .34], graine: 7, mousse: false });
  await respire(); await gazon(ile, { n: 6000, h: .26, zone: (x, z) => (x > -2.4 || (x < -7 && x > -16 && z > 5 && z < 10.5) ? 1 : 0) });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 14 });
  await respire(); lucioles(ile, { n: 34, couleur: '#fff0c0', taille: .1, haut: 2.5 });
  return { ile, groupe: G, maj(t) { d(t); for (const m of M) m(t); }, vues: { ocean: { cible: [11.5, 4.2, -6.5], dist: 21, az: 2, el: 12 }, desert: { cible: [-11.5, 2.4, -5.5], dist: 23, az: -8, el: 20 }, globe: { cible: [.75, 2.8, -6], dist: 13.5, az: 0, el: 17 }, oasis: { cible: [-11, .5, 7.6], dist: 15, az: -4, el: 28 }, ecluse: { cible: [5.4, .2, 7.6], dist: 13.5, az: 4, el: 24 }, epave: { cible: [15.2, .2, 6], dist: 16, az: 8, el: 27 } } };
} };
/* Deux fumeurs noirs qui fument vraiment, au fond de l'océan */
const fumeurs = b => { for (const [x, y, z] of [[.55, 1.95, .95], [.95, 1.75, .7]]) fumee(b, x, y, z, { couleur: '#1a1626', taille: .28, monte: .9, n: 7, opacite: .5, vent: .12 }); };
const puitsOasis = (k, H) => k.dans(-9.9, H(-9.9, 5.4), 5.4, .2, 1, () => puits(k));
const chemins = (k, H) => CHEMINS.forEach((p, i) => dalles(k, H, p, { graine: i + 1 }));
const poeles = (G, H) => { for (const [x, z, dy] of [[-17.7, 4.3, 1.5], [-15.7, 6.3, 1.2]]) fumee(G, x, H(x, z) + dy, z, { couleur: '#e9e4ea', taille: .5, monte: 1.6, n: 7, opacite: .2, vent: .7 }); }; // les yourtes sont chauffées
const nuee = (G, H) => fumee(G, -17.6, H(-17.6, -2.4) + .55, -2.4, { couleur: '#e6f0f4', taille: 2.4, monte: .45, n: 8, opacite: .07, vent: .5 }); // la brume venue du large
const lanterne = G => { const f = faisceaux(); f.groupe.position.set(CAP[0] + LANTERNE[0], CAP[2] + LANTERNE[1], CAP[1] + LANTERNE[2]); G.add(f.groupe); return f.maj; };
const globe = G => { const g = new THREE.Group(); g.position.set(GLOBE[0], GLOBE[2] + YG, GLOBE[1]); G.add(g); return sphereEtMeridiens(g); };
const boussole = k => { let a; ici(k, BOUSSOLE, () => { a = aiguille(k); }); return a; };
const domeObservatoire = k => { let c; ici(k, BRUME, () => { c = coupole(k); }); return c; };
const rosesDesSables = (k, H) => [[-13.6, 11.6, .9], [-5.9, 11.9, .8], [-14.2, -4.9, .8], [-5.9, 4.7, .6]].forEach(([x, z, s], i) => roseSables(k, x, H(x, z) - .03, z, s, i + 1));
const SABLE = [[-1.6, 12.4, .3, .95, k => terrier(k)], [-.55, 12.75, -.35, 1.1, k => fennec(k)], [-2.75, 12.35, .5, .95, k => fennec(k, true)], [-.35, 11.75, 2.6, .72, k => fennec(k, true)], [-14.6, 10.1, .25, .8, k => addax(k)], [-16.1, 9.5, -.3, .78, k => addax(k, true)], [-12.95, 12.35, .4, 1, k => ammonite(k, .3)], [-6.35, 10.9, 2, .7, k => ammonite(k, .3)], [-12.4, 12.75, 1.4, .6, k => ammonite(k, .3)]];
const PLANTES = [[-6.75, 12.75, .3, 1.15, welwitschia], [-3.95, 13.05, 1.2, 1, welwitschia], [.75, 13.15, 2.2, .9, welwitschia], [-5.2, 12.95, 0, 1, coloquinte], [-2.2, 13.45, 1, .85, coloquinte], [-8.6, 12.95, 2, .9, coloquinte], [-4.75, 12.05, 0, 1, drinn], [-7.6, 13.3, 0, 1.1, drinn], [-5.95, 13.55, 0, .9, drinn], [-3.1, 13.6, 0, 1.1, drinn], [-.6, 13.55, 0, 1, drinn], [1.75, 12.15, 0, 1.15, drinn], [2.05, 13.2, 0, 1.1, drinn], [1.55, 11.2, 0, .9, drinn], [-9.9, 13.2, 0, 1.1, drinn], [-11.4, 12.9, 0, .95, drinn], [-2.75, 13.0, .4, 1.3, vipere]];
const plantesDuSable = (k, H) => PLANTES.forEach(([x, z, a, s, f], i) => k.dans(x, H(x, z), z, a, s, () => f(k, i + 1)));
const tracesDeVipere = (k, H) => traces(k, H, -2.55, 12.72);
const betesDuSable = (k, H) => SABLE.forEach(([x, z, a, s, f]) => k.dans(x, H(x, z), z, a, s, () => f(k)));
/* La mer tombe de l'île par deux larges chutes */
async function chutes(G) { await respire(); cascade(G, { x: 13.95, y: Y_MER - .05, z: 10.95, dx: .3, dz: 1, largeur: 2.6, hauteur: 9, couleur: '#2cc4c8', fond: '#0b6f9a', graine: 2 }); await respire(); cascade(G, { x: 17.55, y: Y_MER - .05, z: 7.95, dx: .85, dz: .75, largeur: 2.2, hauteur: 8, couleur: '#2cc4c8', fond: '#0b6f9a', graine: 3 }); }
async function promeneurs(k, H) {
  await respire(); for (const [x, z, a, o] of [[7.9, -3.6, PI0, { p: 1, c: '#27b8b0', bas: '#cdb68c', chapeau: '#f0dcae', d: 'montre' }], [8.55, -3.75, PI0 - .2, { p: 3, ch: 1, enfant: true, c: '#ff8a5a', d: 'leve' }], [12.1, -3.6, PI0 + .1, { p: 0, ch: 2, robe: true, c: '#ffd24a', g: 'carte', tient: 'carte' }], [-3.3, 4.2, 1.1, { p: 2, c: '#fff1dc', chapeau: '#f0dcae', d: 'montre', bas: '#cdb68c' }], [1.9, 9.5, -1.8, { p: 4, ch: 3, c: '#2f7fc0', bas: '#cdb68c', sac: '#ff8a5a' }], [-8.6, -.6, 2.8, { p: 1, ch: 1, c: '#ff8a5a', bas: '#cdb68c', chapeau: '#f0dcae', d: 'photo', g: 'photo' }]]) humain(k, x, H(x, z), z, a, o);
}
const COCOTIERS = [[9.3, 3.9, 1.5, .4], [11.6, 2.35, 1.7, 1.2], [18.7, 2.5, 1.15, .4], [8.75, 12.35, .95, 2.9], [19.6, -4.2, 2.7, .2], [19.0, -5.4, 2.2, 2.6], [4.0, -4.6, 1.8, 2.4], [2.9, 12.8, 1.0, 1.0]];
const cocotiers = (k, H) => COCOTIERS.forEach(([x, z, h, a], i) => palmier(k, x, H(x, z), z, h, { a, penche: .24, s: .95, coco: true, c: i % 2 ? '#4f9a52' : '#63a84e' }));
const PI0 = Math.PI;
function buissons(ile) { const P = points(ile, { n: 8, ecart: 1.2, s: [.45, .75], graine: 4, zone: (x, z) => herbage(x, z) > .7 ? 1 : 0 }); [0, 1, 2].forEach(v => semer(ile, modele('buisson', v), P.filter((_, i) => i % 3 === v), { enfonce: .04 })); }
/* Le sable clair n'est pas de la neige : pas de glaçons sous le bord droit */
const sansGlace = ile => ile.groupe.getObjectByName('glacons')?.removeFromParent();
/* Rien ne pousse sur les lieux ni sur les chemins */
async function reserves(ile) {
  await respire(); for (const [x, z, r] of [[CAP[0], CAP[1], 2.4], [ARCHE[0] - 3, ARCHE[1], 1.8], [ARCHE[0], ARCHE[1], 2.2], [ARCHE[0] + 2.8, ARCHE[1], 1.7], [-17.7, 4.4, 1.5], [-15.7, 6.4, 1.3], [-18.9, 6.1, 1], [-17.3, 7, 1], [-9.9, 5.4, 1.3], [-9.9, 4.4, .7], [-7, 7.5, 1.5], [-6.2, 9.4, 1.2], [-7.6, 8.8, .9], [-8.15, 5.75, .9], [-6.5, 6, .9], [BIEF.x, BIEF.z, 2.6], [16.9, 1.6, 2.2], [15, 1.5, 1.2], [6.6, 5.5, 1.3], [-18, -2, 1.6], [-16.6, -3.1, 1]]) ile.reserver(x, z, r);
  await respire(); for (let x = 7; x <= 17; x += 1.25) for (const z of [-9, -7.6, -6.2, -4.9]) ile.reserver(x, z, .9); await respire(); for (let x = -13.4; x <= -7.2; x += 1.2) ile.reserver(x, FOSSILE[1], 1.2); await respire(); for (let x = 4.6; x <= 9.4; x += .8) { await respire(); ile.reserver(x, 6.6, .9); ile.reserver(x, 7.7, .6); } await respire(); for (let x = 1.6; x <= 8.4; x += 1) for (const z of [8.8, 10, 11.2, 12.2]) ile.reserver(x, z, .8);
  await respire(); for (let a = 0; a < 12; a++) { await respire(); ile.reserver(LACSEL.x + 1.9 * Math.cos(a * .5236), LACSEL.z + 1.4 * Math.sin(a * .5236), .8); ile.reserver(MARE.x + 1.5 * Math.cos(a * .5236), MARE.z + .9 * Math.sin(a * .5236), .55); } ile.reserver(LACSEL.x, LACSEL.z, 1.3); ile.reserver(MARE.x, MARE.z, 1.2);
  await respire(); for (let z = 3.8; z < 14; z += 1.6) for (let x = 8.6; x < 21; x += 1.6) if (mer(x, z) > -.5) ile.reserver(x, z, 1.1); await respire(); for (let v = -4; v <= 5; v += 1) for (let d = -4.4; d < 5; d += 1.2) ile.reserver(...dehors(crete(v) + d, v), .8);
  await respire(); for (const [x, z] of [...SABLE, ...PLANTES, ...PLANTES_MER]) ile.reserver(x, z, .8); await respire(); for (const [x, z] of [...DATTIERS, ...COCOTIERS]) ile.reserver(x, z, .4); await respire(); for (const p of CHEMINS) for (const q of p) ile.reserver(q[0], q[1], .65); await respire(); for (const [x, z] of [[-14.5, 7], [-13.6, 7.6], [-14.7, 8.2], [-15.3, 7.3], [7.9, -3.6], [8.5, -3.7], [12.1, -3.6], [-3.3, 4.2], [1.9, 9.5], [-8.6, -.6]]) ile.reserver(x, z, .7);
}
