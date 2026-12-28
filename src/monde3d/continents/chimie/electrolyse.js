/* L'ÉLECTROLYSE DE L'EAU : 2 H₂O → 2 H₂ + O₂. Deux tubes retournés sur les électrodes ; du côté de la borne − le dihydrogène, deux fois plus de gaz que le dioxygène du côté de la borne +.
   Les bulles sont deux fois plus nombreuses à gauche. Volume de gaz sous le dôme : π r² (h − r/3), d'où les deux hauteurs. */
import { THREE, C, Kit, PI, sin, cos, barre, anneau, disque, perso, tuyau, escalier } from './communs.js';
import { PROFIL, piece, statif, graduations } from './verrerie.js';
import { trace } from './lettres.js';
import { L } from './plan.js';
const HP = .95, R = .4, BAS = .72, SOM = 3.6, RI = .36, hO = .86, hH = 2 * (hO - RI / 3) + RI / 3; // hauteurs de gaz : volumes dans le rapport 2 : 1
export function electrolyse(k, G, sol) {
  const [X, Z] = L.electrolyse, y = sol(X, Z) + HP; k.pousse(X, y, Z);
  k.cyl('pierre', C.pierreF, 2.0, 2.15, .6 + HP, 36, 0, -.3 - HP); escalier(k, 1.35, -HP, 1.5, .95, HP + .3, 5, .24, { ry: .72 }); k.cyl('platre', C.creme2, 2.12, 2.12, .09, 36, 0, .27);
  const y0 = .36; /* cuve d'eau claire */ piece(k, PROFIL.becher(1.42, 1.5), { y: y0, n: 40, levre: .045 }); k.tour('vitre', '#4fc4ea', [[.001, y0 + .05], [1.34, y0 + .05], [1.36, y0 + 1.12]], 40); disque(k, 'vitre', '#8fe2f6', 1.36, 0, y0 + 1.12, 0, 40);
  [[-.62, hH, '#2f6fe0', '#2f6fe0'], [.62, hO, '#e23b2e', '#e23b2e']].forEach(([x, h, c]) => { const P = PROFIL.tube(R, SOM - BAS).map(([r, q]) => [r, SOM - q]).reverse(); k.pousse(x, 0, 0); k.tour('vitre', C.verre, P, 26); anneau(k, 'vitre', '#f4fdff', R, .035, BAS, { n: 26 }); const yn = SOM - .04 - h; k.tour('vitre', '#1f9fe0', [[RI, BAS], [RI, yn]], 24); disque(k, 'liquide', '#9be6f8', RI, 0, yn, 0, 24); anneau(k, 'liquide', '#e6fbff', RI, .018, yn, { n: 24 }); graduations(k, R, 1.7, SOM - .45, 8, 0, 0, 0, -.2); k.cyl('lisse', '#4a4650', .07, .07, .62, 10, 0, y0 + .16, 0); tuyau(k, 'lisse', c, [[0, y0 + .2, 0], [0, y0 + .09, .4], [x * .1, y0 + .09, 1.1], [x * .1, y0 + .1, 1.36], [x * .15, y0 + .02, 1.5], [x * .1, y0 + .1, 1.7]], .045, 20, 6); k.tire(); });
  statif(k, 0, .36, -1.05, SOM + .1, [], { l: 1.6, p: .5, e: .11 }); k.boite('metal', C.laiton, .24, .24, .24, 0, 2.62, -1.05); for (const s of [-1, 1]) { barre(k, 'metal', C.acier, [0, 2.74, -1.05], [s * .62, 2.74, -.42], .09, 8); anneau(k, 'metal', C.laiton, R + .03, .05, 2.74, { x: s * .62, n: 24 }); }
  /* formules des gaz, sur plaques d'émail pendues aux colliers */
  for (const [x, t, c] of [[-.62, 'H2', '#2f6fe0'], [.62, 'O2', '#e23b2e']]) { k.boite('lisse', C.blanc, .6, .42, .04, x, SOM + .12, 0); k.boite('lisse', c, .66, .48, .03, x, SOM + .09, -.02); trace(k, 'lisse', C.encre, t, .24, { x, y: SOM + .23, z: .035, indices: true, e: .16 }); barre(k, 'metal', C.acier, [x, SOM - .04, 0], [x, SOM + .1, 0], .05, 6); }
  /* pile : borne − reliée au tube de H₂, borne + au tube de O₂ */
  k.pousse(0, .36, 1.78); k.boite('bois', C.boisF, 1.5, .08, .5, 0, -.36 + .3, 0); k.tire(); k.pousse(0, .66, 1.78, 0, 1, 0, -PI / 2); k.cyl('lisse', '#2f3a58', .26, .26, .8, 24, 0, -.56, 0); k.cyl('metal', C.cuivre, .262, .262, .36, 24, 0, .24, 0); k.cyl('metal', C.laiton, .09, .09, .09, 14, 0, .6, 0); k.cyl('metal', C.acier, .2, .2, .03, 18, 0, -.59, 0); k.tire();
  trace(k, 'lisse', '#ffffff', '-', .34, { x: -.34, y: .49, z: 2.05, e: .2 }); trace(k, 'lisse', '#ffffff', '+', .34, { x: .42, y: .49, z: 2.05, e: .2 });
  tuyau(k, 'lisse', '#2f6fe0', [[-.66, .46, 1.7], [-.8, .52, 1.66], [-.84, .6, 1.76], [-.7, .66, 1.78], [-.58, .66, 1.78]], .04, 16, 6); tuyau(k, 'lisse', '#e23b2e', [[.68, .46, 1.7], [.86, .52, 1.66], [.9, .62, 1.76], [.78, .66, 1.78], [.68, .66, 1.78]], .04, 16, 6);
  perso(k, -1.55, .36, .95, .9, { bras: [.3, 2.2], peau: '#6a4430', cheveux: '#1f1a22', long: true }); k.tire();
  /* bulles : 12 à gauche, 6 à droite, dans l'eau du tube, jusqu'à la surface */
  const kb = new Kit(4); kb.varie = 0; kb.boule('lisse', '#f4fdff', .045, 0, 0, 0, { n: 8 }); const m0 = kb.groupe({ ombre: false }).children[0], N = 18, B = new THREE.InstancedMesh(m0.geometry, m0.material, N), M = new THREE.Matrix4(); B.name = 'bulles-gaz'; B.frustumCulled = false; B.position.set(X, y, Z); G.add(B);
  return t => { for (let i = 0; i < N; i++) { const g = i < 12, h = SOM - .04 - (g ? hH : hO), q = (t * (g ? .3 : .3 * (3.6 - .04 - hH - 1.1) / (3.6 - .04 - hO - 1.1)) + (g ? i / 12 : i / 6)) % 1, b = i * 2.4 + .6 * sin(t + i), s = (.6 + .4 * q) * Math.min(1, (1 - q) * 14); M.makeScale(s, s, s).setPosition((g ? -.62 : .62) + .2 * cos(b), 1.1 + (h - 1.1) * q, .2 * sin(b)); B.setMatrixAt(i, M); } B.instanceMatrix.needsUpdate = true; };
}

