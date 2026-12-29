/* ARCHITECTURE ET DESIGN : le chantier permanent d'un architecte géant. Une tour où chaque étage a son époque, une maison qui se promène, une table à dessin où le plan, la coupe et la façade se répondent,
   une galerie de chaises géantes, un jardin où l'on essaie les structures. Le plan est dans architecture_design/plan.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { Kit, ici, sansOmbre } from './architecture_design/base.js';
import { TOUR, GRUE, GALERIE, MAISON, FOSSE, ROBINET, ARC, OGIVE, PONT, COUPOLE, PORTEAFAUX, TABLE, ENVERS, MEUBLE, ESCALIER, PENCHEE, BRIQUES, COLLINE, COCHONS, MAQUETTE, ARBRE, IGLOO, CHAMPIGNON, RUBAN, TAUPE, RUISSEAU, CHEMINS, PLATS, relief, sol } from './architecture_design/plan.js';
import * as T from './architecture_design/tour.js';
import { mat, fleche } from './architecture_design/grue.js';
import * as M from './architecture_design/maison.js';
import * as CH from './architecture_design/chaises.js';
import * as S from './architecture_design/structures.js';
import * as B from './architecture_design/table.js';
import * as Q from './architecture_design/maquette.js';
import * as C from './architecture_design/cochons.js';
import * as R from './architecture_design/erreurs.js';
import * as H from './architecture_design/cabanes.js';
import * as V from './architecture_design/vie.js';
import { respire } from '../socle/respire.js';
export default { id: 'architecture_design', nom: 'Architecture et design', couleur: '#ff8fa8', async construire() {
  await respire(); const ile = await creerIle({ graine: 91, bosses: 0, amplitude: 2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#7ca457', herbe2: '#b7bf68', foret: '#5a7a42', terre: '#c08a6a', roche: '#c79d95', roche2: '#6c5a7c', sable: '#ecd3b0', dalle: '#dcbcb0', pave: '#d9b9a6', mousse: '#8aa858', cristal: '#ff9ab4' }, rivieres: [{ pts: RUISSEAU, largeur: 1.5, creux: .5 }] });
  await respire(); const G = ile.groupe, k = new Kit(29); k.eclat = 1.3; await respire(); const fins = sansOmbre(k), vifs = [], pose = r => { G.add(r.groupe); vifs.push(r.maj); };
  await respire(); await reserves(ile);
  /* --- la tour de tous les styles --- */
  await respire(); ici(k, TOUR, q => T.etage(q, 0, T.cabane));
  await respire(); ici(k, TOUR, q => T.etage(q, 1, T.temple));
  await respire(); ici(k, TOUR, q => T.etage(q, 2, T.roman));
  await respire(); ici(k, TOUR, q => T.etage(q, 3, T.gothique));
  await respire(); ici(k, TOUR, q => T.etage(q, 4, T.renaissance));
  await respire(); ici(k, TOUR, q => T.etage(q, 5, T.baroque));
  await respire(); ici(k, TOUR, q => T.etage(q, 6, T.nouveau));
  await respire(); ici(k, TOUR, q => T.etage(q, 7, T.deco));
  await respire(); ici(k, TOUR, q => T.etage(q, 8, T.moderne));
  await respire(); ici(k, TOUR, q => T.etage(q, 9, T.contemporain));
  await respire(); ici(k, TOUR, q => T.etage(q, 10, T.serre));
  await respire(); ici(k, TOUR, T.mat_);
  await respire(); ici(k, TOUR, T.voisins);
  await respire(); ici(k, TOUR, T.file);
  await respire(); ici(k, TOUR, q => pose(T.ascenseur(q)));
  await respire(); ici(k, GRUE, mat);
  await respire(); ici(k, GRUE, q => pose(fleche(q)));
  /* --- la maison qui se promène --- */
  await respire(); ici(k, MAISON, q => pose(M.maison(q)));
  await respire(); ici(k, MAISON, q => pose(M.facteur(q)));
  await respire(); ici(k, FOSSE, M.fosse);
  /* --- la galerie des chaises --- */
  await respire(); ici(k, GALERIE, CH.trone);
  await respire(); ici(k, GALERIE, CH.ecolierSocle);
  await respire(); ici(k, GALERIE, q => pose(CH.ecolier(q)));
  await respire(); ici(k, GALERIE, q => pose(CH.bascule(q)));
  await respire(); ici(k, GALERIE, CH.echarpe);
  await respire(); ici(k, GALERIE, CH.transat);
  await respire(); ici(k, GALERIE, q => pose(CH.gigote(q)));
  await respire(); ici(k, GALERIE, CH.rocaille);
  await respire(); ici(k, GALERIE, q => pose(CH.ressort(q)));
  await respire(); ici(k, GALERIE, CH.ruban);
  await respire(); ici(k, GALERIE, CH.clous);
  await respire(); ici(k, GALERIE, q => pose(CH.zzz(q)));
  await respire(); ici(k, GALERIE, CH.gonflable);
  /* --- le jardin des structures --- */
  await respire(); ici(k, ROBINET, S.robinet);
  await respire(); ici(k, ROBINET, q => pose(S.jet(q)));
  await respire(); ici(k, ARC, S.arc);
  await respire(); ici(k, OGIVE, S.ogive);
  await respire(); ici(k, PONT, S.pont);
  await respire(); ici(k, PONT, q => pose(S.piano(q)));
  await respire(); ici(k, COUPOLE, S.coupole);
  await respire(); ici(k, PORTEAFAUX, S.appui);
  await respire(); ici(k, PORTEAFAUX, q => pose(S.bascule(q)));
  /* --- la table de l'architecte --- */
  await respire(); ici(k, TABLE, B.plateau);
  await respire(); ici(k, TABLE, B.facade);
  await respire(); ici(k, TABLE, B.coupe);
  await respire(); ici(k, TABLE, B.plan);
  await respire(); ici(k, TABLE, B.rappels);
  await respire(); ici(k, TABLE, B.tache);
  await respire(); ici(k, TABLE, B.modele);
  await respire(); ici(k, TABLE, B.outils);
  await respire(); ici(k, TABLE, q => pose(B.compas(q)));
  await respire(); ici(k, TABLE, q => pose(B.crayon(q)));
  /* --- la maquette et le chat --- */
  await respire(); ici(k, MAQUETTE, Q.table);
  await respire(); ici(k, MAQUETTE, Q.ville);
  await respire(); ici(k, MAQUETTE, q => pose(Q.chat(q)));
  await respire(); ici(k, MAQUETTE, q => pose(Q.avions(q)));
  await respire(); ici(k, MAQUETTE, Q.maquettistes);
  /* --- les trois cochons --- */
  await respire(); ici(k, COCHONS, C.paille);
  await respire(); ici(k, COCHONS, C.bois);
  await respire(); ici(k, COCHONS, C.brique);
  await respire(); ici(k, COCHONS, q => pose(C.loup(q)));
  await respire(); ici(k, COCHONS, q => pose(C.souffle(q)));
  /* --- les erreurs de plan --- */
  await respire(); ici(k, ENVERS, R.envers);
  await respire(); ici(k, ENVERS, q => pose(R.facteurEnvers(q)));
  await respire(); ici(k, MEUBLE, R.meuble);
  await respire(); ici(k, ESCALIER, R.escalier);
  await respire(); ici(k, ESCALIER, q => pose(R.marcheurs(q)));
  await respire(); ici(k, PENCHEE, R.socleTour);
  await respire(); ici(k, PENCHEE, q => pose(R.penchee(q)));
  await respire(); ici(k, BRIQUES, R.cadre);
  await respire(); ici(k, BRIQUES, q => pose(R.briques(q)));
  /* --- habiter partout --- */
  await respire(); ici(k, COLLINE, H.colline);
  await respire(); ici(k, COLLINE, q => pose(H.etoiles(q)));
  await respire(); ici(k, IGLOO, H.igloo);
  await respire(); ici(k, IGLOO, q => pose(H.helice(q)));
  await respire(); ici(k, ARBRE, H.arbre);
  await respire(); ici(k, ARBRE, H.villa);
  await respire(); ici(k, CHAMPIGNON, H.champignon);
  await respire(); ici(k, CHAMPIGNON, q => pose(H.escargot(q)));
  await respire(); ici(k, CHAMPIGNON, H.locataires);
  /* --- le parc et les gens --- */
  const h = ile.hauteur;
  await respire(); V.topiaires(k, h);
  await respire(); V.jardinier(k, h);
  await respire(); V.buissons(k, h);
  await respire(); V.lampes(k, h, zRoute);
  await respire(); V.materiaux(k, h);
  await respire(); ici(k, RUBAN, V.appartement);
  await respire(); ici(k, TAUPE, V.taupe);
  await respire(); V.flaneurs(k, h);
  await respire(); ici(k, [-10.1, -3.7, h(-10.1, -3.7), .5], q => pose(V.betonniere(q)));
  await respire(); ici(k, [3.7, 4.9, h(3.7, 4.9), .12], q => pose(V.vitriers(q)));
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await respire(); V.arbres(ile);
  await respire(); fleurs(ile, { n: 260, couleurs: ['#ffffff', '#ff9ab4', '#ffd24a', '#7cc6ee'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 36, s: [.1, .32], graine: 7 });
  await gazon(ile, { n: 9000, h: .26 });
  await respire(); eaux(ile, { couleur: '#3fb0dc', fond: '#1a5a96', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const VUES = {
  tour: { cible: [-12.4, 5.6, -6], dist: 26.5, az: 6, el: 14 }, sommet: { cible: [-12.6, 9.6, -6.2], dist: 9.5, az: 8, el: 12 }, chaises: { cible: [1, 1.9, -8], dist: 14.5, az: 0, el: 16 },
  promenade: { cible: [13.3, 2.2, -7], dist: 14.5, az: -8, el: 10 }, plan: { cible: [10.3, .7, 6.6], dist: 11.5, az: 0, el: 42 }, chat: { cible: [2.6, 1.3, 9], dist: 7.6, az: 6, el: 19 }, pont: { cible: [-4.4, 1.0, 6.4], dist: 8.2, az: 0, el: 20 },
  structures: { cible: [-11, .9, 9], dist: 13.5, az: 16, el: 22 }, cochons: { cible: [-15.2, 1, 7], dist: 7.6, az: -4, el: 18 }, escalier: { cible: [6, 1, -1.7], dist: 8, az: 16, el: 30 }, envers: { cible: [-4.6, 1.2, -4.4], dist: 9, az: 4, el: 14 }, ruban: { cible: [-1.1, .6, 11.6], dist: 5.6, az: 6, el: 26 },
  cabane: { cible: [17.2, 1.4, 6.6], dist: 10, az: -8, el: 18 }
};
/* Axe de la route */
const zRoute = x => 2.3 * Math.sin(x / 22 * 2 * Math.PI) * (1 - .55 * Math.abs(x / 22) ** 4);
/* Rien ne pousse sur les bâtiments, les places ni les chemins */
async function reserves(ile) {
  await respire(); for (const [L, r] of [[TOUR, 4.6], [GRUE, 1.3], [ENVERS, 1.8], [MEUBLE, 2.2], [ESCALIER, 2.4], [MAISON, 3], [FOSSE, 1.8], [PENCHEE, 1.7], [BRIQUES, 1.9], [COLLINE, 2.1], [ROBINET, 1.2], [ARC, 2.1], [OGIVE, 1.5], [COUPOLE, 1.7], [MAQUETTE, 2.9], [ARBRE, 1.7], [IGLOO, 2], [CHAMPIGNON, 1.3], [TAUPE, 1.5]]) ile.reserver(L[0], L[1], r);
  await respire(); for (const [x, z, r] of [[-17.2, 7, 1.5], [-15.3, 6.3, 1.7], [-13.2, 7, 1.6], [-7.2, 6.5, .9], [-1.5, 6.5, .9], [-9.7, 9.2, 1], [-11.9, 11, 1], [10.2, -7.2, 2], [16.4, -7.2, 1.6], [16.4, 8.7, 1.2], [11, 11.2, 1.2], [-13, -2.6, 2.2], [-2.1, 11.6, 1.2], [-.1, 11.6, 1.2]]) ile.reserver(x, z, r);
  await respire(); for (let x = -5; x < 7.6; x += 1.4) for (const z of [-9, -7.4, -5.8]) ile.reserver(x, z, 1.3); await respire(); for (let x = 6.4; x < 14.6; x += 1.2) for (const z of [4.4, 6, 7.6, 9.4]) ile.reserver(x, z, 1.05);
  await respire(); for (const { p, l } of CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5 + .1);
}
