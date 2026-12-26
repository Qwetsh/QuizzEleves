import { describe, it, expect } from 'vitest';
import { composeSpaceBoard } from '../logic/mapComposer';
import { planifier } from '../monde3d/plan';
import { bande, grappes, rangs } from '../monde3d/hud/calculs';

const plateau = (r = {}) => composeSpaceBoard({ casesParVoie: 5, nbSections: 3, voieFinale: 'court-long', couloirsMix: 2, eventEveryX: 3, ...r });

describe('carte de la traversée', () => {
  it('garde l’ordre du plateau, du départ au portail, sans rien laisser sortir', () => {
    for (const nbSections of [1, 2, 3, 4]) for (const voieFinale of ['court-long', 'unique', 'aucune']) {
      const { nodes } = plateau({ nbSections, voieFinale }); const plan = planifier(nodes); const b = bande(plan, nodes);
      expect(b.iles).toHaveLength(plan.iles.length);
      for (const id of Object.keys(nodes)) { const x = b.lieu(id); expect(x).toBeGreaterThanOrEqual(b.x0); expect(x).toBeLessThanOrEqual(b.x1); }
      const ordre = Object.keys(nodes).sort((p, q) => plan.places[p].x - plan.places[q].x).map(b.lieu);
      ordre.forEach((x, i) => { if (i) expect(x).toBeGreaterThanOrEqual(ordre[i - 1] - 1e-9); });
      expect(b.lieu('depart')).toBeCloseTo(b.x0); expect(b.lieu('arrivee')).toBeCloseTo(b.x1);
      expect(b.d).not.toMatch(/NaN|undefined/);
    }
  });
});

describe('jetons des équipes', () => {
  it('range de 1 à 6 équipes au même endroit sans qu’elles se recouvrent', () => {
    for (let n = 1; n <= 6; n++) {
      const g = grappes(Array(n).fill(40)); expect(g).toHaveLength(n);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) expect(Math.hypot(g[i].dx - g[j].dx, g[i].dy - g[j].dy)).toBeGreaterThanOrEqual(26);
    }
  });
  it('laisse seules les équipes éloignées, et garde l’indice de chacune', () => {
    const g = grappes([80, 10, 11, 50]);
    expect(g.map((x) => x.nb)).toEqual([1, 2, 2, 1]); expect(g[0].x).toBe(80); expect(g[3].x).toBe(50); expect(g[1].dx).toBeLessThan(g[2].dx);
  });
});

describe('rang des équipes', () => {
  it('suit la distance à l’arrivée ; les ex æquo partagent leur rang', () => {
    const { nodes } = plateau(); expect(rangs(nodes, ['depart', 'arrivee', 'jin_1', 'jin_1'])).toEqual([4, 1, 2, 2]);
  });
});
