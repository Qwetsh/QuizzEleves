/* OBJETS EN 3D : clé d'objet du jeu → gabarit et réglages, rangés par famille (familles/*.js). fabriquer(cle) rend le groupe three,
   prêt pour la vitrine (icône) ou un porteur. vue : angle de la photo (az : tour autour de l'objet, el : hauteur, en degrés). */
import { assembler } from './assembler.js';
import * as bottes from './familles/bottes.js';
import * as casques from './familles/coiffes-casques.js';
import * as couronnes from './familles/coiffes-couronnes.js';
import * as armures from './familles/armures.js';
import * as bijoux from './familles/bijoux.js';
import * as objets from './familles/objets.js';
import { FAMILLES_SETS } from './sets.js';

export const { GABARITS, OBJETS3D, fabriquer } = assembler({ bottes, 'coiffes-casques': casques, 'coiffes-couronnes': couronnes, armures, bijoux, objets, ...FAMILLES_SETS });
