/* CONTINENT « LE SEIGNEUR DES ANNEAUX » : la route du jeu est le voyage de la Communauté. Elle part de la Comté verte et ensoleillée, à l'ouest, passe la montagne de la Moria, le fleuve des rois de pierre,
   le Rohan et la cité blanche, et finit au Mordor de cendre et de lave, sous la montagne du Destin et l'Œil de la tour noire. Devant la route, les scènes basses : trous de hobbits, cavalier noir, trolls de pierre,
   dragon sur son or, Gollum, Mont Venteux, Isengard et ses arbres qui marchent, charge du Rohan, olifant, araignée géante. Le plan est dans seigneur_des_anneaux/plan.js, un fichier par lieu à côté. */
import { creerIle, gazon, aura, debris, cailloux, distPolyligne, poussiere, eaux } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import { Kit, Troupe, Ampoules, lueurs, halos, averse, allege, fumee, orgues, mix, LAVE } from './seigneur_des_anneaux/communs.js';
import * as P from './seigneur_des_anneaux/plan.js';
import { culDeSac, trous } from './seigneur_des_anneaux/comte.js';
import { fete, dragon } from './seigneur_des_anneaux/fete.js';
import { cavalier, trolls } from './seigneur_des_anneaux/cavalier.js';
import { montagne, porte } from './seigneur_des_anneaux/moria.js';
import { pont } from './seigneur_des_anneaux/pont.js';
import { roi, mallorn, barques } from './seigneur_des_anneaux/argonath.js';
import { communaute } from './seigneur_des_anneaux/communaute.js';
import { gollum } from './seigneur_des_anneaux/gollum.js';
import { tresor } from './seigneur_des_anneaux/tresor.js';
import { orthanc, rempart, ents } from './seigneur_des_anneaux/isengard.js';
import { gouffre } from './seigneur_des_anneaux/gouffre.js';
import { cite, bucher, feux, betes } from './seigneur_des_anneaux/minas.js';
import { charge } from './seigneur_des_anneaux/rohirrim.js';
import { olifant } from './seigneur_des_anneaux/olifant.js';
import { destin, barad } from './seigneur_des_anneaux/mordor.js';
import { araignee } from './seigneur_des_anneaux/araignee.js';
import { venteux } from './seigneur_des_anneaux/venteux.js';
import { arbres, semis } from './seigneur_des_anneaux/flore.js';
/* Ce que l'herbe, les cailloux et les arbres contournent : [x, z, rayon] */
const PRIS = [[P.FETE[0] + .4, P.FETE[1] - .4, 2.6], [P.CULDESAC[0], P.CULDESAC[1] - .6, 2.9], [-12.8, -3.4, 1.4], [P.PORTE[0], P.PORTE[1], 2.4], [P.MONT[0], P.MONT[1], 3.4], [P.PONT[0], P.PONT[1], 3.0], [-1.15, -8.9, 1.1], [2.95, -8.9, 1.1], [P.GOUFFRE[0], P.GOUFFRE[1] - .8, 3.6], [7.2, -4.9, 2.0], [P.MINAS[0], P.MINAS[1], 2.8], [13.0, -9.4, 2.6], [P.DESTIN[0], P.DESTIN[1], 2.6], [P.BARAD[0], P.BARAD[1], 1.2],
  [P.TROUS[0], P.TROUS[1], 2.3], [P.CAVALIER[0] + .3, P.CAVALIER[1], 2.3], [P.TROLLS[0], P.TROLLS[1], 1.8], [P.ISENGARD[0], P.ISENGARD[1], 2.4], [P.GOLLUM[0], P.GOLLUM[1], 1.5], [P.TRESOR[0], P.TRESOR[1], 2.2], [P.VENTEUX[0], P.VENTEUX[1], 1.9], [4.4, 8.6, 1.6], [7.0, 8.6, 1.8], [9.6, 8.6, 1.6], [P.OLIFANT[0], P.OLIFANT[1], 2.3], [P.ARAIGNEE[0], P.ARAIGNEE[1], 2.2], ...P.FEUX.map(([x, z]) => [x, z, .8])];
export default { id: 'seigneur_des_anneaux', nom: 'Le Seigneur des anneaux', couleur: '#ffb83a', async construire() {
  await respire(); const ile = await creerIle({ graine: 111, bosses: 0, profondeur: 11.5, lianes: .5, plats: P.PLATS, relief: P.relief, sol: P.sol, rivieres: [{ pts: P.RIVIERE, largeur: 1.6, creux: .8 }], lacs: P.LACS, palette: { herbe: '#62b83e', herbe2: '#b2d856', foret: '#3f8a34', terre: '#b08050', roche: '#8a8680', roche2: '#56525c', sable: '#d8bc6a', neige: '#3b3236', dalle: '#c8c2b4', pave: '#d8c49a', mousse: '#6aa040', cristal: '#ffb83a' } });
  const G = ile.groupe, H = ile.hauteur, k = new Kit(23), T = new Troupe(G), A = new Ampoules(); k.eclat = 1.5; k.varie = .04;
  for (const [x, z, r] of PRIS) ile.reserver(x, z, r); const libre0 = ile.libre; ile.libre = (x, z, r = .5) => libre0(x, z, r) && Math.min(...P.SENTIERS.map(p => distPolyligne(p, x, z)[0])) > .35 + r * .7;
  const ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h, z, ry, 1, f); await respire(); }, sol = (x, z, ry = 0) => [x, z, H(x, z), ry];
  /* --- la Comté --- */
  await ici(P.FETE, () => fete(k, T, A)); dragon(T, [-17.0, -.6, 4.4]); await ici(P.CULDESAC, () => culDeSac(k, T)); await ici(P.TROUS, () => trous(k)); await ici(P.CAVALIER, () => cavalier(k, T)); await ici(P.TROLLS, () => trolls(k, T));
  /* --- la Moria --- */
  await ici(P.MONT, () => montagne(k)); await ici(P.PORTE, () => porte(k, T, ile, P.PORTE)); await ici(P.PONT, () => pont(k, T)); communaute(T, ile); await respire();
  /* --- le fleuve, les rois de pierre, la forêt dorée --- */
  for (const x of [-1.15, 2.95]) await ici(sol(x, -8.9), () => roi(k, -1)); for (const [x, z, s, q] of [[-1.5, -4.1, .85, 0], [3.5, -4.5, .8, 2], [-2.8, -11.9, .95, 1], [3.9, -11.6, .9, 3]]) mallorn(k, x, H(x, z), z, s, q);
  const R = P.RIVIERE, F = u => { const f = mix(.06, .92, u) * (R.length - 1), i = Math.min(R.length - 2, Math.floor(f)), a = f - i; return [mix(R[i][0], R[i + 1][0], a), mix(R[i][1], R[i + 1][1], a)]; }; barques(T, F, () => -.13); await respire();
  /* --- devant la route : le dragon et son or, la mare, Isengard --- */
  await ici(P.TRESOR, () => tresor(k, T)); await ici(P.GOLLUM, () => gollum(k, T, .42)); await ici(P.VENTEUX, () => venteux(k, T)); await ici(P.ISENGARD, () => { orthanc(k); rempart(k, 2.0); ents(T, T.ici(k)); });
  /* --- le Rohan et le Gondor --- */
  await ici(P.GOUFFRE, () => gouffre(k, T)); G.add(averse(allege() ? 260 : 520, [3.6, 10.8, -.2, 5.2, -10.2, -3.4], { c: '#b9d0ff', f: .45, l: .45, v: 8 })); await ici(P.CHARGE, () => charge(T, T.ici(k))); await ici(P.OLIFANT, () => k.dans(0, 0, 0, 0, .75, () => olifant(T, T.ici(k))));
  await ici(P.MINAS, () => cite(k)); betes(T, [P.MINAS[0], 6.4, P.MINAS[1] + .4], 3); const FL = P.FEUX.map(([x, z, h]) => { const y = H(x, z); k.dans(x, y, z, 0, 1, () => orgues(k, [[-.55, -.4], [.5, -.5], [.6, .35], [-.1, .6], [-.6, .3]], h, { pas: .44, ecart: .04, c1: '#8f8a84', c2: '#625e66', neige: .15, graine: 20 + x | 0 })); return bucher(k, T, x, y + h + .02, z); }); feux(T, FL); await respire();
  /* --- le Mordor --- */
  await ici(P.DESTIN, () => destin(k, T)); await ici(P.BARAD, () => barad(k, T)); await ici(P.ARAIGNEE, () => araignee(k, T));
  for (const [x0, z0, n, a] of [[15.6, 1.4, 7, .5], [17.0, 7.2, 6, -.4], [19.6, 2.8, 5, 1.3], [15.9, -2.9, 5, -.9]]) { const Q = []; for (let i = 0; i < n; i++) { const x = x0 + i * .45 * Math.cos(a) + .18 * Math.sin(i * 2.1), z = z0 + i * .45 * Math.sin(a) + .18 * Math.cos(i * 1.7); Q.push([x, H(x, z) + .015, z]); } k.tube('lumineux', LAVE, Q, .035, n * 3, 4); }
  /* --- lumières, puis la troupe --- */
  const L = [[P.FETE[0], P.FETE[1] + .4, 2.6, '#ffe0a0', .35], [P.PONT[0], P.PONT[1], 1.6, '#ff6a1a', .9], [P.DESTIN[0], P.DESTIN[1], 3.6, '#ff4a12', .6], [18.4, 3.6, 3.4, '#ff3a12', .35], [P.PORTE[0] + .3, P.PORTE[1] + .9, 1.3, '#cfe6ff', .5], [P.GOUFFRE[0], P.GOUFFRE[1] + 1.2, 2.4, '#ffb060', .3]];
  G.add(k.groupe(), A.maille(), lueurs(ile, L), halos([[P.BARAD[0], H(P.BARAD[0], P.BARAD[1]) + 6.95, P.BARAD[1] + .1, 1.8, '#ff6a12', .9, 3], [P.DESTIN[0], H(P.DESTIN[0], P.DESTIN[1]) + 4.7, P.DESTIN[1], 1.0, '#ffd04a', .8, 2], [P.PONT[0] - .37, P.PONT[2] + 3.4, P.PONT[1], .8, '#ffffff', .8, 2.6], [P.PONT[0] + 1.6, P.PONT[2] + 3.0, P.PONT[1], 1.6, '#ff6a1a', .7, 4], [P.PORTE[0] + .3, H(P.PORTE[0], P.PORTE[1]) + 1.3, P.PORTE[1] + .3, 1.3, '#cfe6ff', .5, 0], [P.DESTIN[0], H(P.DESTIN[0], P.DESTIN[1]) + 3.6, P.DESTIN[1], 1.4, '#ff6a1a', .7, 3]])); await respire(); T.finir(); await respire();
  /* --- la nature, la fumée, le ciel noir du Mordor --- */
  arbres(ile); semis(ile); await respire(); await gazon(ile, { n: allege() ? 3000 : 6200, h: .27 }); await respire(); cailloux(ile, { n: 34, s: [.12, .4], mousse: true }); eaux(ile, { couleur: '#4a92b8', fond: '#173a5a' });
  const [cx, cz, ch] = P.CULDESAC; fumee(G, cx - .95, ch + 1.75, cz - 1.2, { couleur: '#f2eee8', taille: .5, monte: 1.6, n: 7, opacite: .3 }); fumee(G, 17.2, 7.2, -4.4, { couleur: '#241c20', taille: 3.2, monte: 1.2, n: 10, opacite: .45, vent: -1.6 });
  poussiere(ile, { n: 110, couleur: '#ffe2b0' }); aura(ile, this.couleur); const majD = debris(ile, { n: 8, mousse: false });
  const maj = t => { T.maj(t); majD(t); }; maj(0);
  return { ile, groupe: G, maj, vues: { comte: { cible: [-17.0, 1.0, -3.2], dist: 13, az: 4, el: 28 }, cavalier: { cible: [-13.4, .9, 6.6], dist: 10.5, az: 0, el: 20 }, moria: { cible: [-11.4, 1.6, -6.2], dist: 10, az: 10, el: 14 }, pont: { cible: [-5.1, 2.3, -7.0], dist: 9.5, az: 0, el: 10 }, communaute: { cible: [-6.0, .8, -.4], dist: 9, az: 0, el: 16 },
    argonath: { cible: [.9, 2.6, -8.4], dist: 13, az: 0, el: 10 }, isengard: { cible: [-5.8, 2.2, 9.9], dist: 11, az: 0, el: 20 }, tresor: { cible: [-.2, .8, 7.6], dist: 13, az: 0, el: 30 }, gouffre: { cible: [7.2, 1.6, -6.0], dist: 11, az: 0, el: 16 }, rohan: { cible: [10.0, 1.4, 8.0], dist: 14, az: 0, el: 18 }, minas: { cible: [12.0, 3.0, -7.0], dist: 15, az: -2, el: 12 }, mordor: { cible: [18.2, 3.0, -1.0], dist: 15, az: -12, el: 14 } } };
} };
