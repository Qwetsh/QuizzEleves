/* FAMILLE TRÉSORS (consommables) : bourses et coffre, marchandise et artéfact du destin, pièges.
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. Les gabarits de la famille sont déclarés dans GABARITS. */
import { sacArgent } from '../gabarits/sacArgent.js';
import { coffre } from '../gabarits/coffre.js';
import { caisse } from '../gabarits/caisse.js';
import { artefactDestin } from '../gabarits/artefactDestin.js';
import { chaussetrappe } from '../gabarits/chaussetrappe.js';
import { piege } from '../gabarits/piege.js';

export const GABARITS = { sacArgent, coffre, caisse, artefactDestin, chaussetrappe, piege };

export const OBJETS = {
  // BOURSES : petite bourse de jute presque vide → gros sac de velours qui déborde
  peBourseC: { gabarit: 'sacArgent', nom: 'Sac avec un peu d\'argent', vue: { az: 18, el: 16 },
    reglages: { toile: '#6e4e2a', toileNom: 'tissu', corde: '#3e2412', hauteur: .4, largeur: .2, col: .045, evase: .09, plis: 8, fronce: .12, pointent: 2, pieces: 3,
      sol: [[.17, .15, 0, .4, 0], [.235, .05, .05, 1.2, -.04], [-.155, .17, 1.3, -.4, 0, .037]] } },
  peBourseR: { gabarit: 'sacArgent', nom: 'Sac rempli d\'argent', vue: { az: 18, el: 20 },
    reglages: { toile: '#1c2f6a', toileNom: 'veloursFin', corde: '#c3ccd8', cordeNom: 'argent', embout: '#eef2f6', hauteur: .5, largeur: .28, col: .065, evase: .2, plis: 11, fronce: .14,
      ouvert: true, tas: 90, butte: .8, cordons: .6, pieces: 6, ecusson: { metal: '#c3ccd8', clair: '#eef2f6', gemme: '#c4162c', y: .2 } } },
  peBourseL: { gabarit: 'coffre', nom: 'Coffre d\'une grande aide', vue: { az: 24, el: 22 },   // coffre cerclé d'or, couvercle ouvert sur une butte de pièces et de gemmes
    reglages: {} },

  // PARIS : caisse de marchandise branlante et dé → artéfact d'or au dé de gemme
  peParieurR: { gabarit: 'caisse', nom: 'Marchandise instable', vue: { az: 30, el: 20 }, pose: { rz: -.13 },   // caisse de planches mal fermée, coins d'acier, étiquette « fragile », un dé dessus
    reglages: {} },
  peParieurL: { gabarit: 'artefactDestin', nom: 'Artéfact du destin', vue: { az: 20, el: 14 },   // dé de gemme violette dressé sur la pointe, griffes et pied d'or, anneau qui gravite
    reglages: {} },

  // PIÈGES : chausse-trappes de fer → piège à mâchoires d'acier appâté d'une pièce → piège d'or à cadran d'horloge et sablier
  pePiegeC: { gabarit: 'chaussetrappe', nom: 'Caltrop', vue: { az: 20, el: 24 },   // trois chausse-trappes de fer forgé, pointes rouillées
    reglages: {} },
  pePiegeR: { gabarit: 'piege', nom: 'Piège puissant', vue: { az: 14, el: 58 },   // mâchoires d'acier, dents dressées, une pièce en appât sur la palette
    reglages: { chaine: 0, ressort: .1, gemme: '#c4162c', clair: '#eef2f6' } },
  pePiegeL: { gabarit: 'piege', nom: 'Piège temporel', vue: { az: 14, el: 52 },   // mâchoires d'or à filet lumineux, palette en cadran d'horloge, sablier au bout de la chaîne
    reglages: { metal: '#e0ae48', metalNom: 'or', plat: '#ecc062', platNom: 'bronze', sombre: '#b07a28', dents: '#f2d27a', clair: '#f6dc8a', appat: 'horloge', lueur: '#2fd0e0', gemme: '#2fd0e0', fin: 'sablier', chaine: 4, ressort: .1 } },
};
