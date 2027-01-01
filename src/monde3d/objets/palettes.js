/* PALETTES PARTAGÉES : les pièces d'un même set sont fabriquées par des gabarits différents (coiffe, armure, bottes, accessoire) ;
   elles puisent ici leurs couleurs et leur motif pour se reconnaître entre elles. D'après les images peintes des sets (src/assets/sets/).
   RARETE : progression commune des séries C / R / L (commun sobre, rare argenté, légendaire doré et serti). */
export const SETS3D = {
  nature: { motif: 'feuilles de lierre, rameaux et petites fleurs blanches, gemme verte', feuille: '#4f8a2c', feuilleClair: '#8cc443', bois: '#6b4a2a', or: '#c9a24a', fleur: '#f4f0e2', coeurFleur: '#e8c34a', gemme: '#3fbf4a' },
  marchand: { motif: 'pièces d\'or, boutons dorés, étoffe crème et bordeaux', etoffe: '#efe2c4', bordeaux: '#7b2230', brun: '#6b3a1c', or: '#d8a640', clair: '#f2d27a', gemme: '#c4162c' },
  explorateur: { motif: 'boussole et rose des vents, toile kaki, bande bleue, laiton', toile: '#c9a66b', cuir: '#7a4a26', bleu: '#2f5f9e', laiton: '#c9a24a', clair: '#ead2a0', gemme: '#57b6d9' },
  sage: { motif: 'chouette, étoiles, étoffe blanche brodée d\'or, accents violets', etoffe: '#f1ece0', or: '#d9b25a', clair: '#f4dc93', violet: '#6a3aa8', gemme: '#8a4fe0' },
  duelliste: { motif: 'épées croisées, acier sombre, panache et étoffe violets', acier: '#9aa3b0', sombre: '#4a4f5c', violet: '#5b2a8c', violetClair: '#9a62d6', or: '#c9a24a', gemme: '#a050ff' },
};
export const RARETE = {
  commun: { metal: '#8f8a80', metalNom: 'acier', ornement: 0 },        // fer, cuir, bois ; peu ou pas d'ornement
  rare: { metal: '#c3ccd8', metalNom: 'acier', ornement: 1 },          // argent / acier poli, une gemme
  legendaire: { metal: '#d9a84e', metalNom: 'or', ornement: 2 },       // or, gemmes, parfois une lueur
};
