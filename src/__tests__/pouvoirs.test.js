import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { CHARACTERS } from '../data/characters';
import { POWERS } from '../data/powers';
import ZONES from '../components/Pouvoirs/reperes.json';

const image = (n) => existsSync(new URL(`../assets/pouvoirs/${n}.webp`, import.meta.url));

describe('choix des pouvoirs : aucune image ne manque', () => {
  it('chaque personnage a sa planche, le pochoir de son écharpe et la place de sa tête', () => {
    const manque = CHARACTERS.map((c) => c.id).filter((id) => !(image(`heros/${id}`) && image(`heros/${id}-echarpe`) && ZONES.tetes[id]));
    expect(manque).toEqual([]);
  });
  it('chaque pouvoir a son île et son objet', () => {
    expect(Object.keys(POWERS).filter((k) => !(image(`ile-${k}`) && image(`objet-${k}`)))).toEqual([]);
  });
});
