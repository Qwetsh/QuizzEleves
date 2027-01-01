/* LE CHAPITEAU DU GRAND SPECTACLE : une grande toile rayée rouge et blanc, des guirlandes d'ampoules tendues de la pointe jusqu'au sol, un fanion qui claque. Devant l'entrée, le monsieur Loyal en habit rouge et haut-de-forme salue la foule,
   la femme à barbe en robe rouge chante à pleins poumons, et sur le portique voisin l'acrobate aux cheveux roses s'envole au trapèze. Repère : le milieu du chapiteau, l'entrée vers +z. */
import { THREE, PI, TAU, sin, cos, bx, barre, perle, acteur, corde, hautDeForme, canne, notes } from './communs.js';
const RG = '#d61e36', BL = '#f8f0e2', OR2 = '#f2c24a', RA = 2.2;
export function chapiteau(k, T, A) {
  const n = T.ici(k), N = 16;
  for (let i = 0; i < N; i++) { const a = i / N * TAU, c = i % 2 ? BL : RG; k.add('tissu', new THREE.CylinderGeometry(RA, RA, 1.15, 2, 1, true, a, TAU / N), c, { y: .575 }); k.add('tissu', new THREE.ConeGeometry(RA + .2, 2.15, 3, 1, true, a, TAU / N), c, { y: 1.15 + 1.075 }); k.boule('tissu', i % 2 ? RG : BL, .2, cos(a + TAU / N / 2) * (RA + .17), 1.08, sin(a + TAU / N / 2) * (RA + .17), { n: 8, sy: .9, sz: .35, ry: -(a + TAU / N / 2) + PI / 2 }); }
  k.tore('metal', OR2, RA + .19, .035, 0, 1.15, 0, { rx: PI / 2, n: 48 }); barre(k, 'bois', '#7a5a3a', [0, 3.0, 0], [0, 4.05, 0], .07, 6); perle(k, 'metal', OR2, .09, 0, 4.07, 0);
  const fan = T.piece(n, q => q.plaque('tissu', RG, [[0, 0], [.75, -.12], [0, -.28]], .02), { y: 4.0 }); T.anime(t => { fan.rotation.y = .5 * sin(t * 1.3); fan.scale.x = .85 + .15 * sin(t * 6); });
  /* l'entrée : auvent rayé, rideaux relevés, l'intérieur doré */
  k.dans(0, 0, RA - .1, 0, 1, () => { bx(k, 'lisse', '#3a1420', 1.0, 1.1, .05, 0, 0, .02); bx(k, 'lumineux', '#ffcf7a', .7, .7, .03, 0, .05, .0); for (const v of [-1, 1]) { k.plaque('tissu', RG, [[0, 0], [v * .2, 0], [v * .55, 1.15], [0, 1.15]], .04, v * .52, 0, .08); barre(k, 'bois', '#7a5a3a', [v * .62, 0, .55], [v * .62, 1.4, .55], .06, 6); } for (let i = 0; i < 5; i++) k.add('tissu', new THREE.CylinderGeometry(.25, .25, 1.24, 6, 1, true, 0, PI), i % 2 ? BL : RG, { x: -.5 + i * .25, y: 1.42, z: .3, rx: PI / 2, rz: PI / 2 }); });
  for (let i = 0; i < 6; i++) { const a = PI * .62 + i / 5 * PI * 1.76 - PI, s = [cos(a) * 3.3, 0, sin(a) * 3.3]; if (sin(a) > .75) continue; barre(k, 'bois', '#7a5a3a', s, [s[0], .45, s[2]], .05, 5); A.file(k, corde([0, 3.9, 0], [s[0], .45, s[2]], .5, 12), .2, .045, { c: i % 2 ? '#fff0c0' : '#ffd0e0' }); }
  /* le monsieur Loyal, la femme à barbe, l'acrobate au trapèze */
  const ml = acteur(T, n, { x: .2, z: RA + 1.0, s: 1.3 }, { haut: '#d01e30', bas: '#f4f0e4', veste: '#d01e30', p: 0, ch: 3, noeud: '#15131a', pieds: '#15131a', plus: (q, a) => { hautDeForme(q, a.T, '#15131a', RG); for (const v of [-1, 1]) bx(q, 'lisse', '#d01e30', .08, .32, .03, v * .07, .12, -.1, 0, .15); for (let i = 0; i < 3; i++) perle(q, 'metal', OR2, .02, .06, .48 + i * .07, .118); } }, 'gd');
  T.piece(ml.g, q => canne(q, [-.05, -.37, .06], .6, OR2, [0, -1, .1]));
  T.anime(t => { const s = Math.max(0, sin(t * 1.4)); ml.d.rotation.set(-2.7 * s, 0, .2); ml.g.rotation.set(-.3, 0, -.5 - .3 * s); ml.corps.rotation.y = .3 * sin(t * .7); });
  const fb = acteur(T, n, { x: -1.3, z: RA + .7, ry: .35, s: 1.2 }, { haut: '#b8124a', robe: true, p: 2, ch: 0, coupe: 'long', plus: (q, a) => { q.boule('lisse', '#2a1a18', .11, 0, a.T - .07, .05, { n: 9, sy: 1.25, sz: .8 }); } }, 'gd'); T.anime(t => { const w = sin(t * 2.2); fb.g.rotation.set(-.4, 0, -1.2 - .3 * w); fb.d.rotation.set(-.4, 0, 1.2 + .3 * w); fb.corps.rotation.y = .35 + .15 * sin(t); });
  k.dans(-3.15, 0, .3, 0, 1, () => { for (const v of [-1, 1]) barre(k, 'metal', '#c8ccd4', [0, 0, v * .75], [0, 3.4, v * .45], .06, 6); barre(k, 'metal', '#c8ccd4', [0, 3.4, -.5], [0, 3.4, .5], .06, 6); });
  const tr = T.piece(n, q => { for (const v of [-1, 1]) barre(q, 'lisse', '#e8dcc8', [0, 0, v * .3], [0, -1.3, v * .3], .02); barre(q, 'bois', OR2, [0, -1.3, -.32], [0, -1.3, .32], .05, 6); }, { x: -3.15, y: 3.38, z: .3 });
  const ac = acteur(T, tr, { y: -1.28, s: .8 }, { haut: '#a03ab8', bas: '#a03ab8', p: 1, chev: '#ff6ab8', coupe: 'chignon', pieds: '#a03ab8', assis: true }, 'gd'); T.anime(t => { tr.rotation.z = .55 * sin(t * 1.6); ac.g.rotation.set(-2.9, 0, -.2); ac.d.rotation.set(-2.9, 0, .2); });
  notes(T, n, [[-1.3, 1.7, RA + .7], [.4, 2.2, RA + 1.0], [1.4, 3.0, 1.5]], { c: ['#ffd0e0', '#ffe9a0', '#ff4f6a'] });
}
