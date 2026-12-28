/* CONTINENT « GASTRONOMIE » : un bourg gourmand un soir de marché. Au fond, la halle, le grand restaurant coiffé d'une toque géante,
   le four à pain et le comptoir au bol de nouilles ; devant, la chocolaterie, les rizières en terrasses, la place à la tasse,
   le potager et son verger, le souk aux épices. Le plan est dans gastronomie_cuisine/plan.js, un fichier par lieu à côté. */
import { creerIle, semer, gazon, fleurs, cailloux, eaux, aura, debris, lucioles, fumee, etincelles } from '../socle/index.js';
import { Kit, Liquide, C, lueurs, guirlande } from './gastronomie_cuisine/communs.js';
import { L, relief, sol, sentier, dansPotager } from './gastronomie_cuisine/plan.js';
import { rizieres, touffe, plants, source, planteurs } from './gastronomie_cuisine/rizieres.js';
import { podium, rotonde, toque, auventEventail, cuisine, brigade, aile, crepe, CHEMINEE, VAPEURS, MUR } from './gastronomie_cuisine/restaurant.js';
import { echoppe, bol, garniture, baguettes, RBOUILLON } from './gastronomie_cuisine/bol.js';
import { halle, etals, marchands, girouette, VOLET } from './gastronomie_cuisine/halle.js';
import { fournil, geant, boulangers, CONDUIT } from './gastronomie_cuisine/four.js';
import { tentes, epices, tajines, VAPEURS_SOUK } from './gastronomie_cuisine/souk.js';
import { tasse, terrasse, belvedere, glacier, TASSE, RT, YT } from './gastronomie_cuisine/place.js';
import { maison, fontaine, cacaoyer, recolte } from './gastronomie_cuisine/choco.js';
import { rangees, jardiniers, ruches } from './gastronomie_cuisine/potager.js';
import { auge, meule } from './gastronomie_cuisine/moulin.js';
import { table, convives, mats } from './gastronomie_cuisine/banquet.js';
import { pre, lavandes, bles, piquenique, reverbere, REVERBERES, tournesols, spirale, arbres, marchandises, flaneurs } from './gastronomie_cuisine/abords.js';
import { respire } from '../socle/respire.js';
/* Place prise au sol : [x, z, rayon], pour l'herbe, les fleurs et les arbres */
const PRIS = [[0, -8.4, 6.6], [0, -4, 4.2], [-14, -6.6, 3], [-11.8, -6.4, 3.2], [-9.6, -6.6, 3], [8.6, -7.6, 3], [14.5, -6.6, 3.1], [4, -2.6, 1.9], [5.6, -2.5, 1.9], [7.3, -2.4, 1.9], [-18.3, -3.4, 2.1], [-18, -6.3, 1.7], [-19.9, -5.4, .8], [-18, 5.7, 1.8], [-15.8, 6.4, 1.5], [.5, 7.4, 3.9], [3.5, 10, 1.5], [16.9, 3.4, 2.9], [8.2, 7.6, 3.2], [11.2, 7.6, 3.2], [9.6, 9.4, 2.4], [-7.7, 3.4, 2.7], [-8.2, 5.4, 3.5], [-8.9, 7.6, 4], [-9.1, 9.2, 4.2], [5.2, 11.2, 1.2], [13.4, 8.9, .9]];
export default { id: 'gastronomie_cuisine', nom: 'Gastronomie', couleur: '#ec3f2a', async construire() {
  await respire(); const ile = await creerIle({ graine: 47, rx: 22, rz: 14, bosses: .35, relief, sol, palette: { herbe: '#5f7f34', herbe2: '#93953c', terre: '#8a5638', roche: '#b07a62', roche2: '#6e3f4a', dalle: '#dcae84', pave: '#cf9a70', mousse: '#7d8a3a', cristal: '#ffb05a', sable: '#d9b07a' },
    plats: [[0, -8.4, 6.2, .3], [0, -3.6, 2.4, .12], [L.halle[0] - 1.8, L.halle[1], 3, .35], [L.halle[0] + 1.8, L.halle[1], 3, .35], [L.four[0], L.four[1], 2.5, .4], [L.bol[0], L.bol[1], 2.9, .45], [L.banquet[0], L.banquet[1], 2.6, .1], [L.moulin[0], L.moulin[1], 2.1, L.moulin[2]], [-18, -6.3, 1.5, .45], [-18, 5.7, 1.9, L.choco[2]], [-15.8, 6.4, 1.3, L.choco[2]], [L.place[0], L.place[1], 3.9, L.place[2]], [L.potager[0], L.potager[1], 4.2, .14], [L.souk[0], L.souk[1], 2.6, L.souk[2]]].map(([x, z, r, h]) => ({ x, z, r, h, marge: 1.1, reserve: false })),
    rivieres: [{ largeur: 1.15, creux: .5, pts: [[-9.1, 10.5, .12], [-9.05, 11.3, .04], [-9, 12.1, -.02], [-8.9, 13.6, -.12]] }] });
  await respire(); for (const [x, z, r] of PRIS) ile.reserver(x, z, r);
  const libre0 = ile.libre; ile.libre = (x, z, r = .5) => sentier(x, z) > .35 + r * .8 && libre0(x, z, r); // les sentiers restent dégagés
  await respire(); const k = new Kit(11), H = ile.hauteur, eau = new Liquide(), g = ile.groupe, ici = (p, f) => k.dans(p[0], p[2], p[1], p[3] || 0, 1, f), poser = (o, p, h = 0) => { o.position.set(p[0], p[2] + h, p[1]); o.rotation.y = p[3] || 0; g.add(o); }; k.eclat = 1.4;
  /* --- le fond : restaurant, halle, four, bol --- */
  const RES = [L.resto[0], L.resto[1], 1.28];
  ici(RES, podium);
  ici(RES, rotonde);
  ici(RES, q => toque(q, MUR + .16));
  ici(RES, auventEventail);
  ici(RES, cuisine);
  ici(RES, brigade);
  ici(RES, q => aile(q, -1));
  ici(RES, q => aile(q, 1));
  ici(L.halle, halle);
  ici(L.halle, etals);
  ici(L.halle, marchands);
  ici(L.four, fournil);
  ici(L.four, geant);
  ici(L.four, boulangers);
  ici(L.bol, echoppe);
  ici(L.bol, bol);
  ici(L.bol, garniture);
  await respire(); ici(L.bol, q => eau.disque(q, RBOUILLON[0], 0, RBOUILLON[1], 0, '#b8651c', { vite: .06 }));
  /* --- entre la route et le fond : banquet, moulin à huile --- */
  ici(L.banquet, table);
  ici(L.banquet, convives);
  ici(L.banquet, mats);
  ici(L.moulin, q => auge(q, eau));
  /* --- devant : chocolaterie, rizières, place, potager, souk --- */
  await respire(); k.dans(-18, L.choco[2], 5.85, .22, .86, maison);
  await respire(); ici([-15.8, 6.3, L.choco[2], .1], q => fontaine(q, eau));
  await respire(); cacaoyer(k, -13.6, H(-13.6, 7.3), 7.3, .98, .2); await respire(); cacaoyer(k, -13.9, H(-13.9, 4.9), 4.9, .92, 1.6); await recolte(k, -17.5, H(-17.5, 7.6), 7.55, .2);
  rizieres(k, eau);
  await source(k, H, eau);
  await planteurs(k, H);
  ici(L.place, tasse);
  ici(L.place, terrasse);
  await respire(); ici(L.place, q => belvedere(q, H, L.place[0], L.place[1]));
  await respire(); ici([3.85, 10.0, H(3.85, 10), -.25], glacier);
  await respire(); ici(L.place, q => eau.disque(q, RT - .1, TASSE[0], YT, TASSE[1], '#6b3c20', { vite: .05 }));
  await rangees(k, H);
  await jardiniers(k, H);
  const RU = ruches(k, H, 13.5, 9.1, -.5);
  await spirale(k, 5.75, H(5.75, 11.1), 11.0);
  ici(L.souk, tentes);
  ici(L.souk, epices);
  ici(L.souk, tajines);
  /* --- abords, guirlandes entre les lieux --- */
  await marchandises(k, H);
  await flaneurs(k, H);
  await pre(k, H);
  await piquenique(k, H);
  await respire(); const lampes = REVERBERES.map((x, i) => { const p = ile.route.point((x + 21.67) / 43.34), t = ile.route.tangente((x + 21.67) / 43.34), s = i % 3 === 1 && Math.abs(x) < 15 ? 1 : -1, X = p.x - t.z * s * 1.5, Z = p.z + t.x * s * 1.5; ile.reserver(X, Z, .35); return { x: X, z: Z, y: H(X, Z), ry: Math.atan2(t.z * s, -t.x * s) }; }); semer(ile, reverbere(), lampes);
  await respire(); guirlande(k, [-7.6, 3.55, -5.2], [-5.6, 3.9, -6.9], { n: 3, creux: .3 }); await respire(); guirlande(k, [4.55, 4.2, -5.5], [6.4, 3.1, -5.95], { n: 3, creux: .25 }); await respire(); guirlande(k, [10.95, 3.05, -6.4], [12.2, 3.4, -5.35], { n: 2, creux: .15 });
  /* --- ce qui bouge --- */
  await respire(); const cr = crepe(), ba = baguettes([0, 0, 0]), gi = girouette(), me = meule(); await respire(); poser(cr.groupe, [RES[0], RES[1] + 4.35, RES[2]]); poser(ba.groupe, L.bol); await respire(); poser(gi, [L.halle[0] + VOLET[2] * Math.sin(L.halle[3]), L.halle[1] + VOLET[2], L.halle[2]], VOLET[1] + .5); poser(me.groupe, L.moulin);
  g.add(k.groupe(), eau.maillage());
  await respire(); for (let i = 0; i < 5; i++) semer(ile, touffe(i), plants(i));
  /* --- végétation --- */
  await arbres(ile);
  await tournesols(ile);
  await lavandes(ile);
  await bles(ile);
  await respire(); fleurs(ile, { n: 330, couleurs: ['#f6efe0', '#ffb52e', '#e8502e', '#f0889a'], graine: 6, s: [.6, 1.05], zone: (x, z) => dansPotager(x, z) ? 0 : .7 });
  await respire(); cailloux(ile, { n: 34, s: [.12, .4], graine: 7 });
  await gazon(ile, { n: 12000 });
  await respire(); eaux(ile, { couleur: '#3f9fc0', fond: '#1b4f7a' });
  aura(ile, this.couleur);
  /* --- fumées, vapeurs, lueurs du soir --- */
  const V = (p, [x, y, z], o) => { const a = p[3] || 0; fumee(g, p[0] + x * Math.cos(a) + z * Math.sin(a), p[2] + y, p[1] - x * Math.sin(a) + z * Math.cos(a), o); }, vapeur = { couleur: '#f0e6e0', taille: .32, monte: 1.1, n: 8, opacite: .12, vent: .2 };
  await respire(); V(RES, CHEMINEE, { taille: .55, monte: 2.6, n: 14, opacite: .12, couleur: '#d8cbd6' }); await respire(); V(L.four, CONDUIT, { taille: .5, monte: 2.4, n: 14, opacite: .13, couleur: '#d8cbd6' }); for (const p of VAPEURS) V(RES, p, vapeur); await respire(); for (const p of VAPEURS_SOUK) V(L.souk, p, vapeur);
  await respire(); V(L.bol, [-.6, RBOUILLON[1] + .4, .2], { couleur: '#f4e9e2', taille: 1.0, monte: 2.6, n: 14, opacite: .1, vent: .25 }); await respire(); V(L.place, [TASSE[0] + .2, YT + .2, TASSE[1]], { couleur: '#f4e9e2', taille: .6, monte: 1.5, n: 10, opacite: .1, vent: .2 });
  await respire(); etincelles(g, L.four[0] - .95, L.four[2] + 1.0, L.four[1] + .9, { n: 9, couleur: '#ff9a3a', taille: .05, monte: .5, rayon: .35 }); await respire(); etincelles(g, ...RU, { n: 10, couleur: '#ffd05a', taille: .05, monte: .35, rayon: .7 }); lucioles(ile, { n: 45, couleur: '#ffc978' });
  await respire(); g.add(lueurs(ile, [...lampes.map(p => [p.x, p.z, 1.7, '#ff9a3c', .55]), [0, -2, 3.6, '#ffa040', .6], [L.halle[0], -3.4, 3.4, '#ffb050', .5], [L.four[0] - .6, -4.8, 2.6, '#ff7a2a', .7], [L.bol[0], -3.6, 2.6, '#ff6a3a', .7], [L.banquet[0], -2.4, 3, '#ffa040', .7], [L.souk[0], 4.6, 2.8, '#ff9a3c', .6], [.5, 8, 3.2, '#ffb45a', .4], [-17.6, 7, 2, '#ffa850', .5]]));
  const d = debris(ile, { n: 16 });
  return { ile, groupe: g, maj(t) { d(t); cr.maj(t); ba.maj(t); me.maj(t); gi.rotation.y = .5 * Math.sin(t * .3) + .25 * Math.sin(t * .71); }, vues: { restaurant: { cible: [0, 4.4, -6.5], dist: 25, az: -10, el: 20 }, bol: { cible: [14.4, 4.4, -6.6], dist: 20, az: -14, el: 22 }, halle: { cible: [-11.8, 2.4, -5.4], dist: 18, az: 6, el: 24 }, rizieres: { cible: [-8.8, .8, 6.6], dist: 19, az: -10, el: 32 } } };
} };
