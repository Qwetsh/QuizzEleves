/* OUTILS DU FORGERON : partagés par la forge (lieu.js) et par l'encart de la forge pour une autre équipe (tour/volumes/service.js). */
import { THREE, Kit } from '../../socle/index.js';
import { etoile, finir } from '../../plateau/pieces/formes.js';
const OR = '#e2a84a', FER2 = '#6c6670', CUIR = '#7a4022';

/* L'enclume sur son billot (pieds en y = 0, table en y = 3) et le marteau (manche vers le bas, tête à l'origine)  */
/* o : options de finir(), par exemple d'autres matières */
export function enclume(o) {
  const k = new Kit(6); k.varie = .03;
  k.tour('ecorce', '#6b4a34', [[1.75, -.3], [1.62, .1], [1.5, .75], [1.52, 1.0]], 26, 0, 0, -.35, { sz: .8 }); k.cyl('bois', '#b98a5a', 1.46, 1.46, .06, 26, 0, .98, -.35, { sz: .8 }); for (const y of [.2, .78]) k.tore('metal', FER2, 1.6 - y * .1, .07, 0, y, -.35, { rx: Math.PI / 2, sy: .8, sz: 1.5, n: 36 });
  k.boite('metal', '#5a5561', 2.9, .34, 1.7, 0, 1.02, -.4); k.plaque('metal', '#625d69', [[-1.35, 1.34], [-.72, 1.75], [-.72, 2.1], [-1.5, 2.45], [1.5, 2.45], [.72, 2.1], [.72, 1.75], [1.35, 1.34]], 1.2, 0, 0, -.45, { bord: .05 }); k.boite('metal', '#7b7683', 4.6, .52, 1.5, .1, 2.42, -.45); k.boite('metal', '#9a95a3', 4.5, .06, 1.42, .1, 2.93, -.45);
  k.add('metal', new THREE.ConeGeometry(.5, 1.5, 20), '#7b7683', { x: -2.9, y: 2.7, z: -.45, rz: Math.PI / 2, sx: .5, sz: 1.2 }); for (const s of [-1, 1]) k.plaque('metal', OR, etoile(.24, .1), .06, s * 1.75, 2.66, .33);
  return finir(k, o);
}
export function marteau(o) { const H = new THREE.Group(); const k = new Kit(5); k.cyl('bois', '#9a6234', .085, .1, 2.3, 12, 0, -2.0, 0); for (const y of [-1.95, -1.75, -1.55, -1.35]) k.cyl('tissu', CUIR, .115, .115, .12, 12, 0, y, 0); k.boite('metal', '#5f5a68', 1.3, .66, .66, 0, -.33, 0); for (const s of [-1, 1]) { k.boite('metal', '#a8a3b0', .14, .74, .74, s * .62, -.37, 0); for (const z of [-1, 1]) k.plaque('metal', OR, etoile(.22, .09, 4), .05, s * .33, 0, z * .34); } k.boite('metal', OR, .2, .72, .72, 0, -.36, 0); H.add(finir(k, o)); return H; }
