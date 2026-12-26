/* MÉMOIRE : les formes et matières gardées d'une fabrication à l'autre. Le jeu ouvre et ferme le plateau plusieurs fois
   dans la même page (nouvelle partie, passage de Beau à Allégé) : viderMemoire() remet tout à zéro avant de reconstruire,
   car les formes déjà envoyées à la carte graphique ne sont plus lisibles. */
const gardes = [];
export const memoire = (sac) => { gardes.push(() => { for (const k of Object.keys(sac)) delete sac[k]; if (Array.isArray(sac)) sac.length = 0; }); return sac; };
export const oublier = (f) => { gardes.push(f); };
export const viderMemoire = () => { for (const f of gardes) f(); };
