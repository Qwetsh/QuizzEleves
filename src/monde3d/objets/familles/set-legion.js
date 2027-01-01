/* SET Légionnaire : les quatre pièces (coiffe, armure, bottes, accessoire), voir objets/sets.js pour le format. */
import { legionGalea } from '../gabarits/legionGalea.js';
import { legionSegmentata } from '../gabarits/legionSegmentata.js';
import { legionCaliga } from '../gabarits/legionCaliga.js';
import { legionAquila } from '../gabarits/legionAquila.js';

export const GABARITS = { legionGalea, legionSegmentata, legionCaliga, legionAquila };
export const OBJETS = {
  setLegionHead: { place: 'head', gabarit: 'legionGalea', nom: 'Casque du centurion', vue: { az: 30, el: 10 }, reglages: {}, tete: { serre: true } },
  setLegionBody: { place: 'body', gabarit: 'legionSegmentata', nom: 'Lorica segmentata', vue: { az: 24, el: 10 }, reglages: {} },
  setLegionBoots: { place: 'boots', gabarit: 'legionCaliga', nom: 'Caligae de légion', vue: { az: 26, el: 14 }, pose: { ry: -1 }, reglages: { hauteur: .8, seconde: { x: .06, y: .205, z: -.37, rx: -1.45, ry: 1.2, rz: .08 } } },
  setLegionFeet: { place: 'feet', gabarit: 'legionAquila', nom: 'Aigle de la légion', vue: { az: 14, el: 6 }, reglages: {} },
};
export const PORTS = { legionGalea: { s: .76, y: .12, z: -.02, rx: -.1 }, legionAquila: { ou: 'poitrine', T: .36 } };
