/* SET Samouraï : les quatre pièces (coiffe, armure, bottes, accessoire), voir objets/sets.js pour le format. */
import { samouraiKabuto } from '../gabarits/samouraiKabuto.js';
import { samouraiArmure } from '../gabarits/samouraiArmure.js';
import { samouraiJambieres } from '../gabarits/samouraiJambieres.js';
import { samouraiEventail } from '../gabarits/samouraiEventail.js';

export const GABARITS = { samouraiKabuto, samouraiArmure, samouraiJambieres, samouraiEventail };
export const OBJETS = {
  setSamouraiHead: { place: 'head', gabarit: 'samouraiKabuto', nom: 'Kabuto du daimyo', vue: { az: 24, el: 8 }, reglages: {}, tete: { serre: true } },
  setSamouraiBody: { place: 'body', gabarit: 'samouraiArmure', nom: 'Armure laquée', vue: { az: 24, el: 8 }, reglages: {} },
  setSamouraiBoots: { place: 'boots', gabarit: 'samouraiJambieres', nom: 'Jambières du ronin', vue: { az: 26, el: 16 }, pose: { ry: -.75 }, reglages: { hauteur: .86 } },
  setSamouraiFeet: { place: 'feet', gabarit: 'samouraiEventail', nom: 'Éventail de guerre', vue: { az: 12, el: 6 }, reglages: {} },
};
export const PORTS = { samouraiKabuto: { s: .76, y: .12, z: -.02, rx: -.08 }, samouraiEventail: { ou: 'ceinture', T: .46, r: { porte: true } } };
