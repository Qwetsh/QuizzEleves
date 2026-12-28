import { THREE, creerIle, eaux, berges, aura, debris, semer, modele, gazon, fleurs, fumee, lucioles, lisse, fbm } from '../socle/index.js';
import { tilleul } from './politique_institutions/communs.js';
import { EauVive } from './plantes_botanique/modelage.js';
import { Kit, C, jets, vase } from './epoque_moderne/communs.js';
import { palais, grille, carrosse } from './epoque_moderne/palais.js';
import { caraque, quais, grue, GRUE, roueGrue, charge, corde, phare, vieDuQuai, chaloupe } from './epoque_moderne/port.js';
import { L, relief, sol, RIVIERE, CHENAL, BASSIN } from './epoque_moderne/plan.js';
import { jardin, JETS, eauBassin } from './epoque_moderne/jardins.js';
import { atelier, sechoir, bati, presseMobile, PRESSE } from './epoque_moderne/imprimerie.js';
import { terrasseSavant, pavillon, SPHERE, armillaire, lunette, instruments } from './epoque_moderne/observatoire.js';
import { estrade, ballon } from './epoque_moderne/montgolfiere.js';
import { moulin, roueMoulin, ROUE, eauRoue, maillets, pont, hauteurPont, source } from './epoque_moderne/moulin.js';
import { loggia, socleVis, visAerienne, aile, chevaletAile, pontAutoportant } from './epoque_moderne/inventeur.js';
import { belvedere, repos, quilles, piedFleuri } from './epoque_moderne/promenade.js';
import { theatre, public_, globeTournant, GLOBE, cabinet, encyclopedie, potager, cultures, labyrinthe, chaise, planche, tulipe, rangs, troupeau } from './epoque_moderne/places.js';
import { respire } from '../socle/respire.js';
/* Pose un groupe à un lieu du plan ; (lx, ly, lz) dans le repère du lieu */
function pose(ile, o, [x, z, r = 0], lx = 0, ly = 0, lz = 0) { const c = Math.cos(r), s = Math.sin(r); o.position.set(x + c * lx + s * lz, ile.hauteur(x, z) + ly, z - s * lx + c * lz); ile.groupe.add(o); return o; }
/* ---------- Les mécanismes : chacun rend sa fonction de mouvement ---------- */
function presse(ile) { const p = presseMobile(); pose(ile, p.G, L.imprimerie, PRESSE.x, PRESSE.y, PRESSE.z).rotation.y = PRESSE.ry; p.G.scale.setScalar(PRESSE.s); return p.maj; }
function sphere(ile) { const a = armillaire(); pose(ile, a.G, L.observatoire, 0, SPHERE.y, SPHERE.z); return a.maj; }
function navire(ile) { const n = caraque(L.port[2]); n.position.set(L.port[0], -.1, L.port[1]); n.rotation.order = 'YXZ'; n.rotation.y = L.port[2]; ile.groupe.add(n); return t => { n.position.y = -.1 + .03 * Math.sin(t * .9); n.rotation.x = .018 * Math.sin(t * .6); n.rotation.z = .012 * Math.sin(t * .75 + 1); }; }
function barque(ile, [x, z]) { const c = chaloupe(); c.position.set(x, -.02, z); c.rotation.y = .15; ile.groupe.add(c); }
/* La roue de la grue tourne d'autant que la corde s'enroule */
function levage(ile, [x, z], ry) {
  const roue = roueGrue(), poids = charge(), fil = corde(), c = Math.cos(ry), n = Math.sin(ry), R = GRUE.roue, N = GRUE.nez; roue.position.set(x + c * R[0] + n * R[2], .32 + R[1], z - n * R[0] + c * R[2]); roue.rotation.order = 'YXZ'; roue.rotation.y = ry; poids.position.set(x + c * N[0], 0, z - n * N[0]); fil.position.copy(poids.position); ile.groupe.add(roue, poids, fil);
  return t => { const h = .5 + .5 * Math.sin(t * .35); poids.position.y = 1.25 + 1.6 * h; fil.position.y = poids.position.y - .02; fil.scale.y = N[1] + .34 - fil.position.y; roue.rotation.z = -1.6 * h / GRUE.r; };
}
function meunerie(ile) { const r = pose(ile, roueMoulin(), L.moulin, ROUE.x, ROUE.y, ROUE.z), m = maillets(); pose(ile, m.G, L.moulin, .62, .58, 1.95); return t => { r.rotation.x = t * .55; m.maj(t); }; }
function captif(ile) { const b = pose(ile, ballon(), L.montgolfiere); return t => { b.rotation.z = .014 * Math.sin(t * .7); b.rotation.x = .01 * Math.sin(t * .53 + 1); }; }
function machines(ile) { const v = pose(ile, visAerienne(), L.vis), A = [-1, 1].map(aile); for (const o of A) { pose(ile, o, L.aile, 0, 1.33, 0); o.rotation.order = 'YXZ'; o.rotation.y = L.aile[2]; } return t => { const a = .2 - .26 * Math.sin(t * 1.5); v.rotation.y = t * .35; A[0].rotation.z = -a; A[1].rotation.z = a; }; }
function globe(ile) { const g = globeTournant(), axe = new THREE.Group(); axe.add(g); axe.rotation.set(0, .5, -.41); pose(ile, axe, L.cartographe, 0, GLOBE.y, 0); return t => { g.rotation.y = t * .12; }; }
/* La route passe sur le dos du pont */
function surPont(ile) { const pt = ile.route.point; ile.route.point = t => { const p = pt(t); const h = hauteurPont(p.x); if (h > 0) p.y = Math.max(p.y, .13 + h); return p; }; }
/* L'eau : bassin et port, jets, roue du moulin ; des roseaux au bord de la rivière seulement, pas dans le port */
async function lesEaux(ile, H) { const [x, z] = L.jardin, ev = new EauVive(); eauBassin(ev, x, H(x, z), z); jets(ile.groupe, JETS(x, H(x, z), z)); await respire(); await eauRoue(ev, new THREE.Matrix4().makeTranslation(L.moulin[0], H(...L.moulin), L.moulin[1])); ile.groupe.add(ev.maillage()); await respire(); berges(Object.assign(Object.create(ile), { lacs: [], rivieres: [ile.rivieres[0]] })); }
function fumees(ile, F) { for (const [x, y, z] of F) fumee(ile.groupe, x, y, z, { taille: .38, monte: 1.7, n: 12, opacite: .1, couleur: '#efe2dc', vent: -1.7 }); }
/* Ce que les plantes et l'herbe doivent laisser libre */
async function reservations(ile) {
  const R = (x, z, r) => ile.reserver(x, z, r), T = (a, b, c, d, r) => { for (let x = a + r * .8; x < b; x += r * 1.2) for (let z = c + r * .8; z < d; z += r * 1.2) R(x, z, r); };
  T(-11.8, .7, -13.5, -3.4, 1.1); T(-11.5, .4, .6, 11.3, .8); T(1.7, 7.7, -3.9, .4, .7); R(4.7, -9, 3.5); R(7, -4.8, 1.2); R(14.4, -6.75, 5.6); T(9.4, 19.6, -9, -3, 1); R(-16.35, -4.6, 1.9); R(-19.1, -2.6, 2.1); R(-16.6, -2.4, 1); T(-19.9, -16.5, 3.6, 6.2, .6); R(-16.35, 6.15, 1.25); R(-14.4, 7.9, 1.7);
  R(5, 6.7, 2.2); R(5, 9.3, 1.9); R(11.7, 4.5, 2.2); R(11, 9.2, 2.2); T(14.7, 19.5, 1.6, 7, .6); R(15.6, 8.75, 1.85); R(8.35, 6.15, 1.2); T(1.8, 7.7, 10.7, 13, .5); T(-10.9, -7.8, 11.4, 12.4, .4); T(-7.6, -3.4, 11.3, 12.5, .4); R(.55, 12, .7); R(5.75, 13.8, .7); R(4.25, 14, .6); await respire(); for (const x of [1.2, 1.8, 2.5, 3.2]) R(x, 13.85, .3); T(7.2, 11.6, 11.3, 13, .5);
}
/* Haies basses, vases et lanternes au bord des allées */
async function bordures(k, H) {
  await respire(); for (const s of [-1, 1]) k.dans(-5.5 + s * 3.75, H(-5.5 + s * 3.75, -4), -4, 0, 1, () => { k.boite('lisse', C.blond, .5, .62, .5, 0, -.1, 0); k.boite('lisse', C.clair, .62, .08, .62, 0, .5, 0); vase(k, 0, .58, 0, 1.15, { fleur: '#ff5f7a' }); });
  await respire(); for (const [x, z] of [[-10.4, -.2], [-7.4, -3.4], [-3.6, -3.4], [1.3, -1.5], [8.2, .9], [12.4, -1.9], [15.6, -3.2], [-12, .1], [-16.6, .1], [3.3, 3.9], [9.2, 3.2], [13.9, .8], [8, 9.9], [13.4, 7.7]]) k.dans(x, H(x, z), z, 0, 1, () => { k.cyl('bois', C.boisF, .04, .055, 1.15, 7, 0, -.1, 0); k.boite('metal', C.or, .1, .03, .1, 0, 1.04, 0); k.boite('lumineux', '#ffd98a', .13, .17, .13, 0, 1.07, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('metal', C.nuit, .018, .19, .018, a * .07, 1.06, b * .07); k.cone('metal', C.nuit, .13, .12, 4, 0, 1.24, 0, { ry: Math.PI / 4 }); });
}
async function plantations(ile) {
  await respire(); const p = L => L.map(([x, z, s = 1]) => ({ x, z, s })).filter(q => ile.dedans(q.x, q.z) > .02), T = p([[-12.5, -4.2, .95], [-12.4, -2.1, .85], [1.6, -5.3, .9], [1.5, -8.2, 1], [1.3, -11, 1.05], [8.7, -9.2, 1.1], [9.4, -11, 1.15], [11.6, -11.6, 1], [9, -6.8, .9], [17.8, -10.4, .85], [-12.6, -7.5, 1.1], [-12.7, -10.6, 1.1], [-17.3, -8.4, 1], [-19.2, -6.2, .95], [1.7, 8.4, .8], [1.4, 10.3, .8], [8.3, 11.3, .75], [13.3, 11.2, .75], [20.6, -1.2, .7]]), Y = p([[-20.3, -.4, .8], [-20.9, 1.9, .7], [-12.4, 9.7, .85], [-12.2, 4.3, .7], [20.6, 2.6, .75], [19.9, 6.1, .75], [18.2, 8.1, .75], [-17.6, -10.2, .9], [7.7, -11.9, .9]]);
  await respire(); semer(ile, tilleul(0), T.filter((_, i) => i % 2)); await respire(); semer(ile, tilleul(2), T.filter((_, i) => i % 2 === 0)); semer(ile, modele('cypres', 0), Y); await respire(); [...T, ...Y].forEach(q => ile.reserver(q.x, q.z, .3));
  await respire(); tulipe().forEach((g, i) => semer(ile, g, i ? rangs() : rangs().map(({ c, ...q }) => q), { ombre: i > 0 }));
  const bande = (x, z) => lisse(.5, .62, fbm(x * .55 + 3, z * .55 + 8)); await respire(); fleurs(ile, { n: 420, couleurs: ['#ff6f86', '#ffd24a', '#ffffff', '#8f7bff'], zone: bande, graine: 4, s: [.55, .9] });
}
export default { id: 'epoque_moderne', nom: 'Époque moderne', couleur: '#ffb01f', async construire() {
  await respire(); const ile = await creerIle({ graine: 31, bosses: 0, palette: { herbe: '#4f8f3a', herbe2: '#8fae4a', foret: '#46562c', terre: '#94704a', roche: '#c09a86', roche2: '#6a5078', sable: '#f0d6a0', dalle: '#d2ae80', pave: '#cfae82', mousse: '#5f9440', cristal: '#ffce5a' }, relief, sol, rivieres: [{ pts: RIVIERE, largeur: 1.5, creux: .7 }, { pts: CHENAL, largeur: 2.5, creux: .8 }], lacs: [BASSIN] });
  await respire(); const k = new Kit(1), H = ile.hauteur, fum = [], sur = ([x, z, r = 0], f, s = 1) => k.dans(x, H(x, z), z, r, s, () => f(k, fum)), hc = H(-5.5, -7);
  await respire(); k.dans(L.palais[0], hc, L.palais[1], 0, 1, () => palais(k, fum));
  await respire(); k.dans(L.palais[0], hc, L.palais[1], 0, 1, () => grille(k));
  await respire(); k.dans(L.palais[0] + .9, hc + .04, L.palais[1] + 2, .5, .92, () => carrosse(k));
  sur(L.jardin, jardin);
  sur(L.imprimerie, atelier);
  await respire(); sur([L.imprimerie[0] + PRESSE.x, L.imprimerie[1] + PRESSE.z, PRESSE.ry], q => q.dans(0, PRESSE.y, 0, 0, 1, () => bati(q)), PRESSE.s);
  sur([8, -2.2, -1.2], sechoir);
  await respire(); sur(L.observatoire, q => terrasseSavant(q, 2.1));
  sur(L.observatoire, pavillon);
  sur(L.observatoire, lunette);
  sur(L.observatoire, instruments);
  await respire(); const P = quais(k, BASSIN), pg = P(2.92, 1.11);
  await vieDuQuai(k, P, H);
  await respire(); k.dans(L.phare[0], .32, L.phare[1], 0, 1, () => phare(k));
  await respire(); k.dans(pg[0], .32, pg[1], .12, 1, () => grue(k));
  sur(L.moulin, moulin);
  await source(k, H);
  await pont(k);
  sur(L.montgolfiere, estrade);
  sur(L.inventeur, loggia);
  sur(L.vis, socleVis);
  sur(L.aile, chevaletAile);
  await respire(); k.dans(-14.4, .1, 7.9, .06, 1, () => pontAutoportant(k, 2.75, .66));
  sur(L.theatre, theatre);
  sur(L.theatre, public_);
  sur(L.cartographe, cabinet);
  sur(L.encyclopedie, encyclopedie);
  sur(L.amerique, potager);
  sur(L.amerique, cultures);
  sur(L.labyrinthe, labyrinthe);
  sur(L.chaise, chaise);
  await planche(k, H);
  await troupeau(k, H);
  await belvedere(k, H);
  await repos(k, H);
  await quilles(k, H);
  piedFleuri(k, H);
  await bordures(k, H);
  ile.groupe.add(k.groupe());
  await respire(); const M = [presse(ile), sphere(ile), navire(ile)];
  barque(ile, P(1.55, .72));
  await respire(); M.push(levage(ile, pg, .12), meunerie(ile), captif(ile), machines(ile), globe(ile));
  surPont(ile);
  await reservations(ile);
  await plantations(ile);
  await gazon(ile, { n: 9000, h: .22 });
  await respire(); eaux(ile, { couleur: '#46c0dc', fond: '#146a96', berges: false });
  await lesEaux(ile, H);
  aura(ile, '#ffb01f');
  fumees(ile, fum);
  await respire(); lucioles(ile, { n: 40, couleur: '#ffe9a8', taille: .1 });
  M.push(debris(ile, { n: 12 }));
  return { ile, groupe: ile.groupe, maj(t) { for (const m of M) m(t); }, vues: { jardin: { cible: [-5.5, .4, 5.8], dist: 16, az: 0, el: 36 }, presse: { cible: [4.65, 1.9, -1.6], dist: 11.5, az: 0, el: 24 }, savant: { cible: [5.2, 4.3, -8.6], dist: 13, az: 42, el: 22 }, port: { cible: [14.4, 2.6, -6], dist: 18, az: -8, el: 24 }, palais: { cible: [-5.5, 4, -8], dist: 25, az: 10, el: 24 }, ballon: { cible: [-17.5, 2, -1], dist: 20, az: 8, el: 26 }, places: { cible: [10.5, .6, 6], dist: 19, az: 0, el: 30 }, promenade: { cible: [2.5, .3, 11.5], dist: 20, az: 0, el: 34 } } };
} };
