/* Petit relais d'outils pour les Andes : la base de l'île, plus le feuillage en boules. */
export * from './base.js';
export { piton } from '../../socle/index.js';
export const feuillageP = (k, c, r, x, y, z) => k.boule('feuille', c, r, x, y, z, { n: 7, sy: .8 });
