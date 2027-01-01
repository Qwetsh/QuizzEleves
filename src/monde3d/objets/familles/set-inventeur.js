/* SET Inventeur à vapeur : les quatre pièces (coiffe, armure, bottes, accessoire), voir objets/sets.js pour le format.
   Motif commun : roue dentée à bras évidés, cadran d'émail ambré, laiton et cuivre, brocart et velours prune, cuir brun piqué (palette INV). */
import { inventeurChapeau } from '../gabarits/inventeurChapeau.js';
import { inventeurGilet } from '../gabarits/inventeurGilet.js';
import { inventeurBottes } from '../gabarits/inventeurBottes.js';
import { inventeurMontre } from '../gabarits/inventeurMontre.js';

export const GABARITS = { inventeurChapeau, inventeurGilet, inventeurBottes, inventeurMontre };
export const OBJETS = {
  setInventeurHead: { place: 'head', gabarit: 'inventeurChapeau', nom: 'Haut-de-forme à lunettes', vue: { az: 28, el: 12 }, reglages: {} },
  setInventeurBody: { place: 'body', gabarit: 'inventeurGilet', nom: 'Gilet à engrenages', vue: { az: 20, el: 8 }, reglages: {} },
  setInventeurBoots: { place: 'boots', gabarit: 'inventeurBottes', nom: 'Bottes à pistons', vue: { az: 26, el: 12 }, pose: { ry: -1.02 }, reglages: { hauteur: .88 } },
  setInventeurFeet: { place: 'feet', gabarit: 'inventeurMontre', nom: 'Montre à gousset détraquée', vue: { az: 14, el: 8 }, reglages: {} },
};
export const PORTS = {
  inventeurChapeau: { s: .76, y: .15, z: -.02, rx: -.1 },
  inventeurMontre: { ou: 'ceinture', T: .4, r: { chaine: false, ouverture: -1.9 } },
};
