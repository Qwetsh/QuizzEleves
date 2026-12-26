/* Les trois ateliers, dans l'ordre des ponts, leur couleur en 3D et leur identifiant dans le jeu (celui de l'artisanat débloqué). */
export const IDS = ['forge', 'alchimie', 'enchantement'];
export const COULEURS = { forge: '#ff9a3a', alchimie: '#a46bff', enchantement: '#35d6c0' };
export const DU_JEU = { forge: 'forge', alchimie: 'alchemy', enchantement: 'enchant' };
export const ICI = Object.fromEntries(IDS.map((id) => [DU_JEU[id], id]));
