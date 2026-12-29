/* LA MÉMOIRE ET L'IMAGE : les barrettes de mémoire vive (des immeubles dont chaque fenêtre est un bit), le disque dur ouvert, le pixel sous la loupe. */
import { THREE, Kit, T, une, geo, revG, troupe, mobileIci, Voyants, robot, gens, perche, barre, plaqueG, rondi, piste3, coul, allege, hasard, hach, borne, lisse, mix, phase, PI, TAU, sin, cos, hypot, atan2, min, max, abs, round } from './communs.js';
import { bloc0, bloc1 } from './citadelle.js';
const Z = [1.25, .05, -1.15], Y = [0, .5, 1.0], L = 4.7, H = 2.05;
export function barrettes(k) {
  k.boite('lisse', T.noir2, 5.5, .12, 3.9, 0, 0, 0); Z.forEach((z, r) => { if (Y[r]) k.boite('lisse', T.creme, 5.3, Y[r], 1.15, 0, .1, z); const y = Y[r] + .1; k.boite('lisse', T.noir, 5.2, .32, .42, 0, y, z); k.boite('lisse', T.or, 4.9, .03, .24, 0, y + .32, z);
    for (const s of [-1, 1]) { k.boite('lisse', T.blanc, .2, .75, .3, s * 2.55, y + .1, z, 0, 0, s * -.12); } // les deux loquets
    k.pousse(0, y + .3, z); k.boite('lisse', ['#2f5fc0', '#2a4f9f', '#2f5fc0'][r], L, H, .12, 0, 0, 0); for (let i = 0; i < 36; i++) if (i !== 20) k.boite('metal', T.or, .075, .2, .14, -L / 2 + .16 + i * (L - .32) / 35, .01, 0); for (const s of [-1, 1]) k.boite('lisse', T.vert, .1, .22, .16, s * L / 2, .85, 0);
    for (let c = 0; c < 8; c++) { const x = -L / 2 + .42 + c * .552; for (const f of [1, -1]) k.boite('lisse', T.noir, .46, 1.02, .1, x, .52, f * .09); k.boite('lisse', T.creme, .46, .05, .13, x, 1.56, .07); } k.boite('lisse', T.creme, L + .06, .07, .18, 0, H - .02, 0); k.tire(); });
}
export function vieMemoire(k) {
  const v = new Voyants(), W = [], n = allege() ? 2 : 4; Z.forEach((z, r) => { for (let c = 0; c < 8; c++) for (let b = 0; b < 2 * n; b++) W.push(v.lampe(q => q.boite('lumineux', '#ffffff', .15, .8 / n * .62, .02, -L / 2 + .42 + c * .552 + (b % 2 ? .1 : -.1), Y[r] + .4 + .6 + (b >> 1) * .92 / n, z + .145))); }); v.fini(k);
  // la navette : un octet va et vient entre le processeur et la mémoire
  const N = mobileIci(k, q => { q.boite('lisse', T.turq, 1.0, .16, .62, 0, .14, 0); for (const x of [-.32, .32]) for (const s of [-1, 1]) q.cyl('lisse', T.noir2, .11, .11, .08, 10, x, .07, s * .3, { rx: PI / 2 }); bloc0(q, -.24, .3, 0); bloc1(q, .24, .3, 0); }), o = N.children[0], G = new THREE.Group(); G.add(v.groupe, N);
  return { groupe: G, maj(t) { W.forEach((i, j) => { const p = 5 + 9 * hach(j, 2), on = hach(j, Math.floor(t / p + hach(j, 5))) > .45; v.regle(i, on ? '#ffc05a' : '#1f8f92', on ? 1.35 : .9); }); const c = ((t % 9) + 9) % 9, u = phase(c, .5, 3.5) - phase(c, 5, 8); o.position.set(mix(-3.95, -2.35, u), .02, .78); } };
}
/* ---------- Le disque dur ouvert : plateau, bras, tête de lecture posée au-dessus des pistes ---------- */
export const AXE = [0, -.62], PIVOT = [1.12, 1.32], RAYON = 1.32, BRAS = hypot(PIVOT[0] - AXE[0], PIVOT[1] - AXE[1]) - .12;
export const angleBras = u => { const d = hypot(PIVOT[0] - AXE[0], PIVOT[1] - AXE[1]), r = mix(.62, 1.16, u), a0 = atan2(AXE[1] - PIVOT[1], AXE[0] - PIVOT[0]); return a0 + Math.acos((d * d + BRAS * BRAS - r * r) / (2 * d * BRAS)); }; // la tête est alors à la distance r de l'axe
export function disque(k) {
  k.add('lisse', plaqueG('hdd', () => rondi(3.35, 4.5, .28), .4, .05, 2), T.alu2, { y: .2, rx: -PI / 2 }); k.add('lisse', plaqueG('hdd2', () => rondi(3.05, 4.2, .22), .06), T.noir3, { y: .39, rx: -PI / 2 }); for (const x of [-1, 1]) for (const z of [-1, 0, 1]) k.cyl('metal', T.or, .1, .1, .05, 8, x * 1.55, .4, z * 2.05);
  k.cyl('lisse', T.noir2, 1.42, 1.42, .05, 40, AXE[0], .4, AXE[1]); k.cyl('metal', T.alu, .2, .2, .34, 18, AXE[0], .42, AXE[1]); k.boite('lisse', T.alu, 1.0, .22, .8, 1.05, .4, 1.62); k.boite('lisse', T.vert, 1.5, .06, .7, -.72, .42, 1.55); for (let i = 0; i < 3; i++) k.boite('lisse', T.noir, .34, .08, .34, -1.2 + i * .46, .46, 1.55); for (const s of [0, 1]) k.boite('lisse', T.creme, .5, .02, .06, -1.0 + s * .0, .48, 1.92 - s * .7);
}
export function vieDisque(k) {
  const G = new THREE.Group(), P = mobileIci(k, q => { const c = new THREE.Color(), a = coul('#e9eef4'), b = coul('#b5c0ce'); q.peindre('lisse', new THREE.RingGeometry(.2, RAYON, 60, 1).rotateX(-PI / 2), (x, y, z) => c.copy(a).lerp(b, .5 + .5 * sin(atan2(z, x) * 4))); q.cyl('lisse', '#c9d2dc', RAYON, RAYON, .05, 40, 0, -.052, 0); q.cyl('lisse', T.alu2, .3, .3, .05, 20, 0, 0, 0); for (let i = 0; i < 3; i++) q.cyl('lisse', T.or, .035, .035, .06, 6, cos(i * TAU / 3) * .2, .005, sin(i * TAU / 3) * .2);
    for (const [r, n] of [[.62, 26], [.89, 38], [1.16, 50]]) for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + .8) / n * TAU, e = .045, V = (R, a) => [cos(a) * R, .004, sin(a) * R]; const A = V(r - e, a0), B = V(r + e, a0), C = V(r + e, a1), D = V(r - e, a1); q.add('lisse', geo([...A, ...C, ...B, ...A, ...D, ...C]), hach(i, r) > .5 ? T.ambre2 : T.turq2); } }), p = P.children[0]; p.position.set(AXE[0], .56, AXE[1]);
  const B = mobileIci(k, q => { q.cyl('lisse', T.noir3, .22, .24, .24, 16, 0, -.12, 0); q.cyl('lisse', T.or, .1, .1, .27, 12, 0, -.12, 0); q.add('lisse', une('bras', () => new THREE.ExtrudeGeometry(new THREE.Shape([[.1, .2], [.1, -.2], [BRAS - .18, -.05], [BRAS - .18, .05]].map(p => new THREE.Vector2(...p))), { depth: .06, bevelEnabled: false }).rotateX(PI / 2)), T.creme, { y: .1 }); q.boite('lisse', T.rouge, .22, .05, .16, BRAS - .08, .04, 0); q.add('lisse', une('talon', () => new THREE.ExtrudeGeometry(new THREE.Shape([[-.1, .2], [-.1, -.2], [-.62, -.32], [-.62, .32]].map(p => new THREE.Vector2(...p))), { depth: .1, bevelEnabled: false }).rotateX(PI / 2)), T.cuivre, { y: .1 }); }), b = B.children[0]; b.position.set(PIVOT[0], .6, PIVOT[1]); G.add(P, B);
  return { groupe: G, maj(t) { p.rotation.y = -t * .7; const s = t / 2.6, i = Math.floor(s), u = [0, .5, 1][Math.floor(hach(i, 3) * 3)], w = [0, .5, 1][Math.floor(hach(i + 1, 3) * 3)]; b.rotation.y = -angleBras(mix(u, w, phase(s - i, .6, 1))); } };
}
/* ---------- Le pixel sous la loupe : trois petites lampes, rouge, verte, bleue ---------- */
const DESSIN = ['.....bb.....', '....bwwb....', '....bwwb....', '...bwccwb...', '...bwccwb...', '...bwwwwb...', '..rbwwwwbr..', '..rrbbbbrr..', '....yyyy....', '.....yy.....']; // une fusée de notre dessin
export const COULEURS = { '.': [.06, .16, .34], w: [1, 1, 1], b: [.1, .35, 1], c: [0, 1, 1], r: [1, .12, .12], y: [1, 1, 0] }, CIBLES = [[4, 8], [5, 3], [2, 7], [5, 1], [4, 6]]; // [colonne, ligne] des pixels regardés
const PX = .185, X0 = -1.12, Y0 = 2.32;
export function mur(k) {
  k.boite('lisse', T.noir, 2.75, .2, .7, 0, 0, 0); k.boite('lisse', T.beige, 2.5, 2.15, .3, 0, .2, 0); k.boite('lisse', T.noir2, 2.3, 1.95, .05, 0, .3, .14); for (const s of [-1, 1]) k.boite('lisse', T.beige2, .16, 2.3, .4, s * 1.25, .1, 0);
  k.penche(1.12, .95, .62, 0, 0, 0, () => { k.tore('lisse', T.cuivre, .66, .085, 0, 0, 0, { n: 34 }); k.cyl('lisse', T.nuit, .64, .64, .04, 34, 0, -.02, -.02, { rx: PI / 2 }); perche(k, '#8a4a2c', [.5, -.5, 0], [.82, -.93, .1], .09, .11, 'lisse', 10); });
}
export function viePixels(k) {
  const v = new Voyants(), I = DESSIN.map((l, j) => [...l].map((c, i) => v.lampe(q => q.boite('lumineux', '#ffffff', PX * .9, PX * .9, .02, X0 + (i + .5) * PX, Y0 - (j + .95) * PX, .17)))), R = [-1, 0, 1].map(i => v.lampe(q => q.boite('lumineux', '#ffffff', .27, .78, .03, 1.12 + i * .31, .56, .65))), cadre = v.lampe(q => { for (const s of [-1, 1]) { q.boite('lumineux', '#ffffff', PX * 1.3, .035, .03, 0, s * PX * .58 - .0175, .19); q.boite('lumineux', '#ffffff', .035, PX * 1.3, .03, s * PX * .58, -PX * .65, .19); } }); void cadre;
  v.fini(k); const m = v.groupe.children[0], co = new THREE.Color(), hexa = a => '#' + co.setRGB(...a.map(x => max(.03, x)), THREE.SRGBColorSpace).getHexString(); DESSIN.forEach((l, j) => [...l].forEach((c, i) => v.regle(I[j][i], hexa(COULEURS[c]), 1)));
  const [d, f] = v.R[cadre], pos = m.geometry.attributes.position, P0 = pos.array.slice(d, f); let vu = -1;
  return { groupe: v.groupe, v, R, maj(t) { const n = CIBLES.length, i = ((Math.floor(t / 4) % n) + n) % n; if (i === vu) return; vu = i; const [a, b] = CIBLES[i], c = COULEURS[DESSIN[b][a]]; [[1, .04, .1], [0, .86, .36], [.12, .3, 1]].forEach((q, j) => v.regle(R[j], hexa(q.map(x => x * mix(.13, 1, c[j]))), mix(1, 1.45, c[j]))); v.regle(cadre, '#ff5fc0', 1.3); const x = X0 + (a + .5) * PX, y = Y0 - (b + .45) * PX; for (let q = d; q < f; q += 3) { pos.array[q] = P0[q - d] + x; pos.array[q + 1] = P0[q - d + 1] + y; } pos.needsUpdate = true; } };
}
