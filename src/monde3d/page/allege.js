/* ALLÈGEMENT : ce qui serait plus petit que quelques pixels n'est pas dessiné ; ce qui est hors champ n'est pas animé ; les ombres et l'ombrage de contact se relâchent de loin.
   On cache par les calques (layers), jamais par « visible » : les continents se servent de « visible » pour leurs propres animations. */
import { THREE, borne, MODE } from '../socle/index.js';
const TAN = Math.tan(Math.PI / 12); // demi-champ de 15°
export function creerAllegement(R, M) {
  const P0 = MODE.leger ? 4.5 : 2.2, P1 = MODE.leger ? 20 : 7; const paquets = [], b = new THREE.Box3(), m = new THREE.Matrix4(), s = new THREE.Vector3(), q = new THREE.Quaternion(), p = new THREE.Vector3(), cone = new THREE.Frustum(), vp = new THREE.Matrix4(), boule = new THREE.Sphere(); let img = 0;
  function peser(groupe, centre, rayon, maj, proche) {
    const L = []; groupe.updateMatrixWorld(true);
    const parcourir = f => proche ? groupe.children.forEach(f) : groupe.traverse(f); parcourir(o => { if (MODE.leger && o.isPoints) { L.push({ o, t: .3, ombre: false, plein: 0, herbe: false, vu: true, fin: 14 }); return; } if (!o.isMesh || !o.geometry?.attributes.position) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); let t = o.geometry.boundingSphere.radius, plus = 0;
      if (o.isInstancedMesh) { const n = o.count, pas = Math.max(1, n / 40 | 0); for (let i = 0; i < n; i += pas) { o.getMatrixAt(i, m); m.decompose(p, q, s); plus = Math.max(plus, s.x, s.y, s.z); } t *= plus || 1; if (o.instanceMatrix.usage === THREE.DynamicDrawUsage) t = Math.max(t, .3); }
      o.getWorldScale(s); t *= Math.max(s.x, s.y, s.z); if (o.material?.isShaderMaterial && !o.isInstancedMesh) t = MODE.leger && o.userData.cote ? o.userData.cote : 1e3; if (o.userData.taille !== undefined) t = o.userData.taille; // volutes, ciel, écrans : la taille vraie est dans le shader
      L.push({ o, t, ombre: o.castShadow, plein: o.isInstancedMesh ? o.count : 0, herbe: o.name === 'gazon' && o.isInstancedMesh, vu: true, fin: MODE.leger && o.userData.cote ? 12 : P0 }); });
    paquets.push({ groupe, centre, rayon, L, maj, dt: 0, cle: -1 });
  }
  for (const c of M.continents) peser(c.groupe, c.centre, 27, c.maj); for (const [g, r] of M.ilots) peser(g, g.position, r, null); (M.fixes || []).forEach((g, i) => peser(g, M.centresFixes[i], 58, null, true));
  const A = { actif: true, hauteur: 800, paquets, maj(t, dt, d) {
    img++; const cam = R.camera; cam.updateMatrixWorld(); cone.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const H = A.hauteur;
    for (const k of paquets) {
      boule.center.copy(k.centre); boule.radius = k.rayon; const vu = cone.intersectsSphere(boule), e = Math.max(1, cam.position.distanceTo(k.centre) - k.rayon * .55); k.dt += dt;
      if (k.maj && (vu || k.cle < 0) && (e < 130 || (img + paquets.indexOf(k)) % 2 === 0)) { k.maj(t, Math.min(k.dt, .1)); k.dt = 0; } if (!vu) k.dt = Math.min(k.dt, .1);
      const cle = Math.round(Math.log2(e) * 6); if (cle === k.cle) continue; k.cle = cle; const px = H / (2 * TAN * e); // pixels par unité
      for (const x of k.L) { const n = 2 * x.t * px, v = !A.actif || n > x.fin; if (v !== x.vu) { x.vu = v; x.o.layers.set(v ? 0 : 1); } x.o.userData.menu = A.actif && n < 14; if (x.ombre) x.o.castShadow = !A.actif || n > P1; if (x.herbe) { const f = A.actif ? borne(1.25 - (e - 45) / 130, 0, 1) : 1; x.o.count = x.plein * f | 0; } }
    }
    if (R.qualite !== 'legere') { const o = R.soleil.shadow, n = d > 200 ? 5 : d > 105 ? 3 : 2; o.autoUpdate = false; o.needsUpdate = !o.map || img % n === 0; const f = borne((190 - d) / 45); R.ao.enabled = f > .01; R.ao.blendIntensity = f; } // de loin, l'ombrage de contact ne fait plus qu'un pixel
  } }; return A;
}
