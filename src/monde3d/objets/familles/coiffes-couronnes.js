/* FAMILLE COIFFES : COURONNES ET LUNETTES : couronnes, diadèmes, couronnes de feuillage, lunettes, besicles, monocles.
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. Les gabarits de la famille sont déclarés dans GABARITS. */
import { couronne } from '../gabarits/couronne.js';
import { lunettes } from '../gabarits/lunettes.js';
import { diademe } from '../gabarits/diademe.js';
import { feuillage } from '../gabarits/feuillage.js';

export const GABARITS = { couronne, lunettes, diademe, feuillage };

export const OBJETS = {
  peMauditeL: { gabarit: 'couronne', nom: 'Couronne du Roi Déchu', vue: { az: 10, el: 20 }, pose: { ry: -.62 },
    reglages: { metal: '#45321f', or: '#c8954a', clair: '#ebc474', cassee: [2], gemmes: ['#c4162c', '#5a1a9a'], velours: '#2c0b26', lueur: '#6a3cff', penche: .14 } },
  couronneSavant: { gabarit: 'couronne', nom: 'Couronne du savant', vue: { az: 10, el: 16 }, pose: { ry: -.3 },
    reglages: { bandeau: 'or', metal: '#d9a23e', or: '#f0bf55', clair: '#ffe08a', perles: '#f6ecd2', fleuron: 'etoile', gemmes: ['#2f6bff', '#18b8c8'],
      velours: '#1c2a78', voute: 1.15, etoiles: '#ffd36a', arches: 2, cimier: 'sphere' } },
  peMauditeR: { gabarit: 'diademe', nom: 'Diadème fêlé', vue: { az: 12, el: 20 }, pose: { ry: -.2 },
    reglages: { hauteur: .36, pointe: .3, dos: .04, largeur: 5, matiere: 'orTerni', joyau: .088, metal: '#45321f', or: '#c8954a', clair: '#ebc474', gemme: '#6a2ab0', lueur: '#6a3cff' } },
  diademeBanquier: { gabarit: 'diademe', nom: 'Diadème du banquier', vue: { az: 10, el: 12 }, pose: { ry: -.15 },
    reglages: { matiere: 'bronze', metal: '#d9a84e', or: '#f0c050', clair: '#ffe08a', perles: '#f6ecd2', gemme: '#c4162c', joyau: .095, hauteur: .38, pointe: .06, dos: .045, largeur: 5, medaillon: .2, email: '#5e1622',
      pieces: { n: 4, or: '#f6cf5e', clair: '#ffe9a0', bord: '#b98a2c', trou: '#5a3a12', ecart: .32, taille: .132 } } },

  // --- couronnes de feuillage ---
  setNatureHead: { gabarit: 'feuillage', nom: 'Couronne de feuillage', vue: { az: 8, el: 32 }, pose: { ry: -.2 },
    reglages: { base: 'rameaux', bois: '#6b4a2a', feuilles: { forme: 'lierre', n: 13, couleurs: ['#2f5e18', '#4f8a2c'], taille: .28, dos: .62, matiere: 'lisse', nervure: '#8cc443' },
      eventail: { n: 5, taille: .44, ouverture: .95, couleurs: ['#4f8a2c', '#64a234'], y: .07, avance: .01 },
      fleurs: { n: 5, couleur: '#f4f0e2', coeur: '#e8c34a', taille: .07 }, ramures: { couleur: '#7a5434', hauteur: .62 }, joyau: { type: 'gemme', couleur: '#3fbf4a', monture: '#c9a24a' } } },
  bandeauSage: { gabarit: 'feuillage', nom: 'Couronne du scientifique', vue: { az: 8, el: 30 }, pose: { ry: -.2 },
    reglages: { base: 'metal', metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f8',
      feuilles: { forme: 'laurier', n: 10, couleurs: ['#1c5a2e', '#3c8c46'], taille: .28, dos: .5, y: .07, matiere: 'email', nervure: '#bfe6a8' },
      eventail: { n: 7, taille: .46, ouverture: 1.15 }, joyau: { type: 'fiole', liquide: '#0e8a6a', lueur: '#2fe0b0', taille: .125, y: .05 } } },

  // --- lunettes ---
  lunettesLecture: { gabarit: 'lunettes', nom: 'Lunettes de lecture', vue: { az: 38, el: 24 }, pose: { rz: .1 },
    reglages: { ecaille: ['#2a1309', '#6e3a17', '#c98436'], metal: '#c9a24a', metalNom: 'bronze', verre: '#7ab8e4' } },
  monocleDetective: { gabarit: 'lunettes', nom: "Lunettes de l'enquêteur", vue: { az: 38, el: 22 }, pose: { rz: .08 },
    reglages: { metal: '#7d8796', metalNom: 'acier', clair: '#c3ccd8', verre: '#86b6dc', loupe: { metal: '#c9a24a', metalNom: 'bronze', verre: '#f0bc50', gemme: '#2f8ce0' } } },
  peLunettesC: { gabarit: 'lunettes', nom: 'Besicles studieuses', vue: { az: 28, el: 14 },
    reglages: { forme: 'pincenez', metal: '#b8693a', metalNom: 'bronze', clair: '#e0a070', verre: '#94cc80', rayon: .135, ovale: .84, ecart: .19, cordon: '#3a2418' } },
  peLunettesR: { gabarit: 'lunettes', nom: "Lunettes de l'analyste", vue: { az: 36, el: 20 }, pose: { rz: .08 },
    reglages: { metal: '#aab4c4', metalNom: 'argent', clair: '#eef2f8', verre: '#94cc80', gemme: '#3f7fff',
      rabats: [{ cote: 1, angle: .05, verre: '#36b0e6', taille: .62 }, { cote: 1, angle: 2.5, verre: '#e467b4', taille: .72 }, { cote: -1, angle: 2.3, verre: '#eeaa2a', taille: .72 }] } },
  peLunettesL: { gabarit: 'lunettes', nom: 'Monocle du Maître', vue: { az: 24, el: 10 }, pose: { ry: -.55 },
    reglages: { forme: 'monocle', metal: '#d9a84e', metalNom: 'or', clair: '#f6dc8a', verre: '#a856dc', rayon: .19, largeur: .055, profondeur: .056, perles: true, gemme: '#c4162c',
      chaine: { couleur: '#d9a84e', clair: '#f6dc8a', gemme: '#c4162c' } } },
};
