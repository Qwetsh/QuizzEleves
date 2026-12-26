/* VUE DÉGAGÉE : pour chaque case, de quel côté regarder pour qu'aucun toit ni arbre ne la cache.
   La maquette avait des angles préparés à l'avance ; ici le nombre de cases change à chaque partie, donc on relève
   une fois la hauteur du décor sur une grille, puis on suit le regard dessus (quasi gratuit). */
import { THREE } from '../socle/index.js';
const N = 112; const PAS = 0.5; const MI = N / 2;

export function mesurer(groupe) {
  const H = new Float32Array(N * N).fill(-99); const v = new THREE.Vector3(); const m = new THREE.Matrix4(); const inv = new THREE.Matrix4(); const R = new THREE.Matrix4(); const e = new THREE.Vector3();
  const noter = (x, y, z) => { const i = Math.floor(x / PAS + MI); const j = Math.floor(z / PAS + MI); if (i < 0 || j < 0 || i >= N || j >= N) return; const k = j * N + i; if (y > H[k]) H[k] = y; };
  groupe.updateMatrixWorld(true); inv.copy(groupe.matrixWorld).invert();
  groupe.traverse((o) => {
    if (!o.isMesh || o.name === 'gazon' || o.material.transparent || !o.material.isMeshStandardMaterial) return;
    const P = o.geometry.attributes.position; if (!P?.array) return; R.multiplyMatrices(inv, o.matrixWorld);
    if (!o.isInstancedMesh) { const pas = P.count > 60000 ? 2 : 1; for (let i = 0; i < P.count; i += pas) { v.fromBufferAttribute(P, i).applyMatrix4(R); noter(v.x, v.y, v.z); } return; }
    // semis : une silhouette par exemplaire suffit (les petits, plus bas qu'un personnage, ne gênent pas)
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m); m.premultiply(R); v.set((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2).applyMatrix4(m); e.setFromMatrixScale(m);
      const q = Math.min((b.max.x - b.min.x) * e.x, (b.max.z - b.min.z) * e.z) * 0.36; if (q < 0.2) { noter(v.x, v.y, v.z); continue; }
      for (let x = -q; x <= q; x += PAS) for (let z = -q; z <= q; z += PAS) if (x * x + z * z <= q * q) noter(v.x + x, v.y, v.z + z);
    }
  });
  return H;
}

const ESSAIS = [8, -14, 28, -34, 48, -54];
/** Meilleur angle (degrés) pour regarder le point local (x, y, z) d'une île, à l'élévation el. */
export function regardDegage(H, p, el = 34) {
  const te = Math.tan((el * Math.PI) / 180); let mieux = 8; let prix = Infinity;
  for (const az of ESSAIS) {
    const a = (az * Math.PI) / 180; const sx = Math.sin(a); const sz = Math.cos(a); let gene = 0;
    for (const dx of [0, 0.4, -0.4]) for (let d = 1.3; d < 26; d += 0.4) {
      const x = p.x + dx * sz + sx * d; const z = p.z - dx * sx + sz * d; const i = Math.floor(x / PAS + MI); const j = Math.floor(z / PAS + MI);
      if (i < 0 || j < 0 || i >= N || j >= N) break; if (H[j * N + i] > p.y + 0.55 + d * te) { gene += 1; break; }
    }
    if (gene < prix) { prix = gene; mieux = az; } if (!gene) break;
  }
  return mieux;
}
