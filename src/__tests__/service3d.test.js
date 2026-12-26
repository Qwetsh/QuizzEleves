import { describe, expect, it } from 'vitest';
import { brouillon } from '../components/Game/useForgeService';
import { changements } from '../monde3d/tour/volumes/service';
import { faceSig } from '../logic/forge';

const client = { dieFaces: [1, 2, 3, 4, 5, 6].map((b) => ({ base: b, value: b, effects: [] })) };
const stock = [{ value: 9, effects: [{ type: 'prime', tier: 1 }], slot: 3 }, { value: 40, effects: [], slot: 1 }];
const lire = (fs) => brouillon(fs, client).map((d) => ({ sig: faceSig(d.face), neuve: d.drafted }));

describe('forge pour une autre équipe : le dé tel qu’il sera', () => {
  it('garde les six faces du client quand rien n’est posé', () => { const d = brouillon({ placements: {}, providerStock: stock }, client); expect(d).toHaveLength(6); expect(d.every((f) => !f.drafted)).toBe(true); expect(d.map((f) => f.face.value)).toEqual([1, 2, 3, 4, 5, 6]); });
  it('montre à sa place la face posée, avec ses effets et une valeur bornée', () => {
    const d = brouillon({ placements: { 2: 0, 0: 1 }, providerStock: stock }, client); expect(d[2]).toMatchObject({ drafted: true, face: { base: 3, value: 9 } }); expect(d[2].face.effects[0].type).toBe('prime'); expect(d[0].face.value).toBe(12); expect(d[1].drafted).toBe(false);
  });
  it('ne signale que les faces qui changent', () => {
    const vide = lire({ placements: {}, providerStock: stock }); const une = lire({ placements: { 2: 0 }, providerStock: stock });
    expect(changements(null, vide)).toEqual([]); expect(changements(vide, une)).toEqual([2]); expect(changements(une, vide)).toEqual([2]); expect(changements(une, lire({ placements: { 2: 0 }, providerStock: stock }))).toEqual([]);
  });
});
