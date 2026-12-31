/* CONTINENT « LE SEIGNEUR DES ANNEAUX » : la route est le voyage de l'Anneau, dans l'ordre, d'ouest en est (voir seigneur_des_anneaux/plan.js).
   La Comté et la fête, Bree sous la pluie, le Mont Venteux et le gué, Fondcombe et le Conseil, le Caradhras et la Moria, la Lórien, l'Anduin et les rois de pierre,
   le Gouffre de Helm et Isengard, Minas Tirith et le Pelennor ; devant la route, les Marais des Morts, l'Ithilien, Minas Morgul et l'antre de l'araignée ; au bout, le Mordor. */
import { creerIle, eaux, berges, aura, distPolyligne, allege } from '../socle/index.js';
import { respire } from '../socle/respire.js';
import * as P from './seigneur_des_anneaux/plan.js';
import { Kit, Troupe, Ampoules, lueurs, halos, neiges } from './seigneur_des_anneaux/communs.js';
import { culDeSac, hobbitebourg, moulin, ble } from './seigneur_des_anneaux/comte.js';
import { fete, dragon } from './seigneur_des_anneaux/fete.js';
import { bree, racine } from './seigneur_des_anneaux/bree.js';
import { venteux, gue } from './seigneur_des_anneaux/venteux.js';
import { fondcombe, conseil, depart } from './seigneur_des_anneaux/fondcombe.js';
import { tempete, porte, houssaye, deuil } from './seigneur_des_anneaux/moria.js';
import { pont } from './seigneur_des_anneaux/pont.js';
import { mallorn, miroir } from './seigneur_des_anneaux/lorien.js';
import { roi, barques, parth, buse } from './seigneur_des_anneaux/argonath.js';
import { gouffre, aube, orthanc } from './seigneur_des_anneaux/gouffre.js';
import { cite, bucher, pelennor, charge, morts } from './seigneur_des_anneaux/minas.js';
import { marais } from './seigneur_des_anneaux/marais.js';
import { ithilien } from './seigneur_des_anneaux/olifant.js';
import { morgul, escalier } from './seigneur_des_anneaux/morgul.js';
import { araignee } from './seigneur_des_anneaux/araignee.js';
import { porteNoire, volcan, destin, barad } from './seigneur_des_anneaux/mordor.js';
import { arbres, herbes } from './seigneur_des_anneaux/flore.js';
import { tdRive, tdPaysage, tdIndex, tdWalker } from './seigneur_des_anneaux/maquette.js';
const vue = (x, y, z, dist = 14, az = 0, el = 32) => ({ cible: [x, y, z], dist, az, el });
export default { id: 'seigneur_des_anneaux', nom: 'Le Seigneur des anneaux', couleur: '#ffb83a', passant: tdWalker, async construire() {
  await respire(); const ile = await creerIle({ graine: 111, bosses: 0, profondeur: 11.5, lianes: .5, plats: P.PLATS, relief: P.relief, sol: P.sol, rivieres: P.RIVIERES, lacs: P.LACS, contour: tdRive, palette: { herbe: '#5fae42', herbe2: '#c1d967', foret: '#b68233', terre: '#9c734f', roche: '#817e89', roche2: '#55505a', sable: '#c9aa5e', neige: '#3a3236', dalle: '#d6d1c4', pave: '#d8c49a', mousse: '#6aa040', cristal: '#ffb83a' } });
  const G = ile.groupe, H = (x, z) => ile.hauteur(x, z), libre = ile.libre.bind(ile); ile.libre = (x, z, r = 0) => libre(x, z, r) && P.SENTIERS.every(p => distPolyligne(p, x, z)[0] > r + .3);
  const MALLORNS = [[3.75, -6.5, 4.0, 1], [5.0, -5.15, 3.1, 2], [5.65, -3.0, 2.2, 3]];
  for (const [x, z, r] of [[...P.FETE, 2.4], [...P.CULDESAC, 2.4], [...P.BREE, 2.6], [...P.TROUS, 2.2], [...P.BLE, 1.4], [...P.MOULIN, 1.2], [...P.RACINE, 1.6], [...P.VENTEUX, 0, 0, 1.6], [...P.GUE, 0, 0, 2], [...P.CONSEIL, 1.4], [...P.DEPART, 2.4], [...P.PORTE, 1.6], [P.MARE.x, P.MARE.z, 0, 0, 1.5], [...P.PONT, 0, 0, 2.4], [...P.HOUSSAYE, 1.6], [...P.SORTIE, 0, 0, 1.9],
    [...P.MIROIR, 1.3], ...MALLORNS.map(([x, z]) => [x, z, 0, 0, 1.1]), [...P.ARGO[0], 0, 1.1], [...P.ARGO[1], 0, 1.1], [...P.PARTH, 1.4], [...P.HELM, 2.0], [...P.ORTHANC, 2.0], [...P.MINAS, 2.4], [...P.PORTENOIRE, 2.2], [...P.DESTIN, 0, 0, 2.4], [...P.BARAD, 1.4],
    [P.MARAIS.x, P.MARAIS.z, 0, 0, 2.6], [...P.OLIFANT, 1.9], [...P.MORGUL, 1.3], [...P.ANTRE, 1.5]].map(([x, z, , , r]) => [x, z, r])) ile.reserver(x, z, r);
  const k = new Kit(11), T = new Troupe(G), A = new Ampoules(), ici = async ([x, z, h, ry = 0], f) => { k.dans(x, h ?? H(x, z), z, ry, 1, f); await respire(); };
  /* la Comté */
  await ici(P.FETE, () => fete(k, T, A)); dragon(T, [P.FETE[0] + 1.5, P.FETE[1] + 1.2, 3.2]); await ici(P.CULDESAC, () => culDeSac(k, T));
  await ici(P.TROUS, () => hobbitebourg(k)); await ici(P.MOULIN, () => moulin(k, T, [P.ETANGC.x - P.MOULIN[0], 6.4 - P.MOULIN[1]])); await ici(P.BLE, () => ble(k, T));
  /* Bree sous la pluie, la racine */
  await ici(P.BREE, () => bree(k, T)); await ici(P.RACINE, () => racine(k, T));
  /* le Mont Venteux, le gué de la Bruinen */
  await ici([P.VENTEUX[0], P.VENTEUX[1]], () => venteux(k, T)); await ici([P.GUE[0], P.GUE[1], 0], () => gue(k, T, z => P.xRiv(P.BRUINEN, P.GUE[1] + z) - P.GUE[0]));
  /* Fondcombe : les gradins, le Conseil, le départ */
  fondcombe(k, ile); await respire(); await ici(P.CONSEIL, () => conseil(k, T)); await ici(P.DEPART, () => depart(k, T));
  /* le Caradhras dans la tempête, les portes de la Moria, le pont de Khazad-dûm */
  k.add('neige', neiges(ile, [{ zone: [-6, 4, -14, -7], seuil: 3.6 }, { zone: [12.0, 16.8, -11.6, -8.4], seuil: 3.2, bruit: .25 }]), '#f4f7ff'); { const N = T.noeud(); N.position.set(P.CARADHRAS[0], H(P.CARADHRAS[0], P.CARADHRAS[1]) + .3, P.CARADHRAS[1]); tempete(T, N); }
  await ici([P.HOUSSAYE[0], P.HOUSSAYE[1]], () => houssaye(k, T));
  await ici(P.PORTE, () => porte(k, T, [P.MARE.x - P.PORTE[0], P.MARE.z - P.PORTE[1], -.2])); await ici([P.PONT[0], P.PONT[1], H(P.PONT[0] - 1.6, P.PONT[1])], () => pont(k, T));
  /* la sortie de la Moria : la Communauté en deuil sur les rochers, le lac-miroir */
  { const [x0, z0] = P.SORTIE, h0 = H(x0, z0), L = P.KHELED, yl = Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => H(L.x + a * L.rx * 1.15, L.z + b * L.rz * 1.15))) - .1 - h0; await ici([x0, z0, h0], () => deuil(k, T, (x, z) => H(x0 + x, z0 + z) - h0, [L.x - x0, L.z - z0, yl, L.rx, L.rz])); }
  /* la Lórien : les mallorns, le Miroir */
  for (const [x, z, h, g] of MALLORNS) await ici([x, z, H(x, z) - .05, g], () => mallorn(k, h, { graine: g }));
  await ici(P.MIROIR, () => miroir(k, T));
  /* l'Anduin : les rois de pierre, les barques ; Parth Galen ; les buses sous la route */
  for (const [[x, z, h], ry] of [[P.ARGO[0], .3], [P.ARGO[1], -.3]]) { k.dans(x, H(x, z) - .05, z, ry, 1.1, () => roi(k)); await respire(); }
  barques(T, z => P.xRiv(P.ANDUIN, z), -.1);
  await ici([P.PARTH[0], P.PARTH[1], H(P.PARTH[0], P.PARTH[1])], () => parth(k, T, z => P.xRiv(P.ANDUIN2, P.PARTH[1] + z) - P.PARTH[0]));
  for (const [x, z, ry] of P.BUSES) k.dans(x, -.12, z, ry, 1, () => buse(k));
  /* le Gouffre de Helm, la charge de l'aube, Isengard noyé */
  { const [x0, z0] = P.HELM, h0 = H(x0, z0); await ici([x0, z0, h0], () => gouffre(k, T, (x, z) => H(x0 + x, z0 + z) - h0)); }
  { const R = T.noeud(); aube(T, R, H, [11.85, -7.75], [11.0, -6.25]); }
  k.dans(P.ORTHANC[0], -.06, P.ORTHANC[1], .35, .62, () => orthanc(k, T)); await respire();
  /* Minas Tirith, les feux d'alarme, le Pelennor */
  k.dans(P.MINAS[0], P.MINAS[2], P.MINAS[1], 0, .82, () => cite(k)); await respire(); for (const [x, z] of P.FEUX) await ici([x, z], () => bucher(k, T));
  await ici([13.75, -3.25], () => pelennor(k, T)); { const [x0, z0] = [12.3, -4.75], y0 = H(x0, z0); const R = T.noeud(); R.position.set(x0, y0, z0); charge(T, R, 3.1, (x, z) => H(x0 + x, z0 + z) - y0); } await ici([15.95, -3.75], () => morts(k));
  /* devant : les Marais des Morts, l'Ithilien et l'olifant, Minas Morgul et l'escalier, l'antre */
  await ici([P.MARAIS.x, P.MARAIS.z, -.11], () => marais(k, T, P.MARAIS)); await ici(P.OLIFANT, () => ithilien(k, T));
  await ici([P.MORGUL[0], P.MORGUL[1], H(P.MORGUL[0], P.MORGUL[1]) - .05], () => morgul(k, T)); escalier(k, ile, [[16.45, 7.75], [16.85, 7.2], [16.65, 6.75], [17.1, 6.45], [17.45, 6.7]]); await ici(P.ANTRE, () => araignee(k, T));
  /* le Mordor : la Porte Noire, la montagne du Destin, la tour */
  await ici(P.PORTENOIRE, () => porteNoire(k, T)); const MV = volcan(k, T, H, (x, z) => ile.dedans(x, z)), yC = MV.y(P.DESTIN[0], P.DESTIN[1]); await respire(); await ici([P.DESTIN[0], P.DESTIN[1], yC + .1], () => destin(k, T));
  await ici([P.BARAD[0], P.BARAD[1], H(P.BARAD[0], P.BARAD[1]) - .1], () => barad(k, T));
  /* le paysage de la maquette (rives, rochers, sentiers…), puis les ombres : seules les matières les plus visibles en portent, et pas en mode allégé */
  tdPaysage(k, ile); await respire();
  const D = k.groupe(); k.lots = {}; for (const m of D.children) if (['lisse', 'dore', 'metal', 'feuille', 'neige', 'mousse', 'lumineux', 'bois', 'tuile', 'tissu'].includes(m.name)) m.castShadow = !allege() && ['lisse', 'bois', 'feuille', 'tissu'].includes(m.name); G.add(D, A.maille()); T.finir();
  G.traverse(o => { if (o.name?.startsWith('troupe-')) o.castShadow = !allege() && o.name === 'troupe-lisse'; if (o.isMesh && !o.isInstancedMesh && (o.parent === D || o.isSkinnedMesh || o.name === 'dessous')) tdIndex(o.geometry); }); await respire();
  G.add(lueurs(ile, [[P.BREE[0], P.BREE[1] + .5, 1.6, '#ffb050', .5], [P.FETE[0], P.FETE[1], 2.2, '#ffd070', .35], [P.MARE.x, P.MARE.z, 1.4, '#9ad0ff', .3], [P.PONT[0], P.PONT[1], 1.6, '#ff6a18', .8], [P.MIROIR[0], P.MIROIR[1], 2.2, '#e8f0ff', .35],
    [P.MORGUL[0], P.MORGUL[1], 2.0, '#7aff9a', .55], [P.MARAIS.x, P.MARAIS.z, 2.2, '#c8ffb0', .25], [P.DESTIN[0], P.DESTIN[1], 2.6, '#ff5a10', .6], [P.PORTENOIRE[0], P.PORTENOIRE[1] + 1, 1.8, '#ff7a30', .3]]));
  G.add(halos([[P.DESTIN[0], yC + .6, P.DESTIN[1], 1.5, '#ff6a18', .55, 1], [MV.porte[0], MV.porte[1] + .3, MV.porte[2] + .05, .5, '#ff7a20', .55, 1], [P.BARAD[0], H(P.BARAD[0], P.BARAD[1]) + 6.1, P.BARAD[1] + .1, 1.1, '#ff8a20', .6, 1], [P.MORGUL[0], H(P.MORGUL[0], P.MORGUL[1]) + 1.4, P.MORGUL[1], .9, '#8affa8', .45, 1],
    [P.PONT[0], -1.2, P.PONT[1], 1.4, '#ff6a18', .5, 1], ...P.FEUX.map(([x, z]) => [x, H(x, z) + .45, z, .6, '#ffb03a', .6, 1])]));
  arbres(ile); await respire(); await herbes(ile); eaux(ile, { couleur: '#4599b3', fond: '#193f62', berges: false }); berges(ile, { galets: .155, roseaux: 1.04 }); aura(ile, this.couleur);
  return { ile, groupe: G, maj: t => T.maj(t), vues: { comte: vue(-17.5, .8, 0, 15), bree: vue(-13, .8, .3, 15), venteux: vue(-9.2, 1.4, -1.6, 16), fondcombe: vue(-5.5, 1.2, -3, 15), moria: vue(1.8, .4, 7.3, 14.5), lorien: vue(3.6, 1.4, -3.2, 13),
    anduin: vue(6.6, .8, 2.8, 18), rohan: vue(10.6, 1.2, -6.2, 12), minas: vue(14.4, 1.8, -4.8, 14), marais: vue(10.6, .2, 6, 10, 0, 42), morgul: vue(16.3, .8, 5, 13, 0, 36), mordor: vue(18.8, 2, -3, 15) } };
} };
