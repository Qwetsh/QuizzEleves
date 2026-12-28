/* LE VOLCAN DE MOUSSE : bicarbonate et vinaigre, le dioxyde de carbone fait monter une mousse blanche. Tout retombe dans le bac de bois. */
import { THREE, C, Kit, PI, sin, cos, perso } from './communs.js';
import { becher } from './verrerie.js';
import { L } from './plan.js';
export function volcanDeMousse(k, G, sol) {
  const [X, Z] = L.mousse, y = sol(X, Z) - .02; k.pousse(X, y, Z);
  k.tour('planches', C.bois, [[1.72, -.1], [1.8, .32], [1.8, .36], [1.66, .36], [1.66, .3], [1.62, .05], [.001, .05]], 44); for (const h of [.08, .25]) k.add('metal', new THREE.TorusGeometry(1.765 + h * .1, .03, 6, 44), C.cuivre, { y: h, rx: PI / 2 });
  const prof = [[1.28, .02], [1.05, .3], [.78, .7], [.52, 1.12], [.36, 1.42], [.32, 1.5], [.24, 1.48], [.2, 1.3]], rayon = h => { for (let i = 1; i < 6; i++) if (prof[i][1] >= h) { const [a, b] = prof[i - 1], [c, d] = prof[i]; return a + (c - a) * (h - b) / (d - b); } return .32; };
  k.tour('terre', '#b5714a', prof, 30); for (let i = 0; i < 9; i++) { const a = i * .7 + .2, h = .25 + (i % 3) * .3; k.roc('lisse', '#a3603c', .16, cos(a) * rayon(h), h, sin(a) * rayon(h), i); }
  /* mousse posée : coulées sur les flancs, bourrelet au cratère, flaque dans le bac */
  const r = k.r, boule = (x, h, z, s) => k.boule('neige', r.de(['#ffffff', '#fdf6ee', '#f2f8ff']), s, x, h, z, { n: s > .12 ? 11 : 7, sy: .8 });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, q = .3 * Math.sqrt(i / 26); boule(cos(a) * q, 1.56 + .16 * (1 - i / 26), sin(a) * q, r(.1, .16)); } const RA = [.5, 1.7, 2.75, 4.1, 5.5]; for (const a of RA) for (let i = 0; i < 34; i++) { const h = 1.42 * (1 - i / 34) + .1, e = .1 + .16 * (i / 34), b = a + r(-e, e) + .14 * sin(i * .4 + a), R = rayon(h) + .02; boule(cos(b) * R, h, sin(b) * R, i % 3 ? r(.05, .1) : r(.11, .17)); } for (let i = 0; i < 96; i++) { const a = i * 2.4, q = r(1.12, 1.54); boule(cos(a) * q, .08 + r(0, .06), sin(a) * q, i % 3 ? r(.07, .12) : r(.14, .22)); }
  /* bécher de vinaigre, cuiller de poudre */
  k.tire(); const x2 = X + 2.15, z2 = Z - .75, y2 = sol(x2, z2); k.cyl('pierre', C.pierreF, .4, .46, .35, 16, x2, y2 - .1, z2); becher(k, x2, y2 + .25, z2, .3, .72, { c: '#f2e3a0', niveau: .7, n: 22, grad: -.2 }); perso(k, X - 2.1, sol(X - 2.1, Z - .2), Z - .2, 1.5, { bras: [1.3, 1.3], peau: '#f3cfa8', cheveux: '#d9b060', long: true, s: .92 }); perso(k, X + 1.25, sol(X + 1.25, Z + 1.85), Z + 1.85, -2.6, { bras: [2.3, 2.3], peau: '#6a4430', cheveux: '#1f1a22', s: .9 });
  /* mousse vivante : elle gonfle au cratère puis glisse le long des flancs */
  const kb = new Kit(4); kb.boule('neige', '#ffffff', 1, 0, 0, 0, { n: 9, sy: .85 }); const m0 = kb.groupe().children[0], N = 20, B = new THREE.InstancedMesh(m0.geometry, m0.material, N), M = new THREE.Matrix4(); B.name = 'mousse'; B.castShadow = true; B.receiveShadow = true; B.frustumCulled = false; B.position.set(X, y, Z); G.add(B);
  return t => { for (let i = 0; i < N; i++) { const q = (t * .055 + i / N) % 1, a = RA[i % 5] + .1 * sin(i * 3), s = .16 * Math.min(1, q * 6, (1 - q) * 5); let h, R; if (q < .2) { h = 1.3 + 2.0 * q; R = .24 * q / .2; } else { h = 1.62 - 1.5 * (q - .2) / .8; R = rayon(Math.min(1.42, h)) + .08; } M.makeScale(s, s, s).setPosition(cos(a) * R, h, sin(a) * R); B.setMatrixAt(i, M); } B.instanceMatrix.needsUpdate = true; };
}

