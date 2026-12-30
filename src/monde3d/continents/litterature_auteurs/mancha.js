/* LA MANCHA : trois moulins blancs dont les ailes tournent. Le chevalier à la triste figure, plat à barbe de laiton sur la tête, charge lance baissée
   sur sa haridelle aux côtes saillantes ; derrière lui, l'écuyer rond lève les bras au ciel sur son âne gris. Repère local : la plaine suit x, les moulins sont au fond (-z). */
import { THREE, PI, sin, cos, abs, perche, vitre, archivolte, mobile, quidam, bete, MAT, platABarbe, feutre, hasard } from './outils.js';
export const MOULINS = [[-3.9, -.35, 1, .5, 0], [-.7, -2, 1.14, .1, .5], [3.6, -1.9, .95, -.25, 1.1]]; // x, z, taille, orientation, phase
export const AXE = [0, 2.42, .86];
export function moulin(k) {
  k.cyl('pierre', '#cdbb9f', .84, .9, .24, 14, 0, -.12, 0); k.cyl('platre', '#faf4e6', .6, .78, 2.5, 14, 0, 0, 0); k.cyl('platre', '#3f6fb0', .772, .795, .3, 14, 0, 0, 0); k.cyl('bois', '#5e3a24', .68, .68, .07, 14, 0, 2.46, 0); k.cone('chaume', '#4d4250', .74, .92, 14, 0, 2.5, 0); k.boule('metal', '#f0bf3e', .05, 0, 3.44, 0, { n: 6 });
  archivolte(k, 'platre', '#3f6fb0', .36, .42, 'plein', .06, .05, 0, 0, .76); vitre(k, 'lisse', '#6a3a24', .36, .42, 'plein', 0, 0, .795); for (const a of [-.75, .75, 2.4, -2.4]) k.boite('lisse', '#2c2a3a', .15, .2, .05, sin(a) * .675, 1.3, cos(a) * .675, a); k.boite('lisse', '#2c2a3a', .13, .17, .05, 0, 1.95, .625);
  perche(k, '#5e3a24', [0, 2.34, .3], AXE, .075, .06, 'bois', 6); perche(k, '#6a4430', [0, 2.62, -.5], [0, .05, -1.7], .045, .035, 'bois', 5);
}
/* Les ailes : quatre bras de bois, leur treillis, la toile à demi carguée. Elles tournent autour de z */
export function ailes(R = 1.7) { return mobile(k => { k.cyl('bois', '#5e3a24', .11, .11, .24, 8, 0, -.12, 0, { rx: PI / 2 }); for (let i = 0; i < 4; i++) k.penche(0, 0, 0, 0, 0, i * PI / 2, () => { k.boite('bois', '#6a4430', .07, R, .06, 0, 0, .1); k.boite('bois', '#6a4430', .04, R - .42, .04, .42, .42, .1); for (let j = 0; j < 7; j++) k.boite('bois', '#6a4430', .46, .03, .03, .21, .42 + j * (R - .47) / 6, .1); k.boite('tissu', '#f6ead0', .38, (R - .47) * .8, .015, .22, .44, .08); }); }, { ombre: true }); }
const A_CHEVAL = { b: 0, p: [[.22, -.36, .1], [-.22, -.36, .1]], v: [[1, .3, .7], [-1, .3, .7]] };
/* Le chevalier et sa monture : tout l'équipage tangue au galop */
export function chevalier() {
  const g = mobile(k => { const dos = bete(k, { c: '#efe9dd', c2: '#aaa092', L: 1.5, H: .8, r: .2, haut: 1.02, cou: [.34, .5], tete: .34, baisse: .45, oreille: .12, pose: 'galop', cotes: 5, museau: '#d9cdbd' });
    k.boite('tissu', '#c9a24a', .37, .03, .54, 0, dos - .035, -.02); k.boite('tissu', '#9a3a3a', .34, .05, .5, 0, dos - .02, -.02);
    quidam(k, 0, dos + .02, -.04, 0, { s: 1.14, ch: 7, coif: 'couronne', nez: 'long', barbe: 'longue', moustache: true, humeur: 'fache', haut: { t: 'cotte', c: '#bcc5d3', m: 'metal', c2: '#bcc5d3' }, bas: { c: '#8f99ab' }, pieds: '#6a7284', chapeau: platABarbe(), penche: .22, hoche: -.18, jambes: A_CHEVAL, d: [.17, .6, .16], g: [-.15, .62, .2],
      tient: q => { perche(q, '#d9b77a', [.02, -.06, -1.0], [0, .1, 2.5], .024, .017, 'bois', 6); perche(q, '#dfe6f2', [0, .1, 2.5], [0, .115, 2.78], .04, .002, 'metal', 6); perche(q, '#b0563c', [0, .0, .1], [0, .012, .3], .075, .02, 'bois', 8); },
      porte: q => { q.cyl('metal', '#bcc5d3', .21, .21, .03, 12, -.07, -.2, .02, { rz: PI / 2 }); q.cyl('lisse', '#b0563c', .13, .13, .034, 10, -.075, -.2, .02, { rz: PI / 2 }); q.boule('metal', '#f0bf3e', .05, -.1, -.185, .02, { n: 6 }); } });
  }, { fondre: MAT, ombre: true }), G = new THREE.Group(); G.add(g); G.userData.vif = true;
  return { groupe: G, maj(t) { const a = t * 4.4; g.rotation.x = .075 * sin(a); g.position.y = .05 + .06 * abs(sin(a)); g.position.z = .12 * sin(a * .5); } };
}
/* L'écuyer : besaces pleines, outre de vin, et les bras au ciel */
export function ecuyer(k) {
  const dos = bete(k, { c: '#8f8a86', c2: '#4a4448', L: .95, H: .46, r: .23, cou: [.2, .32], tete: .3, baisse: .5, oreille: .3, queue: 'touffe', pose: 'marche', museau: '#efe6d6' });
  for (const v of [-1, 1]) { k.boite('tissu', '#b0563c', .1, .3, .34, v * .25, dos - .42, -.22); k.boite('tissu', '#e0b64e', .11, .05, .35, v * .25, dos - .2, -.22); } k.boite('tissu', '#6a4a8a', .42, .05, .5, 0, dos - .02, 0); k.boule('tissu', '#7a4a2c', .11, .27, dos - .2, .16, { n: 7, sy: 1.5 });
  quidam(k, 0, dos + .02, 0, 0, { s: 1.06, corps: 'g', ch: 0, coif: 'court', nez: 'rond', barbe: true, humeur: 'oh', p: 1, haut: { t: 'veste', c: '#b0563c', dessous: '#fff3dc' }, bas: { c: '#56683e' }, pieds: '#5a3c28', chapeau: feutre('#d9b77a', '#5a3c28'), d: [.3, .98, .05], g: [-.3, .98, .05], tourne: .7, jambes: { ...A_CHEVAL, p: [[.25, -.3, .08], [-.25, -.3, .08]] }, ceinture: '#e0b64e' });
}
/* La plaine sèche : touffes d'herbe jaunie, cailloux, une lance déjà brisée au pied du premier moulin */
export function plaine(k) { const r = hasard(13); for (let i = 0; i < 22; i++) { const x = r(-5.2, 5.2), z = r(-2.3, 1.5); if (MOULINS.some(([a, b]) => Math.hypot(x - a, z - b) < 1.1) || (abs(z - .95) < .5 && x > -2.6 && x < 3.4)) continue; if (i % 3) for (let j = 0; j < 4; j++) k.cone('feuille', j % 2 ? '#d8b85a' : '#c9a044', .035, r(.16, .3), 4, x + r(-.08, .08), 0, z + r(-.08, .08), { rz: r(-.3, .3), rx: r(-.3, .3) }); else k.roc('roche', '#b9a184', r(.08, .16), x, .03, z, i); }
  k.penche(-2.9, .05, .55, 0, .5, PI / 2 - .08, () => { perche(k, '#d9b77a', [0, 0, 0], [0, .9, 0], .022, .02, 'bois', 5); }); k.penche(-2.55, .04, .9, 0, -.4, PI / 2, () => perche(k, '#d9b77a', [0, 0, 0], [0, .5, 0], .02, .018, 'bois', 5));
}
