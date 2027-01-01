/* FAMILLE GRIMOIRES (consommables) : livres de sorts, de runes et de recettes, parchemins, pactes et lettres scellées, pierre runique,
   cloche du chef, encrier, ardoise, cartes de défi et trophée. Icônes seulement (pas d'entrée au catalogue du jeu).
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. Les gabarits de la famille sont déclarés dans GABARITS. */
import { parchemin } from '../gabarits/parchemin.js';
import { lettre } from '../gabarits/lettre.js';
import { proclamation } from '../gabarits/proclamation.js';
import { grimoireEmbleme } from '../gabarits/grimoireEmbleme.js';
import { rune } from '../gabarits/rune.js';
import { cloche } from '../gabarits/cloche.js';
import { encrier } from '../gabarits/encrier.js';
import { ardoise } from '../gabarits/ardoise.js';
import { cartes } from '../gabarits/cartes.js';
import { trophee } from '../gabarits/trophee.js';

export const GABARITS = { parchemin, lettre, proclamation, grimoireEmbleme, rune, cloche, encrier, ardoise, cartes, trophee };

export const OBJETS = {
  // LIVRES : chacun son cuir et son emblème, loin des livres déjà faits (vert, orange, violet, bleu, brun rouge)
  livreDeSort: { gabarit: 'grimoireEmbleme', nom: 'Livre de sorts', vue: { az: 24, el: 12 },   // cuir noir, cercle magique d'argent, croissant de lune, étoiles qui luisent, fermoir
    reglages: { largeur: .42, hauteur: .58, epaisseur: .14, dos: 'rond', nerfs: 3, cuir: '#16141e', cuirClair: '#36304c', tranche: '#cfae6e', metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6',
      coins: true, cadre: true, embleme: { type: 'lune', lueur: '#8ae6ff', ciel: '#1c2266', gemme: '#7a3ae0', x: -.03, rayon: .102 }, fermoir: { cuir: '#26222e' },
      signets: [{ couleur: '#5a2a9e', x: .1, long: .14, balance: .015 }] } },
  livreDesRunes: { gabarit: 'grimoireEmbleme', nom: 'Livre des runes', vue: { az: -26, el: 12 },   // épais, cuir sarcelle, bandes de fer rivetées, disque de pierre et rune qui luit
    reglages: { largeur: .44, hauteur: .56, epaisseur: .2, dos: 'plat', cuir: '#0e4a50', cuirClair: '#1f6e70', tranche: '#cfae6e', metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6',
      coins: true, embleme: { type: 'runePierre', pierre: '#55534e', lueur: '#e05a10', rune: 'ansuz' }, bandes: { metal: '#8a929e', y: [.14, .86] } } },
  nouvelObjet4: { gabarit: 'grimoireEmbleme', nom: 'Livre de recettes alchimiques', vue: { az: 20, el: 14 },   // cuir ocre, coins de fer, fiole de potion verte, recettes volantes
    reglages: { largeur: .46, hauteur: .56, epaisseur: .17, dos: 'rond', nerfs: 4, cuir: '#7a5410', cuirClair: '#a07a28', tranche: '#cfae6e', metal: '#8f8a80', metalNom: 'bronze', clair: '#bfb8aa',
      coins: true, embleme: { type: 'fiole', potion: '#3fbf4a', verre: '#cfe6e0' },
      feuillets: [{ couleur: '#b89a68', x: .25, z: .4, long: .09, angle: .14 }, { couleur: '#a8865a', x: .45, z: -.2, long: .06, angle: -.1 }, { couleur: '#c4a878', x: .64, z: .1, long: .1, angle: .06 }] } },

  // PARCHEMINS, PACTES ET LETTRES
  parcheminVierge: { gabarit: 'parchemin', nom: 'Parchemin vierge', vue: { az: 16, el: 26 }, pose: { rz: .36 },   // feuille claire sans un mot, ruban vert
    reglages: { papier: '#c8a066', bord: '#8a5a2a', encre: '#bf955d', ruban: '#2a7a3a' } },
  declarationDeGuerre: { gabarit: 'proclamation', nom: 'Déclaration de guerre', vue: { az: 10, el: 6 },   // proclamation sur baguettes, épées croisées derrière, sceau rouge pendu
    reglages: { titre: '#8a1010', rouleaux: { bois: '#4a2614', bout: '#2e1608', boutNom: 'bois' }, epees: { lame: '#c9ced6', garde: '#9aa3b0', gardeNom: 'argent', poignee: '#3a1a10' },
      sceau: { cire: '#a01818', embleme: 'epees', ruban: '#7a1010', rayon: .07 } } },
  pacteReclus: { gabarit: 'proclamation', nom: 'Pacte du reclus', vue: { az: -16, el: 10 }, pose: { rz: .08 },   // contrat roulé aux deux bouts, signé de rouge, cachet à l'éclair brisé, pièces
    reglages: { papier: '#8e6232', bord: '#3a1a08', encre: '#1e0e06', signature: '#b01010', sceau: { cire: '#8a1010', embleme: 'eclair', ruban: '#1a1a1a', pendant: false, rayon: .066 }, pieces: 6 } },
  voeuSilence: { gabarit: 'lettre', nom: 'Vœu de silence', vue: { az: 14, el: 10 }, pose: { rz: .06 },   // lettre ceinte d'un ruban bleu, cachet du doigt sur les lèvres, pièces
    reglages: { cire: '#22226e', ruban: '#1c2a78', embleme: 'chut', pieces: 6, largeur: .46, hauteur: .36 } },

  // PIERRE RUNIQUE
  runeDAversesMaudites: { gabarit: 'rune', nom: "Rune d'averses maudites", vue: { az: 14, el: 8 },   // stèle gravée de hagalaz (la grêle) qui luit violet, nuage d'orage, pluie et éclair
    reglages: { glyphe: 'hagalaz', lueur: '#a040ff', pieces: 3 } },

  // CLOCHE DU CHEF
  leChoixDuChef: { gabarit: 'cloche', nom: 'Le choix du chef', vue: { az: 10, el: 10 },   // cloche d'or soulevée, lumière dorée, toque de chef, rubis
    reglages: { toque: { tissu: '#d6d2ca' }, gemme: '#c4162c' } },

  // QUESTIONS IMPOSÉES ET PARIS
  peEnigmeCG: { gabarit: 'encrier', nom: 'Proposition savante', vue: { az: 8, el: 14 },   // encrier de faïence bleue, étiquette au point d'interrogation, plume d'oie
    reglages: {} },
  peColleHC: { gabarit: 'ardoise', nom: 'Colle du proviseur', vue: { az: 12, el: 8 }, pose: { rz: -.06 },   // ardoise : point d'interrogation à la craie, calculs, note rouge, coins d'argent
    reglages: { coins: { metal: '#c3ccd8', metalNom: 'argent' } } },
  peDefiHC: { gabarit: 'cartes', nom: 'Pari du téméraire', vue: { az: 6, el: 8 },   // éventail : le crâne du gage, le point d'interrogation, la pièce de la récompense
    reglages: { fond: '#c4b490' } },
  peDefiHCL: { gabarit: 'trophee', nom: "Va-tout de l'érudit", vue: { az: 10, el: 12 },   // coupe d'or sertie, point d'interrogation de lumière qui en monte, socle, piles de pièces misées
    reglages: { question: true, lueur: '#e08a00' } },
};
