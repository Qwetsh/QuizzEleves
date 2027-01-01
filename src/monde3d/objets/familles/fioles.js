/* FAMILLE FIOLES : potions, toniques, seringues et perfusion (consommables). Chacune se distingue d'un coup d'œil par la forme du contenant
   et la couleur du liquide ; les séries C / R / L suivent RARETE (commun : liège, ficelle, étiquette ; rare : argent, une gemme ; légendaire : or, gemmes, lueur).
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. */
import { fiole } from '../gabarits/fiole.js';
import { seringue } from '../gabarits/seringue.js';
import { perfusion } from '../gabarits/perfusion.js';

export const GABARITS = { fiole, seringue, perfusion };

export const OBJETS = {
  // ADRÉNALINE : poche de perfusion rouge vif, chevrons du bond en avant sur l'étiquette
  potionHate: { gabarit: 'perfusion', nom: "Perfusion d'adrénaline", vue: { az: 16, el: 10 }, pose: { rz: .06 },
    reglages: { liquide: '#b8140a', liquide2: '#ff5a2a', niveau: .82, embleme: { type: 'chevrons', couleur: '#d8200e', couleur2: '#ff8a1a' } } },
  // SERINGUES : un peu de temps (ambre, sablier imprimé) ; beaucoup de temps (cadre d'argent, bobines de cuivre, cyan électrique, cadran)
  peFioleC: { gabarit: 'seringue', nom: "Seringue d'adrénaline", vue: { az: 14, el: 10 }, pose: { rz: -.72 },
    reglages: { liquide: '#c86a00', liquide2: '#ffb21a', niveau: .72, embleme: { type: 'sablier', couleur: '#ffffff', couleur2: '#fff2d0', y: .33 } } },
  peFioleR: { gabarit: 'seringue', nom: 'Seringue capacitante', vue: { az: 14, el: 10 }, pose: { rz: -.72 },
    reglages: { liquide: '#0a7ab8', liquide2: '#3af0ff', niveau: .78, lueur: .45, cadre: true, bobines: [.25, .36, .47], arcs: true, gemme: '#38c8ff', cadran: { fond: '#e8f6ff', encre: '#14304a' }, encre: '#e8f8ff' } },

  // FUSÉE : grand bond en avant, liquide d'outremer qui vire au cyan, ailerons d'or, hublot étoilé
  elixirGeant: { gabarit: 'fiole', nom: 'Tonic supra-luminique', vue: { az: 18, el: 10 }, pose: { rz: -.42 },
    reglages: { forme: 'fusee', rarete: 'legendaire', liquide: '#160a9a', liquide2: '#22b4ff', niveau: .86, lueur: .5, bouchon: { type: 'gemme', couleur: '#38c8ff' }, monture: 0,
      embleme: { type: 'etoile', couleur: '#f6dc8a', sur: 'medaille', fond: '#121a4a' }, gemme: '#38c8ff', etincelles: 5, trainee: '#5ad8ff' } },

  // SÉRIE : la flamme de la série qui s'embrase, du liège à l'or
  peSerieC: { gabarit: 'fiole', nom: "Tonique d'élan", vue: { az: 20, el: 12 },
    reglages: { forme: 'bouteille', rarete: 'commun', liquide: '#3a8a06', liquide2: '#8ee01e', niveau: .8,
      embleme: { type: 'flamme', couleur: '#e0561a', couleur2: '#f6c23a' } } },
  peSerieR: { gabarit: 'fiole', nom: 'Potion de momentum', vue: { az: 20, el: 14 },
    reglages: { forme: 'conique', rarete: 'rare', liquide: '#c03a04', liquide2: '#ff8a10', niveau: .78, bouchon: { type: 'metal', mat: 'acierFin', couleur: '#dfe6ee' },
      embleme: { type: 'flamme', couleur: '#ff7a1a', couleur2: '#ffd84a', sur: 'medaille', fond: '#3a1a10' }, gemme: '#c4162c' } },
  peSerieL: { gabarit: 'fiole', nom: 'Nectar du Prodige', vue: { az: 18, el: 12 },
    reglages: { forme: 'carafe', rarete: 'legendaire', liquide: '#9a0860', liquide2: '#ff3aa8', niveau: .9, lueur: .5, bouchon: { type: 'gemme', couleur: '#ff4ab0' },
      embleme: { type: 'flamme', couleur: '#f6dc8a', couleur2: '#ff8a3a', sur: 'medaille', fond: '#4a0a34' }, gemme: '#38c8e0' } },

  // DÉFI CULTURE : flacon rond bleu, globe sur l'étiquette
  peDefiCG: { gabarit: 'fiole', nom: 'Potion de culture', vue: { az: 20, el: 12 },
    reglages: { forme: 'ronde', rarete: 'commun', liquide: '#0a36a8', liquide2: '#2a8aff', niveau: .78,
      embleme: { type: 'globe', couleur: '#2a6ad8', couleur2: '#c99a3a', couleur3: '#3aa04a' } } },

  // OR : tonique jaune d'or dans un flacon carré d'apothicaire ; flacon tout en or massif
  cdConcentration: { gabarit: 'fiole', nom: "Tonique d'or", vue: { az: 24, el: 14 },
    reglages: { forme: 'carree', rarete: 'rare', liquide: '#b86a00', liquide2: '#ffc414', niveau: .8,
      bouchon: { type: 'metal', mat: 'acierFin', couleur: '#dfe6ee' },
      embleme: { type: 'piece', couleur: '#e8b23a', couleur2: '#fff0a0', sur: 'etiquette' }, etiquette: { couleur: '#2a1e3c', bord: '#c3ccd8' } } },
  flaconDOr: { gabarit: 'fiole', nom: "Flacon d'or", vue: { az: 16, el: 12 },
    reglages: { forme: 'flasque', rarete: 'legendaire', corps: { matiere: 'or', couleur: '#e0ae48', clair: '#f6dc8a' }, cadre: true, bouchon: 'metal',
      embleme: { type: 'pieces', couleur: '#ffd860', couleur2: '#fff2b0', sur: 'medaille', fond: '#7a1020', e: .062 }, gemme: '#c4162c', etincelles: 4 } },

  // SANGSUE : tube de sang sombre, une sangsue accrochée au verre
  fioleSangsue: { gabarit: 'fiole', nom: 'Fiole de sangsue', vue: { az: 20, el: 12 }, pose: { rz: -.12 },
    reglages: { forme: 'tube', rarete: 'rare', liquide: '#6a0410', liquide2: '#c0182a', niveau: .82, pied: false, hote: { type: 'sangsue', a0: -.55, a1: 1.0 } } },

  // POISON : flacon à facettes, violet, tête de mort, cachet de cire
  poisonLent: { gabarit: 'fiole', nom: 'Poison lent', vue: { az: 22, el: 12 },
    reglages: { forme: 'facettee', rarete: 'rare', verre: '#cfc0e8', liquide: '#40086e', liquide2: '#9a2af0', niveau: .82, bouchon: { type: 'cire', couleur: '#2a1a30' },
      embleme: { type: 'crane', couleur: '#f2ead8', couleur2: '#1a1020', sur: 'medaille', fond: '#2a1a3a', mat: 'email', e: .05 }, gemme: '#3fbf4a' } },

  // MIROIR : double bulbe (le reflet), liquide de mercure, médaille au miroir
  potionMiroir: { gabarit: 'fiole', nom: 'Potion de miroir', vue: { az: 20, el: 12 },
    reglages: { forme: 'double', rarete: 'rare', verre: '#dcecff', liquide: '#98acd8', liquide2: '#e4eeff', mercure: true, lueur: .12, niveau: .86, bulles: 0, bouchon: { type: 'cristal', couleur: '#9ad8ff' },
      embleme: { type: 'miroir', couleur: '#dfe6ee', couleur2: '#6ac4ff', sur: 'medaille', fond: '#24345a', e: .06, y: .185 }, gemme: '#6ad0ff' } },

  // FÉE : bocal au couvercle d'or, petite fée lumineuse qui volette dedans
  feeFlacon: { gabarit: 'fiole', nom: 'Fée en flacon', vue: { az: 18, el: 12 },
    reglages: { forme: 'bocal', rarete: 'legendaire', verre: '#f2ecff', fond: '#2a2066', niveau: 0, monture: 0, bouchon: { type: 'couvercle', gemme: '#ff6ac8' }, gemme: null, hote: { type: 'fee', taille: 1.45 }, etincelles: 5 } },
};
