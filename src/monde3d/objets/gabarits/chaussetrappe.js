/* CHAUSSE-TRAPPE : petits tétraèdres de pointes forgées (quatre pointes à six pans soudées sur un nœud), posés sur trois pointes, la quatrième en l'air ;
   fer sombre avec des pointes rouillées.
   chaussetrappe({ fer, rouille, metalNom, rouilleNom, longueur, epaisseur, pans, poses })
   poses : [[x, z, echelle, tour, bascule], …] une chausse-trappe par pose (tour : rotation autour de la verticale ; bascule : penchée, en radians).
   Repère : posées sur y = 0. */
import { THREE, Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';

const Y = new THREE.Vector3(0, 1, 0);

export function chaussetrappe(P = {}) {
  const o = { fer: '#50545c', rouille: '#3e2616', metalNom: 'metal', rouilleNom: 'galet', longueur: .2, epaisseur: .046, pans: 6, poses: [[0, .05, 1, .3, 0], [-.15, -.09, .72, 1.3, .12], [.16, -.1, .66, 2.2, -.12]], ...P };
  const k = new Kit(127); k.varie = .06;
  const dirs = [Y.clone(), ...[0, 1, 2].map(i => { const a = i / 3 * Math.PI * 2; return new THREE.Vector3(Math.sqrt(8 / 9) * Math.cos(a), -1 / 3, Math.sqrt(8 / 9) * Math.sin(a)); })];
  for (const [x, z, s, tour, bascule] of o.poses) {
    const L = o.longueur * s, r = o.epaisseur * s;
    k.pousse(x, L / 3 + .002, z, tour, 1, 0, bascule || 0);
    dirs.forEach((d, i) => {
      const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d), 'YXZ');
      k.pousse(0, 0, 0, e.y, 1, e.x, e.z);
      const c = i === 0 || (i + Math.round(tour * 3)) % 3 === 0 ? o.rouille : o.fer;
      const m = c === o.rouille ? o.rouilleNom : o.metalNom;
      k.cyl(m, c, r * .18, r, L * .82, o.pans, 0, 0, 0);   // pointe effilée
      k.cone(m, c, r * .18, L * .18, o.pans, 0, L * .82, 0);
      k.cyl(o.metalNom, o.fer, r * 1.03, r * 1.06, r * .5, o.pans, 0, r * .5, 0);   // bague forgée au pied de la pointe
      k.tire();
    });
    k.boule(o.metalNom, o.fer, r * 1.25, 0, 0, 0, { n: 14 });
    k.tire();
  }
  return new THREE.Group().add(monter(k));
}
