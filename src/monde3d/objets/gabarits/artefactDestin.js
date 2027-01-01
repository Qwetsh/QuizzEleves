/* ARTÉFACT DU DESTIN : un dé de gemme dressé sur la pointe, points d'or incrustés, tenu par trois griffes au-dessus d'un pied d'or tourné
   (gradins, perles, six gemmes autour du socle), un anneau d'or incliné qui gravite autour, et quelques étincelles.
   artefactDestin({ or, clair, gemme, points, taille, gemmes, anneau, etincelles, etincelle, tour })
   Le dé tient sur son coin 1-2-3 : les faces 4, 5 et 6 regardent le ciel.
   gemme : couleur du dé ; points : couleur des points ; taille : arête du dé ; gemmes : six couleurs autour du socle ;
   anneau : { couleur, gemmes: [couleurs], incline } (false : pas d'anneau) ; tour : rotation du dé autour de la verticale.
   Exporte aussi poserDe(k, x, y, z, { taille, corps, corpsNom, point, pointNom, creux, quat, rx, ry, rz }) : un dé à six faces centré en (x, y, z)
   (faces +y 1, +z 2, +x 3, -x 4, -z 5, -y 6 : les faces opposées font 7) ; quat : orientation (THREE.Quaternion), sinon rx, ry, rz.
   Repère : posé sur y = 0, dé dressé au-dessus du pied. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

const POINTS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
const FACES = [[1, 0, 0, 0], [2, Math.PI / 2, 0, 0], [3, 0, 0, -Math.PI / 2], [4, 0, 0, Math.PI / 2], [5, -Math.PI / 2, 0, 0], [6, Math.PI, 0, 0]];   // valeur, rx, ry, rz : le +y local va sur la face

export function poserDe(k, x, y, z, { taille = .1, corps = '#f2efe6', corpsNom = 'lisse', point = '#14161e', pointNom = 'email', creux = true, un = null, quat = null, rx = 0, ry = 0, rz = 0 } = {}) {
  const s = taille, e = new THREE.Euler(rx, ry, rz, 'YXZ'); if (quat) e.setFromQuaternion(quat, 'YXZ');
  k.pousse(x, y, z, e.y, 1, e.x, e.z);
  k.boite(corpsNom, corps, s, s, s, 0, -s / 2, 0);
  for (const [v, fx, fy, fz] of FACES) { k.pousse(0, 0, 0, fy, 1, fx, fz);
    for (const [a, b] of POINTS[v]) { const r = v === 1 ? s * .14 : s * (v === 6 ? .085 : .095); k.boule(pointNom, v === 1 && un ? un : point, r, a * s * .27, s / 2 + (creux ? -r * .15 : r * .05), b * s * .27, { n: 14, sy: .32 }); }
    k.tire(); }
  return k.tire();
}

export function artefactDestin(P = {}) {
  const o = { or: '#e0ae48', clair: '#f6dc8a', gemme: '#6a24c8', points: '#f6dc8a', taille: .2, gemmes: ['#c4162c', '#e8b52a', '#1faa5a', '#2f6fe0', '#8a3ae0', '#e8601c'],
    anneau: { couleur: '#e0ae48', gemmes: ['#2fd0e0', '#e83a8a', '#2fd0e0', '#e83a8a'], incline: [1.18, .35] }, etincelles: 3, etincelle: '#ffd24a', tour: .5, ...P };
  const k = new Kit(97); k.varie = .03;
  // pied d'or tourné : socle à gradins, tige à nœud, coupe
  k.tour('or', o.or, [[0, 0], [.16, 0], [.17, .012], [.165, .03], [.13, .036], [.12, .055], [.085, .062], [.05, .075], [.032, .1], [.03, .12], [.045, .132], [.03, .144], [.028, .16], [.05, .176], [.075, .19], [.07, .196], [0, .196]], 48);
  k.tore('or', o.clair, .166, .006, 0, .02, 0, { rx: Math.PI / 2, n: 48 }); k.tore('or', o.clair, .046, .007, 0, .132, 0, { rx: Math.PI / 2, n: 24 });
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; k.boule('or', o.clair, .0065, Math.cos(a) * .125, .058, Math.sin(a) * .125, { n: 8 }); }
  o.gemmes.forEach((c, i) => { const a = i / 6 * Math.PI * 2 + .3; k.pousse(Math.cos(a) * .152, .034, Math.sin(a) * .152, Math.PI / 2 - a, 1, -.9); k.tore('or', o.clair, .019, .005, 0, 0, 0, { n: 16 }); k.boule('gemme', c, .017, 0, 0, .003, { n: 7, sz: .7 }); k.tire(); });
  // dé dressé sur la pointe : la grande diagonale à la verticale
  const s = o.taille, yd = .2 + s * Math.sqrt(3) / 2, q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.tour).multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-1, -1, -1).normalize(), new THREE.Vector3(0, 1, 0)));
  poserDe(k, 0, yd, 0, { taille: s, corps: o.gemme, corpsNom: 'gemme', point: o.points, pointNom: 'or', creux: false, quat: q });
  // trois griffes : de la coupe vers les trois arêtes qui partent du coin bas du dé (+1, +1, +1 dans son repère)
  for (let i = 0; i < 3; i++) {
    const v = new THREE.Vector3(1, 1, 1).sub(new THREE.Vector3(...[[1, 0, 0], [0, 1, 0], [0, 0, 1]][i]).multiplyScalar(1.1)).multiplyScalar(s / 2).applyQuaternion(q).add(new THREE.Vector3(0, yd, 0));
    const a = Math.atan2(v.z, v.x), r0 = .06;
    k.tube('or', o.or, [[Math.cos(a) * r0, .19, Math.sin(a) * r0], [Math.cos(a) * (r0 + .03), .215, Math.sin(a) * (r0 + .03)], [v.x * 1.15, v.y - .01, v.z * 1.15], [v.x * 1.04, v.y + .012, v.z * 1.04]], .011, 24, 8);
    k.boule('or', o.clair, .014, v.x * 1.04, v.y + .012, v.z * 1.04, { n: 10 });
  }
  // anneau qui gravite autour du dé
  if (o.anneau) { const A = o.anneau, [ix, iz] = A.incline || [1.2, .3], R = s * 1.18;
    k.pousse(0, yd, 0, 0, 1, ix, iz); k.tore('or', A.couleur || o.or, R, .012, 0, 0, 0, { n: 72 });
    (A.gemmes || []).forEach((c, i) => { const a = i / A.gemmes.length * Math.PI * 2 + .4; k.boule('or', o.clair, .02, Math.cos(a) * R, Math.sin(a) * R, 0, { n: 12 }); k.boule('gemme', c, .016, Math.cos(a) * R, Math.sin(a) * R, .012, { n: 7, sz: .7 }); k.boule('gemme', c, .016, Math.cos(a) * R, Math.sin(a) * R, -.012, { n: 7, sz: .7 }); });
    k.tire(); }
  for (let i = 0; i < o.etincelles; i++) { const [x, y, z, t] = [[-.22, yd + .14, .05, 1], [.25, yd + .1, .08, .75], [.16, yd + .26, -.02, .6]][i % 3]; k.plaque('lumineux', o.etincelle, etoile(.045 * t, .009 * t, 4), .004, x, y, z); }
  return new THREE.Group().add(monter(k));
}
