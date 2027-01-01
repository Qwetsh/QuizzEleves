/* FAMILLE INGRÉDIENTS — MINÉRAUX ET MATIÈRES ANIMALES (alchimie) : matières premières brutes, sans fiole ni monture.
   La couleur dominante de chaque icône est la teinte que l'ingrédient donne au liquide de la marmite (indiquée en commentaire) ;
   rareté discrète : commun naturel, rare plus vif avec un détail précieux ou une lueur, légendaire lumineux et étincelant.
   Même angle de vue pour toute la collection (VUE, 3/4 légèrement plongeant) ; la pose oriente chaque matière.
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. Seules les icônes servent au jeu. */
import { ingGeode } from '../gabarits/ingGeode.js';
import { ingPlume } from '../gabarits/ingPlume.js';
import { ingToile } from '../gabarits/ingToile.js';
import { ingAile } from '../gabarits/ingAile.js';
import { ingCroc } from '../gabarits/ingCroc.js';
import { ingCristal } from '../gabarits/ingCristal.js';
import { ingBraise } from '../gabarits/ingBraise.js';
import { ingOs } from '../gabarits/ingOs.js';
import { ingPerles } from '../gabarits/ingPerles.js';
import { ingEtoile } from '../gabarits/ingEtoile.js';
import { VUE } from '../gabarits/ingMinerauxOutils.js';

export const GABARITS = { ingGeode, ingPlume, ingToile, ingAile, ingCroc, ingCristal, ingBraise, ingOs, ingPerles, ingEtoile };

export const OBJETS = {
  // ---- communs : naturels, simples ----
  // #7a3fe0 : demi-géode, croûte grise, bandes d'agate, cavité pleine de pointes d'améthyste
  silexAncien: { gabarit: 'ingGeode', nom: 'Géode ancienne', vue: VUE, pose: { rx: -1.05, ry: -.3 },
    reglages: {} },
  // #4a4a78 : deux plumes noires aux reflets bleu-violet qui se croisent (la plume d'envol, elle, est bleu ciel et sertie)
  plumeCorbeau: { gabarit: 'ingPlume', nom: 'Plume de corbeau', vue: VUE, pose: { rz: 2.3 },
    reglages: {} },
  // #c9cfe8 : toile nacrée dans une fourche de brindille, perles de rosée, petite araignée
  ecorceRunique: { gabarit: 'ingToile', nom: "Toile d'araignée", vue: VUE,
    reglages: {} },
  // #86dcee : ailes avant et arrière, membrane bleu glacier irisée, nervures, ptérostigma
  ailePapillon: { gabarit: 'ingAile', nom: 'Aile de libellule', vue: VUE, pose: { rz: .45 },
    reglages: {} },

  // ---- rares : plus vifs, un détail précieux ou une lueur ----
  // #e8b56a : croc courbe ivoire-ambre, racine sombre, lanière de cuir et perle d'argent
  crinMetal: { gabarit: 'ingCroc', nom: 'Croc acéré', vue: VUE, pose: { rz: -.35 },
    reglages: {} },
  // #1f8dff : grand cristal brut en flèche, éclats au pied, veines et éclairs qui crépitent
  cristalFoudre: { gabarit: 'ingCristal', nom: 'Cristal de foudre', vue: VUE, pose: { rz: -.32 },
    reglages: {} },
  // #ff7412 : tas de charbons brûlants aux fissures qui luisent, étincelles, fumerolle
  cendreVolcan: { gabarit: 'ingBraise', nom: 'Éclats de braise', vue: VUE,
    reglages: {} },
  // #f0dca0 : gros os massif à têtes noueuses, fêlure, rune ambrée qui luit
  osDragon: { gabarit: 'ingOs', nom: 'Os de dragon', vue: VUE, pose: { rz: .38, ry: -.25 },
    reglages: {} },
  // #d0dcf4 : perles d'argent liquide dans une coquille Saint-Jacques nacrée
  vifArgent: { gabarit: 'ingPerles', nom: "Perles d'argent", vue: VUE, pose: { rx: .42 },
    reglages: {} },

  // ---- légendaire : magique, lumineux, étincelant ----
  // #22c4ff : étoile de cristal cyan, gerbe de rayons, éclat qui flotte, étincelles
  coeurEtoile: { gabarit: 'ingEtoile', nom: "Cœur d'étoile", vue: VUE, pose: { ry: -.2, rz: -.08 },
    reglages: {} },
};
