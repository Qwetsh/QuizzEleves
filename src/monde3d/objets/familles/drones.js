/* FAMILLE DRONES : consommables de science-fiction ; réserves de bouclier (charge, étoile, satellite, astre : écu couleur bouclier),
   drones qui bloquent (blocus, silence, muselière, brouilleur) et réacteur de partage.
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. Les gabarits de la famille sont déclarés dans GABARITS. */
import { drone } from '../gabarits/drone.js';
import { satellite } from '../gabarits/satellite.js';
import { astre } from '../gabarits/astre.js';
import { charge } from '../gabarits/charge.js';

export const GABARITS = { drone, satellite, astre, charge };

const BOUCLIER = '#38c8e0';   // couleur commune de la série protection

export const OBJETS = {
  // PROTECTION : charge (pile), étoile C → satellite R → astre L
  bouclierBois: { gabarit: 'charge', nom: 'Charge de protection', vue: { az: 24, el: 14 }, pose: { rz: -.18 },   // cellule d'énergie verte, culots de fer, écu sur le culot
    reglages: { forme: 'pile', culot: '#74706a', metal: '#9a958c', energie: '#1fa426', fonce: '#0c3010', verre: '#cfe8c8', opacite: .18, ecu: { couleur: '#1fa426', bord: '#9a958c' } } },
  peBoisC: { gabarit: 'astre', nom: 'Étoile de protection', vue: { az: 14, el: 10 },   // étoile-coussin bleue, liseré de fer, écu couleur bouclier
    reglages: { forme: 'etoile', bombe: .064, lisere: '#6e6a64', ecu: { couleur: BOUCLIER, bord: '#6e6a64' } } },
  peBoisR: { gabarit: 'satellite', nom: 'Satellite de protection', vue: { az: 24, el: 16 }, pose: { rz: -.3 },   // argent, ailes bleues, écu et anneau couleur bouclier
    reglages: { panneau: '#0a1e5e', panneauClair: '#13368e', filet: '#4a78d0', ecu: { couleur: '#1a9ccc', bord: '#d4dbe4' }, anneau: '#1a92c4', gemme: BOUCLIER, bout: '#1a92c4' } },
  peBoisL: { gabarit: 'astre', nom: 'Astre de protection', vue: { az: 10, el: 10 },   // soleil d'or, écu-gemme qui luit, orbite et étincelles
    reglages: { forme: 'soleil', metal: '#e0ae48', metalNom: 'or', clair: '#f6dc8a', rayons: 16, disque: .56, longs: .54, courts: .46, largeLong: .036, largeCourt: .036,
      ecu: { couleur: '#0e86b8', taille: .86 }, gemmes: BOUCLIER, etincelles: 4, etincelle: '#d8a030' } },

  // DRONES QUI BLOQUENT
  baillonOsier: { gabarit: 'drone', nom: 'Drone de blocus', vue: { az: 26, el: 22 },   // quadri rouge à bande blanche, planche de barrage rayée qui pend dessous
    reglages: { coque: 'quadri', couleur: '#b81c24', sombre: '#2a2e38', bande: { couleur: '#e8e2d6', type: 'dos' },
      helices: { type: 'rotor', pos: [[-.2, .03, -.2], [.2, .03, -.2], [-.2, .03, .2], [.2, .03, .2]], rayon: .095, carter: '#b81c24', pale: '#1c1f26' },
      oeil: { y: .0, taille: .046, iris: '#c88a10' }, accessoire: { type: 'barriere', rayure: '#c41a22', claire: '#efe8da', feu: '#d88010', y: -.21, largeur: .44, hauteur: .085 } } },
  voleurDeVoix: { gabarit: 'drone', nom: 'Drone de silence', vue: { az: 16, el: 18 },   // soucoupe violette, haut-parleur barré, ondes de part et d'autre
    reglages: { coque: 'soucoupe', couleur: '#5a2aa0', sombre: '#2a1c40', ventre: -.012, oeil: { y: .06, taille: .042, iris: '#7a3ad8' },
      feux: Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2 + .3; return [Math.sin(a) * .247, -.002, Math.cos(a) * .247, '#9a70e0']; }),
      accessoire: { type: 'silence', croix: '#e0303c', onde: '#6a2ed0', ondes: 3, r0: .275, pas: .048, epais: .015, y: -.06, z: .12, x: .03, lacet: .62, pique: .1, pavillon: '#b898e8', long: .1, bouche: .058 } } },
  museliere: { gabarit: 'drone', nom: 'Drone-muselière', vue: { az: 22, el: 12 },   // boule orange, panier de barreaux sur le museau, sangle de cuir, réacteurs
    reglages: { coque: 'boule', rayon: .15, couleur: '#e0681a', sombre: '#3a2a20', oeil: { y: .05, taille: .044, iris: '#1a8cc0' },
      helices: { type: 'reacteur', pos: [[-.215, -.02, -.01], [.215, -.02, -.01]], rayon: .04, carter: '#e0681a', lueur: '#ffb040', bras: true, brasCouleur: '#3a3f4a' },
      accessoire: { type: 'museliere', cage: '#3a3f4a', sangle: '#3a2216', boucle: '#d4dbe4', oreilles: true, oreilleIn: '#3a3f4a' } } },
  brouilleurRunique: { gabarit: 'drone', nom: 'Drone brouilleur', vue: { az: 18, el: 14 },   // caisson d'or, écran en zigzag, mât d'antenne, éclairs magenta, gemmes
    reglages: { coque: 'bloc', coqueNom: 'or', couleur: '#d9a84e', sombre: '#2a2016', metal: '#d9a84e', metalNom: 'or', cl: '#f6dc8a', oeil: null,
      helices: { type: 'rotor', pos: [[-.27, .05, 0], [.27, .05, 0]], rayon: .085, carter: '#d9a84e', carterNom: 'or', pale: '#1c1f26', moyeu: '#e01a90', bras: true, brasCouleur: '#2a2016', brasRayon: .016 },
      accessoire: { type: 'brouilleur', lueur: '#d01880', friture: '#80205a', gemme: '#e01a90' } } },

  // PARTAGE
  banquetPartage: { gabarit: 'charge', nom: 'Énergie de partage', vue: { az: 20, el: 26 },   // globe d'énergie ambré, conduits vers quatre sorties, pièces d'or qui flottent
    reglages: { forme: 'sphere', socle: .155, globe: .078, metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', energie: '#c85a08', verre: '#ffc070', opacite: .2, gemme: '#ff7a10', rayon: '#d06a08', piece: '#e0ae48', pieceClair: '#f6dc8a' } },
};
