/* FAMILLE BOTTES : toutes les paires (emplacement Bottes), y compris les bottes des cinq sets (clés set…Boots, à créer en base).
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. */
import { botte, sandale } from '../gabarits/botte.js';
import { SETS3D } from '../palettes.js';

export const GABARITS = { botte, sandale };
const { nature: N, marchand: M, explorateur: E, sage: S, duelliste: D } = SETS3D;

export const OBJETS = {
  // série « éclair » : réponds vite
  peEclairC: { gabarit: 'sandale', nom: 'Sandales rapides', vue: { az: 30, el: 22 }, pose: { ry: -1 },
    reglages: { semelle: '#8a6238', bord: '#4a2e18', lanieres: '#6a3a1c', clair: '#a2643a', montante: .32, plume: { couleur: '#cfc6b4', rachis: '#5a3a20' } } },
  peEclairR: { gabarit: 'botte', nom: 'Bottes ailées', vue: { az: 28, el: 14 }, pose: { ry: -1.15 },
    reglages: { cuir: '#3a1c10', cuirClair: '#6b3a20', revers: '#9a6234', ailes: { plume: '#fdf9f0', base: '#e9dcc2', bout: '#ffffff', bord: '#e2e6ec', or: '#f2b437', clair: '#ffd86e', gemme: '#38b6ff' } } },
  peEclairL: { gabarit: 'botte', nom: 'Bottes de Mercure', vue: { az: 28, el: 14 }, pose: { ry: -1.15 },
    reglages: { hauteur: 1.06, largeur: .86, evase: .012, cuir: '#18244a', cuirClair: '#34508f', semelle: '#120c0a', lisere: { couleur: '#f0b53c', style: 'torsade' }, coutures: '#f0b53c', gemme: '#e0283c', rinceaux: { couleur: '#f0b53c', bas: .17, haut: .5, largeur: .16 }, ailes: { or: '#f2b437', clair: '#ffe08a', gemme: '#e0283c' }, lueur: '#ffe48a' } },
  // marcheurs
  tgVagabond: { gabarit: 'botte', nom: 'Bottes vagabondes', vue: { az: 24, el: 16 }, pose: { ry: -.9 },
    reglages: { cuir: '#4e3422', cuirClair: '#7d5a3a', cuir2: '#3e4a34', cuirClair2: '#6b7a52', hauteur: .66, pointe: .3, plis: .007, seconde: { x: .3, z: .28, ry: -.4, couchee: true }, poussiere: '#a39478',
      fil: '#f3e6c4', pieces: [{ y: .44, a: 1, t: .085, couleur: '#4f7a3a', couleur2: '#a8452c' }, { dessus: true, x: .005, z: .19, t: .08, couleur: '#c9952e', couleur2: '#7a5aa0' }] } },
  bottesUsees: { gabarit: 'botte', nom: "Bottes de l'errant", vue: { az: 24, el: 16 }, pose: { ry: -.9 },
    reglages: { cuir: '#5c3b24', cuirClair: '#8c6442', semelle: '#2a1d14', hauteur: .55, pointe: .35, poussiere: '#a8997e',
      lacets: { couleur: '#cdb88c', metal: '#6d6a62' }, fil: '#f3e6c4', pieces: [{ y: .33, a: .95, t: .07, couleur: '#3f5578' }, { dessus: true, x: -.01, z: .22, t: .07, couleur: '#9a3a26' }] } },
  bottesMontagne: { gabarit: 'botte', nom: 'Bottes du grimpeur', vue: { az: 26, el: 14 }, pose: { ry: -1 },
    reglages: { cuir: '#6b3a22', cuirClair: '#a2643a', semelle: '#1d1d22', hauteur: .62, pointe: .3, seconde: { x: .36, z: .2, ry: 2.6, couchee: true }, fourrure: '#b9a382',
      lacets: { couleur: '#c0392b', metal: '#c3ccd8' }, crampons: { metal: '#c3ccd8' } } },
  pegase: { gabarit: 'botte', nom: 'Bottes de Pégase', vue: { az: 24, el: 26 }, pose: { ry: -1.15 },
    reglages: { hauteur: .84, festons: { n: 7, prof: .065, forme: 'rond' }, cuir: '#1a4288', cuirClair: '#3a6ab4', semelle: '#1c2433', lisere: { couleur: '#e3e9f2', style: 'perles', epais: .0075 }, coutures: '#dfe9f7', embleme: { forme: 'fer', couleur: '#e3e9f2' },
      ailes: { plume: '#ffffff', base: '#eef1f6', bout: '#ffffff', bord: '#d4e6fb', or: '#dfe6ef', clair: '#ffffff', gemme: '#7fd8ff' }, lueur: '#ffffff' } },
  sandalesSpectre: { gabarit: 'sandale', nom: 'Sandales du spectre', vue: { az: 30, el: 20 }, pose: { ry: -1 },
    reglages: { semelle: '#2a2236', bord: '#120d18', lanieres: '#2f9d98', clair: '#86eadf', montante: .44, pied: '#3fd2ff', volutes: '#7ff7ff', clous: '#d4deea', lueur: '#b8fdff' } },
  // bottes des sets (4e pièce)
  setNatureBoots: { gabarit: 'botte', nom: 'Bottes de lierre', vue: { az: 26, el: 14 }, pose: { ry: -1 },
    reglages: { cuir: N.bois, cuirClair: '#9a7444', hauteur: .84, largeur: 1.04, pointe: .5, lisere: { couleur: N.or, style: 'torsade', epais: .007 }, gemme: N.gemme,
      feuilles: { couleur: N.feuille, clair: N.feuilleClair, tige: '#5a3c20', fleur: N.fleur, coeur: N.coeurFleur, n: 15, col: 12 } } },
  setMarchandBoots: { gabarit: 'botte', nom: 'Bottes du négociant', vue: { az: 26, el: 14 }, pose: { ry: -1 },
    reglages: { cuir: '#420c16', cuirClair: '#661a28', revers: M.brun, hauteur: .86, evase: .085, pointe: .6, lisere: { couleur: M.or, style: 'perles', epais: .0075 }, coutures: M.clair, boutons: { couleur: M.or, n: 4 }, embleme: { forme: 'piece', couleur: M.clair },
      rinceaux: { couleur: M.or, bas: .2, haut: .56, angle: .7, largeur: .15 } } },
  setExploBoots: { gabarit: 'botte', nom: 'Bottes de baroudeur', vue: { az: 26, el: 14 }, pose: { ry: -1 },
    reglages: { cuir: E.cuir, cuirClair: '#a8703c', hauteur: .64, pointe: .32, bandes: '#8c6c44', lisere: { couleur: E.bleu, matiere: 'drap', epais: .02 }, sangle: { cuir: '#5a3a1e', boucle: E.laiton } } },
  setSageBoots: { gabarit: 'botte', nom: 'Bottes du sage', vue: { az: 26, el: 16 }, pose: { ry: -1 },
    reglages: { cuir: '#2b1450', cuirClair: '#4a2c7e', revers: '#1c2758', reversMatiere: 'velours', broderie: { couleur: S.clair, n: 7 }, coutures: S.or, hauteur: .64, largeur: 1.12, plis: .008, pointe: .95, lisere: { couleur: S.or, style: 'torsade', epais: .0075 }, embleme: { forme: 'etoile', couleur: '#f2b437' } } },
  setDuelBoots: { gabarit: 'botte', nom: 'Bottes du duelliste', vue: { az: 26, el: 12 }, pose: { ry: -1.05 },
    reglages: { cuir: '#33204a', cuirClair: D.violet, semelle: '#15121a', hauteur: .88, largeur: .9, genou: .17, coutures: D.violetClair, jambiere: { metal: D.acier, or: D.or, gemme: D.gemme }, eperon: { metal: D.acier } } },
};
