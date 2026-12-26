/* LE TRIBUNAL : temple de pierre à quatre colonnes, coiffé d'une grande balance dorée qui oscille. Repère : centre, façade +z. */
import { THREE } from '../../socle/index.js';
import { C, Kit, rev, colonne, pilastre, corniche, bandeau, soubassement, baie, porte, fronton, marches, statue, mansart, gradins, habitant, allure, disque, PI, sin, cos } from './communs.js';
const HAUT = 4.62; // pied de la balance
export function tribunal(k, D) {
  k.varie = .035; k.eclat = 1.6; const l = 3.7, p = 2.7;
  soubassement(k, l, p, .55, { z: -.4 }); k.boite('lisse', C.blond, l, 2.5, p, 0, .5, -.4); bandeau(k, l, p, 1.75, { z: -.4, e: .06, h: .09 });
  for (const s of [-1, 1]) k.dans(s * l / 2, 0, -.4, s * PI / 2, 1, () => { for (const x of [-.8, 0, .8]) { baie(k, x, .72, .42, .85, { arc: true, allume: x === 0 }); baie(k, x, 1.98, .36, .6, { vitre: C.vitreC, fronton: 'plat' }); } for (const x of [-1.22, -.4, .4, 1.22]) pilastre(k, x, .55, 2.35, .16); });
  k.dans(0, .55, .95, 0, 1, () => { porte(k, 0, .78, 1.55, { c: C.nuit }); for (const s of [-1, 1]) { baie(k, s * 1.25, .35, .44, 1.05, { arc: true, allume: true, fronton: null }); k.dans(s * 1.25, 1.75, .02, 0, 1, () => { k.boite('lisse', C.clair, .5, .42, .05); k.plaque('metal', C.or, disque(.13, 12), .03, 0, .21, .05); }); } });
  k.boite('pierre', C.soub, 3.9, 1, 1.15, 0, -.45, 1.5); k.boite('lisse', C.clair, 4, .06, 1.2, 0, .5, 1.5); for (let i = 0; i < 4; i++) colonne(k, (i - 1.5) * 1.12, .56, 1.85, 2.35, .16, { or: true, n: 14 });
  k.boite('lisse', C.clair, l + .12, .26, 3.85, 0, 2.88, .18); corniche(k, l + .12, 3.85, 3.12, { s: .17, h: .24, z: .18, dents: true }); k.boite('lisse', '#8c2f35', 3.2, .13, .03, 0, 2.94, 2.12);
  fronton(k, 4.05, .98, .34, 3.36, 1.98, { tympan: '#8c2f35' }); k.plaque('ardoise', C.zinc, [[-2.05, 0], [2.05, 0], [0, 1.02]], 3.5, 0, 3.36, .1);
  k.dans(0, 3.42, 2.18, 0, 1, () => { k.plaque('metal', C.or, disque(.24, 18), .05, 0, .36); k.plaque('lisse', C.clair, disque(.17, 16), .03, 0, .36, .03); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.boule('metal', C.or, .07, s * (.36 + i * .15), .1 + .06 * sin(i * .9), .02, { n: 6, sx: 1.4, sy: .55, sz: .4, rz: s * .5 }); }); // rameaux
  k.boite('pierre', C.blond, 1.3, .75, 1.3, 0, 3.85, -.35); corniche(k, 1.3, 1.3, 4.45, { s: .1, h: .17, z: -.35 });
  for (const s of [-1, 1]) { statue(k, s * 1.85, 3.36, 1.9, s * .3, { s: .7, c: C.or, m: 'metal', tient: s < 0 ? 'livre' : 'rameau', socle: .2 }); D.poser(k, s * 1.12, 2.75, 1.4, 0, .5, 1.25, '#8c2f35', C.or, { pend: true }); }
  k.dans(0, 0, 2.06, 0, 1, () => marches(k, 3.4, 3.9, .54, .8, 4)); for (const s of [-1, 1]) { k.boite('pierre', C.soub, .5, .9, .85, s * 2.1, -.3, 2.45); k.boite('lisse', C.clair, .58, .07, .93, s * 2.1, .58, 2.45); statue(k, s * 2.1, .64, 2.45, 0, { s: .95, socle: .1, tient: s < 0 ? 'livre' : 'flambeau' }); }
  // robes d'audience à rabat blanc, un couple qui vient demander conseil
  const robe = (x, z, ry, o) => { habitant(k, x, .57, z, ry, { robe: true, haut: '#2b2536', ...o }); k.dans(x, .57, z, ry, 1, () => { k.boite('tissu', '#fffaf0', .05, .14, .02, 0, .43, .085); }); }; robe(-.62, 2.02, .7, { p: 3, ch: 0, coif: 'afro', bras: 'parle', tient: 'papier' }); robe(.55, 1.95, -.4, { p: 1, ch: 5, haut: '#a02f35', bras: 'devant', tient: 'livre' });
  habitant(k, -.1, .0, 3.3, 2.9, { ...allure(31), bras: 'devant', tient: 'papier' }); habitant(k, .4, 0, 3.35, 3.3, { ...allure(32), robe: false });
}
/* La balance : fléau qui penche doucement, plateaux toujours à l'horizontale */
export function balance() {
  const g = new THREE.Group(), k = new Kit(21), c = C.or, H = 1.75, B = 1.28; k.varie = .03;
  rev(k, 'metal', c, [[.42, 0], [.42, .08], [.32, .14], [.32, .22], [.14, .32], [.1, .5], [.13, .62], [.08, .72], [.065, 1.4], [.12, 1.5], [.12, 1.56], [.05, 1.62]], 18); k.boule('metal', c, .14, 0, H, 0); k.cone('metal', c, .06, .34, 10, 0, H + .1); g.add(k.groupe());
  const f = new THREE.Group(), kf = new Kit(22); f.position.y = H; for (const s of [-1, 1]) { kf.tube('metal', c, [[0, .02, .0], [s * .4, .13, 0], [s * .85, .1, 0], [s * B, 0, 0]], .05, 12, 7); kf.tore('metal', c, .075, .024, s * B, -.05, 0, { n: 12 }); kf.boule('metal', c, .07, s * B, .06, 0); } kf.cyl('metal', '#ffdf90', .1, .1, .2, 14, 0, -.1, .1, { rx: PI / 2 }); kf.cone('metal', c, .03, .42, 6, 0, .1, 0); f.add(kf.groupe()); g.add(f);
  const kp = new Kit(23); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; kp.tube('metal', C.orF, [[0, 0, 0], [cos(a) * .22, -.45, sin(a) * .22], [cos(a) * .44, -.9, sin(a) * .44]], .014, 2, 4); } rev(kp, 'metal', c, [[0, -1.06], [.2, -1.04], [.38, -.97], [.5, -.88], [.5, -.85], [.44, -.86], [.2, -.98], [0, -1]], 22); const mod = kp.groupe(), P = [-1, 1].map(s => { const q = s < 0 ? mod : mod.clone(); g.add(q); return q; });
  g.position.y = HAUT; return { g, maj(t) { const a = .13 * sin(t * .75) + .04 * sin(t * 1.9 + 1); f.rotation.z = a; P.forEach((q, i) => { const s = i ? 1 : -1; q.position.set(s * B * cos(a) + .05 * sin(a), H + s * B * sin(a) - .1, 0); q.rotation.z = .05 * sin(t * 1.5 + i); }); } };
}
