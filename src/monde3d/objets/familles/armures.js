/* FAMILLE ARMURES : cuirasses, hauberts, brigandines, cottes, capes, châles, vestes, tuniques, robes.
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. Les gabarits de la famille sont déclarés dans GABARITS. */
import { cuirasse } from '../gabarits/cuirasse.js';
import { veste } from '../gabarits/veste.js';
import { robe } from '../gabarits/robe.js';
import { tunique } from '../gabarits/tunique.js';
import { cape } from '../gabarits/cape.js';
import { haubert } from '../gabarits/haubert.js';
import { brigandine } from '../gabarits/brigandine.js';
import { cotte } from '../gabarits/cotte.js';
import { chale } from '../gabarits/chale.js';
import { SETS3D } from '../palettes.js';

export const GABARITS = { cuirasse, veste, robe, tunique, cape, haubert, brigandine, cotte, chale };
const { explorateur: EX, duelliste: DU, sage: SA, nature: NA, marchand: MA } = SETS3D;

export const OBJETS = {
  plastronGardien: { gabarit: 'cuirasse', nom: 'Plastron du gardien', vue: { az: 24, el: 10 },
    reglages: { acier: '#b2becc', sombre: '#5b6676', liseré: '#d8a842', email: '#22509e', embleme: 'tour' } },
  setExploBody: { gabarit: 'veste', nom: 'Veste de baroudeur', vue: { az: 24, el: 10 },
    reglages: { toile: '#a8844e', toile2: '#6a4c2a', chemise: '#d9bf8a', revers: EX.cuir, poignets: EX.bleu, boutons: EX.laiton, ceinture: EX.cuir, boucle: EX.laiton, bandouliere: '#5e3519', foulard: EX.bleu,
      poches: [[-.17, .6, .14, .13], [-.2, .12, .15, .14], [.2, .12, .15, .14]], rabat: '#a8834c', insigne: 'boussole', gemme: EX.gemme, nBoutons: 3, ouverture: .58 } },
  amuletteFisc: { gabarit: 'cuirasse', nom: 'Plastron du percepteur', vue: { az: 24, el: 10 },
    reglages: { matiere: 'cuir', acier: '#5e3418', sombre: '#2e1808', coutures: '#d9b98a', metal: 'acier', liseré: '#8a857c', sangles: '#3a2212', ecu: false, embleme: 'piece', clair: '#b08a4a', lames: 1,
      bourse: { cuir: '#6b4020', lien: '#3a2212', piece: '#b8863a' } } },
  armureGarde: { gabarit: 'cuirasse', nom: 'Armure de garde', vue: { az: 24, el: 10 },
    reglages: { acier: '#c6cfdb', sombre: '#66758a', liseré: '#e6b54a', email: '#a3241f', embleme: 'soleil', clair: '#ffd978', epaulieres: 'grandes', gorgerin: true, gemmes: ['#2f7bff', '#c4162c'],
      jupe: { type: 'tabard', couleur: '#a8221e', bord: '#e6b54a', longueur: -.52, largeur: .24, embleme: 'couronne' } } },
  etendardRoyal: { gabarit: 'cuirasse', nom: 'Cuirasse royale', vue: { az: 24, el: 10 },
    reglages: { matiere: 'or', acier: '#e9b64c', sombre: '#9c6418', liseré: '#ffe9a6', email: '#a3241f', embleme: 'couronne', clair: '#ffe08a', gemmes: ['#c4162c', '#2f6bff', '#2fbf5a'],
      cape: { couleur: '#1f3c94', doublure: '#0f1f52' } } },
  setMarchandBody: { gabarit: 'veste', nom: 'Veste du négociant', vue: { az: 24, el: 10 },
    reglages: { toile: '#6e1c28', toile2: '#420e16', chemise: MA.etoffe, revers: MA.or, poignets: MA.etoffe, bord: MA.or, boutons: MA.or, nBoutons: 5, rangee: 'gilet', ouverture: .3, longueur: -.62, evase: .34, fente: .55,
      manche: { L: .66, a: .34, r0: .135, r1: .11, evase: .04 }, poches: [[-.24, .02, .17, .05], [.24, .02, .17, .05]], rabat: '#5e1620', chaine: MA.or, pieces: [[.25, .74, .03], [.31, .68, .026]] } },
  setSageBody: { gabarit: 'robe', nom: 'Robe du sage', vue: { az: 24, el: 10 },
    reglages: { etoffe: '#dde1ec', etoffe2: '#959cb4', etole: SA.violet, doublure: '#3e1d6e', broderie: SA.or, clair: SA.clair, ceinture: null, gemme: SA.gemme, broche: 'chouette', evase: .13, manche: { a: .23 }, camail: { couleur: '#55298e', bord: SA.or } } },
  setNatureBody: { gabarit: 'tunique', nom: 'Tunique de lierre', vue: { az: 24, el: 10 },
    reglages: { feuille: '#2f5e1c', evase: .42, feuilleClair: NA.feuilleClair, bois: NA.bois, or: NA.or, fleur: NA.fleur, coeurFleur: NA.coeurFleur, gemme: NA.gemme, taille: .16 } },
  capeOmbre: { gabarit: 'cape', nom: "Cape d'ombre", vue: { az: 24, el: 10 },
    reglages: { etoffe: '#161424', etoffe2: '#2e2a46', doublure: '#3e1d6e', capuche: 'levee', fumee: '#6a5a8e', fermoir: { metal: 'argent', clair: '#c9d0dc', gemme: '#9a5cff' } } },
  capeReflet: { gabarit: 'cape', nom: 'Cape de reflet', vue: { az: 24, el: 10 },
    reglages: { etoffe: '#2a4c94', etoffe2: '#0e1834', doublure: '#e8eef6', matiere: 'chatoyant', doublureMatiere: 'miroir', capuche: null, col: true, longueur: -.78, evase: .36, ouverture: .42, bord: '#3a6cc4',
      fermoir: { metal: 'argent', clair: '#e4eaf2', gemme: '#38c8ff' } } },
  talismanOr: { gabarit: 'haubert', nom: 'Haubert du collecteur', vue: { az: 24, el: 10 },
    reglages: { maille: '#b4bcc8', maille2: '#727c8a', laiton: '#c99a4a', ceinture: '#4a2a16', pieces: '#e8b64a', clair: '#f8d77e', gemme: '#c4162c' } },
  bourseCuir: { gabarit: 'brigandine', nom: 'Brigandine du marchand', vue: { az: 24, el: 10 },
    reglages: { cuir: '#4e2012', cuir2: '#220b05', rivets: '#a39e94', sangles: '#2a170e', boucles: '#a39e94' } },
  banniereMarchand: { gabarit: 'cotte', nom: 'Cotte du négociant', vue: { az: 24, el: 10 },
    reglages: { couleur: '#1f6f78', couleur2: '#d9a640', bord: '#d9a640', bord2: '#1f6f78', embleme: 'piece', fonce: '#6e4210' } },
  tgResilience: { gabarit: 'chale', nom: 'Châle de résilience', vue: { az: 24, el: 10 },
    reglages: { laine: '#9a4a2c', laine2: '#6a2c18', rayure: '#d8a24a', rayure2: '#3a2418', franges: '#d8a24a' } },
  fanionSupporter: { gabarit: 'veste', nom: 'Cuirasse du bretteur', vue: { az: 24, el: 10 },
    reglages: { toile: '#4a5a74', toile2: '#2a3446', revers: '#3a2416', poignets: '#5a3a22', ouverture: .99, nBoutons: 0, matelasse: .008, col: 'montant', bourrelets: '#5a6a86', ceinture: '#4a2a16', boucle: '#8f8a80', longueur: -.2, evase: .26,
      manche: { L: .66, a: .34, r0: .135, r1: .1 }, plastron: { acier: '#9a958c', sombre: '#5a564e', liseré: '#6a655c', metal: 'acier' } } },
  lesHabitsDeKhalil: { gabarit: 'cuirasse', nom: 'Les habits de Khalil', vue: { az: 24, el: 10 },
    reglages: { acier: '#3c3c46', sombre: '#141418', metal: 'email', liseré: '#c22626', sangles: '#1a1012', ecu: false, embleme: 'gemme', gemmes: '#ff2a1a', pointes: '#2a2a32', fentes: '#ff3a10',
      jupe: { type: 'etoffe', couleur: '#5a0f12', couleur2: '#3a0a0c', longueur: -.45, dechiree: 1 } } },
  setDuelBody: { gabarit: 'cuirasse', nom: 'Cuirasse du duelliste', vue: { az: 24, el: 10 },
    reglages: { acier: DU.acier, sombre: DU.sombre, liseré: DU.or, email: DU.violet, embleme: 'epees', gemmes: DU.gemme, lames: 1,
      manches: { couleur: '#47207a', couleur2: '#8a52c8' }, jupe: { type: 'etoffe', couleur: DU.violet, couleur2: '#3d1a63', longueur: -.36, bord: DU.or } } },
  tgVainqueur: { gabarit: 'cuirasse', nom: 'Cuirasse du vainqueur', vue: { az: 24, el: 10 },
    reglages: { forme: 'musclee', matiere: 'bronze', acier: '#d9a04c', sombre: '#7a4a1e', liseré: '#ffd86e', ecu: false, embleme: null, laurier: '#ffcf55', gemmes: '#c4162c', epaulieres: null, lames: 1,
      jupe: { type: 'pteruges', couleur: '#163660', couleur2: '#21508a', epaules: true } } },
};
