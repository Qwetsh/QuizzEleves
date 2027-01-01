/* FAMILLE BIBELOTS : petits consommables de poche — sabliers, friandise, breloque, relique, tasse de thé, plume, amulette, boussole, poudre.
   Chaque entrée : clé de l'objet → { gabarit, nom, vue: { az, el }, pose?: { rx, ry, rz }, reglages }. Les gabarits de la famille sont déclarés dans GABARITS.
   Seules les icônes servent au jeu (consommables) : la famille n'est pas inscrite dans catalogue.js. */
import { sablier } from '../gabarits/sablier.js';
import { chocolat } from '../gabarits/chocolat.js';
import { breloque } from '../gabarits/breloque.js';
import { artefact } from '../gabarits/artefact.js';
import { bombeFumee } from '../gabarits/bombeFumee.js';
import { tasse } from '../gabarits/tasse.js';
import { plume } from '../gabarits/plume.js';
import { amuletteAncre } from '../gabarits/amuletteAncre.js';
import { boussoleFolle } from '../gabarits/boussoleFolle.js';
import { poudre } from '../gabarits/poudre.js';

export const GABARITS = { sablier, chocolat, breloque, artefact, bombeFumee, tasse, plume, amuletteAncre, boussoleFolle, poudre };

export const OBJETS = {
  // ---- sabliers : de poche (bois, sable ocre, posé) et suspendu (or, sable qui luit, chaîne, gemmes) ----
  sablierPoche: { gabarit: 'sablier', nom: 'Sablier de poche', vue: { az: 24, el: 14 },
    reglages: { bois: '#3e2410', boisClair: '#5e3a1c', sable: '#b85c12', sableClair: '#cf7a1e', opacite: .2, hauteur: .52 } },
  peFioleL: { gabarit: 'sablier', nom: 'Sablier suspendu', vue: { az: 20, el: 12 }, pose: { rz: .12 },
    reglages: { cadre: 'metal', metal: '#d9a84e', metalNom: 'or', clair: '#f6d68a', sable: '#0c6aa8', sableClair: '#168ccc', sableMat: 'lumineux', torsade: true, opacite: .16,
      rayon: .2, gemmes: ['#c4162c', '#2f6fe0', '#1faa5a'], gemmeHaut: '#c4162c', suspendu: true, chaine: 1, etoiles: 5, etoile: '#ffcf5a', haut: .5, bas: .5 } },

  // ---- friandise ----
  potionCelerite: { gabarit: 'chocolat', nom: 'Barre de chocolat', vue: { az: 10, el: 42 }, pose: { ry: .95 },   // croquée, papier d'or déchiré, bande rouge à l'éclair
    reglages: { ouvert: .5 } },

  // ---- argent de poche : breloque à pièce percée (commun), scarabée ailé (rare) ----
  painVoyageur: { gabarit: 'breloque', nom: 'Petite breloque', vue: { az: 18, el: 8 }, pose: { rz: .18 },
    reglages: {} },
  coffretEpices: { gabarit: 'artefact', nom: 'Artéfact ancien', vue: { az: 8, el: 10 },
    reglages: {} },

  // ---- défense, réconfort ----
  bombeFumigene: { gabarit: 'bombeFumee', nom: 'Bombe fumigène', vue: { az: 22, el: 14 },
    reglages: {} },
  tasseDeThe: { gabarit: 'tasse', nom: 'Tasse de thé', vue: { az: 20, el: 24 },
    reglages: {} },

  // ---- effets de quelques tours : plume d'envol, amulette ancre, boussole affolée ----
  cdEnvol: { gabarit: 'plume', nom: "Plume d'envol", vue: { az: 6, el: 8 }, pose: { rz: .8 },
    reglages: {} },
  cdGarde: { gabarit: 'amuletteAncre', nom: 'Amulette de garde', vue: { az: 12, el: 6 },
    reglages: {} },
  cdBoussoleFolle: { gabarit: 'boussoleFolle', nom: 'Boussole folle', vue: { az: 14, el: 8 }, pose: { rz: -.12 },
    reglages: {} },

  // ---- magie ----
  nouvelObjet3: { gabarit: 'poudre', nom: 'Poudre de magie', vue: { az: 20, el: 18 },
    reglages: {} },
};
