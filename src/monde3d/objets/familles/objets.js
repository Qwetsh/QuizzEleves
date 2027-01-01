/* FAMILLE OBJETS : livres et grimoires, parchemins, sacs, loupes, compas, boussoles, sceaux, cadenas, porte-bonheur, miroirs à main.
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. Les gabarits de la famille sont déclarés dans GABARITS. */
import { besace } from '../gabarits/besace.js';
import { livre } from '../gabarits/livre.js';
import { parchemin } from '../gabarits/parchemin.js';
import { loupe } from '../gabarits/loupe.js';
import { compas } from '../gabarits/compas.js';
import { boussole } from '../gabarits/boussole.js';
import { sceau } from '../gabarits/sceau.js';
import { cadenas } from '../gabarits/cadenas.js';
import { miroirMain } from '../gabarits/miroirMain.js';
import { corneAbondance } from '../gabarits/corneAbondance.js';
import { portebonheur } from '../gabarits/portebonheur.js';
import { conque } from '../gabarits/conque.js';

export const GABARITS = { besace, livre, parchemin, loupe, compas, boussole, sceau, cadenas, miroirMain, corneAbondance, portebonheur, conque };

export const OBJETS = {
  peBesaceC: { gabarit: 'besace', nom: 'Petite besace', vue: { az: 30, el: 14 },
    reglages: { cuir: '#5e3019', rabat: '#86492a', sangle: '#43220f' } },
  peBesaceR: { gabarit: 'besace', nom: 'Sacoche du marchand', vue: { az: 30, el: 14 },   // cuir teint bordeaux, deux boucles d'argent, médaillon serti, pièces qui dépassent
    reglages: { cuir: '#4a0f1a', rabat: '#6a1626', sangle: '#26090e', fil: '#e8c46a', boucle: '#d4dbe4', boucleNom: 'argent', sangles: [-.17, .17], clous: 9,
      medaillon: { gemme: '#c4162c', clair: '#eef2f6' }, pieces: 6, piece: '#e0ae48' } },
  peBesaceL: { gabarit: 'corneAbondance', nom: "Corne d'abondance", vue: { az: 22, el: 24 },   // corne d'or débordante de pièces, gemmes et fioles
    reglages: {} },

  peGrimoireC: { gabarit: 'parchemin', nom: 'Parchemin corné', vue: { az: 24, el: 16 }, pose: { rz: .5 },   // roulé, langue au coin corné, ruban
    reglages: { papier: '#9a5e26', bord: '#3a1a08' } },

  // PORTE-BONHEUR
  peComebackC: { gabarit: 'portebonheur', nom: 'Patte de lapin', vue: { az: 12, el: 6 }, pose: { rz: .28 },   // poil de lièvre, coiffe de fer, chaînette
    reglages: { type: 'patte', poil: '#4a3426', pointe: '#8e6e4c' } },
  peComebackR: { gabarit: 'portebonheur', nom: 'Trèfle fané', vue: { az: 10, el: 6 }, pose: { rz: -.12 },   // trèfle pressé sous verre, médaillon d'argent
    reglages: { type: 'trefle', metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', gemme: '#2fbf4a', feuille: '#4e8a24', fane: '#9a7a2e', fond: '#121e34' } },
  ancreMarine: { gabarit: 'conque', nom: 'Conque du marin', vue: { az: -38, el: 14 }, pose: { rz: .15 },   // conque rose et cordelette
    reglages: { coquille: '#a8561e', bandes: '#3e1606', nacre: '#d84a5c' } },

  // INSTRUMENTS
  ocMaths: { gabarit: 'compas', nom: 'Compas doré', vue: { az: 18, el: 10 },
    reglages: { gemme: '#2f6fe0' } },
  ocGeo: { gabarit: 'boussole', nom: "Boussole d'émeraude", vue: { az: 18, el: 34 },
    reglages: {} },
  ocFrancais: { gabarit: 'sceau', nom: 'Sceau du Scriptorium', vue: { az: 14, el: 16 },
    reglages: {} },
  cadenasRunique: { gabarit: 'cadenas', nom: 'Cadenas runique', vue: { az: 18, el: 12 },
    reglages: {} },
  miroirArdent: { gabarit: 'miroirMain', nom: 'Miroir ardent', vue: { az: 12, el: 8 }, pose: { rz: -.22 },
    reglages: {} },

  // LOUPES : bois et feuille d'un côté, laiton, corne et papillon de l'autre
  ocSvt: { gabarit: 'loupe', nom: 'Loupe du botaniste', vue: { az: 10, el: 8 }, pose: { rz: -.42 },
    reglages: { metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', feuille: { couleur: '#2a7a22', nervure: '#9fd04a' }, fleur: { petale: '#d83a78', coeur: '#f2c23a' }, gemme: '#2fbf4a', opacite: .16,
      manche: { matiere: 'bois', couleur: '#7a4524', pans: 18 } } },
  loupeNaturaliste: { gabarit: 'loupe', nom: 'Loupe du naturaliste', vue: { az: -10, el: 8 }, pose: { rz: .38 },
    reglages: { metal: '#c9a04a', metalNom: 'bronze', clair: '#ecc874', rayon: .16, cerclage: .03, perles: 28, verre: '#f0dca8', opacite: .34,
      manche: { matiere: 'email', couleur: '#2e1d14', pans: 8, bagues: [.12, .22] }, papillon: { aile: '#0c62c8', bord: '#14161e', corps: '#1a1410' } } },

  // LIVRES : chacun sa couleur, sa forme et son emblème
  peGrimoireCG: { gabarit: 'livre', nom: 'Almanach des curieux', vue: { az: -32, el: 14 },   // épais, dos rond à nerfs, signets de couleur en haut
    reglages: { largeur: .42, hauteur: .56, epaisseur: .24, dos: 'rond', nerfs: 4, cuir: '#1f5a38', cuirClair: '#3c8556', tranche: '#cfae6e', metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6',
      coins: true, cadre: true, embleme: { type: 'soleil', couleur: '#3a7fe0' },
      signets: [{ haut: true, couleur: '#c8302a', x: .12, long: .1, penche: -.01 }, { haut: true, couleur: '#e8b52a', x: .2, long: .13 }, { haut: true, couleur: '#2f6fd0', x: .28, long: .085, penche: .015 }] } },
  peGrimoireR: { gabarit: 'livre', nom: "Carnet d'astuces", vue: { az: 28, el: 12 },   // carnet : mince, coins ronds, élastique, crayon, emblème ampoule
    reglages: { largeur: .38, hauteur: .54, epaisseur: .085, coinsRonds: .045, cuir: '#a4501f', cuirClair: '#c8743a', tranche: '#cfae6e', metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', bombe: .004,
      embleme: { type: 'ampoule', couleur: '#f6cf4a' }, sangle: '#2a1a14', crayon: { couleur: '#2f6fd0', y: .3 },
      signets: [{ couleur: '#c8302a', x: .1, long: .13, balance: .02 }] } },
  peGrimoireL: { gabarit: 'livre', nom: 'Grimoire des Savoirs', vue: { az: 4, el: 14 },   // entrouvert : lueur entre les pages, coins d'or, grosse gemme
    reglages: { largeur: .44, hauteur: .6, epaisseur: .17, nerfs: 3, cuir: '#4a2678', cuirClair: '#7448b0', metal: '#e0ae48', metalNom: 'or', clair: '#f6dc8a', trancheOr: true, tranche: '#cfae6e',
      coins: true, gemmesCoins: ['#38c8e0'], cadre: true, embleme: { type: 'gemme', couleur: '#b04ae8', petites: '#38c8e0' }, ouverture: .42, lueur: '#c08a1c',
      signets: [{ couleur: '#178a9e', x: .1, long: .14, balance: -.01 }] } },
  grimoireSecondChoix: { gabarit: 'livre', nom: 'Grimoire du second choix', vue: { az: 0, el: 34 },   // ouvert à plat : deux signets, sceau des deux chemins
    reglages: { forme: 'ouvert', largeur: .4, hauteur: .56, epaisseur: .2, plat: .036, chasse: .034, pente: .14, cuir: '#1a2c6e', cuirClair: '#33539e', metal: '#e0ae48', metalNom: 'or', clair: '#f6dc8a', trancheOr: true,
      coins: true, gemmesCoins: ['#c4162c'], tranche: '#c9a463',
      signets: [{ couleur: '#b01828', x: .12 }, { couleur: '#1a5cc0', x: .12 }],
      sceau: { branches: ['#a8101e', '#1450b0'], anneau: '#a8781a', tronc: '#a8781a', hauteur: .2, rayon: .14, incline: .45 } } },
  leHamilTome: { gabarit: 'livre', nom: 'Le Hamil tome', vue: { az: -22, el: 10 },   // fait main : cuir brun rouge, médaillon-portrait doré, gemmes rouges et vertes, signet à damier
    reglages: { largeur: .46, hauteur: .58, epaisseur: .13, nerfs: 4, cuir: '#64281a', cuirClair: '#8e3f24', tranche: '#cfae6e', metal: '#e0ae48', metalNom: 'or', clair: '#f6dc8a',
      coins: true, gemmesCoins: ['#c4162c', '#1f9a5a'], cadre: .04, embleme: { type: 'camee', fond: '#b8692e', gemmes: ['#c4162c', '#1f9a5a'] },
      signets: [{ couleur: '#1c1c1c', x: .1, long: .15, damier: '#f2efe6', large: .04 }] } },
};
