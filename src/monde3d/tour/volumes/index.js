/* Toutes les fabriques d'objets des fenêtres de tour, par genre (voir ../instants.js). */
import * as equipes from './equipes.js';
import * as hasards from './hasards.js';
import * as tresors from './tresors.js';
import * as enseignes from './enseignes.js';
import * as sortileges from './sortileges.js';
import * as incantation from './incantation.js';
import * as service from './service.js';
export const FABRIQUES = { ...equipes.default, ...hasards.default, ...tresors.default, ...enseignes.default, ...sortileges.default, ...incantation.default, ...service.default };
