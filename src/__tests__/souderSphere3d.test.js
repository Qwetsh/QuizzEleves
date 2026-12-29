import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { entourer } from '../monde3d/page/souder.js';

const formes = () => {
  const L = [new THREE.BoxGeometry(1, 2, 3), new THREE.SphereGeometry(0.7, 9, 7), new THREE.TorusKnotGeometry(2, 0.3, 40, 6), new THREE.ConeGeometry(0.01, 40, 3)];
  let n = 7; const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  for (let k = 1; k < 30; k++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: 9 * k }, () => (r() - 0.4) * 10 ** (k % 5)), 3)); L.push(g); }
  L.forEach((g, i) => g.applyMatrix4(new THREE.Matrix4().makeRotationY(i).setPosition(i * 3.1, -i, 0.37)));
  return L;
};

describe('entourer : la même sphère que three, plus vite', () => {
  it('donne exactement le même centre et le même rayon', () => {
    for (const g of formes()) {
      const h = g.clone(); h.boundingSphere = null; h.computeBoundingSphere();
      g.boundingSphere = null; entourer(g);
      expect(g.boundingSphere.center.toArray()).toEqual(h.boundingSphere.center.toArray());
      expect(g.boundingSphere.radius).toBe(h.boundingSphere.radius);
    }
  });
  it('laisse three s’occuper des formes particulières', () => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Int16Array.from([0, 0, 0, 4, 0, 0, 0, 2, 0]), 3));
    entourer(g); expect(g.boundingSphere.radius).toBeCloseTo(Math.hypot(2, 1), 6);
    const vide = new THREE.BufferGeometry(); vide.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3));
    expect(() => entourer(vide)).not.toThrow();
  });
});
