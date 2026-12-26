/* CONTINENT « XXᵉ SIÈCLE » : une ville-musée où l'on traverse les décennies, de 1900 (à gauche) aux années 1990 (à droite).
   Les lieux sont dans xxe_siecle/*.js ; leurs places, les chemins et le relief dans xxe_siecle/plan.js. */
import { THREE, creerIle, eaux, aura, debris, lucioles } from '../socle/index.js';
import { Kit, C, Ampoules, Ecrans, Eau, jets } from './xxe_siecle/communs.js';
import { L, PLATS, RUISSEAU, ESPLANADES, SABLE, esp, CHEMINS, RAIL, RUE, JALONS, relief, sol } from './xxe_siecle/plan.js';
import { tour, ascenseur, ondes, micro } from './xxe_siecle/tour.js';
import { kiosque, disqueNoir, metro, colonne, tacot, biplan } from './xxe_siecle/belle_epoque.js';
import { immeuble, cinema, fontaine, jetsFontaine, rue, tram } from './xxe_siecle/deco.js';
import { voiture50, station, atome, diner, jukebox, caravane, piscine, scooter } from './xxe_siecle/cinquante.js';
import { cite, place, mobile, cabine, tele, salon } from './xxe_siecle/soixante.js';
import { morceauDeLune, moduleLunaire, astronaute, experiences } from './xxe_siecle/module.js';
import { piste, boule, BOULE, cassette, BOBINES, moyeu } from './xxe_siecle/disco.js';
import { ordinateur, mur } from './xxe_siecle/nonante.js';
import { voie, train } from './xxe_siecle/train.js';
import { vitrine, VITRINE, passage, barriere, posesBarrieres, feux } from './xxe_siecle/vitrine.js';
import { esplanades, massifs, MASSIFS, jalons, lampe, LAMPES, bancs, banc, plantations } from './xxe_siecle/jardins.js';
import { respire } from '../socle/respire.js';
export default { id: 'xxe_siecle', nom: 'XXᵉ siècle', couleur: '#3fd6b8', async construire() {
  await respire(); const ile = await creerIle({ graine: 41, bosses: 0, profondeur: 11.5, palette: { herbe: '#46945c', herbe2: '#74b368', foret: '#3f6a4c', terre: '#8b7a72', roche: '#9c9aa8', roche2: '#4f5876', sable: '#f2c878', dalle: '#d8a670', pave: '#7486ac', mousse: '#58a887', cristal: '#5ff0d0' }, relief, sol, plats: PLATS, rivieres: [{ pts: RUISSEAU, largeur: 1.5, creux: .6 }] });
  await respire(); const H = ile.hauteur, G = ile.groupe, k = new Kit(7), A = new Ampoules(), E = new Ecrans(), W = new Eau(), ET = .91, SK = 1.15, sur = ([x, z, r = 0], f, dy = 0, s = 1) => k.dans(x, H(x, z) + dy, z, r, s, f);
  /* ---- ce qui ne bouge pas ---- */
  await esplanades(k, H); await massifs(k, H);
  sur(L.kiosque, () => kiosque(k)); sur(L.tacot, () => tacot(k)); await respire(); k.dans(L.metro[0], .12, L.metro[1], L.metro[2], 1, () => metro(k)); sur(L.colonne, () => colonne(k));
  sur(L.cinema, () => cinema(k, A, E)); sur(L.immeuble, () => immeuble(k, A)); sur(L.fontaine, () => fontaine(k, W, A)); await rue(k, H);
  const yT = H(L.tour[0], L.tour[1]) - .02; let yA = 0; await respire(); k.dans(L.tour[0], yT, L.tour[1], 0, ET, () => { yA = yT + ET * tour(k, A); }); sur(L.micro, () => micro(k));
  await respire(); sur(L.station, () => { station(k, A); k.dans(-.15, .08, 2.05, 0, 1, () => voiture50(k)); k.dans(2.35, .08, 1.2, 1.9, .96, () => voiture50(k, C.menthe, C.blanc, { ouverte: true })); }); await respire(); sur(L.diner, () => { diner(k, A); k.dans(-2.55, 0, .7, .5, 1, () => jukebox(k)); }); sur(L.caravane, () => caravane(k)); sur(L.piscine, () => piscine(k, W));
  sur(L.cite, () => cite(k)); sur(L.place, () => place(k)); sur(L.cabine, () => cabine(k)); await respire(); sur(L.tele, () => { tele(k, E); k.dans(0, 0, 1.55, 0, .95, () => salon(k)); }, 0, 1.17); await respire(); k.dans(4.7, H(4.7, -1), -1, .3, 1, () => scooter(k)); await respire(); k.dans(8.3, H(8.3, -2.1), -2.1, -.3, 1, () => scooter(k, C.corail));
  await respire(); sur(L.module, () => { morceauDeLune(k); moduleLunaire(k); astronaute(k, -.55, 2.0, .3, 1); astronaute(k, 1.55, 1.45, -.9); experiences(k); }, .06, 1.2);
  sur(L.disco, () => piste(k, A, E)); sur(L.cassette, () => cassette(k), 0, SK); await respire(); sur(L.ordinateur, () => ordinateur(k, E), 0, .86); sur(L.mur, () => mur(k));
  await voie(k, H, [-11.45, -9.75]); await jalons(k, H); await respire(); for (const [x, z, an] of LAMPES) lampe(k, x, H(x, z), z, an); await respire(); for (const [x, z, a, an] of bancs) k.dans(x, H(x, z), z, a, 1, () => banc(k, an)); await vitrine(k, H); await passage(k, H);
  await respire(); G.add(k.groupe(), A.maille(), E.maille(), W.maille()); await respire(); jets(G, jetsFontaine(L.fontaine[0], H(L.fontaine[0], L.fontaine[1]), L.fontaine[1]));
  /* ---- ce qui bouge ---- */
  const pose = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; G.add(o); return o; }, loin = ([x, z, r = 0], a, b) => [x + a * Math.cos(r) + b * Math.sin(r), z - a * Math.sin(r) + b * Math.cos(r)];
  const asc = ascenseur(); const cage = new THREE.Group(); cage.position.set(L.tour[0], yT, L.tour[1]); cage.scale.setScalar(ET); cage.add(asc.g); G.add(cage); pose(ondes(yA), L.tour[0], yA, L.tour[1]);
  await respire(); const dn = pose(disqueNoir(), L.kiosque[0], H(L.kiosque[0], L.kiosque[1]) + 1.18, L.kiosque[1]), at = pose(atome(), L.station[0] - 3.05, H(L.station[0], L.station[1]) + 2.62, L.station[1] - .55), mo = pose(mobile(), L.place[0] + .1, H(...L.place) + 1.58, L.place[1] - .35), bo = pose(boule(), L.disco[0], H(L.disco[0], L.disco[1]) + BOULE, L.disco[1]);
  await respire(); const mk = moyeu(), my = BOBINES.map(([a, b], i) => { const [x, z] = loin(L.cassette, a * SK, (.12 - b * .1) * SK), o = pose(i ? mk.clone() : mk, x, H(L.cassette[0], L.cassette[1]) + (.16 + b * .995) * SK, z, L.cassette[2]); o.scale.setScalar(SK); o.rotation.order = 'YXZ'; o.rotation.x = -.1; return o; });
  await respire(); const fx = [-1, 1].map(c => { const o = feux(H, c); G.add(o); return o; }), ba = posesBarrieres(H).map(([x, y, z, a]) => { const g = new THREE.Group(), o = barriere(); g.position.set(x, y, z); g.rotation.y = a; g.add(o); G.add(g); return o; }), bi = biplan(); G.add(bi.g); await respire(); const tm = tram(ile), tr = train(ile), d = debris(ile, { n: 12 });
  /* ---- réservations, plantations, eau, air ---- */
  await respire(); for (const e of ESPLANADES) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = e[0] + i * e[2] / 4, z = e[1] + j * e[3] / 4; if (esp(e, x, z) <= 1.02) ile.reserver(x, z, .55); } await respire(); for (let i = -2; i <= 2; i++) ile.reserver(SABLE[0] + i * 1.2, SABLE[1], 1.7); await respire(); for (const { p, l } of CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5); await respire(); for (const q of RAIL) ile.reserver(q[0], q[1], .95); await respire(); for (const q of RUE) ile.reserver(q[0], q[1], 1.15); await respire(); for (const [, x, z] of JALONS) ile.reserver(x, z, .5); await respire(); for (const [x, z] of LAMPES) ile.reserver(x, z, .25); await respire(); for (const [x, z] of bancs) ile.reserver(x, z, .5); await respire(); for (const [x, z] of MASSIFS) for (const d of [-.6, 0, .6]) ile.reserver(x + d, z, .5); await respire(); for (const [x, z] of VITRINE) for (const d of [-.8, 0, .8]) ile.reserver(x + d, z, .75);
  await respire(); for (const [n, r] of [['kiosque', 2.2], ['tacot', 1.1], ['metro', 1.8], ['cinema', 2.1], ['immeuble', 2.4], ['tour', 3], ['station', 3.6], ['diner', 2.5], ['caravane', 1.5], ['piscine', 2.2], ['cite', 3.1], ['tele', 2.1], ['module', 3.8], ['disco', 2.9], ['ordinateur', 2.1], ['mur', 2.1], ['cassette', 1.9]]) ile.reserver(L[n][0], L[n][1], r); await respire(); for (const [x, z, r] of [[-7.6, 3.2, 1.6], [-2.9, 3.8, 1.5], [4.7, -1, .7], [8.3, -2.1, .7], [6.7, 8.9, 1.8], [-16.9, 7.4, 1.4], [16.3, 7.5, 1.4], [-.35, 10.5, .8]]) ile.reserver(x, z, r);
  await plantations(ile); await respire(); eaux(ile, { couleur: '#2fc3cf', fond: '#0f6f92' }); aura(ile, '#3fd6b8', { force: 1.1 }); await respire(); lucioles(ile, { n: 40, couleur: '#c8fff0', taille: .1 });
  return { ile, groupe: G, maj(t) {
    d(t); asc.maj(t); tm(t); { const f = tr(t); for (const b of ba) b.rotation.z = -1.35 * (1 - f); fx.forEach((o, i) => { o.visible = f > .12 && Math.floor(t * 2.2) % 2 === i; }); } dn.rotation.y = -t * 2.4; at.rotation.y = t * .7; mo.rotation.y = .5 * Math.sin(t * .35) + t * .12; bo.rotation.y = t * .5; for (const m of my) m.rotation.z = -t * .9;
    const a = t * .16, x = -15.6 + 3.4 * Math.cos(a), z = -7 + 2.4 * Math.sin(a), y = 6 + .35 * Math.sin(a * 2 + 1); bi.g.position.set(x, y, z); bi.g.rotation.set(-.2, Math.atan2(-2.4 * Math.cos(a), -3.4 * Math.sin(a)), .06 * Math.cos(a * 2 + 1), 'YXZ'); bi.H[0].rotation.x = t * 21; bi.H[1].rotation.x = -t * 21;
  }, vues: { tour: { cible: [.4, 5.2, -8], dist: 19, az: 14, el: 14 }, module: { cible: [11.9, 1.9, -6.6], dist: 11.5, az: -16, el: 20 }, cinquante: { cible: [-2.4, .9, 5.6], dist: 14.5, az: -6, el: 27 }, nuitblanche: { cible: [11.4, 1.1, 5.4], dist: 11.5, az: 8, el: 26 } } };
} };
