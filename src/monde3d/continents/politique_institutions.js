/* CONTINENT « SOCIÉTÉ » : la cité où l'on débat, juge, vote, échange, apprend et fait la fête. Les lieux sont dans politique_institutions/*.js,
   leurs places et les chemins dans politique_institutions/plan.js. */
import { feuillage } from '../socle/nature.js';
import { THREE, creerIle, eaux, aura, debris, gazon, fleurs, semer, points, modele, fumee, lucioles, hasard, lisse, fbm } from '../socle/index.js';
import { Kit, C, Drapeaux, jets, tilleul, lampadaire, banc } from './politique_institutions/communs.js';
import { PAL, TER, L, MAISONS, CANAL, CHEMINS, PLACES, railP, relief, sol } from './politique_institutions/plan.js';
import { palais, terrasse, visiteurs } from './politique_institutions/palais.js';
import { tribunal, balance } from './politique_institutions/justice.js';
import { mairie, aiguilles, vote, enveloppe, FILE } from './politique_institutions/mairie.js';
import { boulangerie, fleuriste, librairie, banque, marche } from './politique_institutions/rue.js';
import { agora, bulles } from './politique_institutions/agora.js';
import { kiosque, notes, manege, guirlande, poteaux, ballons, badauds, piquenique, cerfVolant } from './politique_institutions/fete.js';
import { caserne, camion, gyrophares, ecole } from './politique_institutions/quartier.js';
import { voie, tram } from './politique_institutions/tram.js';
import { jardin, eolienne, rotor, fontaine, jetsFontaine, parterres, source, quais, pont, hauteurPont, barque, belvedere, rubans } from './politique_institutions/jardins.js';
import { habitant } from './politique_institutions/communs.js';
import { respire } from '../socle/respire.js';
export default { id: 'politique_institutions', nom: 'Société', couleur: '#ffe3a0', async construire() {
  await respire(); const ile = await creerIle({ graine: 23, bosses: 0, profondeur: 11.5, palette: { herbe: '#5b8f34', herbe2: '#93ad48', foret: '#4c5a2c', terre: '#94704a', roche: '#a58c74', roche2: '#6d5a62', sable: '#f0cf92', dalle: '#dcc69c', pave: '#c9a874', mousse: '#6a9440', cristal: '#ffd27a' }, relief, sol, rivieres: [{ pts: CANAL, largeur: 1.5, creux: .7 }] });
  await respire(); const H = ile.hauteur, G = ile.groupe, k = new Kit(7), D = new Drapeaux(), fum = [], R = (x, z, r) => ile.reserver(x, z, r), sur = ([x, z, r = 0], f, dy = 0) => k.dans(x, H(x, z) + dy, z, r, 1, () => f(k));
  /* ---- bâtiments : un seul Kit ---- */
  k.dans(PAL[0], TER.h + .06, PAL[1], 0, 1, () => { palais(k, D); visiteurs(k, .02); }); terrasse(k, D, TER, PAL[0], H);
  sur(L.tribunal, () => tribunal(k, D)); sur(L.mairie, () => mairie(k, D, fum)); sur(L.vote, () => { vote(k, D); FILE.forEach(([x, z, r, o]) => habitant(k, x, 0, z, r, o)); });
  sur(MAISONS[0], () => boulangerie(k, fum)); sur(MAISONS[1], () => fleuriste(k)); sur(MAISONS[2], () => librairie(k)); sur(MAISONS[3], () => banque(k, fum)); marche(k, H, L.marche);
  sur(L.agora, () => agora(k, D)); sur(L.kiosque, () => kiosque(k)); badauds(k, H); { const [x, z, r, e] = L.caserne; k.dans(x, H(x, z), z, r, e, () => { caserne(k, D); k.dans(1, .05, 2, -.06, 1, () => camion(k)); }); } sur(L.ecole, () => ecole(k, D, fum)); sur(L.jardin, () => jardin(k)); sur(L.eolienne, () => eolienne(k)); sur(L.fontG, () => fontaine(k)); sur(L.fontD, () => fontaine(k));
  parterres(k, H); source(k, H); quais(k, ile); pont(k, ile); voie(k, ile); belvedere(k, ile); piquenique(k, H);
  const PO = [[-9.2, 3.1, 2.3], [-12.9, 5.8, 2.3], [-9.3, 8.6, 2.3], [-5.7, 5, 2.3], [-5.6, 8.4, 2.2]]; poteaux(k, PO, H); await respire(); { const P = PO.map(([x, z, h]) => [x, H(x, z) + h - .1, z]), Ki = [L.kiosque[0], H(...L.kiosque) + 3.4, L.kiosque[1]]; for (const [a, b] of [[0, 2], [0, 3], [2, 4], [3, 4], [1, 2]]) guirlande(k, P[a], P[b]); guirlande(k, Ki, P[1], .2); guirlande(k, Ki, P[0], .2); guirlande(k, Ki, P[2], .25); }
  await respire(); const pt = ile.route.point; ile.route.point = t => { const p = pt(t); p.y = Math.max(p.y, hauteurPont(p.x)); return p; }; // la route passe sur le pont
  G.add(k.groupe(), D.maille());
  /* ---- ce qui bouge ---- */
  const pose = (o, [x, z, r = 0], dy = 0, q = 0) => { o.position.x = x; o.position.z = z; o.position.y += H(x, z) + dy; o.rotation.y = r; G.add(o); return o; };
  const bal = balance(); { const [x, z, r] = L.tribunal; bal.g.position.z = 0; pose(bal.g, [x - .35 * Math.sin(r), z - .35 * Math.cos(r), r]); } const aig = aiguilles(ile, L.mairie), env = enveloppe(ile, L.vote), bul = bulles(ile, L.agora), nt = notes(ile, L.kiosque), man = manege(); pose(man.g, L.manege); const bl = ballons(ile, [-9.2, 7.6]), tr = tram(ile), br = barque(ile), cv = cerfVolant(ile), ro = rotor(); pose(ro, L.eolienne, 5.74); { const r = L.eolienne[2]; ro.position.x += Math.sin(r) * .3; ro.position.z += Math.cos(r) * .3; ro.rotation.order = 'YXZ'; }
  const [ax, az, cr, ce] = L.caserne, gy = gyrophares(ax + ce * (Math.cos(cr) + 2 * Math.sin(cr)), H(ax, az) + .05 * ce, az + ce * (2 * Math.cos(cr) - Math.sin(cr)), cr - .06, ce); G.add(gy.g);
  jets(G, [L.fontG, L.fontD].flatMap(([x, z]) => jetsFontaine(x, H(x, z), z)));
  /* ---- réservations, plantations ---- */
  for (let x = TER.x0; x <= TER.x1; x += 1.5) for (let z = TER.z0 + .6; z <= TER.z1; z += 1.5) R(x, z, 1.1); await respire(); for (const [x, z, r] of [[3, -3.4, 3], [0, -2.6, 2], [6.5, -2, 2], [13.3, -6.8, 2.5], [13.2, -4, 1.8], [6.6, -.6, 2.4], [-.3, -1.6, 1.3], [2.8, -1.2, 1.6], [-18.85, 4.25, 1.2], [-20.4, 3.7, .5], [18.75, 3.8, 1], [18.5, 6.1, .8], [-8.1, -7.4, 2.3], [-7.8, -5, 1.4], [-5.8, -5.3, 1.3], ...MAISONS.map(m => [m[0], m[1], 1.75]), ...PLACES, [-13.5, -3.1, 3], [-16.6, -3, 1.4], [-10.8, -3.6, 1.5], [-16, 6.1, 2.1], [-15.7, 7.9, 1.8], [11.3, 6, 2.3], [11.1, 8, 1.9], [13.3, 6.4, 1.2], [5.6, 6.4, 2.6], [4.2, 8, 1.4], [6.8, 8.2, 1.4], [17.6, -9.2, 1.9], [17, -6, 1.6], ...PO.map(p => [p[0], p[1], .3])]) R(x, z, r); await respire(); for (const { p, l } of CHEMINS) for (const q of p) R(q[0], q[1], l * .5); for (const p of railP) R(p[0], p[1], .75);
  await plantations(ile); eaux(ile, { couleur: '#3fb4e0', fond: '#12609c', berges: false }); aura(ile, '#ffd27a', { force: 1.1 }); lucioles(ile, { n: 40, couleur: '#fff0b8', taille: .1 }); const d = debris(ile, { n: 12 });
  for (const [x, y, z] of fum) fumee(G, x, y, z, { taille: .4, monte: 1.8, n: 14, opacite: .1, couleur: '#e6d8e0' });
  return { ile, groupe: G, maj(t) { d(t); bal.maj(t); aig(t); env(t); bul(t); nt(t); man.maj(t); bl(t); tr(t); br(t); cv(t); gy.maj(t); ro.rotation.z = -t * .8; },
    vues: { palais: { cible: [3, 5, -7], dist: 26, az: -12, el: 20 }, fete: { cible: [-9.3, 1.2, 6.2], dist: 13, az: 0, el: 27 }, debat: { cible: [-1.6, .8, 6.3], dist: 11.5, az: 0, el: 34 }, justice: { cible: [15, 2.4, -4], dist: 17, az: -14, el: 24 } } };
} };
async function plantations(ile) {
  const H = ile.hauteur, r = hasard(12), ok = L => L.filter(([x, z]) => ile.dedans(x, z) > .02).map(([x, z, s = 1]) => ({ x, z, s, ry: r(0, 6) }));
  /* tilleuls d'alignement et arbres en fleurs, taillés, jamais devant un pion ni une façade */
  const T = ok([[-10.2, -6.7, .62], [-3.9, 2.9, .6], [2.75, 8.9, .6], [8.6, 9.1, .55], [-3.7, 9.1, .56], [.7, 9.2, .56], [14.1, 4.6, .7], [10.95, -6.6, .8], [10.1, -2.6, .72], [19.6, .9, .75], [19.9, 4.6, .8], [17.5, 7.6, .7], [-18.9, 6.6, .6], [-19.6, -1.9, .8], [-10.4, 1.7, .5], [18.7, -5.9, .75], [14.1, 7.9, .6]]), RO = ok([[14.3, 1.9, .72], [19.6, 2.9, .75], [18.6, 5.2, .7], [-19.3, 7.4, .65], [-12.9, 2.9, .55], [12.6, 9.9, .5]]);
  for (const v of [0, 1]) semer(ile, tilleul(v), T.filter((_, i) => i % 2 === v)); semer(ile, tilleul(3), RO); [...T, ...RO].forEach(p => ile.reserver(p.x, p.z, .6));
  const LP = ok([[-14.8, 3, 1], [-11.8, 1.6, 1], [-6.6, .1, 1], [-3, 1.3, 1], [1, 2.9, 1], [4.6, 3.7, 1], [7.6, 3.4, 1], [10.4, 2.1, 1], [13.4, 1.3, 1], [-18, 3.4, 1], [-.4, -4.3, .9], [6.5, -4.2, .9], [-9.6, -3.2, 1], [-16.2, -.9, 1], [11.4, -2.6, 1], [18.4, -2.6, 1], [-4.6, -3.7, 1], [-3.8, 9.6, .9], [3.3, 9.6, .9], [-9.8, 9, .9]]); semer(ile, lampadaire(), LP); LP.forEach(p => ile.reserver(p.x, p.z, .25));
  const B = [[-2.8, 9.55, PI], [.2, 9.6, PI], [-3.9, 2.4, .4], [1.6, 3.4, -.5], [9.5, -.9, -1.5], [-2.4, -2.9 - .3, 1.3], [-12.6, 2.6, .2], [12.4, 2.3, 0], [18.6, 1.2, -2.4]].map(([x, z, ry]) => ({ x, z, ry })); semer(ile, banc(), B); B.forEach(p => ile.reserver(p.x, p.z, .5));
  /* fond : lisière de cyprès, chênes et bouleaux derrière les bâtiments */
  const F = points(ile, { n: 24, ecart: 1, s: [.75, 1.15], graine: 2, reserve: true, zone: (x, z) => z < -5 ? 1 : 0 }); ['cypres', 'chene', 'bouleau'].forEach((e, q) => semer(ile, modele(e, q === 1 ? 1 : 0), F.filter((_, i) => i % 3 === q), { enfonce: .05 }));
  /* buissons et haies fleuries : modèles légers */
  const bs = [0, 1, 2].map(v => { const k = new Kit(80 + v); for (const [x, y, z, q] of [[0, .22, 0, .36], [.27, .15, .1, .27]]) feuillage(k, ['#5f9438', '#7dac42', '#4f8636'][v], q, x, y, z, v + x * 9 + 3, { leger: true }); if (v !== 2) for (let i = 0; i < 10; i++) k.boule('lisse', ['#ff7a8a', '#ffd24a'][v], .045, Math.cos(i * 2.4) * (.08 + .022 * i), .5 - .016 * i, Math.sin(i * 2.4) * (.06 + .02 * i) + .03, { n: 6 }); return k.groupe(); }); bs.forEach((g, v) => semer(ile, g, points(ile, { n: 14, ecart: .8, s: [.6, 1.1], graine: 20 + v, reserve: true })));
  const bande = (x, z) => lisse(.46, .6, fbm(x * .5 + 7, z * .5 + 2)); { const k = new Kit(88), kf = new Kit(89); kf.add('feuille', new THREE.OctahedronGeometry(1, 0), C.haie2, { y: .08, sx: .1, sy: .12, sz: .1 }); k.add('lisse', new THREE.IcosahedronGeometry(.075, 0), '#ffffff', { y: .2, sy: .7 }); const L = rubans(railP).filter(p => ile.dedans(p.x, p.z) > .06); semer(ile, k.groupe({ ombre: false }), L, { ombre: false }); semer(ile, kf.groupe({ ombre: false }), L.map(({ c, ...p }) => p), { ombre: false }); L.forEach(p => ile.reserver(p.x, p.z, .1)); }
  fleurs(ile, { n: 420, couleurs: ['#ff6a7a', '#ffd24a', '#ffffff', '#ff9a4a'], zone: bande, graine: 4, s: [.45, .75] }); await gazon(ile, { n: 12000, h: .24 });
}
const PI = Math.PI;
