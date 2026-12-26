/* ALLÉGER : regroupe les sommets proches (même couleur, même os) et jette les triangles aplatis. alleger(geometrie, pas) → nouvelle géométrie non indexée ; normales et couleurs d'origine gardées. */
import { THREE } from '../../socle/index.js';
export function alleger(source, pas, garde) {
  const g = source.index ? source.toNonIndexed() : source, P = g.attributes.position, C = g.attributes.color, S = g.attributes.skinIndex, n = P.count, cases = new Map(), id = new Int32Array(n), som = [];
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = garde?.(x, y, z) ? pas * .3 : pas, a = Math.round(x / q) + 2048, b = Math.round(y / q) + 2048, c = Math.round(z / q) + 2048, t = C ? (C.getX(i) * 15 & 15) * 256 + (C.getY(i) * 15 & 15) * 16 + (C.getZ(i) * 15 & 15) : 0;
    const cle = ((a * 4096 + b) * 4096 + c) * 65536 + t * 16 + (S ? S.getX(i) : 0); let k = cases.get(cle); if (k === undefined) { k = som.length / 4; cases.set(cle, k); som.push(0, 0, 0, 0); } id[i] = k; som[k * 4] += x; som[k * 4 + 1] += y; som[k * 4 + 2] += z; som[k * 4 + 3]++;
  }
  const ok = []; for (let i = 0; i < n; i += 3) if (id[i] !== id[i + 1] && id[i + 1] !== id[i + 2] && id[i] !== id[i + 2]) ok.push(i, i + 1, i + 2);
  const r = new THREE.BufferGeometry(); for (const [nom, a] of Object.entries(g.attributes)) { const T = a.array.constructor, s = a.itemSize, v = new T(ok.length * s); ok.forEach((i, j) => { for (let q = 0; q < s; q++) v[j * s + q] = nom === 'position' ? som[id[i] * 4 + q] / som[id[i] * 4 + 3] : a.array[i * s + q]; }); r.setAttribute(nom, new THREE.BufferAttribute(v, s, a.normalized)); }
  return r;
}
