/* PHOTOGRAPHIE ET ARTS VISUELS : un monde traversé par la lumière. Un reflex géant dont on visite l'intérieur (diaphragme, miroir, image renversée, petit oiseau), la colline du labo et ses cuvettes-piscines, un studio,
   une vieille photo sépia où l'on pose depuis des heures, des jouets d'optique qui marchent, un lac au monstre toujours flou, un prisme, une rue des illusions, trois manèges de l'exposition. Le plan est dans photographie_arts_visuels/plan.js, un fichier par lieu à côté. */
import { creerIle, eaux, aura, debris, gazon, fleurs, cailloux } from '../socle/index.js';
import { Kit, ici, sansOmbre } from './photographie_arts_visuels/base.js';
import { RATES, STUDIO, AFFUT, APPAREIL, CLASSE, LABO, NOCE, BACS, SEPIA_, JOUETS, CADRE, PRISME, RUE, TRIBARRE, PLAGE, DISPARU, AUTRUCHE, STATUE, MANEGES, LAC, RUISSEAU, CHEMINS, PLATS, relief, sol, zRoute } from './photographie_arts_visuels/plan.js';
import { socle, boitier, facade, courroie, chambreNoire, objectif, bagues, laveur, vitrier, molettes, prisme, coulisses, peintre, peintreFou, bobines, coureur, poseurs, mecanique, verre } from './photographie_arts_visuels/appareil.js';
import { cabine, catastrophe, rai, agrandisseur, cone, reglage, filMat, sechage, cuvette, revelateur, negatif, baigneurs, bouee, fige } from './photographie_arts_visuels/labo.js';
import { fond, suspensions, rouleaux, lumieres, famille, plateau, canard } from './photographie_arts_visuels/studio.js';
import { tiragePapier, decorPeint, pose as poseLongue, voileNoir, portique, passant } from './photographie_arts_visuels/sepia.js';
import { zootrope, tambour, praxinoscope, miroirs, folioscope, pages, potence, thaumatrope, curieux } from './photographie_arts_visuels/jouets.js';
import { collines, maisonEtArbre, flou, rive, mamie, grandCadre, directeur } from './photographie_arts_visuels/lac.js';
import { verrerie, source, lumiere, ecran, amateurs } from './photographie_arts_visuels/prisme.js';
import { mur, tunnel, fresque, peintres, etourdi, fauxTunnel, trottoir, gouffre, vertige, colonneAffiches, colleur, tribarre, admirateurs, OEIL } from './photographie_arts_visuels/rue.js';
import { socleManege, ouverture, vitesse, sensibilite, cellule, aiguille, regleurs } from './photographie_arts_visuels/maneges.js';
import { affut, vedettes, bancs, classe, maitresse, coureurDeClasse, photographeDeClasse, noce, salon, soclesStatue, statue, photoFamille, efface, selfie, autrucheDeux, plage, lunatiques, lune, poursuite, pilote, sacAuChat } from './photographie_arts_visuels/gags.js';
import { arbres, buissons, lampes, cartouche, pellicule, ampoules } from './photographie_arts_visuels/vie.js';
import { respire } from '../socle/respire.js';
export default { id: 'photographie_arts_visuels', nom: 'Photographie et arts visuels', couleur: '#ff7a9a', async construire() {
  await respire(); const ile = await creerIle({ graine: 41, bosses: 0, amplitude: -2.3, profondeur: 11.5, plats: PLATS, relief, sol, palette: { herbe: '#8f8f3e', herbe2: '#d9a84e', foret: '#5a5a34', terre: '#8a5f4c', roche: '#6a6274', roche2: '#332d42', sable: '#dcb98a', dalle: '#cdbfb6', pave: '#cbb6a2', mousse: '#8a8a3e', cristal: '#ff7a9a' }, rivieres: [{ pts: RUISSEAU, largeur: 1.1, creux: .45 }], lacs: [{ x: LAC[0], z: LAC[1], rx: 2.6, rz: 1.75, y: 0, creux: .8 }] });
  await respire(); const G = ile.groupe, H = ile.hauteur, k = new Kit(23); k.eclat = 1.35; await respire(); const fins = sansOmbre(k), vifs = [], pose = r => { G.add(r.groupe); vifs.push(r.maj); };
  await respire(); await reserves(ile);
  /* --- le grand appareil --- */
  await respire(); ici(k, APPAREIL, socle);
  await respire(); ici(k, APPAREIL, boitier);
  await respire(); ici(k, APPAREIL, facade);
  await respire(); ici(k, APPAREIL, courroie);
  await respire(); ici(k, APPAREIL, chambreNoire);
  await respire(); ici(k, APPAREIL, objectif);
  await respire(); ici(k, APPAREIL, bagues);
  await respire(); ici(k, APPAREIL, laveur);
  await respire(); ici(k, APPAREIL, molettes);
  await respire(); ici(k, APPAREIL, prisme);
  await respire(); ici(k, APPAREIL, coulisses);
  await respire(); ici(k, APPAREIL, peintre);
  await respire(); ici(k, APPAREIL, bobines);
  await respire(); ici(k, APPAREIL, poseurs);
  await respire(); ici(k, APPAREIL, q => { G.add(verre(q)); });
  await respire(); ici(k, APPAREIL, q => pose(vitrier(q)));
  await respire(); ici(k, APPAREIL, q => pose(peintreFou(q)));
  await respire(); ici(k, APPAREIL, q => pose(coureur(q)));
  await respire(); ici(k, APPAREIL, q => pose(mecanique(q)));
  /* --- la colline du labo --- */
  await respire(); ici(k, LABO, cabine);
  await respire(); ici(k, LABO, catastrophe);
  await respire(); ici(k, LABO, agrandisseur);
  await respire(); ici(k, LABO, reglage);
  await respire(); ici(k, LABO, filMat);
  await respire(); ici(k, LABO, q => { G.add(rai(q)); });
  await respire(); ici(k, LABO, q => { G.add(cone(q)); });
  await respire(); ici(k, LABO, q => pose(sechage(q)));
  await respire(); ici(k, BACS[0], q => cuvette(q, '#e0362e', '#ffe8b0'));
  await respire(); ici(k, BACS[1], q => cuvette(q, '#f3efe8', '#8fd8f0'));
  await respire(); ici(k, BACS[2], q => cuvette(q, '#4a5f9a', '#c8f0e0'));
  await respire(); ici(k, BACS[0], negatif);
  await respire(); ici(k, BACS[1], baigneurs);
  await respire(); ici(k, BACS[2], fige);
  await respire(); ici(k, BACS[0], q => pose(revelateur(q)));
  await respire(); ici(k, BACS[1], q => pose(bouee(q)));
  /* --- le studio --- */
  await respire(); ici(k, STUDIO, fond);
  await respire(); ici(k, STUDIO, suspensions);
  await respire(); ici(k, STUDIO, rouleaux);
  await respire(); ici(k, STUDIO, lumieres);
  await respire(); ici(k, STUDIO, famille);
  await respire(); ici(k, STUDIO, plateau);
  await respire(); ici(k, STUDIO, q => pose(canard(q)));
  /* --- la vieille photo --- */
  await respire(); ici(k, SEPIA_, tiragePapier);
  await respire(); ici(k, SEPIA_, decorPeint);
  await respire(); ici(k, SEPIA_, poseLongue);
  await respire(); ici(k, SEPIA_, voileNoir);
  await respire(); ici(k, SEPIA_, portique);
  await respire(); ici(k, SEPIA_, q => pose(passant(q)));
  /* --- les jouets d'optique --- */
  await respire(); ici(k, JOUETS, zootrope);
  await respire(); ici(k, JOUETS, praxinoscope);
  await respire(); ici(k, JOUETS, folioscope);
  await respire(); ici(k, JOUETS, potence);
  await respire(); ici(k, JOUETS, curieux);
  await respire(); ici(k, JOUETS, q => pose(tambour(q)));
  await respire(); ici(k, JOUETS, q => pose(miroirs(q)));
  await respire(); ici(k, JOUETS, q => pose(pages(q)));
  await respire(); ici(k, JOUETS, q => pose(thaumatrope(q)));
  /* --- le lac et les collines --- */
  await respire(); await collines(k, H);
  await respire(); await maisonEtArbre(k, H);
  await respire(); await rive(k, H);
  await respire(); await mamie(k, H);
  await respire(); ici(k, CADRE, grandCadre);
  await respire(); ici(k, CADRE, directeur);
  await respire(); ici(k, LAC, q => pose(flou(q)));
  /* --- le prisme --- */
  await respire(); ici(k, PRISME, verrerie, 1.2);
  await respire(); ici(k, PRISME, source, 1.2);
  await respire(); ici(k, PRISME, ecran, 1.2);
  await respire(); ici(k, PRISME, amateurs, 1.2);
  await respire(); ici(k, PRISME, q => { G.add(lumiere(q)); }, 1.2);
  /* --- la rue des illusions --- */
  await respire(); ici(k, RUE, mur);
  await respire(); ici(k, RUE, tunnel);
  await respire(); ici(k, RUE, fresque);
  await respire(); ici(k, RUE, peintres);
  await respire(); ici(k, CRAIE, trottoir);
  await respire(); ici(k, CRAIE, gouffre);
  await respire(); ici(k, CRAIE, vertige);
  await respire(); ici(k, KIOSQUE, colonneAffiches, .86);
  await respire(); ici(k, KIOSQUE, colleur);
  await respire(); ici(k, TRIBARRE, tribarre);
  await respire(); ici(k, TRIBARRE, admirateurs);
  await respire(); ici(k, RUE, q => pose(etourdi(q)));
  await respire(); ici(k, RUE, q => pose(fauxTunnel(q)));
  /* --- le triangle de l'exposition --- */
  await respire(); ici(k, MANEGES[0], q => socleManege(q, '#ff7a5a'));
  await respire(); ici(k, MANEGES[1], q => socleManege(q, '#3f9fd8'));
  await respire(); ici(k, MANEGES[2], q => socleManege(q, '#8ac04a'));
  await respire(); ici(k, MANEGES[0], q => pose(ouverture(q)));
  await respire(); ici(k, MANEGES[1], q => pose(vitesse(q)));
  await respire(); ici(k, MANEGES[2], q => pose(sensibilite(q)));
  await respire(); ici(k, CELLULE, cellule);
  await respire(); ici(k, CELLULE, regleurs);
  await respire(); ici(k, CELLULE, q => pose(aiguille(q)));
  /* --- les petites scènes --- */
  await respire(); ici(k, AFFUT, affut);
  await respire(); ici(k, AFFUT, vedettes);
  await respire(); ici(k, CLASSE, bancs, .78);
  await respire(); ici(k, CLASSE, q => classe(q, 0, 5), .78);
  await respire(); ici(k, CLASSE, q => classe(q, 5, 10), .78);
  await respire(); ici(k, CLASSE, maitresse, .78);
  await respire(); ici(k, CLASSE, photographeDeClasse, .78);
  await respire(); ici(k, CLASSE, q => pose(coureurDeClasse(q)), .78);
  await respire(); ici(k, NOCE, noce);
  await respire(); ici(k, RATES, salon);
  await respire(); ici(k, STATUE, soclesStatue);
  await respire(); ici(k, STATUE, q => pose(statue(q)));
  await respire(); ici(k, DISPARU, photoFamille);
  await respire(); ici(k, DISPARU, q => pose(efface(q)));
  await respire(); ici(k, AUTRUCHE, selfie);
  await respire(); ici(k, AUTRUCHE, q => pose(autrucheDeux(q)));
  await respire(); ici(k, PLAGE, plage);
  await respire(); ici(k, [17.2, -7.2, 1.7, 0], lunatiques);
  await respire(); ici(k, [18.6, -9.4, 7.6, 0], q => pose(lune(q)));
  await respire(); ici(k, [1.6, 12.2, .2, .08], sacAuChat);
  await respire(); ici(k, [8.35, -3.75, H(8.35, -3.75), 0], pilote);
  await respire(); pose(poursuite());
  await respire(); await lampes(k, H, zRoute);
  await respire(); await cartouche(k, H);
  await respire(); await pellicule(k, H);
  await respire(); await ampoules(k, H);
  await respire(); await buissons(k, H);
  await respire(); G.add(k.groupe(), fins.groupe({ ombre: false }));
  await respire(); arbres(ile);
  await respire(); fleurs(ile, { n: 280, couleurs: ['#ffffff', '#ff7a9a', '#ffd24a', '#b58aff'], graine: 6, s: [.5, .85] });
  await respire(); cailloux(ile, { n: 34, s: [.1, .34], graine: 7 });
  await gazon(ile, { n: 9000, h: .27 });
  await respire(); eaux(ile, { couleur: '#3f8fb8', fond: '#1c3a70', berges: false });
  aura(ile, this.couleur);
  const d = debris(ile, { n: 12 });
  return { ile, groupe: G, maj(t) { d(t); for (const f of vifs) f(t); }, vues: VUES };
} };
const CRAIE = [RUE[0], RUE[1] + 2.55, .16, 0], KIOSQUE = [1.25, 7.0, .18, .1], CELLULE = [14.2, 6.35, .2, 0];
const VUES = {
  appareil: { cible: [-1.2, 4.2, -5], dist: 19, az: 0, el: 14 }, coulisses: { cible: [2.7, 2.9, -5.6], dist: 9.5, az: 8, el: 10 }, studio: { cible: [-13.1, 1.6, -7.3], dist: 12, az: 0, el: 16 }, affut: { cible: [-8.0, .8, -3.7], dist: 7.5, az: 10, el: 22 },
  classe: { cible: [6.95, .85, -6.3], dist: 7, az: 3, el: 24 }, labo: { cible: [12.8, 3.9, -6], dist: 16, az: 0, el: 17 }, prisme: { cible: [4.8, .9, 3.4], dist: 9, az: 10, el: 34 }, sepia: { cible: [-15.6, .8, 4.4], dist: 9.5, az: 0, el: 26 },
  jouets: { cible: [-9.2, 1, 7.5], dist: 9.5, az: 0, el: 30 }, lac: { cible: [-2.6, 1, 8.2], dist: 11, az: 0, el: 14 }, rue: { cible: [4.3, .7, 9], dist: 9.5, az: 0, el: 33 }, triangle: { cible: [TRIBARRE[0], 1.62, TRIBARRE[1]], dist: OEIL.dist, az: 0, el: OEIL.el }, maneges: { cible: [14.2, 1, 6.9], dist: 11.5, az: 0, el: 24 }
};
/* Rien ne pousse sur les bâtiments, les places ni les chemins */
async function reserves(ile) {
  await respire(); for (const [x, z, r] of [[SEPIA_[0] - 1.4, SEPIA_[1], 1.9], [SEPIA_[0] + 1.4, SEPIA_[1], 1.9], [JOUETS[0], JOUETS[1], 3.1], [CADRE[0], CADRE[1], 1.7], [PRISME[0], PRISME[1], 1.6], [0, 3.7, .8], [5.8, 3.6, 1.2], [7.6, 4.2, 1.4], [8.8, 5, 1.2], [RUE[0], RUE[1], 2.3], [RUE[0] - 1, 10.2, 1.7], [RUE[0] + 1, 10.2, 1.7], [KIOSQUE[0], KIOSQUE[1] + .3, 1.2], [TRIBARRE[0], TRIBARRE[1], 1.3], [PLAGE[0], PLAGE[1], 1.5], [DISPARU[0], DISPARU[1], 1.5], [AUTRUCHE[0], AUTRUCHE[1], 1.1], [STATUE[0], STATUE[1], 1.0], [NOCE[0], NOCE[1], 1.7], [RATES[0], RATES[1], 1.9], [AFFUT[0], AFFUT[1], 1.9], [1.4, 12.2, 1.1], [2.4, 12.3, .8], [CELLULE[0], CELLULE[1], .8], [17.2, -7.2, 1.1], [-6.35, 9.35, .7], [-5.35, 8.75, .6], [.9, 9.2, 1.4], [-11.1, 11.25, .8]]) ile.reserver(x, z, r);
  await respire(); for (const m of MANEGES) ile.reserver(m[0], m[1], 1.6); await respire(); for (const b of BACS) ile.reserver(b[0], b[1], 1.7); await respire(); for (let x = -7.2; x < 5.6; x += 1.4) for (const z of [-8, -6.6, -5, -3.6]) ile.reserver(x, z, 1.1); await respire(); for (let x = -16; x < -9.8; x += 1.3) for (const z of [-9, -7.6, -6, -4.6]) ile.reserver(x, z, 1); await respire(); for (let x = 4.6; x < 9; x += 1.2) for (const z of [-8.4, -7.2, -6, -4.8]) ile.reserver(x, z, .9); await respire(); for (let x = 9; x < 17; x += 1.3) for (const z of [-9, -7.6, -6.2]) ile.reserver(x, z, 1); await respire(); for (let x = -10.4; x < -6; x += .8) ile.reserver(x, 12, .5);
  await respire(); for (const { p, l } of CHEMINS) for (const q of p) ile.reserver(q[0], q[1], l * .5 + .1);
}
