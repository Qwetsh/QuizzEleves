import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { assembler } from '../monde3d/objets/assembler.js';
import * as catalogue from '../monde3d/objets/catalogue.js';
import * as fioles from '../monde3d/objets/familles/fioles.js';
import * as bibelots from '../monde3d/objets/familles/bibelots.js';
import * as drones from '../monde3d/objets/familles/drones.js';
import * as modules from '../monde3d/objets/familles/modules.js';
import * as tresors from '../monde3d/objets/familles/tresors.js';
import * as grimoires from '../monde3d/objets/familles/grimoires.js';
import * as flore from '../monde3d/objets/familles/ingredients-flore.js';
import * as mineraux from '../monde3d/objets/familles/ingredients-mineraux.js';
import * as potions from '../monde3d/objets/familles/potions.js';

/* Les consommables, ingrédients et potions ont un modèle 3D, qui sert à cuire leurs icônes (scripts/objets/photo.mjs) :
   le jeu lit les PNG obj3d-<clé>.png ; seul le laboratoire d'alchimie montre les modèles eux-mêmes (menus/alchimie/modeles.js).
   On vérifie que toutes les familles s'assemblent ensemble (aucun gabarit homonyme) et que chaque objet a son icône cuite. */
const NOUVELLES = { fioles, bibelots, drones, modules, tresors, grimoires, 'ingredients-flore': flore, 'ingredients-mineraux': mineraux, potions };
const icone = (cle) => existsSync(fileURLToPath(new URL(`../assets/items/obj3d-${cle}.png`, import.meta.url)));

const CONSOMMABLES = `potionHate potionCelerite elixirGeant painVoyageur coffretEpices banquetPartage sablierPoche bouclierBois cristalEnergie bombeFumigene
  feeFlacon tasseDeThe runeDAversesMaudites leChoixDuChef peBourseC peBourseR peBourseL peParieurC peParieurR peParieurL peFioleC peFioleR peFioleL
  peBoisC peBoisR peBoisL peLesteC peLesteR peLesteL pePiegeC pePiegeR pePiegeL peSerieC peSerieR peSerieL peEnigmeCG peColleHC peDefiCG peDefiHC
  peDefiHCL cdConcentration cdEnvol cdGarde cdMalediction cdBoussoleFolle parcheminRetour drapeauBlanc flaconDOr systemeDeHacking pointDeControle
  nouvelObjet3 nouvelObjet2 livreDeSort livreDesRunes nouvelObjet4 declarationDeGuerre moduleDeDuelPokemon fioleSangsue sceauSilence baillonOsier
  pacteReclus poisonLent voleurDeVoix museliere brouilleurRunique potionMiroir fioleInsaisissable elixirCoffreFort voeuSilence parcheminVierge`.split(/\s+/);
const INGREDIENTS = `herbeSolaire roseeMatin champNuit silexAncien pousseVive plumeCorbeau sableDore ecorceRunique baieEcarlate ailePapillon
  crinMetal larmeLune epineRonce cristalFoudre cendreVolcan mielSauvage osDragon vifArgent fleurAbysse coeurEtoile`.split(/\s+/);

describe('icônes 3D des consommables, ingrédients et potions', () => {
  const { OBJETS3D } = assembler({ ...NOUVELLES, equipement: { GABARITS: catalogue.GABARITS, OBJETS: catalogue.OBJETS3D } });

  it('toutes les familles s’assemblent avec l’équipement', () => {
    expect(Object.keys(OBJETS3D).length).toBe(Object.keys(catalogue.OBJETS3D).length + 70 + 20 + 120);
  });
  it('l’équipement porté ne charge pas ces familles', () => {
    for (const k of [...CONSOMMABLES, ...INGREDIENTS]) expect(catalogue.OBJETS3D[k]).toBeUndefined();
  });
  it.each([...CONSOMMABLES, ...INGREDIENTS])('%s : modèle et icône', (k) => {
    expect(OBJETS3D[k]).toBeTruthy(); expect(icone(k)).toBe(true);
  });
  it('potions : 120 couples effet × élément, chacun avec son icône', () => {
    const cles = Object.keys(potions.OBJETS);
    expect(cles).toHaveLength(120);
    for (const k of cles) { expect(k).toMatch(/^potion-[a-z]+-[a-z]+$/); expect(icone(k)).toBe(true); }
  });
});
