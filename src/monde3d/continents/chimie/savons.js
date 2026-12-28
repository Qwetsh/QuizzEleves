/* L'ATELIER DES SAVONS ET DES BULLES : chaudron de cuivre où l'on remue la pâte, savons qui sèchent, grand anneau d'où partent les bulles. */
import { fumee } from '../../socle/index.js';
import { THREE, C, Kit, PI, TAU, sin, cos, corps, fenetre, porte, toit, cheminee, barre, tore, anneau, disque, perso, matiere } from './communs.js';
import { L } from './plan.js';
const PAINS = ['#b9d99a', '#f3c6d6', '#cdb7ee', '#f6e3a2', '#a9dbe0'];
export function savonnerie(k, G, sol) {
  const [X, Z] = L.savons, y = sol(X, Z) - .02; k.pousse(X, y, Z);
  /* maisonnette */
  k.pousse(1.6, sol(X + 1.6, Z - .1) - y, -.1, -.32); corps(k, 2.2, 1.4, 1.5); toit(k, 2.0, .92, 2.65, 0, 1.35, 0, PI / 2); porte(k, -.45, 0, .75, .56, 1.05, { c: C.cuivreF }); fenetre(k, .5, .45, .75, .48, .66, { volets: C.ardoiseC }); const ch = cheminee(k, .62, 1.7, -.3, .62); k.tire();
  /* chaudron sur son foyer */
  k.cyl('brique', '#b5644a', .66, .72, .5, 20, -1.35, -.05, .35); k.plaque('lumineux', '#ff9a3c', [[-.16, 0], [.16, 0], [.16, .12], [0, .26], [-.16, .12]], .04, -1.35, .06, 1.04); k.tour('metal', C.cuivre, [[.3, .42], [.6, .5], [.76, .78], [.8, 1.08], [.86, 1.12], [.8, 1.14]], 30, -1.35, 0, .35); anneau(k, 'metal', C.cuivreC, .84, .035, 1.13, { x: -1.35, z: .35, n: 30 }); disque(k, 'liquide', '#e9e3a8', .78, -1.35, 1.03, .35, 28); for (const s of [-1, 1]) tore(k, 'metal', C.laiton, .13, .03, -1.35 + s * .82, .95, .35, { n: 12, ry: PI / 2 });
  /* séchoir : claies de savons */
  k.pousse(-.55, 0, 1.95, .1); for (const s of [-1, 1]) for (const q of [-1, 1]) k.boite('bois', C.boisF, .06, .95, .06, s * .78, 0, q * .22); for (let j = 0; j < 3; j++) { k.boite('bois', C.boisC, 1.62, .04, .52, 0, .22 + j * .3, 0); for (let i = 0; i < 7; i++) for (const q of [-.12, .12]) k.boite('lisse', PAINS[(i + j * 2 + (q > 0 ? 1 : 0)) % 5], .16, .13, .16, -.63 + i * .21, .26 + j * .3, q, .1 * (i % 3 - 1)); } k.tire();
  /* anneau à bulles : film irisé */
  k.pousse(.95, 0, 2.1, -.35); k.tour('metal', C.cuivre, [[.32, 0], [.3, .08], [.08, .14], [.05, .6]], 16); tore(k, 'metal', C.cuivreC, .56, .045, 0, 1.12, 0, { n: 34 }); k.tour('metal', C.cuivre, [[.44, .02], [.52, .1], [.54, .2]], 22, 0, 0, .5); disque(k, 'liquide', '#4f9cc8', .5, 0, .16, .5, 32); { const f = new THREE.SphereGeometry(.53, 20, 8, 0, TAU, 0, .8).rotateX(PI / 2).translate(0, 0, -.37); k.add('vitre', f, '#d9b8ff', { y: 1.12 }); } k.tire(); k.tire();
  perso(k, X - 2.35, sol(X - 2.35, Z + .5), Z + .5, 1.6, { bras: [1.3, 1.3], peau: '#e0a57c', cheveux: '#4a2f22' }); perso(k, X + 1.6, sol(X + 1.6, Z + 1.95), Z + 1.95, -1.9, { blouse: '#f3b23c', haut: '#f3b23c', lunettes: false, gants: null, bras: [1.9, 1.2], peau: '#8a5a3c', cheveux: '#1f1a22', long: true, s: .88 });
  /* palette de bois qui remue */
  const kp = new Kit(5); barre(kp, 'bois', C.boisC, [0, -.4, 0], [.24, 1.15, 0], .06, 7); const pal = kp.groupe(); pal.position.set(X - 1.35, y + 1.05, Z + .35); G.add(pal);
  /* bulles de savon : elles naissent à l'anneau, montent un peu et dérivent vers l'avant, sans passer devant la route */
  const N = 18, geo = new THREE.SphereGeometry(1, 18, 12), c = new Float32Array(geo.attributes.position.count * 3).fill(1); geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); const B = new THREE.InstancedMesh(geo, matiere('vitre'), N), M = new THREE.Matrix4(), co = new THREE.Color(); B.name = 'savon'; B.renderOrder = 3; B.frustumCulled = false; for (let i = 0; i < N; i++) B.setColorAt(i, co.setHSL((.52 + .13 * (i % 5)) % 1, .75, .8)); G.add(B);
  fumee(G, X - 1.35, y + 1.15, Z + .35, { couleur: '#ffffff', taille: .4, monte: 1.0, n: 5, opacite: .2 }); fumee(G, X + 1.6 + ch[0] * cos(.32) - ch[2] * sin(.32), y + ch[1], Z - .1 + ch[0] * sin(.32) + ch[2] * cos(.32), { couleur: '#e6e2f2', taille: .5, monte: 1.6, n: 6 });
  return t => { const a = t * .7; pal.rotation.set(.22 * sin(a), 0, .22 * cos(a) - .1); pal.position.set(X - 1.35 + .3 * cos(a), y + 1.05, Z + .35 + .3 * sin(a)); for (let i = 0; i < N; i++) { const q = (t * (.035 + .006 * (i % 4)) + i * .618) % 1, r = (.1 + .035 * (i % 5)) * Math.min(1, q * 9) * (q > .97 ? (1 - q) / .03 : 1), p = i * 2.4, x = X + .95 + (2.9 * sin(p * 1.7) - .9) * q + .4 * sin(t * .5 + p) * q, z = Z + 2.35 + (.8 + 1.0 * cos(p)) * q + .3 * cos(t * .43 + p) * q; M.makeScale(r, r * (1 + .04 * sin(t * 2 + p)), r).setPosition(x, y + 1.12 + (1.5 + .5 * (i % 3) / 2) * q ** .8, z); B.setMatrixAt(i, M); } B.instanceMatrix.needsUpdate = true; };
}
