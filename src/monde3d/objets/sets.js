/* SETS À FICHIER UNIQUE : un set = un fichier familles/set-<nom>.js, qui exporte
     GABARITS : { nom du gabarit → fonction } (les siens, et ceux du catalogue qu'il réutilise) ;
     OBJETS   : { clé → { place: 'head' | 'body' | 'boots' | 'feet', gabarit, nom, vue, pose?, reglages, tete? } }
                tete (coiffes) : { cache: true } cache les cheveux, { serre: true } les tasse, { libre: true } n'y touche pas ;
     PORTS    : { gabarit → comment il se porte } pour ses nouveaux gabarits : coiffe { s, y, z, rx } ou { s, oeil: true } (POSE de vetements.js),
                accessoire { ou: 'cou' | 'collier' | 'poitrine' | 'ceinture', T, rx, rz, r } (PORT de vetements.js).
   deLaPlace('head') → { GABARITS, OBJETS } de toutes les pièces de sets qui vont là : vetements.js et bottes.js les ajoutent aux leurs. */
import * as viking from './familles/set-viking.js';
import * as pharaon from './familles/set-pharaon.js';
import * as samourai from './familles/set-samourai.js';
import * as pirate from './familles/set-pirate.js';
import * as cosmonaute from './familles/set-cosmonaute.js';
import * as legion from './familles/set-legion.js';
import * as sherif from './familles/set-sherif.js';
import * as inventeur from './familles/set-inventeur.js';

export const FAMILLES_SETS = { 'set-viking': viking, 'set-pharaon': pharaon, 'set-samourai': samourai, 'set-pirate': pirate, 'set-cosmonaute': cosmonaute, 'set-legion': legion, 'set-sherif': sherif, 'set-inventeur': inventeur };
export const PORTS = Object.assign({}, ...Object.values(FAMILLES_SETS).map(f => f.PORTS || {}));
export function deLaPlace(place) {
  const GABARITS = {}, OBJETS = {};
  for (const f of Object.values(FAMILLES_SETS)) for (const [cle, d] of Object.entries(f.OBJETS)) if (d.place === place) { OBJETS[cle] = d; GABARITS[d.gabarit] = f.GABARITS[d.gabarit]; }
  return { GABARITS, OBJETS };
}
