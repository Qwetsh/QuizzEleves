/* Outils communs de l'île « Sports collectifs ». Les tracés au sol, tiges, nappes et fanions viennent de l'île du Sport ; les chiffres au trait, des Jeux de société. */
import { THREE, Kit, allege, coul } from '../../socle/index.js';
import { nappe, tige } from '../athletisme_jo/communs.js';
export { trait, rect, cadre, secteur, arcSol, nappe, tige, pli, revolution, Fanions } from '../athletisme_jo/communs.js';
export { nombre, aPlat, formeG, etoile, plaqueG, rondi } from '../jeux_de_societe/communs.js';
export { THREE, Kit, allege, coul };
export { seg, hasard, mix, lisse, borne, hach, fbm, feuillage } from '../../socle/index.js';
export const { sin, cos, PI, hypot, atan2, round, max, min, abs, sqrt, floor, sign } = Math, TAU = 2 * PI;
export const C = { // palette de l'île
  orange: '#ff7a1c', orange2: '#e2560f', abricot: '#ffb15a', or: '#ffc23a', creme: '#f6ead2', creme2: '#dccdb0', marine: '#1d2c5c', nuit: '#1b2140', bleu: '#2a5fe0', ciel: '#49b4e8', sarcelle: '#139a94', rouge: '#d9302c', grenat: '#8e1f3a', violet: '#6a3fc0', vert: '#2f9e4a', citron: '#f4e04a', rose: '#f0568e',
  brique: '#c45a33', brique2: '#a14428', beton: '#d8ccb8', beton2: '#b5a892', gris: '#8d8a94', acier: '#cfd4de', blanc: '#f7f3e8', miel: '#d99a4a', miel2: '#c98638', noyer: '#6d4326', chene: '#b57f45', lave: '#3a3542',
  gazon: '#4f9f30', gazon2: '#73bb3f', clay: '#d9682e'
};
/* Filet : bandes fines le long d'une surface S(u, v) → [x, y, z] ; nu × nv mailles, w = largeur du fil */
export function filet(k, c, S, nu, nv, w = .012) {
  if (allege()) { nu = Math.ceil(nu / 2); nv = Math.ceil(nv / 2); w *= 1.6; }
  const P = [], bande = (f, n, d) => { for (let i = 0; i < n; i++) { const a = f(i / n), b = f((i + 1) / n), [dx, dy, dz] = d(i / n); P.push(a[0] - dx, a[1] - dy, a[2] - dz, b[0] - dx, b[1] - dy, b[2] - dz, b[0] + dx, b[1] + dy, b[2] + dz, a[0] - dx, a[1] - dy, a[2] - dz, b[0] + dx, b[1] + dy, b[2] + dz, a[0] + dx, a[1] + dy, a[2] + dz); } };
  const der = (u, v, du, dv) => { const a = S(u, v), b = S(min(1, u + du), min(1, v + dv)), c0 = S(max(0, u - du), max(0, v - dv)), x = b[0] - c0[0], y = b[1] - c0[1], z = b[2] - c0[2], l = hypot(x, y, z) || 1; return [x / l * w / 2, y / l * w / 2, z / l * w / 2]; };
  for (let i = 0; i <= nu; i++) bande(t => S(i / nu, t), Math.min(nv, 4), t => der(i / nu, t, .02, 0)); for (let j = 0; j <= nv; j++) bande(t => S(t, j / nv), Math.min(nu, 6), t => der(t, j / nv, 0, .02));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return k.add('tissu', g, c);
}
/* Cage : poteaux et barre blancs, filet derrière. Face vers +z local, l × h, profondeur p */
export function cage(k, l, h, p, { r = .028, c = '#fbf8f0', c2 = null, mailles = 8 } = {}) {
  const X = l / 2, t = (a, b, q = c) => tige(k, 'lisse', q, a, b, r, r, 7, false);
  if (c2) { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) t([s * X, h * i / 6, 0], [s * X, h * (i + 1) / 6, 0], i % 2 ? c2 : c); for (let i = 0; i < 9; i++) t([-X + l * i / 9, h, 0], [-X + l * (i + 1) / 9, h, 0], i % 2 ? c2 : c); } // poteaux rayés du handball
  else { for (const s of [-1, 1]) t([s * X, 0, 0], [s * X, h, 0]); t([-X - r, h, 0], [X + r, h, 0]); }
  for (const s of [-1, 1]) { tige(k, 'metal', C.acier, [s * X, h, 0], [s * X, h * .92, -p * .45], r * .5, r * .5, 5); tige(k, 'metal', C.acier, [s * X, h * .92, -p * .45], [s * X, 0, -p], r * .5, r * .5, 5); tige(k, 'metal', C.acier, [s * X, .01, 0], [s * X, .01, -p], r * .5, r * .5, 5); }
  tige(k, 'metal', C.acier, [-X, .01, -p], [X, .01, -p], r * .5, r * .5, 5);
  const prof = v => v < .4 ? [h - .08 * h * v / .4, -p * .45 * v / .4] : [h * .92 * (1 - (v - .4) / .6), -p * (.45 + .55 * (v - .4) / .6)]; const F = '#efeae0';
  filet(k, F, (u, v) => { const [y, z] = prof(v); return [-X + l * u, y, z]; }, mailles, round(mailles * .7)); for (const s of [-1, 1]) filet(k, F, (u, v) => { const [y, z] = prof(v); return [s * X, y * (1 - 0), z * u]; }, 3, round(mailles * .6));
}
/* Bande de sol épais : dalle à bords francs portant un terrain ; son dessus est à y = h */
export const socle = (k, c, l, p, h = .07, m = 'lisse', x = 0, z = 0) => k.boite(m, c, l, h + .35, p, x, -.35, z);
/* Banc de touche : abri arrondi, dos vers -z */
export function abri(k, l, c) { k.boite('lisse', C.creme2, l, .05, .42, 0, 0, 0); k.boite('lisse', c, l - .1, .05, .16, 0, .2, -.06); k.boite('lisse', c, l - .1, .18, .035, 0, .24, -.15); for (const s of [-1, 1]) k.boite('metal', C.acier, .03, .2, .1, s * (l / 2 - .15), .02, -.06); nappe(k, 'lisse', c, [[[-l / 2, .02, -.24], [l / 2, .02, -.24]], [[-l / 2, .5, -.24], [l / 2, .5, -.24]], [[-l / 2, .66, -.14], [l / 2, .66, -.14]], [[-l / 2, .7, .1], [l / 2, .7, .1]]], (x, y, z) => [0, y, -.3]); nappe(k, 'lisse', C.creme, [[[-l / 2, .02, -.225], [l / 2, .02, -.225]], [[-l / 2, .5, -.225], [l / 2, .5, -.225]], [[-l / 2, .645, -.14], [l / 2, .645, -.14]], [[-l / 2, .685, .1], [l / 2, .685, .1]]], (x, y, z) => [0, -y, .3]); }
/* Petit mât de coin à fanion : dans le Kit (immobile) */
export function piquet(k, x, z, c, h = .34) { k.cyl('lisse', '#fbf8f0', .012, .014, h, 5, x, 0, z); k.plaque('lisse', c, [[0, 0], [.13, -.05], [0, -.1]], .012, x + .01, h - .005, z); }
