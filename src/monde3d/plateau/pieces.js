/* PIÈCES DU PLATEAU. Chaque fonction rend { groupe, maj(t, dt) } ; origine au centre du dessus du sol.
   ilot(graine, { rayon, variante }) · socle(type, couleur) · cristalSauvegarde(allume) · coffre(ouvert)
   pion(personnage, couleur) · chemin(points, couleur) · portail(couleur) · navire()
   groupe.userData : socle → dessus (hauteur où poser le pion) ; cristal → allume ; coffre → ouvert ; pion → marche (0 ou 1). */
export { ilot, VARIANTES } from './pieces/ilot.js';
export { chemin } from './pieces/chemin.js';
export { socle, TYPES, cristalSauvegarde } from './pieces/socles.js';
export { coffre } from './pieces/coffre.js';
export { portail } from './pieces/portail.js';
export { pion, PERSONNAGES } from './pieces/pions.js';
export { navire } from './pieces/navire.js';
