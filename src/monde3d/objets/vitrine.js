/* VITRINE : photographie un objet du jeu fabriqué en 3D (src/monde3d/objets) sur fond transparent, comme un bijou sous la lampe.
   const V = creerVitrine(toile, { taille }) ; V.montrer(groupe, { az, el }) ; V.tourner(angle) ; V.peindre() ; V.photo() → image PNG (dataURL).
   Éclairage de studio : une pièce virtuelle pour les reflets (sans elle, l'or et l'acier sont noirs), une lampe chaude en haut à gauche qui porte
   l'ombre, un contre-jour froid qui détache la silhouette. Les lampes suivent la caméra : l'objet peut tourner sous elles. */
import { THREE } from '../socle/index.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const rad = THREE.MathUtils.degToRad;

export function creerVitrine(toile, { taille = 1024, transparent = true } = {}) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: transparent, preserveDrawingBuffer: true });
  rendu.setPixelRatio(1); rendu.setSize(taille, taille, false); rendu.setClearColor(0x000000, 0);
  rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = .95;
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(rendu);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .8; pm.dispose();
  const lampe = new THREE.DirectionalLight('#fff0d8', 2.7), contre = new THREE.DirectionalLight('#c4d8ff', 2.1), face = new THREE.DirectionalLight('#ffffff', .45), ciel = new THREE.HemisphereLight('#fff4e4', '#3d3050', .28);
  lampe.castShadow = true; lampe.shadow.mapSize.set(2048, 2048); lampe.shadow.radius = 3;
  scene.add(lampe, lampe.target, contre, contre.target, face, face.target, ciel);
  const camera = new THREE.PerspectiveCamera(18, 1, .01, 100), pivot = new THREE.Group(); scene.add(pivot);
  let objet = null;
  /* Pose une lampe dans la direction v (repère de la caméra : x à droite, y en haut, z vers nous) */
  const poser = (L, v, d) => { L.position.copy(new THREE.Vector3(...v).normalize().applyQuaternion(camera.quaternion).multiplyScalar(d)); L.target.position.set(0, 0, 0); };
  function montrer(g, { az = 30, el = 16, marge = 1.04 } = {}) {
    if (objet) pivot.remove(objet); objet = g; pivot.rotation.set(0, 0, 0); pivot.add(g); g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g); g.position.sub(b.getCenter(new THREE.Vector3())); g.updateMatrixWorld(true);
    const r = new THREE.Box3().setFromObject(g).getBoundingSphere(new THREE.Sphere()).radius, d = r / Math.sin(rad(camera.fov / 2)) * marge;
    camera.position.set(Math.sin(rad(az)) * Math.cos(rad(el)) * d, Math.sin(rad(el)) * d, Math.cos(rad(az)) * Math.cos(rad(el)) * d);
    camera.near = Math.max(.001, d - r * 1.6); camera.far = d + r * 1.6; camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
    poser(lampe, [-1.1, 1.5, .9], r * 6); poser(contre, [1.3, .5, -1.2], r * 6); poser(face, [.2, -.1, 1], r * 6);
    const c = lampe.shadow.camera; Object.assign(c, { left: -r * 1.15, right: r * 1.15, top: r * 1.15, bottom: -r * 1.15, near: r * 3, far: r * 9 }); c.updateProjectionMatrix();
    lampe.shadow.bias = -.0002; lampe.shadow.normalBias = r * .006; lampe.shadow.needsUpdate = true;
  }
  const tourner = a => { pivot.rotation.y = a; };
  const peindre = () => rendu.render(scene, camera);
  const photo = () => { peindre(); return toile.toDataURL('image/png'); };
  return { scene, camera, rendu, pivot, montrer, tourner, peindre, photo };
}
