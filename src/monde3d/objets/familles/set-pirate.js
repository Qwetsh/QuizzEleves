/* SET Pirate : les quatre pièces (coiffe, armure, bottes, accessoire), voir objets/sets.js pour le format.
   Palette et motif communs (gabarits/pirateOutils.js) : noir usé, bleu nuit, bordeaux, or terni, laiton, rouge du bandana ; le crâne aux tibias croisés. */
import { pirateTricorne } from '../gabarits/pirateTricorne.js';
import { pirateRedingote } from '../gabarits/pirateRedingote.js';
import { pirateBottes } from '../gabarits/pirateBottes.js';
import { pirateLongueVue } from '../gabarits/pirateLongueVue.js';

export const GABARITS = { pirateTricorne, pirateRedingote, pirateBottes, pirateLongueVue };
export const OBJETS = {
  setPirateHead: { place: 'head', gabarit: 'pirateTricorne', nom: 'Tricorne du capitaine', vue: { az: 16, el: 7 }, tete: { serre: true }, reglages: {} },
  setPirateBody: { place: 'body', gabarit: 'pirateRedingote', nom: 'Redingote des sept mers', vue: { az: 22, el: 9 }, reglages: {} },
  setPirateBoots: { place: 'boots', gabarit: 'pirateBottes', nom: "Bottes d'abordage", vue: { az: 26, el: 13 }, pose: { ry: -.95 }, reglages: { hauteur: .88 } },
  setPirateFeet: { place: 'feet', gabarit: 'pirateLongueVue', nom: 'Longue-vue du corsaire', vue: { az: 8, el: 8 }, pose: { rx: .95, rz: -.72 }, reglages: { roulis: .34, medaillon: { a: -.72, rz: .9 } } },
};
export const PORTS = {
  pirateTricorne: { s: .76, y: .15, z: -.02, rx: -.12 },
  pirateLongueVue: { ou: 'ceinture', T: .42, r: { deploye: .3, medaillon: { a: 0, rz: 0 }, roulis: 0 } },
};
