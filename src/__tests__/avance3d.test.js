import { describe, it, expect } from 'vitest';
import { affichageConseille } from '../logic/affichage';
import { modelesProbables, MODELES } from '../monde3d/plan';
import { composeSpaceBoard, continentDe } from '../logic/mapComposer';
import { planDe } from '../monde3d/usePlan';

describe('affichage conseillé', () => {
  it('beau sur un ordinateur, moins sur ce qui ne suivrait pas', () => {
    expect(affichageConseille({ webgl2: true, memoire: 8 })).toBe('beau');
    expect(affichageConseille({ webgl2: true })).toBe('beau');
    expect(affichageConseille({ webgl2: true, memoire: 2 })).toBe('allege');
    expect(affichageConseille({ webgl2: true, chutes: 1 })).toBe('allege');
    expect(affichageConseille({ webgl2: true, chutes: 2 })).toBe('classique');
    expect(affichageConseille({ webgl2: true, logiciel: true })).toBe('classique');
    expect(affichageConseille({ mobile: true, webgl2: true })).toBe('classique');
    expect(affichageConseille({})).toBe('classique');
  });
});
describe('îles probables', () => {
  const themes = (l) => l.map((s) => (continentDe(s).img || s).replace(/^cont-/, ''));
  it('rien sans thème, huit îles au plus', () => { expect(modelesProbables([])).toEqual([]); expect(modelesProbables(MODELES)).toHaveLength(8); });
  it('six thèmes ayant leur île, six voies : exactement les îles du plateau tiré', () => {
    const l = ['plantes_botanique', 'moyen_age', 'astronomie_espace', 'maths_logique', 'jeux_video', 'corps_humain_sante'];
    const { nodes, space } = composeSpaceBoard({ nbSections: 3, subjects: l });
    expect(planDe(nodes, space).iles.map((i) => i.modele).sort()).toEqual(modelesProbables(themes(l)).sort());
  });
  it('un seul thème : autant d’îles que de voies', () => { expect(modelesProbables(['moyen_age'], 2)).toHaveLength(4); });
});
