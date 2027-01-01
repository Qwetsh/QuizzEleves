/* PLAQUE : une pièce du catalogue qui n'a pas de volume sculpté se porte quand même, par son image découpée, posée au bon endroit (sommet de la tête, poitrine, pieds).
   Quelques couches superposées lui donnent une tranche. creerPlaque(E, os, 'head' | 'body' | 'boots') → { montrer(cle | null) }
   bas : le bas du dessin touche le point d'accroche (la coiffe se pose sur le crâne, les bottes sur le sol, devant les pieds). */
import { THREE } from '../../socle/index.js';
const COUCHES = 9, ENDROITS = { head: { l: .9, h: .7, y: .44, z: .38, rx: -.08, bas: true }, body: { l: .6, h: .6, y: .2, z: .33, rx: -.06 }, boots: { l: 1.0, h: .74, x: .05, y: .01, z: .36, rx: -.12, bas: true } };
export function creerPlaque(E, os, place) {
  const P = ENDROITS[place], G = new THREE.Group(), im = E.image('parcheminVierge', 1), q = new THREE.InstancedMesh(im.geometry, im.material, COUCHES), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < COUCHES; i++) { o.position.z = (i - COUCHES + 1) * .006; o.updateMatrix(); q.setMatrixAt(i, o.matrix); q.setColorAt(i, c.setScalar(i === COUCHES - 1 ? 1 : .36)); }
  im.material.alphaTest = .5; q.castShadow = true; q.userData.menu = true; q.frustumCulled = false; G.add(q); G.position.set(P.x || 0, P.y, P.z); G.rotation.x = P.rx; G.visible = false; os.add(G); let vue = null;
  return { montrer(cle) { if (cle === vue) return; vue = cle; G.visible = !!cle; if (!cle) return; E.changer(q, cle); E.cadre(cle).then(([a, b, d, e]) => { if (cle !== vue) return; const s = Math.min(P.l / (d - a), P.h / (e - b)); q.scale.set(s, s, 1); q.position.set(-((a + d) / 2 - .5) * s, ((b + e) / 2 - .5) * s + (P.bas ? (e - b) * s / 2 : 0), 0); }); } };
}
