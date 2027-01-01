/* FAMILLE MODULES : consommables de science-fiction (puces pirates, boîtiers à emblème, capsule instable, cristal d'énergie).
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. Les gabarits de la famille sont déclarés dans GABARITS.
   Un module = une silhouette et une couleur dominante à lui, plus un emblème lisible en petit (moduleOutils.js : symbole). */
import { puce } from '../gabarits/puce.js';
import { module } from '../gabarits/module.js';
import { capsule } from '../gabarits/capsule.js';
import { cristalEnergie } from '../gabarits/cristalEnergie.js';

export const GABARITS = { puce, module, capsule, cristalEnergie };

export const OBJETS = {
  // PUCES PIRATES : la même puce, de la carte verte de récupération au processeur verrouillé d'or
  peLesteC: { gabarit: 'puce', nom: 'Puce pirate', vue: { az: 24, el: 42 },
    reglages: {} },
  peLesteR: { gabarit: 'puce', nom: 'Puce pirate puissante', vue: { az: 24, el: 42 },
    reglages: { carte: '#1a1d28', pattes: 6, couvercle: { couleur: '#c3ccd8', nom: 'argent' }, symbole: { nom: 'crane', os: true, m: 'lueur', c: '#a8000e' },
      voyants: [{ c: '#a8000e', x: .2, z: .2 }] } },
  peLesteL: { gabarit: 'puce', nom: 'Ransomware', vue: { az: 20, el: 26 },
    reglages: { carte: '#16131a', piste: '#e0ae48', pisteNom: 'or', patte: '#e0ae48', patteNom: 'or', corps: '#1d1a20', pattes: 6, symbole: null,
      cadenas: { ecran: '#b0000c' }, voyants: [{ c: '#b0000c', x: -.2, z: .2 }, { c: '#b0000c', x: .2, z: .2 }] } },

  // PROGRAMMES ET SYSTÈMES
  cdMalediction: { gabarit: 'module', nom: 'Programme de malédiction', vue: { az: 16, el: 20 }, pose: { ry: -.15 },
    reglages: { forme: 'disque' } },
  systemeDeHacking: { gabarit: 'module', nom: 'Système de hacking', vue: { az: 26, el: 22 },
    reglages: { forme: 'portable' } },

  // MODULES À EMBLÈME
  parcheminRetour: { gabarit: 'module', nom: 'Module de téléportation', vue: { az: 14, el: 10 },
    reglages: { forme: 'portail' } },
  drapeauBlanc: { gabarit: 'module', nom: 'Module de défense', vue: { az: 14, el: 8 },
    reglages: { forme: 'bouclier' } },
  pointDeControle: { gabarit: 'module', nom: 'Module de point de passage', vue: { az: 20, el: 20 },
    reglages: { forme: 'palet' } },
  nouvelObjet2: { gabarit: 'module', nom: 'Module de connaissance des drapeaux', vue: { az: 24, el: 16 },
    reglages: { forme: 'drapeaux' } },
  moduleDeDuelPokemon: { gabarit: 'module', nom: 'Module de duel : pokémon', vue: { az: 16, el: 8 },
    reglages: { forme: 'cartouche', gemmes: ['#c4162c', '#1f5ad0'] } },
  sceauSilence: { gabarit: 'module', nom: 'Module de silence', vue: { az: 14, el: 8 },
    reglages: { forme: 'prisme' } },
  fioleInsaisissable: { gabarit: 'module', nom: 'Module de camouflage', vue: { az: 14, el: 12 },
    reglages: { forme: 'oeuf' } },
  elixirCoffreFort: { gabarit: 'module', nom: 'Module coffre-fort', vue: { az: 26, el: 18 },
    reglages: { forme: 'coffre' } },

  // ÉNERGIE
  peParieurC: { gabarit: 'capsule', nom: 'Capsule instable', vue: { az: 14, el: 12 }, pose: { rz: -.75 },
    reglages: {} },
  cristalEnergie: { gabarit: 'cristalEnergie', nom: "Cristal d'énergie", vue: { az: 14, el: 14 },
    reglages: {} },
};
