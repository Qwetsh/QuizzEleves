/* SET Cosmonaute : les quatre pièces (coiffe, armure, bottes, accessoire), voir objets/sets.js pour le format. */
import { cosmonauteCasque } from '../gabarits/cosmonauteCasque.js';
import { cosmonauteCombinaison } from '../gabarits/cosmonauteCombinaison.js';
import { cosmonauteBottes } from '../gabarits/cosmonauteBottes.js';
import { cosmonauteRoche } from '../gabarits/cosmonauteRoche.js';

export const GABARITS = { cosmonauteCasque, cosmonauteCombinaison, cosmonauteBottes, cosmonauteRoche };
export const OBJETS = {
  setCosmoHead: { place: 'head', gabarit: 'cosmonauteCasque', nom: 'Casque lunaire', vue: { az: 28, el: 10 }, tete: { cache: true }, reglages: {} },
  setCosmoBody: { place: 'body', gabarit: 'cosmonauteCombinaison', nom: 'Combinaison de sortie', vue: { az: 24, el: 10 }, reglages: {} },
  setCosmoBoots: { place: 'boots', gabarit: 'cosmonauteBottes', nom: 'Bottes lunaires', vue: { az: 26, el: 14 }, pose: { ry: -1 }, reglages: { hauteur: .78 } },
  setCosmoFeet: { place: 'feet', gabarit: 'cosmonauteRoche', nom: 'Roche de Lune', vue: { az: 20, el: 14 }, pose: { rz: -.1 }, reglages: {} },
};
export const PORTS = { cosmonauteCasque: { s: .84, y: .13, z: .07, rx: -.02 }, cosmonauteRoche: { ou: 'ceinture', T: .36 } };
