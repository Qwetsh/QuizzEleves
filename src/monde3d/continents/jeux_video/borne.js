/* LA BORNE D'ARCADE GÉANTE : un immeuble de 11 de haut. Origine au sol, au centre ; la façade regarde vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { PI, cube, lum, texte, sprite, DESSINS, PAL, neon, cadre, barre, matTir, fini } from './pixels.js';
// Profil vu de côté : [z, y]
export const FLANC = [[-2.3, 0], [1.7, 0], [1.88, 3.2], [2.98, 3.62], [2.98, 4.2], [1.4, 4.8], [.55, 8], [1.75, 8.42], [1.75, 10.1], [1.25, 10.6], [-1.75, 10.6], [-2.3, 9.9]];
const CORPS = [[-2.2, 0], [1.5, 0], [1.68, 3.2], [2.78, 3.62], [2.78, 4.04], [1.2, 4.62], [.32, 7.95], [1.52, 8.42], [1.52, 10], [1.1, 10.45], [-1.7, 10.45], [-2.2, 9.8]];
const M = '#ff2fb4', C = '#25e0ff', J = '#ffd23a', FLANCS = '#34397a', SOMBRE = '#1d2150';
/* Petite borne à taille humaine (1,35 de haut), pour la rue */
export function miniBorne(k, ec, x, z, ry, c, v = 0, y = 0) {
  k.dans(x, y, z, ry, .128, () => { for (const s of [-1, 1]) k.plaque('brillant', c, FLANC, .5, s * 2.4, 0, 0, { ry: -PI / 2 }); k.plaque('lisse', SOMBRE, CORPS, 4.5, 0, 0, 0, { ry: -PI / 2 }); ec.pose(k, v, 4, 3.1, 0, 4.75, .86, { rx: -.258 }); lum(k, 1.25, c, 4.2, 1.25, .1, 0, 8.65, 1.58); k.boule('brillant', '#ff2a3c', .42, -1.1, 5.4, 2, { n: 8 }); cube(k, 'metal', '#ccccdd', .16, .8, .16, -1.1, 4.4, 2); for (let i = 0; i < 3; i++) k.cyl('brillant', ['#ffd23a', '#38d9ff', '#6dff8a'][i], .3, .3, .25, 8, .3 + i * .75, 4.35, 2.1); lum(k, 1.4, '#ff9a3a', .5, .7, .1, 0, 1.4, 1.62); });
}
export function borneGeante(k) {
  const g = new THREE.Group(); k.varie = .03;
  /* socle de pierre, marches */
  k.boite('pierre', '#6a6796', 6.6, .3, 5.6, 0, -.12, -.1); k.boite('pierre', '#7f7bab', 6, .22, 5, 0, .16, -.15); k.boite('pierre', '#7f7bab', 3, .1, .5, 0, .16, 2.6); neon(k, C, [[-3.02, .3, 2.38], [-3.02, .3, -2.6]], .03, { e: 1.4 }); neon(k, C, [[3.02, .3, 2.38], [3.02, .3, -2.6]], .03, { e: 1.4 });
  k.pousse(0, .36, 0);
  for (const s of [-1, 1]) {
    k.plaque('lisse', FLANCS, FLANC, .3, s * 2.6, 0, 0, { ry: -PI / 2, bord: .04 });
    /* liseré de néon tout le long de la tranche */
    neon(k, M, [[s * 2.6, .1, 1.77], [s * 2.6, 3.17, 1.95], [s * 2.6, 3.58, 3.06], [s * 2.6, 4.24, 3.06], [s * 2.6, 4.84, 1.47], [s * 2.6, 7.98, .64], [s * 2.6, 8.36, 1.82], [s * 2.6, 10.13, 1.83], [s * 2.6, 10.68, 1.28], [s * 2.6, 10.68, -1.78], [s * 2.6, 9.93, -2.38], [s * 2.6, .1, -2.38]], .075, { e: 1.75 });
    /* décor des flancs : bandes en zigzag, dessins de pixels, petites fenêtres */
    const X = s * 2.79, z = (a, b) => [a, b]; k.varie = 0;
    for (const [c, n] of [['#ff8a2a', 0], ['#ff2fa0', 1], ['#7a35d8', 2]]) { const L = o => [[-2.05, 1.68 + 1.414 * o], [-.6 - o, 3.13 + .414 * o], [-.6 - o, 5.5 + .414 * o], [.6, 6.7 + 1.414 * o]]; k.plaque('brillant', c, [...L(n * .37), ...L(n * .37 + .31).reverse()], .03, X, 0, 0, { ry: -PI / 2 }); }
    k.dans(X, 0, 0, s * PI / 2, 1, () => { const q = v => s > 0 ? -v : v; sprite(k, DESSINS.vaisseau, PAL, .15, q(-.95), 7.35, 0, { ep: .07 }); sprite(k, DESSINS.bete, { ...PAL, v: '#25c0ff' }, .15, q(.6), 1.05, 0, { ep: .07 }); sprite(k, DESSINS.etoile, { j: J, w: '#fff7d0', o: '#ff9a1f' }, .085, q(.2), 9.25, 0, { ep: .07 });
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) if ((i * 3 + j * 5) % 4) lum(k, 1.15, i % 2 ? '#ffb45e' : '#7fe6ff', .2, .3, .05, q(-1.75 + i * .34), .45 + j * .5, .02); });
    k.varie = .03; barre(k, 'metal', '#8f94c4', [s * 2.82, .1, -1.95], [s * 2.82, 9.6, -1.95], .05); for (let y = 1; y < 9.5; y += 2) k.boite('metal', '#6c70a0', .1, .1, .16, s * 2.81, y, -1.95);
  }
  k.plaque('lisse', SOMBRE, CORPS, 4.9, 0, 0, 0, { ry: -PI / 2 });
  /* fronton lumineux */
  k.boite('lisse', '#101335', 4.8, 1.66, .14, 0, 8.4, 1.56); k.varie = 0; for (let i = 0; i < 12; i++) cube(k, 'brillant', new THREE.Color('#5a1fc0').lerp(new THREE.Color('#e0268f'), i / 11), .372, 1.32, .06, -2.05 + i * .372, 8.57, 1.66);
  texte(k, 'ARCADE', .112, 0, 8.84, 1.74, { c: '#ffe27a', ep: .1, e: 1.35 }); cadre(k, C, 4.56, 1.42, 0, 8.52, 1.68, .045, 1.6);
  for (let i = 0; i < 15; i++) for (const y of [8.62, 9.82]) { k.eclat = 1.6; k.boule('lumineux', '#ffcf6a', .04, -2.03 + i * .29, y + .03, 1.71, { n: 6 }); }
  lum(k, 1.3, '#d9c8ff', 4.3, .06, .22, 0, 8.1, .86, { rx: .35 }); // réglette sous le fronton
  /* écran et son encadrement */
  k.pousse(0, 6.28, .8, 0, 1, -.258);
  k.boite('lisse', '#0b0c22', 4.86, 3.3, .1, 0, -1.65, -.02); for (const s of [-1, 1]) { k.boite('metal', '#5f66a8', .28, 3.3, .22, s * 2.26, -1.65, .08); k.boite('metal', '#5f66a8', 4.7, .2, .22, 0, s > 0 ? 1.44 : -1.65, .08); } cadre(k, '#4f7dff', 4.26, 3.04, 0, -1.5, .17, .03, 1.5); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl('metal', '#c9cdf0', .06, .06, .06, 8, a * 2.26, b * 1.5, .17, { rx: PI / 2 });
  k.tire(); const e = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.98), matTir()); e.position.set(0, 6.28 + .36, .8); e.rotation.x = -.258; e.translateZ(.11); e.name = 'ecran'; g.add(e);
  /* pupitre */
  k.boite('lisse', '#151839', 4.86, .3, .1, 0, 3.68, 2.78); neon(k, M, [[-2.4, 3.86, 2.87], [2.4, 3.86, 2.87]], .045); 
  k.pousse(0, 4.33, 1.99, 0, 1, .346); k.boite('lisse', '#2a2f6e', 4.86, .14, 1.66, 0, -.02, 0); k.varie = 0;
  for (const [c, z, h] of [['#7a35d8', .62, .16], ['#ff2fa0', .44, .1], ['#ff8a2a', .32, .06]]) cube(k, 'brillant', c, 4.8, .02, h, 0, .115, z); for (const [c, x] of [['#19c6e8', -1.45], ['#ff2fa0', 1.15]]) k.cyl('brillant', c, x < 0 ? .62 : 1.12, x < 0 ? .62 : 1.12, .02, 28, x, .118, -.16, x < 0 ? {} : { sx: 1, sz: .5 });
  const BT = ['#ff3b46', '#ffd23a', '#36e07a', '#38b6ff', '#ff8a2a', '#c86bff']; for (let i = 0; i < 6; i++) { const x = .55 + (i % 3) * .6, z = -.38 + (i / 3 | 0) * .46 - (i % 3 ? .06 : 0); k.cyl('metal', '#e6e8ff', .22, .24, .07, 18, x, .12, z); k.cyl('brillant', BT[i], .17, .18, .15, 18, x, .15, z); k.boule('brillant', BT[i], .17, x, .3, z, { n: 12, sy: .3 }); }
  for (const x of [-.35, -.05]) { k.cyl('brillant', '#f4f6ff', .09, .1, .1, 12, x, .12, -.5); } k.cyl('metal', '#8a90c8', .34, .4, .1, 24, -1.45, .12, -.12); k.cyl('lisse', '#14162f', .2, .3, .08, 20, -1.45, .2, -.12); k.tire(); k.varie = .03;
  /* façade du bas : entrée, monnayeur, soupiraux */
  const Z = 1.62; k.boite('metal', '#454a86', 4.7, .16, .2, 0, 3.0, 1.62); k.boite('pierre', '#4a4c84', 4.86, .55, .16, 0, 0, 1.56);
  k.dans(-1.15, 0, Z, 0, 1, () => { k.boite('metal', '#7f86c6', 1.5, 1.72, .22, 0, 0, 0); k.boite('lisse', '#0a1030', 1.16, 1.5, .24, 0, 0, .02); for (const s of [-1, 1]) { lum(k, .8, '#1fa4d6', .48, 1.2, .04, s * .27, .08, .14); cube(k, 'metal', '#dfe4ff', .04, .3, .05, s * .07, .5, .18); for (const y of [.42, .82]) cube(k, 'metal', '#3c4384', .5, .05, .05, s * .27, y, .15); } neon(k, C, [[-.68, .02, .16], [-.68, 1.46, .16], [-.5, 1.66, .16], [.5, 1.66, .16], [.68, 1.46, .16], [.68, .02, .16]], .04);
    k.plaque('tissu', M, [[0, 0], [.62, -.24], [.62, -.4], [0, -.12]], 1.7, 0, 2.12, .1, { ry: -PI / 2 }); for (let i = 0; i < 5; i++) cube(k, 'tissu', i % 2 ? '#fff1fb' : '#ff2fb4', .34, .14, .03, -.68 + i * .34, 1.64, .73); k.boite('pierre', '#8a86b8', 1.7, .1, .5, 0, -.1, .3); texte(k, 'JOUER', .036, 0, 2.3, .14, { c: '#ffd23a', ep: .04 }); });
  k.dans(1.15, 0, Z + .03, 0, 1, () => { k.boite('metal', '#8087c2', 1.7, 2.2, .16, 0, .55, 0); k.boite('metal', '#4d5290', 1.46, 1.96, .06, 0, .67, .08); for (const s of [-1, 1]) { k.boite('lisse', '#12142f', .52, .72, .08, s * .35, 1.7, .11); lum(k, 1.35, s < 0 ? '#ff4a3a' : '#ff8a2a', .4, .5, .05, s * .35, 1.81, .15); cube(k, 'lisse', '#1a1030', .05, .3, .03, s * .35, 1.91, .18); k.boite('lisse', '#0b0d24', .4, .3, .08, s * .35, .9, .1); k.boite('metal', '#c4c9ee', .44, .05, .14, s * .35, .87, .13); } for (const a of [-1, 1]) for (const y of [.63, 2.6]) k.cyl('metal', '#dfe2ff', .04, .04, .05, 7, a * .76, y, .09, { rx: PI / 2 }); k.cyl('metal', '#ffd98a', .09, .09, .06, 12, 0, 1.36, .12, { rx: PI / 2 }); sprite(k, DESSINS.piece, { j: J, w: '#fffbe0', o: '#ff9a1f' }, .035, 0, 1.4 + .9, .13, { ep: .04 }); });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) cube(k, 'lisse', '#0c0e28', .5, .04, .03, s * 2.05, 2.4 + i * .1, 1.68);
  /* toit : bouches d'air, parabole, antennes, rambarde */
  const T = 10.46; k.boite('lisse', '#262b62', 4.9, .12, 2.9, 0, T - .06, -.3); for (const x of [-1.5, 0]) { k.boite('metal', '#8a90c0', 1.05, .5, .9, x, T + .05, -.6); k.cyl('lisse', '#14162f', .34, .34, .03, 16, x, T + .55, -.6); for (let i = 0; i < 4; i++) cube(k, 'metal', '#c9cdf0', .64, .02, .08, x, T + .57, -.6, { ry: i * PI / 4 }); for (let i = 0; i < 4; i++) cube(k, 'lisse', '#2a2e5c', .8, .04, .02, x, T + .13 + i * .1, -.14); }
  k.cyl('metal', '#a7acd8', .05, .07, .9, 8, 1.55, T, -.9); k.add('metal', new THREE.SphereGeometry(.55, 20, 8, 0, 6.2832, 0, 1), '#e2e5ff', { x: 1.55, y: T + 1.35, z: -1.1, rx: -2.2 }); barre(k, 'metal', '#a7acd8', [1.55, T + .9, -.9], [1.55, T + 1.25, -.35], .02); k.eclat = 1.8; k.boule('lumineux', '#ff3b46', .06, 1.55, T + 1.27, -.33, { n: 8 });
  for (const [x, h] of [[-2.1, 1.9], [2.2, 1.3]]) { barre(k, 'metal', '#c3c7ec', [x, T, -1.5], [x, T + h, -1.5], .035); for (let i = 0; i < 3; i++) barre(k, 'metal', '#c3c7ec', [x - .22 + i * .05, T + h * (.55 + i * .16), -1.5], [x + .22 - i * .05, T + h * (.55 + i * .16), -1.5], .018); k.eclat = 2; k.boule('lumineux', '#ff3b46', .075, x, T + h, -1.5, { n: 8 }); }
  k.tire(); k.varie = .05;
  /* le manche, qui suit le vaisseau */
  const m = new Kit(3); m.varie = 0; m.cyl('metal', '#e4e7ff', .07, .08, .8, 12, 0, 0, 0); m.boule('brillant', '#f5142c', .32, 0, .95, 0, { n: 28 }); const p = new THREE.Group(), manche = fini(m); p.position.set(0, 4.33 + .36, 1.99); p.rotation.x = .346; manche.position.set(-1.45, .2, -.12); p.add(manche); g.add(p);
  return { groupe: g, maj(t) { const k = Math.floor(t / .8), c = q => ((q % 5) * 3 + ((q / 5 | 0) % 3) * 2) % 5; const d = Math.sign(c(k) - c(Math.max(0, k - 1))), f = t / .8 - k; manche.rotation.z += (-(f < .42 ? d * .3 : 0) - manche.rotation.z) * .25; manche.rotation.x = f > .42 && f < .6 ? -.12 : 0; } };
}
