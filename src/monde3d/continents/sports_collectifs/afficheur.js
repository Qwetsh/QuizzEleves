/* AFFICHEURS : tous les chiffres lumineux de l'île (scores, chronomètres) dans un seul maillage à sept segments. const i = A.poser(k, x, y, z, h, couleur) ; A.mettre(i, 7) (null : éteint). */
import { THREE, mat } from '../../socle/index.js';
import { coul } from './communs.js';
const BITS = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111], SEG = [[0, 1, .4, 0], [.24, .52, 0, .4], [.24, .06, 0, .4], [0, 0, .4, 0], [-.24, .06, 0, .4], [-.24, .52, 0, .4], [0, .5, .4, 0]]; // a b c d e f g : centre x, bas y, largeur, hauteur (chiffre de 1 de haut)
export class Afficheurs {
  constructor() { this.L = []; }
  poser(k, x, y, z, h, c = '#ffd23f') { k.pousse(x, y, z, 0, h); this.L.push({ M: k.M.at(-1).clone(), c, v: -1 }); k.tire(); return this.L.length - 1; }
  maille(parent, force = 1.5) { const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), o = this.o = new THREE.InstancedMesh(g, mat('lumineux'), this.L.length * 7), P = g.attributes.position; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(P.count * 3).fill(1), 3)); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.name = 'afficheurs'; o.userData.vif = true;
    const O = new THREE.Object3D(); this.S = []; for (const d of this.L) for (const [x, y, l, h] of SEG) { O.position.set(x, y + h / 2, 0); O.scale.set(l || .11, h || .11, .05); O.updateMatrix(); this.S.push(d.M.clone().multiply(O.matrix)); } this.L.forEach((d, i) => { const c = coul(d.c).clone().multiplyScalar(force); for (let j = 0; j < 7; j++) { o.setMatrixAt(i * 7 + j, this.S[i * 7 + j]); o.setColorAt(i * 7 + j, c); } d.v = -1; }); parent.add(o); return this; }
  mettre(i, v) { const d = this.L[i]; if (d.v === v) return; d.v = v; const b = v === null || v < 0 ? 0 : BITS[v % 10]; for (let j = 0; j < 7; j++) if (b >> j & 1) this.o.setMatrixAt(i * 7 + j, this.S[i * 7 + j]); else this.o.instanceMatrix.array.fill(0, (i * 7 + j) * 16, (i * 7 + j) * 16 + 16); this.o.instanceMatrix.needsUpdate = true; }
  /* Nombre à deux chiffres [dizaines, unités] ; zéro de tête éteint */
  nombre(L, v) { this.mettre(L[1], v % 10); this.mettre(L[0], v > 9 ? Math.floor(v / 10) % 10 : null); }
}
