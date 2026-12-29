/* Petit relais : évite que outils.js se réimporte lui-même, et tient la mémoire de l'île */
export * from '../villes_monuments/communs.js';
import { memoire } from '../../socle/memoire.js';
const S = memoire({}); export const memoireNord = (cle, f) => S[cle] ||= f();
