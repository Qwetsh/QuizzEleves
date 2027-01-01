/* SET Pharaon : les quatre pièces (coiffe, armure, bottes, accessoire), voir objets/sets.js pour le format.
   Palette et motifs communs (gabarits/pharaonOutils.js) : raies d'or et de lapis du némès, rangs d'émaux de l'ousekh (lapis, turquoise, cornaline), disque solaire et cobra. */
import { pharaonNemes } from '../gabarits/pharaonNemes.js';
import { pharaonCorselet } from '../gabarits/pharaonCorselet.js';
import { pharaonSandale } from '../gabarits/pharaonSandale.js';
import { pharaonScarabee } from '../gabarits/pharaonScarabee.js';

export const GABARITS = { pharaonNemes, pharaonCorselet, pharaonSandale, pharaonScarabee };
export const OBJETS = {
  setPharaonHead: { place: 'head', gabarit: 'pharaonNemes', nom: 'Némès royal', vue: { az: 20, el: 5 }, tete: { cache: true }, reglages: {} },
  setPharaonBody: { place: 'body', gabarit: 'pharaonCorselet', nom: 'Corselet du pharaon', vue: { az: 20, el: 8 }, reglages: {} },
  setPharaonBoots: { place: 'boots', gabarit: 'pharaonSandale', nom: 'Sandales de la Vallée des Rois', vue: { az: 30, el: 24 }, pose: { ry: -1 }, reglages: { hauteur: .7 } }, // hauteur : celle que bottes.js compare au genou
  setPharaonFeet: { place: 'feet', gabarit: 'pharaonScarabee', nom: 'Scarabée sacré', vue: { az: 12, el: 6 }, reglages: {} },
};
export const PORTS = {
  pharaonNemes: { s: .76, y: .12, z: -.02, rx: -.06 },
  pharaonScarabee: { ou: 'cou', T: .46, r: { chaine: false } },
};
