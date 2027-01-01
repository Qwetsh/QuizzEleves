/* SET VIKING : les quatre pièces du jarl (Scandinavie, Xe siècle), voir objets/sets.js pour le format.
   Motif commun : l'entrelacs de bronze sur fond noirci ; acier bleuté, fourrure gris-brun, cuir sombre, une touche de garance (palette VK dans gabarits/vikingOutils.js). */
import { vikingHeaume } from '../gabarits/vikingHeaume.js';
import { vikingBroigne } from '../gabarits/vikingBroigne.js';
import { vikingBottes } from '../gabarits/vikingBottes.js';
import { vikingMarteau } from '../gabarits/vikingMarteau.js';

export const GABARITS = { vikingHeaume, vikingBroigne, vikingBottes, vikingMarteau };
export const OBJETS = {
  setVikingHead: { place: 'head', gabarit: 'vikingHeaume', nom: 'Heaume du jarl', vue: { az: 26, el: 9 }, reglages: {}, tete: { cache: true } },
  setVikingBody: { place: 'body', gabarit: 'vikingBroigne', nom: 'Broigne du jarl', vue: { az: 22, el: 10 }, reglages: {} },
  setVikingBoots: { place: 'boots', gabarit: 'vikingBottes', nom: 'Bottes des fjords', vue: { az: 26, el: 14 }, pose: { ry: -1 }, reglages: { hauteur: .76 } },
  setVikingFeet: { place: 'feet', gabarit: 'vikingMarteau', nom: 'Pendentif Mjöllnir', vue: { az: 20, el: 8 }, reglages: { couleur: '#cdd5de' } },
};
export const PORTS = {
  vikingHeaume: { s: .76, y: .12, z: -.02, rx: -.08 },
  vikingMarteau: { ou: 'cou', T: .36, r: { attache: 'aucune' } },
};
