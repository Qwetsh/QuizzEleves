/* FAMILLE INGRÉDIENTS « FLORE ET LIQUIDES » : matières premières de l'alchimie (consommables). Chacune montre la chose brute elle-même
   (touffe, goutte, champignon, baie, tas de sable, rayon de miel…), sans contenant ni socle ; la couleur qui domine est celle que la marmite
   prend pour cet ingrédient (teinte imposée, rappelée en tête de chaque entrée). Progression de rareté : commun naturel et simple ;
   rare plus vif avec un détail précieux ou une légère lueur ; légendaire magique, lumineux, étincelles.
   Toute la collection des ingrédients (avec ingredients-mineraux) partage la même vue de trois quarts légèrement plongeante : VUE,
   passée aussi aux réglages (reflets, caustiques et fleurs sont peints ou tournés pour elle).
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. Seules les icônes servent au jeu. */
import { ingHerbe } from '../gabarits/ingHerbe.js';
import { ingRosee } from '../gabarits/ingRosee.js';
import { ingChampignon } from '../gabarits/ingChampignon.js';
import { ingPousse } from '../gabarits/ingPousse.js';
import { ingBaie } from '../gabarits/ingBaie.js';
import { ingSable } from '../gabarits/ingSable.js';
import { ingRonce } from '../gabarits/ingRonce.js';
import { ingMiel } from '../gabarits/ingMiel.js';
import { ingLarme } from '../gabarits/ingLarme.js';
import { ingFleur } from '../gabarits/ingFleur.js';

export const GABARITS = { ingHerbe, ingRosee, ingChampignon, ingPousse, ingBaie, ingSable, ingRonce, ingMiel, ingLarme, ingFleur };

const VUE = { az: 20, el: 24 };

export const OBJETS = {
  // ---- communs : naturels, simples ----
  // #8fd02a : touffe d'herbe fine vert-jaune, petites fleurs en soleil, reflets dorés
  herbeSolaire: { gabarit: 'ingHerbe', nom: 'Herbe solaire', vue: VUE, reglages: { vue: VUE } },
  // #5a78ff : grosses gouttes de rosée bleues posées sur une feuille
  roseeMatin: { gabarit: 'ingRosee', nom: 'Rosée du matin', vue: VUE, reglages: { vue: VUE } },
  // #14d8b0 : champignons bioluminescents turquoise sur un coussin de mousse
  champNuit: { gabarit: 'ingChampignon', nom: 'Champignon de nuit', vue: VUE, reglages: {} },
  // #b8ea3a : jeune pousse vert tendre qui jaillit d'une motte, deux larges feuilles, une vrille
  pousseVive: { gabarit: 'ingPousse', nom: 'Pousse vive', vue: VUE, reglages: { vue: VUE } },
  // #f01f35 : grappe de baies rouge vif luisantes, deux feuilles
  baieEcarlate: { gabarit: 'ingBaie', nom: 'Baie écarlate', vue: VUE, reglages: { vue: VUE } },
  // #ffb51e : petit tas de sable doré qui scintille, grains qui roulent
  sableDore: { gabarit: 'ingSable', nom: 'Sable doré', vue: VUE, reglages: { vue: VUE } },
  // ---- rares : plus vifs, un détail précieux ou une légère lueur ----
  // #c046e0 : tige de ronce violette hérissée d'épines, une mûre, une fleur au cœur lumineux
  epineRonce: { gabarit: 'ingRonce', nom: 'Épine de ronce', vue: VUE, reglages: { vue: VUE } },
  // #ff9d0a : morceau de rayon de miel aux alvéoles hexagonales, miel ambré qui coule
  mielSauvage: { gabarit: 'ingMiel', nom: 'Miel sauvage', vue: VUE, reglages: { vue: VUE } },
  // #6a62a8 : larme cristalline violet-bleu, croissant de lune pris dedans
  larmeLune: { gabarit: 'ingLarme', nom: 'Larme de lune', vue: VUE, reglages: { vue: VUE } },
  // ---- légendaire : magique, lumineux, étincelles ----
  // #ff6f9e : lotus abyssal rose aux pétales translucides, cœur de lumière, filaments, bulles
  fleurAbysse: { gabarit: 'ingFleur', nom: 'Fleur des abysses', vue: VUE, reglages: { vue: VUE } },
};
