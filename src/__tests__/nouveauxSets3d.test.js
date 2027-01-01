import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { pion } from '../monde3d/plateau/pieces/pions.js';
import { enVolume } from '../monde3d/page/heros.js';
import { vetir } from '../monde3d/menus/inventaire/pion-vetu.js';
import { FAMILLES_SETS, deLaPlace } from '../monde3d/objets/sets.js';
import { SETS } from '../data/sets.js';

// Les pièces des sets sculptés en janvier 2027 : ce que la base attend, ce que le code connaît et ce que porte un pion.
const objets = JSON.parse(readFileSync(new URL('../../scripts/objets/nouveaux-sets.json', import.meta.url), 'utf8'));
const PLACES = ['head', 'body', 'boots', 'feet'], sets = [...new Set(objets.map((o) => o.set_key))];
const PORTEURS = ['aviatrice', 'ours', 'robot', 'capitaine', 'loup', 'exploratrice', 'renard', 'dragon'];

describe('nouveaux sets en 3D', () => {
  it('quatre pièces par set, toutes sculptées, photographiées et décrites', () => {
    const sculptes = Object.assign({}, ...Object.values(FAMILLES_SETS).map((f) => f.OBJETS));
    expect(Object.keys(sculptes).sort()).toEqual(objets.map((o) => o.key).sort());
    for (const s of sets) { expect(SETS[s]?.size).toBe(4); expect(objets.filter((o) => o.set_key === s).map((o) => o.slot).sort()).toEqual([...PLACES].sort()); }
    for (const o of objets) {
      expect(sculptes[o.key].place).toBe(o.slot);
      expect(sculptes[o.key].nom).toBe(o.name);
      expect(o.img).toBe(`obj3d-${o.key}`);
      expect(existsSync(new URL(`../assets/items/${o.img}.png`, import.meta.url)), o.img).toBe(true);
    }
    for (const p of PLACES) expect(Object.keys(deLaPlace(p).OBJETS).length).toBe(sets.length);
  });
  it.each(sets.map((s, i) => [s, PORTEURS[i]]))('%s se porte sur le pion %s', async (s, id) => {
    const p = pion(enVolume(id), '#46b8ff', { echarpe: '#46b8ff' }), nus = new Set(p.groupe.children);
    const tenue = Object.fromEntries(objets.filter((o) => o.set_key === s).map((o) => [o.slot, o.key]));
    await vetir(p, id, '#46b8ff', tenue);
    const pieces = p.groupe.children.filter((o) => o.isSkinnedMesh && !nus.has(o));
    expect(pieces.length).toBeGreaterThan(3);
    for (const o of pieces) { const a = o.geometry.attributes.position.array; let ok = true; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) { ok = false; break; } expect(ok).toBe(true); }
  }, 60000);
});
