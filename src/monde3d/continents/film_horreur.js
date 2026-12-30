/* CONTINENT « FILMS D'HORREUR » : la nuit des films qui font peur, vue des deux côtés de la caméra. On frissonne, puis on voit le truc.
   Le plan est dans film_horreur/plan.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux, lucioles, fumee, etincelles } from '../socle/index.js';
import { Kit, Souffle, Lueurs, ici, lanterne, citrouille, camera, machineFumee, projecteur, technicien, malle, chat, C } from './film_horreur/communs.js';
import { MANOIR, LUNE, MOTEL, MAISON, HOTEL, LABY, TOUR, RUE, LAC, BOUEE, PONTON, CABANE, CABANE2, FEU, TOMBES, CHAMP, VAISSEAU, PAUSE, PUITS, BALLON, ETAL, COULOIR, EXUTOIRE, CHEMINS, PLATS, relief, sol, depuis } from './film_horreur/plan.js';
import * as manoir from './film_horreur/manoir.js';
import { mat, lune, chauvesSouris, HAUT } from './film_horreur/lune.js';
import * as hotel from './film_horreur/hotel.js';
import { haies, promeneur } from './film_horreur/labyrinthe.js';
import * as motel from './film_horreur/motel.js';
import * as lac from './film_horreur/lac.js';
import * as cim from './film_horreur/cimetiere.js';
import * as sav from './film_horreur/savant.js';
import * as vais from './film_horreur/vaisseau.js';
import * as champ from './film_horreur/champ.js';
import * as cou from './film_horreur/coulisses.js';
import * as ico from './film_horreur/icones.js';
import * as couloir from './film_horreur/couloir.js';
import { arbres, buissons, arbreVisage, regards } from './film_horreur/flore.js';
import { respire } from '../socle/respire.js';
export default { id: 'film_horreur', nom: "Films d'horreur", couleur: '#8b5cf6', async construire() {
  await respire(); const ile = await creerIle({ graine: 67, bosses: 0, profondeur: 11.5, plats: PLATS, relief, sol, lacs: [LAC], rivieres: [{ pts: EXUTOIRE, largeur: 1.9, creux: .6 }], palette: { herbe: '#2f7886', herbe2: '#58a2a4', foret: '#40467e', terre: '#6d5688', roche: '#9a92bd', roche2: '#5a4a90', sable: '#a79cc4', neige: '#dde7fd', dalle: '#9f98c6', pave: '#a59cc4', mousse: '#3f8a8f', cristal: '#a98bff' } });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(23), S = new Souffle(), L = new Lueurs(), M = []; k.eclat = 1.35;
  await reserves(ile);
  /* --- le manoir et sa lune --- */
  ici(k, MANOIR, manoir.corps);
  ici(k, MANOIR, manoir.grandeTour);
  ici(k, MANOIR, manoir.tourCarree);
  ici(k, MANOIR, manoir.pignon);
  ici(k, MANOIR, manoir.veranda);
  await respire(); ici(k, MANOIR, q => manoir.usure(q, (x, z) => { const [a, b] = depuis(MANOIR, x, z); return H(a, b) - MANOIR[2]; }));
  await respire(); ici(k, MANOIR, q => M.push(manoir.balancelle(q), manoir.silhouette(q)));
  ici(k, LUNE, mat);
  k.dans(LUNE[0], HAUT, LUNE[1], 0, 1, lune);
  await respire(); L.halo(LUNE[0], HAUT, LUNE[1] - 1, 4.6, '#ffe9b0', .8, .6);
  await montee(k, H);
  /* --- le motel et la maison de la colline --- */
  ici(k, MOTEL, motel.motel);
  await respire(); ici(k, MOTEL, q => { motel.bain(q, S); M.push(motel.ombre(q)); });
  await respire(); k.dans(-11.6, H(-11.6, -2.2), -2.2, .1, .92, () => motel.enseigne(k, L));
  ici(k, MAISON, motel.maison);
  await respire(); ici(k, MAISON, q => M.push(motel.bascule(q)));
  await respire(); motel.escalier(k, [[-12.6, H(-12.6, -4.9), -4.9], [-13.0, .85, -6.0], [-13.9, MAISON[2] + .02, -6.75]]);
  await respire(); motel.fils(k, [[-20.4, -1.8, 2.9], [-15.3, -.2, 2.9], [-13.35, -.45, 2.9]], H);
  /* --- le grand hôtel, la neige et le labyrinthe --- */
  ici(k, HOTEL, hotel.hotel);
  ici(k, HOTEL, q => hotel.terrasse(q, S));
  await respire(); k.dans(5.35, H(5.35, -6.0), -6.0, 1.0, .95, () => hotel.canon(k)); await respire(); k.dans(CHENILLE[0], H(...CHENILLE), CHENILLE[1], -2.5, .9, () => hotel.chenillette(k));
  await respire(); ici(k, COULOIR, q => { couloir.decor(q); M.push(couloir.cycliste(q)); }, 1.2);
  await respire(); ici(k, LABY, q => M.push(promeneur(q, haies(q))));
  /* --- la tour du savant, la rue au réverbère --- */
  ici(k, TOUR, sav.tour);
  ici(k, TOUR, q => sav.bobines(q, L));
  await respire(); ici(k, TOUR, q => { sav.paillasse(q); sav.machine(q); sav.savant(q); });
  await respire(); ici(k, TOUR, q => q.dans(0, .26, -.35, 0, 1, sav.creature));
  ici(k, TOUR, q => M.push(sav.roue(q)));
  ici(k, RUE, cou.facade);
  await respire(); ici(k, RUE, q => { cou.reverbereBrume(q, L, -.85, 1.15); cou.voyageur(q, -.35, 1.3, PI0 - .3); });
  await respire(); k.dans(LIT[0], H(...LIT), LIT[1], -.15, .92, () => M.push(cou.lit(k)));
  /* --- le lac et la colonie --- */
  await lacAuPonton(k, L, M, H);
  /* --- le cimetière aux fantômes --- */
  cimetiere(k, M, H);
  /* --- le maïs, le vaisseau, les petits lieux --- */
  await respire(); k.dans(CHAMP[0], 0, CHAMP[1], 0, 1, () => champ.paille(k, (u, v) => H(CHAMP[0] + u, CHAMP[1] + v)));
  await respire(); k.dans(CHAMP[0], H(CHAMP[0], CHAMP[1]), CHAMP[1], 0, 1, () => champ.epouvantail(k, S));
  await respire(); k.dans(12.6, H(12.6, 7.6), 7.6, -1.9, 1, () => { champ.ventilateur(k); M.push(champ.pales(k)); });
  await vaisseau(k, S, H);
  ici(k, PAUSE, q => cou.pause(q, S));
  await puitsEtTele(k, L, M, H);
  ici(k, BALLON, cou.egout);
  ici(k, BALLON, q => M.push(cou.ballon(q)));
  await respire(); ici(k, BALLON, q => ico.cire(q, -.5, 0, .62, 2.55, { s: .86 }));
  ici(k, ETAL, cou.etal);
  await respire(); cou.citrouillier(k, ile, [[-3.1, 12.5, 1], [6.9, 12.3, 1.1], [8.9, 12.0, .8], [14.6, 9.6, .9]]);
  await respire(); k.dans(CHAUDRON[0], H(...CHAUDRON) - .02, CHAUDRON[1], 0, 1, () => cou.chaudron(k));
  await allees(k, ile, L);
  await respire(); k.dans(ARBRE[0], H(...ARBRE), ARBRE[1], .25, 1.15, () => arbreVisage(k));
  await regards(k, ile, YEUX);
  await tournage(k, ile, M, H);
  await lumieres(L, H);
  /* --- ce qui bouge, puis tout ce qui ne bouge pas --- */
  for (const m of M) G.add(m.groupe);
  await respire(); const vol = chauvesSouris(G, [-3.0, 10.6, -9.9]);
  G.add(k.groupe(), S.maille(), L.maille());
  await fumees(G, H);
  /* --- végétation --- */
  await arbres(ile);
  await respire(); champ.mais(ile, CHAMP, (u, v) => u < -1.7 && Math.abs(v + .35) < .42);
  await buissons(ile);
  await respire(); fleurs(ile, { n: 260, couleurs: ['#e9e2ff', '#b48cff', '#ff9ad0', '#8fe6e0'], graine: 6, s: [.55, .95] });
  await respire(); cailloux(ile, { n: 40, s: [.1, .32], graine: 7 });
  await gazon(ile, { n: 10500, h: .3 });
  await respire(); eaux(ile, { couleur: '#3f8fb8', fond: '#2a3f86', ecume: '#e6f0ff' });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  await respire(); lucioles(ile, { n: 44, couleur: '#c8ff8a', taille: .11, haut: 2.6 });
  return { ile, groupe: G, maj(t) { d(t); vol(t); for (const m of M) m.maj(t); }, vues: { manoir: { cible: [-5.4, 5.4, -8], dist: 23, az: 8, el: 15 }, hotel: { cible: [11.5, 2, -7], dist: 20, az: -8, el: 30 }, lac: { cible: [-11, .6, 6.2], dist: 15, az: 8, el: 30 }, cimetiere: { cible: [.7, .8, 7.8], dist: 12.5, az: -10, el: 28 }, motel: { cible: [-14.6, 2.2, -4.6], dist: 17, az: 12, el: 18 } } };
} };
const PI0 = Math.PI;
/* L'allée du manoir : elle grimpe en courbe entre deux rangs de citrouilles */
async function montee(k, H) {
  await respire(); const [ax, az] = depuis(MANOIR, .1, 3.7), P = [[-2.75, H(-2.75, -3.9), -3.95], [-3.7, .95, -4.55], [-5.0, 1.62, -4.95], [ax, MANOIR[2] - .02, az]]; motel.escalier(k, P);
  await respire(); [[-2.0, -3.6, .27, 0, .1], [-3.3, -3.55, .22, 1, .2], [-3.25, -5.25, .24, 2, .4], [-4.3, -5.65, .2, 0, .3], [-4.6, -4.1, .19, 1, 0], [-7.7, -5.5, .26, 1, .1], [-8.4, -5.8, .2, 2, .2]].forEach(([x, z, r, v, ry]) => citrouille(k, x, H(x, z) - .03, z, r, ry, { v }));
}
async function lacAuPonton(k, L, M, H) {
  await respire(); k.dans(PONTON[0], 0, PONTON[1], 0, 1, () => lac.ponton(k)); await respire(); k.dans(BOUEE[0], 0, BOUEE[1], 0, 1, () => { lac.rail(k, 2.35, 1.0); M.push(lac.aileron(k)); });
  await respire(); k.dans(BOUEE[0] + 2.35, .23, BOUEE[1] + 1.0 - .12, 0, .8, () => { lac.treuil(k); M.push(lac.manivelle(k)); }); await respire(); technicien(k, BOUEE[0] + 2.8, .24, BOUEE[1] + .85, -1.5, { p: 2, d: 'pousse', g: 'pousse' });
  camera(k, -9.2, .23, 5.35, -1.25, .85); await respire(); technicien(k, -8.8, .24, 5.3, -1.35, { p: 0, ch: 1, d: 'pousse', g: 'photo', chapeau: '#c22a42' });
  await respire(); ici(k, CABANE, q => lac.cabane(q, '#c22a42')); await respire(); ici(k, CABANE2, q => lac.cabane(q, '#3f8f8c', '#7a4a6a')); await respire(); k.dans(FEU[0], H(...FEU), FEU[1], 0, 1, () => lac.feu(k)); await respire(); k.dans(-14.9, H(-14.9, 4.0), 4.0, .5, .95, () => lac.vigie(k)); await respire(); k.dans(-7.3, H(-7.3, 9.7), 9.7, .25, 1, () => lac.ratelier(k));
  await respire(); M.push(ico.sortDuLac(k, JASON[0], JASON[1], -.45, 1.7)); for (const r of [.34, .5]) k.tore('lisse', '#eafaff', r, .012, JASON[0], -.105, JASON[1], { rx: Math.PI / 2, n: 20 });
  await respire(); k.dans(-8.0, -.12, 7.3, .5, 1, () => lac.canoe(k, '#c22a42')); await respire(); k.dans(-13.4, -.12, 7.7, -.7, 1, () => lac.canoe(k, '#5fae7a')); await respire(); machineFumee(k, -6.6, H(-6.6, 3.7), 3.7, -2.6, 1.1);
}
function cimetiere(k, M, H) {
  const h = (x, z) => H(TOMBES[0] + x, TOMBES[1] + z); k.dans(TOMBES[0], 0, TOMBES[1], 0, 1, () => { cim.enclos(k, h); cim.tombes(k, h); cim.coulisse(k, h); const p = cim.pecheur(k, h); M.push(...cim.fantomes(k), cim.drap(k, p)); });
  k.dans(TOMBES[0] + .15, H(TOMBES[0], TOMBES[1]), TOMBES[1] - .45, .06, .95, () => cim.crypte(k));
}
async function vaisseau(k, S, H) {
  await respire(); k.pousse(VAISSEAU[0], .62, VAISSEAU[1], .1, 1, .26, -.13); vais.coque(k); k.tire(); await respire(); ici(k, [VAISSEAU[0], VAISSEAU[1], VAISSEAU[2], .1], vais.etais); const x = VAISSEAU[0] + .75, z = VAISSEAU[1] + 2.35; await respire(); k.dans(x, H(x, z), z, .1, 1, () => { vais.oeufs(k); vais.tentacule(k, S); }); ici(k, VAISSEAU, vais.equipe); await respire(); k.dans(VAISSEAU[0], 0, VAISSEAU[1], 0, 1, () => vais.sillon(k, (a, b) => H(VAISSEAU[0] + a, VAISSEAU[1] + b)));
}
async function puitsEtTele(k, L, M, H) {
  await respire(); ici(k, [PUITS[0] - .75, PUITS[1] - .3, PUITS[2], .1], q => { cou.puits(q); M.push(ico.filleDuPuits(q, 0, .6, .1, .15, 1.4)); }); await respire(); ici(k, [PUITS[0] + 1.05, PUITS[1] - .15, PUITS[2], -.12], q => cou.televiseur(q, L)); await respire(); k.tube('lisse', C.noir, [[PUITS[0] + .7, .5, PUITS[1] - .5], [PUITS[0] + .4, .18, PUITS[1] - .75], [PUITS[0] + .1, .2, PUITS[1] - .5], [PUITS[0] - .1, .74, PUITS[1] - .35], [PUITS[0] - .4, .74, PUITS[1] - .3], [PUITS[0] - .6, .4, PUITS[1] - .3]], .025, 24, 5); await respire(); ici(k, [PUITS[0] + .85, PUITS[1] + 1.05, PUITS[2], PI0 - .25], q => { cou.fauteuil(q); }); await respire(); chat(k, PUITS[0] + .85, PUITS[2] + .47, PUITS[1] + 1.0, PI0 - .1, .8);
}
/* Lanternes et citrouilles le long de la route, là où rien ne gêne */
async function allees(k, ile, L) {
  await respire(); for (const [t, s] of [[.06, 1], [.17, -1], [.3, 1], [.4, 1], [.545, -1], [.66, 1], [.75, 1], [.87, 1], [.95, -1]]) { await respire(); const p = ile.route.point(t), q = ile.route.tangente(t), x = p.x - q.z * s * 1.5, z = p.z + q.x * s * 1.5; if (ile.occupe(x, z, .1)) continue; ile.reserver(x, z, .35); const y = ile.hauteur(x, z); k.boite('bois', C.bois2, .09, 1.35, .09, x, y - .1, z, 0, 0, .05); k.boite('bois', C.bois2, .5, .06, .06, x + .14, y + 1.14, z, 0, 0, .05); lanterne(k, x + .34, y + .68, z, .9, C.jaune, 1.9); citrouille(k, x - .28, y - .02, z + .12, .16, .2, { v: (t * 100 | 0) % 3 }); L.sol(ile.hauteur, x + .3, z, 1.7, '#ffb050', .55); }
}
/* L'envers du décor : la caméra sur son rail devant le cimetière, le réalisateur, les malles */
async function tournage(k, ile, M, H) {
  await respire(); const [x, z] = [1.0, 12.35], y = Math.max(H(x - 1.8, z), H(x, z), H(x + 1.8, z)) - .01; await respire(); k.dans(x, y, z, .03, 1, () => { cou.travelling(k); M.push(cou.chariot(k)); });
  await respire(); k.dans(3.9, H(3.9, 12.0), 12.0, -2.7, 1, () => cou.realisateur(k)); await respire(); malle(k, 4.7, H(4.7, 11.6), 11.6, .6, .36, .42, .3, '#5a4a9c'); await respire(); malle(k, -1.9, H(-1.9, 12.2), 12.2, .55, .3, .4, -.2, '#c22a42');
  await respire(); for (const [a, b, v, s, r] of SOUCHES) k.dans(a, H(a, b) - .02, b, r, 1, () => cou.souche(k, v, s)); await respire(); k.dans(MATERIEL[0], H(...MATERIEL), MATERIEL[1], .05, 1, () => cou.materiel(k)); await respire(); for (const [a, b, r, v, ry] of BORD) if (ile.dedans(a, b) > .02) citrouille(k, a, H(a, b) - .03, b, r, ry, { v }); await respire(); k.dans(SCULPTURE[0], H(...SCULPTURE), SCULPTURE[1], 0, 1, () => cou.sculpture(k));
  await respire(); await projecteur(k, -9.2, H(-9.2, -4.4), -4.4, [-7, 5, -7.4], { h: 1.5, c: '#d8e2ff' }); await respire(); technicien(k, -9.7, H(-9.7, -4.2), -4.2, 2.6, { p: 5, ch: 0, d: 'leve' });
}
/* Taches de lumière au sol et faisceaux */
async function lumieres(L, H) {
  await respire(); for (const [x, z, r, c, f] of [[-6.2, -4.6, 3, '#ffb050', .5], [TOMBES[0], TOMBES[1] + 1.4, 2, '#a9f23a', .5], [VAISSEAU[0] + .8, VAISSEAU[1] + 2.4, 2.2, '#5affc8', .8], [FEU[0], FEU[1], 2.2, '#ff9a3c', .8], [RUE[0] + .3, RUE[1] + 1.3, 1.8, '#ffe6a0', .6], [HOTEL[0], HOTEL[1] + 3.2, 3.4, '#ffb050', .45], [MOTEL[0] + .4, MOTEL[1] + 1.4, 3, '#ff9ad0', .45], [TOUR[0], TOUR[1] + 2.4, 2, '#a9f23a', .5], [ARBRE[0], ARBRE[1] + .6, 1.6, '#ff9a3c', .7], [CHAUDRON[0], CHAUDRON[1] + .1, 1.2, '#a9f23a', .8], [PUITS[0] + 1, PUITS[1] + .7, 1.3, '#cfd8ff', .5], [...depuis(MOTEL, -2.1, 1.5), 1.5, '#bff5e6', .55], [BALLON[0], BALLON[1] + .2, 1.5, '#ff9a8a', .4]]) L.sol(H, x, z, r, c, f);
  await respire(); const [a, b] = depuis(RUE, .56, .4), [c, d] = depuis(RUE, -.35, 1.6); await respire(); L.faisceau([a, RUE[2] + 2.25, b], [c, RUE[2] + .1, d], .3, .85, '#fff0b8', .55);
}
/* Le vieil arbre, et les paires d'yeux dans les buissons : [x, z, taille, couleur] */
const JASON = [-14.35, 6.45], LIT = [19.9, -3.95], CHENILLE = [17.0, -7.2], SOUCHES = [[-5.6, 12.85, 0, 1, .3], [-4.75, 13.05, 1, .95, .0], [-6.35, 12.5, 2, .9, .5]], MATERIEL = [3.2, 13.25], SCULPTURE = [11.3, 11.3], BORD = [[-3.5, 13.35, .2, 0, -.2], [-3.0, 13.5, .14, 2, .3], [-2.3, 13.3, .17, 1, .1], [.55, 13.45, .2, 2, .2], [1.0, 13.6, .13, 0, -.3], [6.1, 13.0, .19, 1, .2], [6.6, 13.1, .13, 0, -.1], [7.9, 12.75, .21, 2, -.2]], CHAUDRON = [-.7, 13.05], ARBRE = [-.9, -6.3], YEUX = [[-19.9, 2.4, .9, '#ffd23a'], [-3.2, 3.3, .8, '#a9f23a'], [3.6, -5.6, .75, '#ffd23a'], [13.0, 3.3, .9, '#ffd23a'], [19.4, 5.2, .85, '#a9f23a'], [-12.4, 11.0, .85, '#a9f23a'], [5.2, 12.9, .75, '#ffd23a'], [-8.9, 2.0, .75, '#ffd23a'], [16.0, 8.6, .85, '#a9f23a']];
async function fumees(G, H) {
  await respire(); for (const p of manoir.FUMEE) { await respire(); const [x, z] = depuis(MANOIR, p[0], p[2]); fumee(G, x, MANOIR[2] + p[1], z, { couleur: '#b7a8e0', taille: .8, monte: 1.8, n: 7, opacite: .2 }); }
  await respire(); for (const p of hotel.FUMEE_HOTEL) { await respire(); const [x, z] = depuis(HOTEL, p[0], p[2]); fumee(G, x, HOTEL[2] + p[1], z, { couleur: '#e6e8ff', taille: .7, monte: 1.6, n: 6, opacite: .22 }); }
  await respire(); for (const [x, z, t, n, c] of [[-6.9, 3.9, 1.5, 7, '#cfc4f2'], [-12.4, 5.2, 1.9, 7, '#cfc4f2'], [TOMBES[0] + cim.TROU[0], TOMBES[1] + cim.TROU[1], 1.4, 8, '#d6c8f6'], [TOMBES[0] - 2.2, TOMBES[1] + .6, 1.6, 6, '#d6c8f6'], [RUE[0] - 1.3, RUE[1] + .8, 1.2, 6, '#d8d0f0'], [RUE[0] + 1.0, RUE[1] + .9, 1.1, 5, '#d8d0f0']]) fumee(G, x, H(x, z) + .1, z, { couleur: c, taille: t, monte: .4, n, opacite: .26, vent: .9 });
  await respire(); etincelles(G, 10.6, 7.4, -7.2, { n: 90, couleur: '#aab4d8', taille: .13, monte: -6.6, rayon: 5.2 }); await respire(); etincelles(G, FEU[0], H(...FEU) + .3, FEU[1], { n: 10, couleur: '#ff9a3c', taille: .08, monte: 1.4, rayon: .2 }); await respire(); etincelles(G, CHAUDRON[0], H(...CHAUDRON) + .6, CHAUDRON[1], { n: 9, couleur: '#a9f23a', taille: .12, monte: .8, rayon: .2 });
}
/* Rien ne pousse sur les bâtiments, les chemins ni les places */
async function reserves(ile) {
  await respire(); for (const [x, z, r] of [[MANOIR[0] - 1.5, MANOIR[1], 2.8], [MANOIR[0] + 1.5, MANOIR[1], 2.8], [MANOIR[0], -5.8, 1.3], [LUNE[0], LUNE[1], 1.1], [MAISON[0], MAISON[1], 1.9], [MOTEL[0] - 1.8, MOTEL[1] + .5, 2.2], [MOTEL[0] + 1.5, MOTEL[1] + .5, 2.2], [MOTEL[0], MOTEL[1] + 1.8, 2.2], [-11.6, -2.2, 1], [-12.8, -5.4, .8], [-13.4, -6.4, .8], [HOTEL[0] - 3, HOTEL[1] + .6, 2.6], [HOTEL[0], HOTEL[1] + .6, 2.6], [HOTEL[0] + 3, HOTEL[1] + .6, 2.6], [HOTEL[0], HOTEL[1] + 3, 1.2], [LABY[0] - 2.2, LABY[1], 2.4], [LABY[0], LABY[1], 2.4], [LABY[0] + 2.2, LABY[1], 2.4], [5.35, -6, .9], [TOUR[0], TOUR[1], 2.7], [RUE[0], RUE[1], 1.6], [RUE[0] - .5, RUE[1] + 1.2, 1], [CABANE[0], CABANE[1], 1.3], [CABANE2[0], CABANE2[1], 1.2], [FEU[0], FEU[1], 1.5], [-14.9, 4, .6], [-7.3, 9.7, .9], [-6.6, 3.7, .6], [CHAMP[0], CHAMP[1], 2.9], [VAISSEAU[0], VAISSEAU[1], 3], [VAISSEAU[0] + .8, VAISSEAU[1] + 2.6, 1.3], [PAUSE[0] - 1, PAUSE[1], 1.5], [PAUSE[0] + 1.2, PAUSE[1], 1.5], [PUITS[0] - .8, PUITS[1] - .3, 1], [PUITS[0] + 1, PUITS[1] + .2, 1.1], [BALLON[0], BALLON[1] - .2, 1.3], [BALLON[0] - .6, BALLON[1] + .6, .5], [CHENILLE[0], CHENILLE[1], 1], [LIT[0], LIT[1], .6], [COULOIR[0], COULOIR[1] - 1.4, 1.7], [COULOIR[0], COULOIR[1], 1.7], [COULOIR[0], COULOIR[1] + 1.4, 1.6], [COULOIR[0], COULOIR[1] - 2.9, 1.1], [12.6, 7.6, .6], [ARBRE[0], ARBRE[1], .9], [CHAUDRON[0], CHAUDRON[1], .8], ...SOUCHES.map(([x, z]) => [x, z, .55]), [MATERIEL[0] - 1.2, MATERIEL[1], .7], [MATERIEL[0] + .3, MATERIEL[1], .9], [MATERIEL[0] + 1.4, MATERIEL[1], .4], [SCULPTURE[0], SCULPTURE[1], .8], [SCULPTURE[0] - 1, SCULPTURE[1] + .3, .4], [SCULPTURE[0] + .9, SCULPTURE[1], .4], [0, 12.3, .9], [1.8, 12.3, .9], [3.9, 12, .8], [-9.2, -4.4, .8], [-3.1, 12.5, .9], [6.9, 12.3, 1], [8.9, 12.1, .7], [14.6, 9.6, .8], ...YEUX.map(([x, z]) => [x, z, .7]), [ETAL[0], ETAL[1], 1.7]]) ile.reserver(x, z, r);
  await respire(); for (let i = -3; i <= 3; i++) for (let j = -2.5; j <= 2.5; j += 1) if (Math.abs(i) > 2.6 || Math.abs(j) > 2) ile.reserver(TOMBES[0] + i * 1.12, TOMBES[1] + j * 1.15, .35); ile.reserver(TOMBES[0], TOMBES[1], 1.5);
  await respire(); for (const { p, l } of CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5 + .1);
}
