import { describe, it, expect } from 'vitest';
import { CHARACTERS } from '../data/characters';
import { pion } from '../monde3d/plateau/pieces/pions.js';
import { enVolume } from '../monde3d/page/heros.js';
import { portrait } from '../monde3d/hud/images';

// Chaque personnage du jeu a son pion en volume, assez léger, entier et debout sur sa case.
describe('pions en volume', () => {
  // six maillages pour le singe : sa bulle de verre
  it.each(CHARACTERS.map((c) => c.id))('%s', (id) => {
    const nom = enVolume(id); expect(nom).toBeTruthy();
    const p = pion(nom, '#2f8bff', { echarpe: '#2f8bff' }); let triangles = 0; let maillages = 0; let bas = 9; let haut = -9;
    p.groupe.userData.marche = 1; for (let i = 0; i < 20; i += 1) p.maj(i * 0.05, 0.05); p.groupe.updateMatrixWorld(true);
    p.groupe.traverse((o) => {
      if (o.isBone) expect(o.matrixWorld.elements.every(Number.isFinite)).toBe(true);
      if (!o.isMesh) return; const g = o.geometry.attributes; maillages += 1; triangles += g.position.count / 3;
      for (let i = 0; i < g.position.count; i += 1) { const y = g.position.getY(i); if (!Number.isFinite(y + g.position.getX(i) + g.position.getZ(i) + g.normal.getX(i))) throw new Error(`${o.name} : point cassé`); bas = Math.min(bas, y); haut = Math.max(haut, y); }
    });
    expect(maillages).toBeLessThanOrEqual(id === 'singe' ? 6 : 5); expect(triangles).toBeLessThanOrEqual(60000);
    expect(bas).toBeGreaterThan(-0.05); expect(haut).toBeGreaterThan(0.95); expect(haut).toBeLessThan(1.5);
  });
});

// Chaque personnage a son portrait en deux calques : lui, et son écharpe à teindre.
describe('portraits en volume', () => {
  it.each(CHARACTERS.map((c) => c.id))('%s', (id) => { const p = portrait(id); expect(p?.corps).toBeTruthy(); expect(p?.echarpe).toBeTruthy(); });
});
