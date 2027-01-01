/* SET SHÉRIF DU FAR WEST : les quatre pièces (coiffe, armure, bottes, accessoire), voir objets/sets.js pour le format.
   Palette commune (gabarits/sherifOutils.js) : toile sable, cuir cognac, feutre brun, argent patiné, foulard rouge brique.
   Motif commun : l'étoile à cinq branches et les conchos d'argent festonnés, le cuir piqué de fil clair. */
import { sherifStetson } from '../gabarits/sherifStetson.js';
import { sherifCachePoussiere } from '../gabarits/sherifCachePoussiere.js';
import { sherifSantiag } from '../gabarits/sherifSantiag.js';
import { sherifEtoile } from '../gabarits/sherifEtoile.js';

export const GABARITS = { sherifStetson, sherifCachePoussiere, sherifSantiag, sherifEtoile };
export const OBJETS = {
  setSherifHead: { place: 'head', gabarit: 'sherifStetson', nom: 'Stetson du shérif', vue: { az: 26, el: 19 }, pose: { rz: .07 }, tete: { serre: true }, reglages: {} },
  setSherifBody: { place: 'body', gabarit: 'sherifCachePoussiere', nom: 'Cache-poussière', vue: { az: 17, el: 8 }, reglages: {} },
  setSherifBoots: { place: 'boots', gabarit: 'sherifSantiag', nom: 'Santiags à éperons', vue: { az: 26, el: 12 }, pose: { ry: -1.15 }, reglages: {} },
  setSherifFeet: { place: 'feet', gabarit: 'sherifEtoile', nom: 'Étoile de shérif', vue: { az: 16, el: 8 }, reglages: {} },
};
export const PORTS = {
  sherifStetson: { s: .76, y: .14, z: -.02, rx: -.12 },
  sherifEtoile: { ou: 'poitrine', T: .3 },
};
