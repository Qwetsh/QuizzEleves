/* Place un objet là où l'on veut dans le CADRE du jeu (et non la fenêtre), pour la caméra au repos d'une vue { cible, dist, az, el, fov }.
   r.poser(objet, x, y en pixels, distance, pixels par unité). Même calcul de recul que le théâtre pour les écrans étroits. */
import { THREE } from '../../socle/index.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export function repere(vue, l, h) {
  const c = new THREE.PerspectiveCamera(vue.fov, l / h, .1, 400), a = (vue.az || 0) * Math.PI / 180, e = (vue.el ?? 12) * Math.PI / 180, d = vue.dist * Math.max(1, 1.6 / c.aspect), o = V3(...vue.cible);
  c.position.set(o.x + Math.sin(a) * Math.cos(e) * d, o.y + Math.sin(e) * d, o.z + Math.cos(a) * Math.cos(e) * d); c.lookAt(o); c.updateMatrixWorld();
  const T = Math.tan(vue.fov * Math.PI / 360), av = V3(0, 0, -1).applyQuaternion(c.quaternion), dr = V3(1, 0, 0).applyQuaternion(c.quaternion), ha = V3(0, 1, 0).applyQuaternion(c.quaternion);
  const r = { camera: c, d, av, dr, ha, px: q => 2 * T * q / h, point: (x, y, q = d) => c.position.clone().addScaledVector(av, q).addScaledVector(dr, (x - l / 2) * r.px(q)).addScaledVector(ha, (h / 2 - y) * r.px(q)),
    poser(ob, x, y, q = d, n = 100) { ob.position.copy(r.point(x, y, q)); ob.quaternion.copy(c.quaternion); ob.scale.setScalar(n * r.px(q)); return ob; } }; return r;
}
