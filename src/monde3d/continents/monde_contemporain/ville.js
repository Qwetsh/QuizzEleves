/* LA VILLE VERTICALE : trois tours-jardins reliées par des passerelles, traversées par un train sur viaduc. Sur la grande tour, l'écran géant du chat : il sort une patte pour attraper la nacelle du laveur de vitres. */
import { THREE, T, VERTS, PI, TAU, sin, cos, abs, max, min, round, hypot, mix, lisse, hasard, allege, coul, barre, perche, rev, geo, garde, tore, fut, disque, plaquette, mobile, ombre, ancrer, vide, fige, tour, fen, suivre, touffe, haie, arbret, corde, fonce, poser, une } from './base.js';
import { VIADUC, HV } from './plan.js';
import { chatTete, pattte, oiseau } from './betes.js';
import { gens, casqueVelo, bonnet } from './gens.js';
import { respire } from '../../socle/respire.js';
/* Un bloc d'immeuble : verre, dalles, montants, fenêtres allumées. Origine au centre de la base. */
export function bloc(k, w, h, d, x, y, z, { n = round(h / .56), verre = T.verre, graine = 1, faces = [0, 1, 2, 3], lit = .24, beton = T.beton } = {}) {
  const r = hasard(graine), e = h / n; k.boite('cristal', verre, w - .1, h, d - .1, x, y, z);
  for (let i = 0; i <= n; i++) k.boite('platre', beton, w + .08, .075, d + .08, x, y + i * e - .04, z);
  for (const f of faces) { const L = f % 2 ? d : w, D = (f % 2 ? w : d) / 2, m = max(2, round(L / .46)), a = f * PI / 2, P = (u, q) => [x + cos(a) * u + sin(a) * (D + q), z - sin(a) * u + cos(a) * (D + q)];
    for (let i = 0; i <= m; i++) { const [X, Z] = P((i / m - .5) * (L - .06), -.045); k.boite('platre', T.beton2, .04, h, .05, X, y, Z, a); }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const q = r(); if (q > lit * 1.7) continue; const [X, Z] = P((i + .5) / m * (L - .06) - (L - .06) / 2, -.047); if (q < lit) { const E = k.eclat; k.eclat = .82; k.boite('lumineux', r() < .75 ? T.soir : '#ffe2b0', L / m * .72, e * .62, .012, X, y + j * e + .1, Z, a); k.eclat = E; } else k.boite('lisse', T.verre3, L / m * .8, e * .74, .012, X, y + j * e + .07, Z, a); } }
}
/* Balcon planté devant une façade (vers +z) */
function balcon(k, x, y, z, l, q, p = .3) { k.boite('platre', T.blanc, l, .06, p, x, y, z + p / 2); k.boite('lisse', T.beton2, l - .04, .13, .05, x, y + .06, z + p - .03); haie(k, x, y + .1, z + p - .1, l - .08, .13, q, q % 3 ? null : T.rose); }
const toit = (k, w, d, x, y, z) => { k.boite('platre', T.blanc, w + .1, .1, d + .1, x, y, z); k.boite('terre', '#7a9a48', w - .06, .03, d - .06, x, y + .09, z); };
/* --- La grande tour : trois blocs décalés posés sur un portique où passe le train --- */
export function socleTour(k) {
  k.boite('pierre', T.beton2, 4.3, .22, 3.7, 0, -.08, 0); bloc(k, 3.3, 2.5, 2.7, 0, .12, 0, { n: 4, graine: 3, verre: T.verre2, faces: [0, 1, 3], lit: .34 });
  for (const v of [-1, 1]) for (const z of [-1.16, 1.16]) k.boite('platre', T.blanc, .3, 1.55, .3, v * 1.42, 2.6, z); for (const z of [-1.18, 1.18]) for (const x of [-.5, .5]) k.boite('platre', T.blanc, .13, 1.55, .13, x, 2.6, z); k.boite('platre', T.blanc, 3.5, .14, 2.9, 0, 4.12, 0);
  const E = k.eclat; k.eclat = 1.1; for (const z of [-.75, .75]) k.boite('lumineux', '#ffd9a0', 2.4, .03, .12, 0, 4.08, z); k.eclat = E;
  /* l'entrée : auvent de verre, portes, bacs */ k.boite('platre', T.blanc, 1.7, .09, .8, 0, 1.0, 1.6); for (const v of [-1, 1]) k.boite('metal', T.acier, .06, .92, .06, v * .75, .1, 1.9); k.boite('lisse', T.nuit, 1.1, .84, .04, 0, .14, 1.36); for (const v of [-1, 1]) k.boite('cristal', T.verre3, .48, .78, .03, v * .26, .14, 1.39); k.eclat = 1; k.boite('lumineux', T.soir, 1.2, .04, .06, 0, .955, 1.55); k.eclat = E;
  for (const v of [-1, 1]) { k.boite('platre', T.blanc, .52, .3, .52, v * 1.75, .12, 1.72); arbret(k, v * 1.75, .4, 1.72, 1.15, v > 0 ? '#e8963a' : VERTS[0], 1 + v); balcon(k, v * 1.12, 1.34, 1.36, .82, 3 + v); balcon(k, v * 1.12, 1.97, 1.36, .82, 6 + v); }
}
export function hautTour(k) {
  bloc(k, 3.0, 3.0, 2.5, .14, 4.24, 0, { n: 5, graine: 5, lit: .2 }); toit(k, 3.0, 2.5, .14, 7.24, 0);
  bloc(k, 2.4, 1.75, 2.0, -.24, 7.34, -.1, { n: 3, graine: 7, verre: T.verre2, lit: .3 }); toit(k, 2.4, 2.0, -.24, 9.09, -.1);
  bloc(k, 1.6, 1.15, 1.45, .12, 9.19, -.14, { n: 2, graine: 9, lit: .4 }); toit(k, 1.6, 1.45, .12, 10.34, -.14);
}
export function vertTour(k) {
  haie(k, 1.18, 7.34, .7, .9, .17, 1); haie(k, -.2, 7.34, 1.08, 2.4, .15, 2, T.rose); arbret(k, 1.38, 7.34, .1, 1.0, '#e8963a', 2); arbret(k, 1.3, 7.34, -.75, .8, VERTS[1], 3); haie(k, -.9, 9.2, .68, 1.0, .15, 4, T.jaune); arbret(k, -1.16, 9.2, .3, .85, VERTS[0], 5); haie(k, .55, 9.2, .74, .7, .13, 5);
  for (const [x, y, l, q] of [[-.24, 7.95, 1.0, 1], [.5, 8.52, .7, 3], [-.8, 8.52, .7, 4]]) balcon(k, x, y, .92, l, q, .26);
  arbret(k, .1, 10.44, -.1, 1.1, VERTS[1], 7); haie(k, .1, 10.44, .42, 1.3, .14, 7, '#ffffff'); haie(k, .74, 10.44, -.2, .3, .15, 8); perche(k, T.acier, [-.45, 10.4, -.5], [-.45, 11.5, -.5], .035, .012, 'metal', 6); const E = k.eclat; k.eclat = 1.7; k.boule('lumineux', '#ff7a5a', .05, -.45, 11.52, -.5, { n: 7 }); k.eclat = E;
  for (const [y, z] of [[4.75, .6], [5.35, -.3], [5.95, .5], [6.55, -.5]]) k.dans(1.64, y, z, PI / 2, 1, () => balcon(k, 0, 0, 0, .8, y * 3 | 0, .28)); for (const [y, z] of [[4.75, -.4], [5.95, .4], [6.55, -.6]]) k.dans(-1.36, y, z, -PI / 2, 1, () => balcon(k, 0, 0, 0, .8, y * 2 | 0, .28));
}
/* --- L'écran géant : le chat déborde du cadre --- */
const EX = .14, EY = 4.42, EZ = 1.26, EL = 2.72, EH = 2.62;
export function ecran(k) { k.dans(EX, EY, EZ, 0, 1, () => {
  const c = new THREE.Color(), a = coul('#ffb45a'), b = coul('#ff6f61'), d = coul('#7a4fc0'), E = k.eclat; for (const v of [-1, 1]) { k.boite('lisse', T.nuit, .13, EH + .1, .62, v * (EL / 2 + .02), -.05, .3); } k.boite('lisse', T.nuit, EL + .16, .13, .62, 0, EH - .02, .3); k.boite('lisse', T.nuit, EL + .16, .1, .62, 0, -.1, .3); k.eclat = .78;
  for (let i = 0; i < 9; i++) { c.copy(i < 4 ? a : b).lerp(i < 4 ? b : d, i < 4 ? i / 4 : (i - 4) / 4.5); k.boite('lumineux', c.clone(), EL - .08, EH / 9 + .002, .02, 0, i * EH / 9, .02); }
  k.eclat = .95; disque(k, 'lumineux', '#ffe9b0', .5, .72, 1.75, .05, .02, { n: 24 }); for (const [x, y, s] of [[-.95, 2.2, .3], [-.62, 2.28, .22], [.1, 2.36, .2]]) k.boule('lumineux', '#ffd8d0', s, x, y, .06, { n: 9, sy: .4, sz: .15 }); k.eclat = .85; for (const v of [-1, 1]) k.boite('lumineux', v > 0 ? '#ff9a5a' : '#ffb870', .012, EH - .1, .5, v * (EL / 2 - .05), .02, .28); k.eclat = E;
  /* dos rond du chat, accoudé au rebord */ k.boule('lisse', '#2c2b3a', .74, -.18, .02, .2, { n: 16, sy: .98, sz: .42 }); k.boite('lisse', T.nuit, EL + .1, .5, .3, 0, -.6, .12); for (let i = 0; i < 8; i++) { k.eclat = 1.1; k.boite('lumineux', i % 3 ? T.turq : T.orange, .16, .05, .02, -1.05 + i * .3, -.36, .28); } k.eclat = E; }); }
/* le laveur monte et descend ; le chat le suit des yeux et tente sa chance */
export function chasseNacelle(k) {
  const g = ancrer(k, EX, EY, EZ), tete = mobile(q => q.dans(0, 0, 0, 0, .78, () => chatTete(q)), { ombre: true }), posee = mobile(q => q.penche(0, 0, 0, .95, 0, 0, () => q.dans(0, 0, 0, 0, .62, () => pattte(q)))), patte = mobile(q => q.dans(0, 0, 0, 0, .7, () => pattte(q)));
  const nac = mobile(q => { q.boite('lisse', T.orange, .78, .05, .36, 0, 0, 0); for (const y of [.16, .3]) for (const z of [-.17, .17]) barre(q, 'lisse', T.orange, [-.38, y, z], [.38, y, z], .022); for (const x of [-.38, .38]) for (const z of [-.17, .17]) perche(q, T.orange2, [x, .02, z], [x, .34, z], .014, .014, 'lisse', 4); for (const x of [-.38, .38]) perche(q, '#3a3848', [x, .3, 0], [x, 3.2, 0], .008, .008, 'lisse', 4);
    gens(q, -.12, .05, 0, PI - .5, { s: .62, p: 2, cv: 'noir', haut: 'tshirt', c: T.jaune, bas: '#33415f', mine: 'effroi', d: 'haut', g: 'montre', tete: casqueVelo('#e2473c'), penche: -.1 }); q.cyl('lisse', '#4f9fd0', .07, .055, .12, 9, .24, .05, .02); q.boule('lisse', '#ffffff', .06, .24, .18, .02, { n: 7, sy: .5 }); perche(q, T.blanc, [.1, .55, -.1], [.2, .5, -.3], .01, .01, 'lisse', 4); q.boite('lisse', '#3a3848', .2, .03, .03, .2, .48, -.31, .3); });
  tete.position.set(-.18, .98, .44); posee.position.set(-.86, .02, .42); posee.rotation.y = .1; patte.position.set(.5, .28, .42); g.add(tete, posee, patte, nac); ombre(patte, new THREE.CylinderGeometry(.15, .13, .9, 6), { y: .45 });
  return { groupe: g, maj(t) { const u = tour(t, 13), y = mix(.05, 1.62, .5 - .5 * cos(u * TAU)), coup = fen(u, .2, .3, .035) + fen(u, .36, .43, .03) + fen(u, .7, .8, .035); nac.position.set(.88, y, .98 + .03 * sin(t * 1.3) + .1 * coup); nac.rotation.z = .035 * sin(t * 1.7) + .16 * coup * sin(t * 6); nac.rotation.x = .05 * coup;
    tete.rotation.set(mix(.34, -.42, (y - .05) / 1.57), .5 + .06 * sin(t * .7), -.08 - .05 * sin(t * .9)); tete.position.y = .98 + .02 * sin(t * 1.5); patte.rotation.set(mix(.5, .85, coup) , 0, mix(.12, -.62 + .5 * (1 - y), coup)); patte.position.y = mix(.02, .3, .4 + .6 * coup); posee.rotation.x = .04 * sin(t * 1.5); } };
}
/* --- La tour torsadée : chaque étage tourne de treize degrés, la verdure monte en spirale --- */
export function torsade(k) {
  const n = 13, e = .56; k.cyl('pierre', T.beton2, 1.75, 1.85, .2, 24, 0, -.06, 0);
  for (let i = 0; i < n; i++) { const a = i * .23, y = .12 + i * e, s = 1 - .012 * i; k.cyl('cristal', i % 3 ? T.verre : T.verre2, 1, 1, e, 20, 0, y, 0, { ry: a, sx: 1.12 * s, sz: .84 * s }); k.cyl('platre', T.blanc, 1, 1, .08, 24, 0, y + e - .05, 0, { ry: a, sx: 1.42 * s, sz: .98 * s });
    for (let j = 0; j < 12; j++) { const b = j / 12 * TAU, X = cos(b) * 1.13 * s, Z = sin(b) * .85 * s; k.boite('platre', T.beton2, .04, e, .04, X * cos(a) + Z * sin(a), y, -X * sin(a) + Z * cos(a), a); if ((i * 7 + j * 5) % 9 === 0) { const E = k.eclat; k.eclat = .85; const bb = b + .26, X2 = cos(bb) * 1.115 * s, Z2 = sin(bb) * .84 * s; k.boite('lumineux', T.soir, .32, e * .55, .02, X2 * cos(a) + Z2 * sin(a), y + .1, -X2 * sin(a) + Z2 * cos(a), Math.atan2(cos(bb) / 1.12, sin(bb) / .84) + a); k.eclat = E; } } }
}
export function vertTorsade(k) { const n = 13, e = .56; for (let i = 0; i < n; i++) for (const v of [0, PI]) { const a = i * .23, y = .15 + (i + 1) * e, s = 1 - .012 * i; for (const d of [-.32, .05, .4]) { const b = v + d, X = cos(b) * 1.24 * s, Z = sin(b) * .84 * s, x = X * cos(a) + Z * sin(a), z = -X * sin(a) + Z * cos(a); if (z < -.45) continue; touffe(k, VERTS[(i + (d > 0 ? 1 : 0)) % 4], .17 + .03 * sin(i * 3 + d * 9), x, y + .08, z, i + d * 7 | 0); if (i % 4 === 1 && d > .2) k.boule('lisse', i % 8 === 1 ? T.rose : T.orange, .045, x, y + .24, z + .1, { n: 5 }); } }
  const y = .1 + n * e; k.cyl('terre', '#7a9a48', 1.0, 1.0, .03, 20, 0, y + .02, 0, { sx: 1.1, sz: .8 }); arbret(k, .1, y, 0, 1.25, VERTS[0], 3); arbret(k, -.5, y, .2, .9, '#e8963a', 5); arbret(k, .65, y, -.05, .8, VERTS[1], 6); }
/* --- La tour à la fenêtre ronde : les drones passent au travers. Sur le toit, une piscine et un nageur qui regarde en bas. --- */
export const HOUBLOT = [.0, 4.15, .78];
export function percee(k) {
  const w = 2.3, h = 6.2, d = 1.5, [cx, cy, r] = HOUBLOT; k.boite('pierre', T.beton2, 2.8, .2, 2.0, 0, -.06, 0); bloc(k, w, 3.1, d, 0, .12, 0, { n: 5, graine: 13, verre: T.verre2 }); bloc(k, w, 1.05, d, 0, 5.05, 0, { n: 2, graine: 15, verre: T.verre2 });
  const trou = Array.from({ length: 28 }, (_, i) => [cx + cos(i / 28 * TAU) * r, cy + sin(i / 28 * TAU) * r]), cadre = [[-w / 2, 3.2], [w / 2, 3.2], [w / 2, 5.06], [-w / 2, 5.06]]; k.plaque('cristal', T.verre2, cadre, d - .1, 0, 0, 0, { trous: [trou.slice().reverse()] }); for (const s of [-1, 1]) { k.dans(0, 0, 0, s < 0 ? PI : 0, 1, () => { tore(k, 'platre', T.blanc, r + .04, .075, cx, cy, d / 2 - .02, { n: 28 }); for (const x of [-.95, .95]) k.boite('platre', T.beton2, .04, 1.9, .05, x, 3.2, d / 2 - .04); }); }
  fut(k, 'platre', T.soir, r - .01, r - .01, d - .06, 28, cx, cy, -(d - .06) / 2, { ouvert: true, sx: -1 });
  k.boite('platre', T.blanc, w + .5, .34, d + .4, .1, 6.1, .05); k.boite('lisse', '#4fd0e0', w + .3, .03, d + .2, .1, 6.42, .05); k.boite('verre', '#bfeaf4', w + .5, .3, .04, .1, 6.3, .27 + d / 2); for (let i = 0; i < 4; i++) k.boite('lisse', '#c8f4f8', .5, .008, .03, -.7 + i * .5, 6.45, -.3 + .25 * (i % 2), .2);
  /* le nageur accoudé au bord, bouée, parasol */ gens(k, .35, 6.06, .62, 0, { s: .72, p: 3, coif: 'boucles', cv: 'noir', haut: 'debardeur', c: T.orange, ombre: false, d: [[.2, .56, .14], [.1, .6, .24]], g: [[.2, .56, .14], [.1, .6, .24]], mine: 'oh', hoche: .5, vie: [0, 0, 0] }); tore(k, 'lisse', T.rose, .22, .08, -.62, 6.5, .1, { rx: PI / 2, n: 14 }); perche(k, T.blanc, [-.95, 6.4, -.4], [-.95, 7.3, -.4], .02, .02, 'lisse', 5); k.cone('tissu', T.orange, .55, .24, 10, -.95, 7.12, -.4);
  haie(k, 0, .14, 1.0, 1.9, .16, 3, T.rose); for (const [y, x, q] of [[1.3, -.55, 1], [2.55, .5, 2], [5.6, .0, 4]]) balcon(k, x, y, .76, 1.0, q, .28);
}
/* Passerelles vitrées entre les tours : [x, y, z] → [x, y, z] */
export function passerelles(k) { for (const [a, b] of [[[1.6, 6.1, -.4], [3.7, 5.6, -1.4]], [[-1.3, 5.2, -.4], [-3.3, 5.4, -1.2]]]) { const L = hypot(b[0] - a[0], b[2] - a[2]), ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), rz = Math.atan2(b[1] - a[1], L); k.penche((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 0, ry, rz, () => { k.boite('platre', T.blanc, L, .1, .56, 0, -.1, 0); k.boite('platre', T.blanc, L, .06, .56, 0, .5, 0); k.boite('verre', '#cfeaf6', L, .5, .5, 0, 0, 0); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.boite('platre', T.blanc, .035, .5, .035, (i / 5 - .5) * (L - .1), 0, s * .25); haie(k, 0, .56, 0, L - .5, .13, 3, T.jaune); }); } }
/* --- Le viaduc : tablier de béton clair, garde-corps, rails, piles en Y --- */
export async function viaduc(k, H) {
  const L = VIADUC, n = L.length, l = .52, dir = i => { const a = L[max(0, i - 1)], b = L[min(n - 1, i + 1)], g = hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / g, (b[0] - a[0]) / g]; };
  const V = (i, [u, y]) => { const [nx, nz] = dir(i); return [L[i][0] + nx * u, HV + y, L[i][1] + nz * u]; }, tour6 = [[-l, .1], [-l, -.06], [-l * .5, -.26], [l * .5, -.26], [l, -.06], [l, .1], [l - .07, .1], [l - .07, 0], [-l + .07, 0], [-l + .07, .1]];
  const P = []; await respire(); for (let i = 0; i + 1 < n; i++) for (let j = 0; j < 10; j++) { const a = V(i, tour6[j]), b = V(i + 1, tour6[j]), c = V(i + 1, tour6[(j + 1) % 10]), d = V(i, tour6[(j + 1) % 10]); P.push(...a, ...b, ...c, ...a, ...c, ...d); } await respire(); k.add('platre', garde('mc-tablier', () => geo(P)), T.blanc);
  await respire(); for (const u of [-.2, .2]) for (let i = 0; i + 2 < n; i += 2) barre(k, 'metal', '#6a6f80', V(i, [u, .03]), V(i + 2, [u, .03]), .04); await respire(); for (let i = 0; i + 1 < n; i += 1) barre(k, 'lisse', T.beton3, V(i, [-.3, .012]), V(i, [.3, .012]), .07, .02);
  await respire(); for (const i of [3, 13, 23, 33, 41, 64, 73, 82, 88]) { await respire(); const [x, z] = L[i], y0 = H(x, z) - .1, h = HV - .26 - y0; rev(k, 'platre', T.beton, [[.24, 0], [.2, .1], [.15, .3], [.14, h - .5], [.3, h]], 10, x, y0, z); }
}
/* Terminus : quai, voûte de verre, banc */
export function terminus(k, i, H) { const [x, z] = VIADUC[i], j = i ? i - 2 : 2, a = Math.atan2(VIADUC[j][0] - x, VIADUC[j][1] - z); k.dans(x, HV, z, a, 1, () => { k.boite('platre', T.beton, 1.5, .12, 2.4, 0, -.2, .9); for (const v of [-1, 1]) for (const w of [0, 1.8]) k.boite('platre', T.blanc, .06, .95, .06, v * .68, -.1, w); k.cyl('verre', '#bfe4f4', .72, .72, 2.2, 16, 0, -.2 + .0, .9, { rx: PI / 2, ouvert: true }); for (const w of [-.15, .9, 1.95]) tore(k, 'platre', T.blanc, .72, .045, 0, .85, w, { arc: PI, n: 14 }); k.boite('lisse', T.rouge, .9, .16, .12, 0, .06, -.2); }); for (const v of [-.5, .5]) { const X = x + v, Y = H(X, z) - .1; k.boite('platre', T.beton2, .2, HV - .3 - Y, .2, X, Y, z); } }
/* --- Le train : trois voitures blanches, des pigeons en passagers clandestins --- */
export function train() {
  const L = suivre(VIADUC), g = vide(), voiture = (b) => mobile(q => { q.add('lisse', une('mc-caisse', () => { const s = new THREE.Shape(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU, c = cos(a), d = sin(a); return new THREE.Vector2(Math.sign(c) * abs(c) ** .5 * .33, Math.sign(d) * abs(d) ** .5 * .33); })); return new THREE.ExtrudeGeometry(s, { depth: 1.36, bevelEnabled: false }).translate(0, 0, -.68); }), T.blanc, { y: .4 });
    q.boite('lisse', T.nuit, .672, .19, 1.24, 0, .4, 0); q.boite('lisse', T.orange, .678, .055, 1.36, 0, .25, 0); q.boite('lisse', '#4a4e60', .5, .1, 1.1, 0, .0, 0); q.boite('lisse', T.beton2, .36, .05, .7, 0, .72, 0); for (const w of [-.32, .32]) q.boite('lisse', T.verre3, .674, .36, .2, 0, .2, w); const e = q.eclat; q.eclat = .9; for (const w of [-.52, -.08, .08, .52]) q.boite('lumineux', T.soir, .676, .12, .1, 0, .43, w); q.eclat = e;
    if (b) { q.boule('lisse', T.blanc, 1, 0, .4, b * .66, { n: 14, sx: .325, sy: .325, sz: .42 }); q.boule('lisse', T.nuit, 1, 0, .5, b * .74, { n: 12, sx: .25, sy: .2, sz: .345 }); q.eclat = 1.6; for (const v of [-1, 1]) q.boule('lumineux', b > 0 ? '#fff0c8' : '#ff6a5a', .045, v * .19, .27, b * .98, { n: 6 }); q.eclat = e; }
    if (b === 0) for (const [z, r] of [[-.35, 1.4], [-.05, 1.8], [.3, 1.2]]) oiseau(q, .04, .765, z, r, .95); });
  const V = [voiture(-1), voiture(0), voiture(1)]; g.add(...V); for (const v of V) ombre(v, new THREE.BoxGeometry(.6, .5, 1.3), { y: .4 }); const A = 3.4, B = L.tot - 1.6;
  return { groupe: g, maj(t) { const u = tour(t, 34, .18), s = u < .42 ? lisse(0, .42, u) : u < .5 ? 1 : u < .92 ? 1 - lisse(.5, .92, u) : 0; V.forEach((v, i) => { const [x, z, a] = L.a(mix(A, B, s) + (i - 2) * 1.42 + .6); v.position.set(x, HV + .02, z); v.rotation.y = a; }); } };
}
