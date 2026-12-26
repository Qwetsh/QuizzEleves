/* LE SOCLE DE LA STATUE : terrasse à degrés, rotonde à arcades, toit de tuiles corail d'où sort le buste, deux tours-accoudoirs, portique et écran du rythme cardiaque.
   Centre du repère : pied de la statue. Le buste se pose à BUSTE. */
import { C, vif, tore, anneau, colonne, arche, fenetre, porte, balustrade, balustradeArc, marches, toitCone, gradins, fronton, pot, buis, surMur, lampadaire, barre, THREE, PI, sin, cos } from './communs.js';
import { Kit } from './communs.js';
export const BUSTE = 2.95, ECRAN = { y: 2.34, z: 3.02, l: 2.5, h: .62 };
const SZ = .8, R = 3.05;
export function socle(k) {
  const el = { sz: SZ }, fac = a => { const x = sin(a) * R, z = cos(a) * R * SZ; return [x, z, Math.atan2(sin(a) * SZ, cos(a))]; };
  // terrasse
  vif(k, 'pierre', C.soub, [[4.15, -.8], [4.1, .02]], 56, 0, 0, 0, { sz: .84 }); vif(k, 'lisse', C.clair, [[4.1, .02], [4.18, .05], [4.18, .14], [0, .14]], 56, 0, 0, 0, { sz: .84 }); vif(k, 'pierre', C.pierre, [[3.75, .1], [3.72, .5]], 56, 0, 0, 0, { sz: .84 }); vif(k, 'lisse', C.clair, [[3.72, .5], [3.82, .53], [3.82, .62], [0, .62]], 56, 0, 0, 0, { sz: .84 });
  // rotonde
  vif(k, 'pierre', C.soub, [[R + .16, .6], [R + .1, .86], [R, .92]], 56, 0, 0, 0, el); vif(k, 'platre', C.clair, [[R, .9], [R, 2.45]], 56, 0, 0, 0, el); vif(k, 'lisse', C.clair, [[R, 2.3], [R + .07, 2.33], [R + .07, 2.42], [R + .02, 2.46], [R + .16, 2.56], [R + .16, 2.64], [R, 2.64]], 56, 0, 0, 0, el); vif(k, 'lisse', C.corail, [[R + .012, 2.16], [R + .012, 2.26]], 56, 0, 0, 0, el);
  const N = 18; for (let i = 0; i < N; i++) { const a = (i + .5) / N * 2 * PI, [x, z, r] = fac(a); if (z > 1.6 && Math.abs(x) < 1.5) continue; k.dans(x, .92, z, r, 1, () => { k.dans(0, .2, -.02, 0, 1, () => fenetre(k, .42, .86)); }); const [X, Z, q] = fac(i / N * 2 * PI); if (!(Z > 1.8 && Math.abs(X) < 1.3)) k.dans(X, .9, Z, q, 1, () => { k.boite('lisse', C.clair, .17, 1.42, .16, 0, 0, .03); k.boite('lisse', C.pierre, .24, .1, .22, 0, 0, .04); k.boite('lisse', C.pierre, .24, .09, .22, 0, 1.33, .04); }); }
  // toit de tuiles et collier d'où sort le buste
  toitCone(k, R + .22, .62, 0, 2.62, 0, { n: 56, r1: 1.95, q: 0, epi: 0, t: el }); vif(k, 'lisse', C.clair, [[1.9, 2.9], [2.06, 3.2], [2.06, 3.3], [1.96, 3.38], [1.5, 3.38]], 56, 0, 0, 0, { sz: .74 }); tore(k, 'metal', C.or, 2.03, .05, 0, 3.3, 0, { rx: PI / 2, n: 56, sy: .74 });
  for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI; k.boule('metal', C.or, .06, sin(a) * 2.02, 3.16, cos(a) * 2.02 * .74, { n: 8 }); }
  for (const s of [-1, 1]) accoudoir(k, s); portique(k);
  // deux gloriettes reliées par une galerie basse
  for (const s of [-1, 1]) { k.dans(s * 4.55, 0, -.2, 0, 1, () => gloriette(k)); for (let i = 0; i < 2; i++) colonne(k, s * (3.45 + i * .42), .62, .9 - i * .25, 1.1, .075); k.boite('lisse', C.clair, 1, .12, .26, s * 3.66, 1.72, .76, -s * -.5); }
  // degrés et rampes
  k.dans(0, 0, 3.12, 0, 1, () => marches(k, 1.95, 2.5, .62, 1.3, 5)); for (const s of [-1, 1]) balustrade(k, s * 1.1, 3.2, s * 1.42, 4.4, .6, .06, { h: .4 });
  for (const s of [-1, 1]) { balustradeArc(k, 3.68, s * .82, s * 1.28, .62, { sz: .84, plots: 4 }); pot(k, s * 1.55, .02, 4.55, 1.15, s > 0 ? C.corail : '#fff1ea'); }
}
function accoudoir(k, s) { // tour carrée sous l'avant-bras et la main
  k.dans(s * 2.63, 0, 2.18, 0, 1, () => { const l = 1.12, p = 1.95, H = BUSTE + 1.28;
    k.boite('pierre', C.soub, l + .3, 1.1, p + .3, 0, -.4, 0); k.add('lisse', gradins([[l / 2 + .2, p / 2 + .2, .7], [l / 2 + .2, p / 2 + .2, .78], [l / 2, p / 2, .92]]), C.clair); k.boite('platre', C.clair, l, H - .7, p, 0, .7, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('lisse', C.pierre, .16, H - .9, .16, a * (l / 2 - .03), .9, b * (p / 2 - .03));
    for (const y of [2.36]) { k.boite('lisse', C.clair, l + .16, .09, p + .16, 0, y, 0); k.boite('lisse', C.corail, l + .06, .07, p + .06, 0, y - .07, 0); }
    k.dans(0, 0, p / 2, 0, 1, () => { k.dans(0, 1.02, 0, 0, 1, () => fenetre(k, .46, 1.02)); k.dans(0, 2.66, 0, 0, 1, () => fenetre(k, .4, .74)); }); for (const q of [-1, 1]) k.dans(q * l / 2, 0, 0, q * PI / 2, 1, () => { for (const X of [-.48, .48]) { k.dans(X, 1.02, 0, 0, 1, () => fenetre(k, .4, 1)); k.dans(X, 2.66, 0, 0, 1, () => fenetre(k, .36, .74)); } });
    k.add('tuile', gradins([[l / 2, p / 2, H - .5], [l / 2 + .3, p / 2 + .3, H - .5], [l / 2 + .22, p / 2 + .22, H - .36], [l / 2 + .2, p / 2 + .2, H - .37], [l / 2 + .12, p / 2 + .12, H - .22], [l / 2 + .1, p / 2 + .1, H - .23], [l / 2 + .02, p / 2 + .02, H - .06]]), C.corail); k.boite('lisse', C.clair, l + .14, .12, p + .14, 0, H - .1, 0); k.boite('tissu', C.turq, l - .08, .09, p - .08, 0, H, 0); tore(k, 'metal', C.or, .05, .02, 0, H - .04, p / 2 + .08, { n: 10 }); });
}
function gloriette(k) { vif(k, 'pierre', C.soub, [[1, -.7], [.98, .3]], 28); vif(k, 'lisse', C.clair, [[.98, .3], [1.05, .32], [1.05, .4], [0, .4]], 28); for (let i = 0; i < 7; i++) { const a = (i + .5) / 7 * 2 * PI; colonne(k, sin(a) * .78, .4, cos(a) * .78, 1.45, .075); } vif(k, 'lisse', C.clair, [[.7, 1.85], [.92, 1.85], [.95, 1.98], [1.02, 2.04], [1.02, 2.1], [0, 2.1]], 28); toitCone(k, 1.06, 1.05, 0, 2.1, 0, { n: 28 }); k.tour('lisse', C.turq, [[.16, 0], [.2, .06], [.1, .14], [.09, .4], [.3, .56], [.34, .64], [.28, .66], [0, .6]], 16, 0, .4, 0); k.boule('lumineux', '#ffd59a', .1, 0, 1.12, 0); }
function portique(k) { // porte du musée, quatre colonnes, architrave qui porte l'écran
  k.dans(0, .62, 2.36, 0, 1, () => { k.boite('platre', C.clair, 2.7, 1.72, .5, 0, 0, -.1); k.dans(0, 0, .15, 0, 1, () => porte(k, .82, 1.22)); for (const s of [-1, 1]) k.dans(s * .86, .3, .15, 0, 1, () => fenetre(k, .34, .8)); });
  for (const x of [-1.22, -.62, .62, 1.22]) colonne(k, x, .62, 2.98, 1.55, .105); k.boite('lisse', C.clair, 2.86, .16, .95, 0, 2.16, 2.68); const E = ECRAN;
  k.boite('lisse', C.pierre, E.l + .26, E.h + .16, .62, 0, E.y - .06, E.z - .33); k.boite('metal', C.or, E.l + .1, E.h + .1, .05, 0, E.y - .05, E.z - .01); k.boite('lisse', '#143a42', E.l, E.h, .04, 0, E.y, E.z + .01); k.boite('lisse', C.clair, E.l + .4, .1, .82, 0, E.y + E.h + .08, E.z - .33); k.boite('lisse', C.corail, E.l + .3, .05, .7, 0, E.y + E.h + .17, E.z - .33);
  for (let i = 1; i < 10; i++) k.boite('lisse', '#1f5660', .012, E.h - .04, .01, (i / 10 - .5) * E.l, E.y + .02, E.z + .033); for (let i = 1; i < 4; i++) k.boite('lisse', '#1f5660', E.l - .04, .012, .01, 0, E.y + i / 4 * E.h, E.z + .033);
}
/* ÉLECTROCARDIOGRAMME : une période = onde P (oreillettes), complexe QRS (ventricules), onde T (repos des ventricules). u = 0..1 dans le battement */
export const ecg = u => { const b = (c, l, h) => h * Math.exp(-(((u - c) / l) ** 2)); return b(.1, .028, .16) + b(.232, .009, -.12) + b(.255, .011, 1) + b(.28, .011, -.26) + b(.5, .05, .3); };
/* Tracé lumineux fixe de deux battements + point qui court au rythme du cœur : { groupe, maj(p) } */
export function moniteur(T) {
  const G = new THREE.Group(), k = new Kit(2), E = ECRAN, n = 150, X = i => (i / n - .5) * (E.l - .16), Y = i => E.y + .2 + .34 * ecg((i / n * 2) % 1); k.eclat = 1.5; for (let i = 0; i < n; i++) barre(k, 'lumineux', '#ff7a66', [X(i), Y(i), E.z + .05], [X(i + 1), Y(i + 1), E.z + .05], .022); G.add(k.groupe({ ombre: false }));
  const p = new Kit(3); p.eclat = 3; p.boule('lumineux', '#fff0d8', .05, 0, 0, 0, { n: 10 }); const P = p.groupe({ ombre: false }); G.add(P); return { groupe: G, maj(t) { const i = ((t / T / 2) % 1) * n; P.position.set(X(i), Y(i), E.z + .06); } };
}
