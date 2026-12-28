/* Réexporte les outils communs et ajoute une mémoire de groupes prêts à semer */
export * from './communs.js';
import { une } from './communs.js';
export const memoire0 = (cle, f) => une('grp-' + cle, f);
export const ici = (k, [x, z, y, ry = 0], f, s = 1) => k.dans(x, y, z, ry, s, () => f(k));
