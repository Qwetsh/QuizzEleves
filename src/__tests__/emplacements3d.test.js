import { describe, it, expect } from 'vitest';
import { SLOT_KEYS } from '../data/items';
import { CADRES, cases } from '../monde3d/menus/troc/cadre.js';
import { PLACES, choisirPlace } from '../monde3d/menus/boutique/poses.js';

// Le monde 3D suit les 4 emplacements d'équipement (coiffe, armure, bottes, accessoire).
describe('emplacements dans le monde 3D', () => {
  it('l’étal du troc a une case par pièce portée, sans chevauchement, dans chaque format', () => {
    for (const [f, c] of Object.entries(CADRES)) {
      const e = c.comptoir.etal;
      for (const cote of [-1, 1]) for (let n = 0; n <= 12; n += 1) {
        const P = cases(e, cote, n); const tout = [...Object.values(P.equip), ...P.bag];
        expect(Object.keys(P.equip), f).toEqual(SLOT_KEYS); expect(P.bag).toHaveLength(n);
        for (let i = 0; i < tout.length; i += 1) for (let j = i + 1; j < tout.length; j += 1) {
          const [a, b] = [tout[i], tout[j]]; expect(Math.abs(a[0] - b[0]) >= e.pas * 0.95 || Math.abs(a[1] - b[1]) >= e.haut * 0.95, `${f} ${cote} ${n}`).toBe(true);
        }
        for (const [x, y] of tout) { expect(Math.abs(x)).toBeLessThanOrEqual((e.cols - 1) * e.pas / 2 + 1e-9); expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual((e.rangs - 1) * e.haut + 1e-9); }
      }
    }
  });
  it('la boutique pose des bottes sur leur place, puis sur une place d’équipement libre', () => {
    expect(PLACES.some((p) => p.genre === 'boots')).toBe(true);
    expect(choisirPlace('boots', PLACES, () => 'libre').genre).toBe('boots');
    const ailleurs = choisirPlace('boots', PLACES, (p) => (p.genre === 'boots' ? 'pris' : 'libre'));
    expect(ailleurs.genre).not.toBe('consumable');
    for (const s of SLOT_KEYS) expect(PLACES.some((p) => p.genre === s), s).toBe(true);
  });
});
