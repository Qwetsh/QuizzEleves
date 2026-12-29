/* LA SALLE DE BASKET (second repère) : grande voûte de bois ouverte vers le joueur, parquet, gradins, tableau à chiffres,
   et sur le toit un panier de géant où un ballon tombe sans fin, glisse dans sa gouttière et remonte derrière la planche. */
import { THREE, C, nappe, tige, filet, PI, TAU, sin, cos, hypot, atan2, max, min, abs, floor, round, mix, lisse, allege, Kit } from './communs.js';
import { cadreV } from './basket.js'; import { peau } from './ballons.js';
export const A = 4.68, H = 4.35, Y0 = .55, AR = -3.42, TOIT = -1.15, TAB = { x: 0, y: 2.72, z: -3.18 };
const arc = (a, d = 0) => { const x = cos(a), y = sin(a), l = hypot(x / A, y / H); return [x * A + x / A / l * d, Y0 + y * H + y / H / l * d]; };
/* Arc de bois lamellé : section l (le long de z) × h */
function ferme(k, z, l = .24, h = .34, c = C.miel) { const n = allege() ? 14 : 28, R = d => [[(A + d), -.35], ...Array.from({ length: n + 1 }, (_, i) => arc(PI * i / n, d)), [-(A + d), -.35]], e = R(h / 2), i = R(-h / 2), q = (P, zz) => P.map(([x, y]) => [x, y, zz]);
  nappe(k, 'bois', c, [q(i, z + l / 2), q(e, z + l / 2)], [0, 0, 1]); nappe(k, 'bois', c, [q(i, z - l / 2), q(e, z - l / 2)], [0, 0, -1]); nappe(k, 'bois', '#eab468', [q(e, z - l / 2), q(e, z + l / 2)], (x, y) => [x, y, 0]); nappe(k, 'bois', C.miel2, [q(i, z - l / 2), q(i, z + l / 2)], (x, y) => [-x, -y, 0]); for (const s of [-1, 1]) { k.boite('platre', C.creme2, .62, .5, .56, s * A, -.3, z); k.boite('metal', C.acier, .5, .1, .34, s * A, .2, z); } }
export function voute(k) {
  for (const z of [AR, (AR + TOIT) / 2, TOIT]) ferme(k, z); ferme(k, 2.62, .28, .36, '#e2a552');
  /* couverture : bandes turquoise et crème, dessus et dessous ; pannes qui courent jusqu'à l'arc de façade */
  const n = 14; for (let i = 0; i < n; i++) { const m = allege() ? 1 : 2, L = d => Array.from({ length: m + 1 }, (_, j) => arc(PI * (i + j / m) / n, d)), c = i % 2 ? C.creme : C.sarcelle; for (const [d, s, q] of [[.2, 1, c], [.13, -1, '#e3cfa6']]) nappe(k, 'lisse', q, [AR - .14, TOIT + .2].map(z => L(d).map(([x, y]) => [x, y, z])), (x, y) => [s * x, s * (y - .5), 0]); nappe(k, 'lisse', c, [.13, .2].map(d => L(d).map(([x, y]) => [x, y, TOIT + .2])), [0, 0, 1]); }
  for (const a of [.18, .3, .42, .58, .7, .82]) { const [x, y] = arc(PI * a); k.boite('bois', C.miel2, .1, .13, 2.62 - AR, x, y - .06, (2.62 + AR) / 2, 0, 0, atan2(cos(PI * a), sin(PI * a)) * -.6); }
  k.eclat = 1.5; for (const a of [.3, .42, .58, .7]) for (const z of [-2.3, -.2, 1.4]) { const [x, y] = arc(PI * a, -.2); tige(k, 'metal', C.nuit, [x, y, z], [x, y - .5, z], .01, .01, 4); k.cyl('lisse', C.nuit, .05, .13, .1, 9, x, y - .6, z); k.cyl('lumineux', '#ffeec2', .11, .11, .02, 9, x, y - .615, z); } k.eclat = 1.35;
  /* mur du fond : soubassement de brique, verrière en éventail */
  const N = 30, P = Array.from({ length: N + 1 }, (_, i) => arc(PI * i / N, -.12)); k.plaque('platre', '#f2e2c0', [[A, -.35], ...P, [-A, -.35]], .1, 0, 0, AR); k.eclat = 1.02; for (let i = 0; i < 9; i++) { const a = PI * (.1 + .8 * (i + .07) / 9), b = PI * (.1 + .8 * (i + .93) / 9), q = (t, d) => arc(t, d); k.plaque('lumineux', i % 2 ? '#ffdf9e' : '#ffe9bd', [q(a, -.42), q((a + b) / 2, -.42), q(b, -.42), q(b, -1.45), q((a + b) / 2, -1.45), q(a, -1.45)], .02, 0, 0, AR + .06); } k.eclat = 1.35;
  k.boite('lisse', C.sarcelle, 2 * A - .3, .34, .04, 0, 1.12, AR + .07);
}
/* Gradins du fond : trois rangs de bancs ; façade extérieure en brique sur les côtés */
export function gradinsSalle(k, foule) {
  const M = k.M.at(-1), v = new THREE.Vector3(), ry = atan2(M.elements[8], M.elements[0]);
  for (let i = 0; i < 3; i++) { const z = -2.62 - i * .24, y = .24 + i * .2; k.boite('platre', i % 2 ? C.creme : C.creme2, 8.0, y + .3, .25, 0, -.3, z); k.boite('bois', i % 2 ? C.orange : C.sarcelle, 7.7, .035, .13, 0, y, z); for (let x = -3.75; x <= 3.75; x += allege() ? .32 : .235) if (abs(abs(x) - 1.3) > .14 && foule.r() < .8) { v.set(x, y + .03, z).applyMatrix4(M); foule.assoir(v.x, v.y, v.z, ry, { teintes: x < 0 ? [C.sarcelle, '#f7f3e8', '#37b3ad'] : [C.grenat, C.rose, '#f7f3e8'] }); } }
  for (const s of [-1, 1]) { k.boite('platre', C.creme, .12, .95, .86, s * 4.05, -.3, -2.86); k.boite('brique', C.brique, .2, 1.25, 1.9, s * (A + .02), -.35, -2.3); k.boite('platre', C.creme, .3, .08, 2.0, s * (A + .02), .9, -2.3); }
  /* bancs des équipes et table de marque, le long de la touche du fond */
  for (const s of [-1, 1]) { k.boite('bois', s < 0 ? C.sarcelle : C.grenat, 1.5, .05, .15, s * 1.7, .16, -2.36); for (const q of [-.6, .6]) k.boite('metal', C.acier, .04, .16, .12, s * 1.7 + q, 0, -2.36); }
  k.boite('lisse', C.marine, 1.1, .3, .2, 0, 0, -2.36); k.boite('lisse', C.or, 1.12, .04, .24, 0, .3, -2.36);
}
export function tableauSalle(k) {
  const { x, y, z } = TAB; k.boite('lisse', C.nuit, 3.3, .98, .16, x, y - .24, z - .1); cadreV(k, C.creme, 3.36, 1.04, x, y - .27, z - .02, .06); for (const s of [-1, 1]) { k.boite('lisse', s < 0 ? C.sarcelle : C.grenat, .98, .72, .02, x + s * 1.0, y - .11, z - .015); tige(k, 'metal', C.acier, [x + s * 1.2, y + .7, z - .1], [x + s * 1.2, 4.25, z - .1], .02, .02, 5); } k.boite('lisse', C.orange, .8, .05, .02, x, y + .5, z - .012); k.boite('lisse', C.orange, .8, .05, .02, x, y - .14, z - .012);
}
/* ---------- Le panier de géant, sur le toit ---------- */
const PZ = -2.95, PY = 5.72, RZ = -2.12, RR = .62, RB = .36, YR = PY + .36;
export function geant(k) {
  const L = 3.1, h = 1.81; tige(k, 'lisse', C.marine, [0, 4.6, PZ - .35], [0, PY + .9, PZ - .16], .15, .13, 12); for (const s of [-1, 1]) { tige(k, 'lisse', C.marine, [s * 1.5, 4.35, PZ - .1], [s * .5, PY + .55, PZ - .1], .06, .06, 7); k.boite('platre', C.creme2, .4, .2, .4, s * 1.5, 4.28, PZ - .1); }
  k.boite('lisse', '#fbf6e8', L, h, .13, 0, PY, PZ); cadreV(k, C.orange2, L + .02, h + .02, 0, PY - .01, PZ + .07, .1); cadreV(k, C.orange2, 1.02, .78, 0, PY + .34, PZ + .07, .09); k.boite('lisse', C.orange, .3, .16, RZ - PZ - RR + .06, 0, YR - .08, (PZ + RZ - RR) / 2); k.tore('lisse', '#ff5a14', RR, .065, 0, YR, RZ, { rx: PI / 2, n: 34 });
  filet(k, '#ffffff', (u, v) => { const a = u * TAU, q = RR * (1 - .4 * v + .08 * sin(PI * v)); return [cos(a + v * .5) * q, YR - .03 - v * .82, RZ + sin(a + v * .5) * q]; }, 14, 6, .03);
  /* gouttière : du bas du filet jusque derrière la planche */
  for (const s of [-1, 1]) tige(k, 'metal', C.or, [s * .3, 5.17, RZ + .5], [s * .3, 5.06, PZ - .6], .03, .03, 6); for (let i = 0; i < 6; i++) k.tore('metal', C.or, .3, .025, 0, 5.2 - i * .02, RZ + .42 - i * .3, { rz: PI, arc: PI, n: 14 }); k.tore('metal', C.or, .3, .03, 0, 5.18, RZ + .5, { n: 18 });
}
export function vieGeant(k) { // ballon : il remonte derrière la planche, passe par-dessus, tombe dans le filet, glisse vers l'arrière
  const g = new THREE.Group(); k.pousse(); k.M.at(-1).decompose(g.position, g.quaternion, g.scale); k.tire(); const q = new Kit(4); q.varie = 0; peau.basket(q, RB); const b = q.groupe(); g.add(b); g.userData.vif = true; const zb = PZ - .52, y0 = 5.12 + RB * .4, yh = PY + 1.81 + RB + .12;
  return { groupe: g, maj(t) { const T = 6.4, u = t % T; let y, z, a = t * .8; if (u < 1.7) { const v = u / 1.7, e = v * v * (3 - 2 * v); y = mix(y0, yh, e); z = zb; } else if (u < 3.1) { const v = (u - 1.7) / 1.4; z = mix(zb, RZ, v); y = mix(yh, YR + .1, v) + 4 * .62 * v * (1 - v); } else if (u < 3.75) { const v = (u - 3.1) / .65; z = RZ; y = mix(YR + .1, y0 + .06, v * (.55 + .45 * v)); } else if (u < 5.6) { const v = (u - 3.75) / 1.85, e = v * v * (3 - 2 * v); z = mix(RZ, zb, e); y = mix(y0 + .06, y0, e) + .05 * abs(sin(v * 9)) * (1 - v) ** 2; a = -(z - RZ) / -RB; } else { z = zb; y = y0; } b.position.set(0, y, z); b.rotation.set(u < 3.1 ? -u * 1.6 : u < 5.6 ? -4.96 - (RZ - z) / RB : -4.96 - (RZ - zb) / RB, .4, 0); } };
}
