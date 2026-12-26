/* LE PLANÉTARIUM : rotonde à colonnade et dôme de céramique bleu nuit constellé. */
import { THREE } from '../../socle/index.js';
import { C, tore, vif, surMur, tourne, colonne, fenetre, porte, marches, fronton, epi, pot, etoilePts } from './communs.js';
import { constellations } from './ciel.js';
const PI = Math.PI;
export function planetarium(k, astres) { // astres : Kit à part, dont la lumière palpite
  k.varie = .04; vif(k, 'pierre', C.ombre, [[3.2, -.7], [3.1, .1], [3.16, .1], [3.16, .2], [0, .2]], 48); vif(k, 'lisse', C.clair, [[2.98, 0], [2.98, .12], [0, .14]], 48, 0, .2); vif(k, 'lisse', C.clair, [[2.86, 0], [2.86, .1], [0, .12]], 48, 0, .32); k.cyl('pierre', C.pierre, 2.2, 2.2, 1.72, 48, 0, .42, 0);
  tourne(18, (a, i) => { if (Math.cos(a) > .93) return; colonne(k, Math.sin(a) * 2.66, .42, Math.cos(a) * 2.66, 1.62, .105); surMur(k, 2.21, a, .8, () => i % 2 ? fenetre(k, .36, .86) : k.dans(0, .1, 0, 0, 1, () => { k.boite('lisse', C.nuit, .44, .8, .05); k.plaque('metal', C.laiton, etoilePts(.16, .06, 6), .04, 0, .42, .04); k.boite('lisse', C.clair, .54, .07, .1, 0, -.05, 0); k.boite('lisse', C.clair, .54, .07, .1, 0, .8, 0); })); });
  vif(k, 'lisse', C.clair, [[2.18, 0], [2.86, 0], [2.86, .12], [2.8, .14], [2.8, .32], [2.96, .4], [2.98, .5], [2.5, .58], [2.3, .6]], 56, 0, 2.04); vif(k, 'lisse', C.ardoise, [[2.81, 0], [2.825, 0], [2.825, .13], [2.81, .13]], 56, 0, 2.2); tourne(28, a => surMur(k, 2.83, a, 2.265, () => k.boule('metal', C.laiton, .045, 0, 0, 0, { n: 8, sz: .5 }))); tourne(18, a => surMur(k, 2.86, a, 2.6, () => { k.boite('lisse', C.clair, .16, .14, .16); k.boule('metal', C.laiton, .075, 0, .2, 0, { n: 8 }); }), PI / 18);
  // tambour et dôme
  k.cyl('lisse', C.clair, 2.42, 2.5, .3, 56, 0, 2.6, 0); tourne(24, a => surMur(k, 2.46, a, 2.68, () => k.boite('lumineux', C.lueur, .3, .1, .03))); vif(k, 'metal', C.laiton, [[2.36, 0], [2.48, .02], [2.48, .12], [2.36, .14]], 56, 0, 2.88);
  const D = 2.36, y0 = 2.96; k.add('cristal', new THREE.SphereGeometry(D, 64, 24, 0, PI * 2, 0, PI / 2), '#1d49b8', { y: y0 }); tourne(12, a => k.add('metal', new THREE.TorusGeometry(D + .005, .022, 6, 24, PI / 2), C.laiton, { y: y0, ry: a })); for (const t of [.55, 1.05]) tore(k, 'metal', C.laitonF, Math.sin(t) * D + .005, .016, 0, y0 + Math.cos(t) * D, 0, { rx: PI / 2, n: 56 });
  vif(k, 'metal', C.laiton, [[.4, 0], [.42, .06], [.3, .14], [.3, .2], [0, .24]], 24, 0, y0 + D - .06); epi(k, 0, y0 + D + .1, 0, .7);
  constellations(astres, (az, r) => { const t = .16 + r * 1.25, a = az; return [Math.sin(a) * Math.sin(t) * (D + .02), y0 + Math.cos(t) * (D + .02), Math.cos(a) * Math.sin(t) * (D + .02)]; }, { taille: 1, trait: .01, max: 1 });
  // portique
  k.pousse(0, .2, 2.7); k.dans(0, -.2, .62, 0, 1, () => marches(k, 1.9, 2.2, .5, .7, 4)); k.boite('lisse', C.clair, 2.1, .22, 1.3, 0, 0, 0); k.boite('pierre', C.pierre, 1.6, 1.8, .5, 0, .2, -.45); for (const x of [-.78, .78]) for (const z of [.4, -.1]) colonne(k, x, .22, z, 1.72, .12, { or: true }); k.boite('lisse', C.clair, 2.02, .16, 1.24, 0, 1.94, 0); k.boite('lisse', C.nuit, 1.9, .14, 1.12, 0, 2.09, 0); fronton(k, 2.1, .62, 1.2, 2.22, 0); for (const s of [-1, 1]) { const L = 1.26, a = Math.atan2(.62, 1.05); k.boite('tuile', C.ardoise, L, .07, 1.34, s * .54, 2.52, 0, 0, 0, -s * a); } k.dans(0, .22, -.2, 0, 1, () => porte(k, .74, 1.3)); epi(k, 0, 2.86, .45, .45);
  for (const s of [-1, 1]) { k.boite('metal', C.laiton, .05, .05, .14, s * .6, 1.4, -.15); k.boule('lumineux', '#8fd4ff', .085, s * .6, 1.32, -.06, { n: 10 }); pot(k, s * 1.35, 0, .55, 1); } k.tire();
}
