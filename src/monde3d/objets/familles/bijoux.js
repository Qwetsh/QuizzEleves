/* FAMILLE BIJOUX : amulettes, médaillons, talismans, colliers, médailles, anneaux.
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. Les gabarits de la famille sont déclarés dans GABARITS. */
import { amulette } from '../gabarits/amulette.js';
import { anneau } from '../gabarits/anneau.js';
import { medaille } from '../gabarits/medaille.js';
import { talisman } from '../gabarits/talisman.js';
import { medaillon } from '../gabarits/medaillon.js';
import { broche } from '../gabarits/broche.js';
import { collier } from '../gabarits/collier.js';
import { SETS3D } from '../palettes.js';

export const GABARITS = { amulette, anneau, medaille, talisman, medaillon, broche, collier };
const { duelliste: DU, marchand: MA, nature: NA, sage: SA, explorateur: EX } = SETS3D;

const vueAnneau = { az: 34, el: 26 }, poseAnneau = { rx: .72 };

export const OBJETS = {
  amuletteMiroir: { gabarit: 'amulette', nom: 'Amulette du miroir', vue: { az: 14, el: 6 },
    reglages: { coeur: 'miroir', couleur: '#d2e1f6', gemmes: '#33b8c9' } },

  // ---- anneaux : série du hasard (trèfle), anneau maudit, anneau du parieur ----
  peHasardC: { gabarit: 'anneau', nom: 'Bague porte-bonheur', vue: vueAnneau, pose: poseAnneau,
    reglages: { metal: 'bronze', couleur: '#b8703f', clair: '#dca070', chaton: 'chevaliere', r: .13, epaule: 1.35, grave: '#2e1a0e' } },
  peHasardR: { gabarit: 'anneau', nom: 'Anneau chanceux', vue: vueAnneau, pose: poseAnneau,
    reglages: { metal: 'argent', couleur: '#c9d2dc', clair: '#eef3f8', chaton: 'trefle', r: .155, pierre: '#0a8a30' } },
  peHasardL: { gabarit: 'anneau', nom: 'Anneau du Destin', vue: vueAnneau, pose: poseAnneau,
    reglages: { metal: 'or', couleur: '#d9a84e', clair: '#f6d68a', chaton: 'gemme', r: .16, pierre: '#04682c', epaule: 1.7, cotes: '#d8fff0', runes: '#5dffa0' } },
  peMauditeC: { gabarit: 'anneau', nom: 'Anneau terni', vue: vueAnneau, pose: poseAnneau,
    reglages: { metal: 'orTerni', couleur: '#4a4048', clair: '#6e6268', chaton: 'gemme', r: .13, pierre: '#3a1a5c', griffes: 4, felure: '#8a4cff', patine: .5 } },
  tgParieur: { gabarit: 'anneau', nom: 'Anneau du parieur', vue: vueAnneau, pose: poseAnneau,
    reglages: { metal: 'argent', couleur: '#bfc8d2', clair: '#e8eef4', chaton: 'de', r: .2, de: '#d01830', points: '#fff8ee' } },

  // ---- médailles sur ruban : série du mérite (bronze, argent, or) et médaille antique d'Histoire ----
  peMedailleC: { gabarit: 'medaille', nom: 'Ruban de mérite', vue: { az: 18, el: 8 },
    reglages: { metal: 'bronze', couleur: '#a8683a', clair: '#d29a62', R: .19, large: .26, haut: .44, ruban: [['#5e1414', .12], ['#a3262a', .76], ['#5e1414', .12]], embleme: 'etoile' } },
  peMedailleR: { gabarit: 'medaille', nom: "Médaille d'argent", vue: { az: 18, el: 8 },
    reglages: { metal: 'argent', couleur: '#c4ccd6', clair: '#eef2f7', R: .24, large: .3, haut: .4, ruban: [['#a3262a', .3], ['#f2ece0', .13], ['#2a4f9a', .14], ['#f2ece0', .13], ['#a3262a', .3]], laurier: true, embleme: 'etoile', pierre: '#2f6fe0' } },
  peMedailleL: { gabarit: 'medaille', nom: 'Trophée du Champion', vue: { az: 16, el: 8 },
    reglages: { metal: 'or', couleur: '#dca94a', clair: '#f8dc8c', R: .28, large: .36, haut: .38, ruban: [['#e0b04a', .08], ['#9c1424', .22], ['#e0b04a', .06], ['#9c1424', .28], ['#e0b04a', .06], ['#9c1424', .22], ['#e0b04a', .08]],
      agrafe: 'riche', gemmesAgrafe: ['#c4162c', '#2f6fe0', '#c4162c'], rayons: 16, laurier: true, embleme: 'etoile', etoile: '#c81e2e', etoileMat: 'email', pierre: '#fff4d0', lueur: '#fff1c0' } },
  ocHistoire: { gabarit: 'medaille', nom: "Médaille d'Histoire", vue: { az: 18, el: 8 },
    reglages: { metal: 'or', couleur: '#c99a48', clair: '#f0cf84', fond: '#6e4a22', R: .27, large: .28, haut: .4, ruban: [['#d8a640', .1], ['#24563a', .8], ['#d8a640', .1]], antique: true, grenetis: true, embleme: 'profil', feuilles: '#9db04a', agrafe: 'simple' } },
  // ---- talismans à emblème ----
  amuletteTreve: { gabarit: 'talisman', nom: 'Amulette de trêve', vue: { az: 10, el: 6 },
    reglages: { embleme: 'colombe', fond: '#1d4fae', pierre: '#7fd6ff', feuilles: '#7aa83a', lueur: '#fff4c8' } },
  peComebackL: { gabarit: 'talisman', nom: 'Amulette du Phénix', vue: { az: 8, el: 8 },
    reglages: { embleme: 'phenix', couleur: '#e2ac44', clair: '#fbdc86', pierre: '#ff6a10', lueur: '#ffb040' } },
  eperonsDuel: { gabarit: 'talisman', nom: 'Talisman du dragon', vue: { az: 12, el: 8 },
    reglages: { embleme: 'dragon', metal: 'argent', couleur: '#c3cbd5', clair: '#eef2f7', sombre: '#8d96a2', pierre: '#c8102a', attache: 'cordon', lien: '#5c1216', noeud: '#5c1216', noeudMat: 'tissu' } },
  talismanGardien: { gabarit: 'talisman', nom: 'Talisman du gardien', vue: { az: 10, el: 6 },
    reglages: { embleme: 'oeil', metal: 'argent', couleur: '#c3cbd5', clair: '#eef2f7', paupiere: '#8a94a2', fond: '#1e3566', pierre: '#2a7ae0' } },
  setSageFeet: { gabarit: 'talisman', nom: 'Amulette de sagesse', vue: { az: 10, el: 6 },
    reglages: { embleme: 'chouette', couleur: SA.or, clair: SA.clair, blanc: SA.etoffe, pierre: SA.gemme, echelle: .74 } },
  setDuelFeet: { gabarit: 'talisman', nom: 'Médaillon du duelliste', vue: { az: 10, el: 6 },
    reglages: { embleme: 'epees', couleur: DU.or, clair: '#f0cf80', sombre: DU.sombre, fond: DU.violet, pierre: '#8a2cf0', poignee: '#3a1f50', lueur: DU.violetClair, attache: 'cordon', lien: DU.violet, lienMat: 'velours', noeud: DU.or } },
  tgConsolation: { gabarit: 'talisman', nom: 'Talisman du perdant', vue: { az: 10, el: 6 },
    reglages: { embleme: 'coeur', metal: 'argent', couleur: '#c3cbd5', clair: '#eef2f7', fond: '#c8262e', attache: 'cordon', lien: '#6b4124', lienMat: 'cuir', noeud: '#6b4124', noeudMat: 'cuir' } },
  setMarchandFeet: { gabarit: 'talisman', nom: 'Médaillon de marchand', vue: { az: 10, el: 6 },
    reglages: { embleme: 'piece', couleur: MA.or, clair: MA.clair, fond: MA.bordeaux, pierre: MA.gemme, attache: 'cordon', lien: MA.bordeaux, noeud: MA.or } },
  setNatureFeet: { gabarit: 'talisman', nom: 'Médaillon sylvestre', vue: { az: 10, el: 6 },
    reglages: { embleme: 'sylvestre', couleur: NA.or, clair: '#ead08a', bois: NA.bois, pierre: '#1f9a34', feuille: '#3d7424', feuilleClair: NA.feuille, fleur: NA.fleur, coeurFleur: NA.coeurFleur, attache: 'cordon', lien: '#55762e', lienMat: 'cuir', noeud: NA.bois, noeudMat: 'bois' } },
  // ---- médaillons à boîtier, broche, collier ----
  setExploFeet: { gabarit: 'medaillon', nom: 'Médaillon de boussole', vue: { az: 12, el: 8 },
    reglages: { type: 'boussole', couleur: EX.laiton, clair: EX.clair, cadran: '#1e4886', rose: EX.clair, pierre: EX.gemme, lien: EX.cuir, noeud: EX.laiton } },
  grappinVoyageur: { gabarit: 'medaillon', nom: 'Médaillon de mémoire', vue: { az: 16, el: 8 },
    reglages: { type: 'souvenir', metal: 'argent', couleur: '#c3cbd5', clair: '#eef2f7', pierre: '#3f7ae0', attache: 'chaine' } },
  ocAnglais: { gabarit: 'broche', nom: 'Rose des Tudor', vue: { az: 18, el: 14 },
    reglages: { exterieur: '#b81a28', interieur: '#f6f0e8', sepales: '#2f7a2c' } },
  nouvelObjet: { gabarit: 'collier', nom: 'Collier du parieur', vue: { az: 8, el: 10 },
    reglages: { hauteur: .58, breloques: [
      { type: 'jeton', u: -.085, taille: .2, couleur: '#2f4f8a', rz: .45 }, { type: 'jeton', u: .085, taille: .2, couleur: '#3e6e3c', rz: -.45 },
      { type: 'de', u: -.17, taille: .14, couleur: '#2a2420', points: '#f4ecd8', faces: [2, 4, 1], ry: .3, rz: .35 }, { type: 'de', u: .17, taille: .14, couleur: '#e9ddc2', points: '#24140a', faces: [3, 1, 6], ry: .8, rz: -.35 },
      { type: 'de', u: 0, taille: .22, couleur: '#b5302a', points: '#f4ecd8' },
      { type: 'perle', u: -.04, taille: .07 }, { type: 'perle', u: .04, taille: .07 }, { type: 'perle', u: -.128, taille: .065 }, { type: 'perle', u: .128, taille: .065 } ] } },
};
