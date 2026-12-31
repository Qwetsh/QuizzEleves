import { describe, it, expect, beforeEach } from 'vitest';
import * as THREE from 'three';
import { CHARACTERS } from '../data/characters';
import { heros } from '../monde3d/menus/inventaire/heros.js';
import { REGLAGES } from '../monde3d/menus/inventaire/reglages-heros.js';
import { OBJETS as BIJOUX3D } from '../monde3d/objets/familles/bijoux.js';
import { OBJETS as DIVERS3D } from '../monde3d/objets/familles/objets.js';
import { EN3D, piece3d, accessoire, accroche } from '../monde3d/menus/inventaire/vetements.js';

const finir = (g) => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };

describe('accessoires portés par les héros de l’inventaire', () => {
  beforeEach(() => new Promise((r) => { setTimeout(r); }));
  // Les accessoires du catalogue 3D : chacun se porte quelque part, à taille de héros, son point d'attache à l'origine.
  it.each(Object.keys({ ...BIJOUX3D, ...DIVERS3D }))('accessoire %s', (k) => {
    const a = accessoire(k); expect(['cou', 'collier', 'poitrine', 'ceinture']).toContain(a.ou); expect(accessoire(k)).toBe(a);
    a.objet.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(a.objet), t = b.getSize(new THREE.Vector3()); let n = 0; a.objet.traverse((o) => { if (o.isMesh) n += 1; });
    expect(n).toBeGreaterThan(0); expect(Math.max(t.x, t.y, t.z)).toBeLessThan(.56); expect(Math.max(t.x, t.y, t.z)).toBeGreaterThan(.1);
    if (a.ou !== 'collier') { expect(Math.abs(b.min.z)).toBeLessThan(.01); expect(Math.abs(b.min.x + b.max.x)).toBeLessThan(.01); }
    if (a.ou === 'cou') expect(Math.abs(b.max.y)).toBeLessThan(.01); if (a.ou === 'ceinture') expect(b.max.y).toBeCloseTo(.135, 2); // sa lanière monte à la ceinture
    if (a.ou === 'cou') expect(a.lien.couleur).toMatch(/^#/);
  }, 20000);
  it('accessoire inconnu : pas de volume', () => { expect(accessoire(null)).toBeNull(); expect(accessoire('setNatureHead')).toBeNull(); expect(piece3d('feet', 'peBesaceC')).toBeNull(); });
  // Ceinture et poitrine : au bord du corps de chaque personnage, armure comprise (sous une robe, le bord est celui de la robe).
  const ecart = (A) => Math.hypot(A.p.x, A.p.z);
  it.each(CHARACTERS.filter((c) => !REGLAGES[c.id]?.vol).map((c) => c.id))('%s : accroches', (id) => {
    const h = finir(heros(id, '#2f8bff')), c0 = accroche(h, 'ceinture', .2), p0 = accroche(h, 'poitrine');
    expect(c0).toMatchObject({ os: 'bassin' }); expect(ecart(c0)).toBeGreaterThan(.15); expect(ecart(c0)).toBeLessThan(.8);
    expect(p0).toMatchObject({ os: 'torse' }); expect(ecart(p0)).toBeGreaterThan(.1); expect(ecart(p0)).toBeLessThan(.7);
    h.porter({ head: null, body: EN3D + 'setSageBody' }); const c1 = accroche(h, 'ceinture', .2); expect(ecart(c1)).toBeGreaterThan(.3); expect(ecart(c1)).toBeLessThan(.8);
  }, 60000);
});
