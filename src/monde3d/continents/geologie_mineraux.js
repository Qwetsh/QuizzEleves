/* CONTINENT « GÉOLOGIE ET MINÉRAUX » : un massif ouvert en coupe pour voir l'intérieur de la Terre. Au fond, de gauche à droite : mine, falaise plissée et faillée, grotte et sa rivière, géode géante, volcan ouvert, orgues ;
   devant : forage, carrière, chantier de fossiles, jardin des minéraux, sentier de la dureté, geyser et ses terrasses. Détails : geologie_mineraux/*.js ; les places et les couches : plan.js */
import { creerIle, gazon, fleurs, eaux, aura, debris, lucioles, lisse, fbm } from '../socle/index.js';
import { L, LAC, TROP, AMONT, AVAL, surChemin, relief, versCar, dansCar, depuisCar } from './geologie_mineraux/plan.js';
import { Kit, C } from './geologie_mineraux/communs.js';
import { falaise, grotte, details, dessus } from './geologie_mineraux/falaise.js';
import { montagne, geode } from './geologie_mineraux/geode.js';
import { volcan, laves, orgues, poserGeo } from './geologie_mineraux/volcan.js';
import { chevalement, voieEtMine, GALERIE } from './geologie_mineraux/mine.js';
import { carriere } from './geologie_mineraux/carriere.js';
import { terrassement, chantier } from './geologie_mineraux/fossiles.js';
import { jardin, sentier, affleurements } from './geologie_mineraux/mineraux.js';
import { terrasses, geyser } from './geologie_mineraux/geyser.js';
import { camp, sismographe, forage } from './geologie_mineraux/camp.js';
import { orpaillage, buse, touffes, eboulis, vegetation, lanternes } from './geologie_mineraux/abords.js';
import { respire } from '../socle/respire.js';
export default { id: 'geologie_mineraux', nom: 'Géologie et minéraux', couleur: '#6a5bff', async construire() {
  await respire(); const ile = await creerIle({ graine: 23, bosses: .3, lianes: .35, racines: .6, filons: 1.7, relief, lacs: [LAC], rivieres: [{ pts: AMONT, largeur: 1.15, creux: .5, chute: false }, { pts: AVAL, largeur: 1.35, creux: .55 }, { pts: TROP, largeur: .8, creux: .5 }],
    palette: { herbe: '#747a34', herbe2: '#a5914c', foret: '#5b4a30', terre: '#93694a', roche: '#8d8290', roche2: '#4a4159', sable: '#cbb28c', dalle: '#b9a88e', pave: '#bb9f79', mousse: '#7f8540', cristal: '#a26bff' },
    plats: [{ x: depuisCar(-.1, .5)[0], z: depuisCar(-.1, .5)[1], r: 1.7, h: -2.1, marge: .8 }, { x: L.mine[0], z: L.mine[1], r: 1.5, h: .2, marge: 1 }, { x: -19.1, z: -1.9, r: 1.2, h: .25, marge: .8 }, { x: L.jardin[0], z: L.jardin[1], r: 3.2, h: .14, marge: 1 }, { x: L.camp[0], z: L.camp[1], r: 2.1, h: .16, marge: 1 }, { x: L.sismo[0], z: L.sismo[1], r: 1.1, h: .16, marge: .8 }, { x: L.forage[0] + .4, z: L.forage[1] + .3, r: 1.9, h: .2, marge: 1 }].map(p => ({ ...p, reserve: false })),
    sol: (x, z) => { const s = {}, c = surChemin(x, z) + .18 * (fbm(x * 2, z * 2) - .5), d = x < -4 && z > 0 ? dansCar(...versCar(x, z)) : -9; s.dalle = 1.6 * (1 - lisse(.46, .68, c)); s.terre = .75 * lisse(.42, .62, fbm(x * .35 + 3, z * .35 + 7, 3)) + 1.2 * (1 - lisse(1.6, 2.8, Math.hypot(x + 15.6, (z + 3.4) * 1.3))); s.roche = .7 * lisse(.55, .72, fbm(x * .5 + 30, z * .5, 3)); if (d > -.05) { s.sable = 2.6 * lisse(-.05, .5, d) * (.45 + .55 * lisse(.35, .55, fbm(x * .9, z * .9, 3))); s.roche = 1.1; } return s; } });
  await respire(); const G = ile.groupe, sol = ile.hauteur, k = new Kit(7), bouge = []; k.varie = .04; k.eclat = 1.6; ile.terrain.castShadow = ile.dessous.castShadow = false;
  /* le massif ouvert */
  await falaise(ile, [GALERIE]); volcan(ile); const M = montagne(ile); poserGeo(k, 'roche', M.geo); geode(ile, k); await laves(ile); orgues(ile, k); bouge.push(grotte(ile, G, k)); await details(ile, k, sol);
  /* les lieux */
  await respire(); bouge.push(chevalement(k, G, sol), voieEtMine(ile, k, G, sol)); bouge.push(carriere(ile, k, G, sol)); await terrassement(ile, sol); await chantier(ile, k, sol); jardin(ile, k, sol); await sentier(ile, k, sol); await terrasses(ile, k, sol); bouge.push(geyser(ile, G)); camp(ile, k, G, sol); await respire(); bouge.push(sismographe(ile, k, G, sol), forage(ile, k, G, sol));
  buse(k, sol, -2.7, -3.42, Math.PI); buse(k, sol, -1.93, .78, 0); await lanternes(ile, k, sol); await orpaillage(ile, k, sol);
  await respire(); touffes(ile, k, sol, [[2.3, 12.3, .5, '#9a5cff'], [10.3, 12.2, .42, '#2fae8a', 4], [-4.3, 5.2, .42, '#8a4be0', 4], [-13.6, 10.3, .5, '#9a5cff']]); await respire(); await affleurements(ile, k, sol, [['fluorite', -4.5, 8.3, 1.0, .2], ['azurite', -14.9, 7.4, 1.0, .1], ['or', -10.8, -4.0, .72, .2], ['fluorite', -18.7, 7.2, .72, .5], ['pyrite', -6.5, 11.3, .8, -.2], ['azurite', -5.6, -4.5, .6, -.2]]); await respire(); eboulis(ile, k, sol, [[5.8, -4.0, .42, 2], [.2, -4.8, .5, 5], [1.7, -4.3, .3, 7], [9.0, -5.5, .45, 1], [1.4, 11.0, .5, 6], [-4.4, 10.9, .45, 8]], C.pierreF);
  G.add(k.groupe());
  /* végétation : sur la falaise, sur les orgues de la montagne, autour des lieux */
  await respire(); const haut = [['sapin', -14.0, -8.5, .62], ['sapin', -13.2, -7.8, .42], ['pin', -10.0, -8.3, .84], ['pin', -9.0, -9.0, .62], ['bouleau', -8.5, -7.7, .42], ['sapin', -5.5, -8.8, .52], ['sapin', -4.7, -8.2, .74], ['pin', -2.0, -8.3, .56]].map(([e, x, z, s]) => ({ e, x, z, s, y: dessus(x, z) })), toits = M.replats.filter(p => p[3] > .55 && p[1] > .4).map(([x, y, z, q]) => ({ x, y, z, s: .3 + .5 * (q - .55) }));
  await vegetation(ile, sol, haut, toits); await respire(); fleurs(ile, { n: 190, couleurs: ['#ffffff', '#ffd84a', '#c9a0ff', '#ff9d5c'], graine: 3, zone: (x, z) => lisse(.42, .62, fbm(x * .8 + 5, z * .8)) * (surChemin(x, z) > .8) }); await gazon(ile, { n: 9000, h: .27 });
  await respire(); eaux(ile, { couleur: '#3fb0c4', fond: '#14607c' }); aura(ile, this.couleur); lucioles(ile, { n: 40, couleur: '#c9a0ff' }); const d = debris(ile, { n: 12 });
  return { ile, groupe: G, maj(t, dt) { d(t); for (const f of bouge) f(t, dt); }, vues: { geode: { cible: [3.8, 5.0, -7], dist: 24, az: 6, el: 20 }, coupe: { cible: [-7.4, 2.6, -6], dist: 19, az: 8, el: 18 }, volcan: { cible: [14.6, 2.9, -6], dist: 18, az: -8, el: 20 }, fossiles: { cible: [4.6, -.2, 8], dist: 13, az: 6, el: 36 } } };
} };
