/* LE PHARE : un reflex de dix mètres posé comme un palais. Repère : sol à y = 0, dos vers −z, objectif vers +z.
   Un enfant saute sur le déclencheur ; le miroir se relève, le diaphragme se ferme à sa valeur, l'image RENVERSÉE du paysage d'en face apparaît sur le film ; puis le petit oiseau sort du flash. Tout recommence toutes les 20 s.
   À droite, la porte du dos est ouverte : on voit les coulisses, un peintre qui bâcle les photos et un coureur dans sa roue qui fait avancer la pellicule. */
import { THREE, T, PI, TAU, sin, cos, max, mix, lisse, rev, tore, barre, perche, tourne, gradins, ancre, mobile, iris, nombre, paysage, tirage, pastille, pave, corde, tour, fen, fonce, etoile, voile, une } from './base.js';
import { personne, enMain, vivant } from './gens.js';
import { oiseau } from './betes.js';
const CUIR = '#6e3428', F = 1.5, CY = 3.05, HB = 5.0, HT = 5.9; // plan avant, axe de l'objectif, haut du cuir, haut du capot
/* --- Socle de dalles, perron --- */
export function socle(k) {
  k.boite('pierre', T.pierre, 13.4, .34, 4.3, 0, -.1, 0); k.boite('pierre', T.pierre2, 12.9, .33, 3.8, 0, .22, 0); for (const x of [-6, -4.4, -2.8, 6]) k.boite('pierre', T.craie, .5, .1, .12, x, .3, 2.02);
  for (let i = 0; i < 3; i++) k.boite('pierre', i % 2 ? T.pierre : T.craie, 2.2 - i * .1, .17, .42, 3.75, .02 + i * .15 - .02, 2.95 - i * .34); for (const v of [-1, 1]) { k.boite('pierre', T.pierre2, .24, .62, 1.0, 3.75 + v * 1.25, 0, 2.5); k.boule('lumineux', '#ffd9a0', .13, 3.75 + v * 1.25, .76, 2.85, { n: 10 }); }
}
/* --- Le boîtier : cuir cognac, chrome satiné --- */
export function boitier(k) {
  const bande = (m, c, y, h, r, e = 0) => { k.boite(m, c, 7.5, h, 2 * r, -1.25, y, 0); rev(k, m, c, [[r, y], [r, y + h]], 20, -5, 0, 0, { a0: PI, a1: TAU }); rev(k, m, c, [[r, y], [r, y + h]], 20, 5, 0, 0, { a0: 0, a1: PI }); void e; };
  bande('metal', T.noir, .55, .45, F + .04); k.boite('metal', T.noir, 5, .45, 3.08, 5 - 2.5, .55, 0); bande('metal', T.chrome, .98, .09, F + .08);
  k.boite('tissu', CUIR, 2.6, HB - 1.07, 3.0, -3.7, 1.07, 0); rev(k, 'tissu', CUIR, [[F, 1.07], [F, HB]], 22, -5, 0, 0, { a0: PI, a1: TAU }); rev(k, 'tissu', CUIR, [[F, 1.07], [F, HB]], 22, 5, 0, 0, { a0: 0, a1: PI });
  /* capot chromé à deux gradins */
  for (const [y, h, r, c] of [[HB - .02, .12, F + .08, T.chrome2], [HB + .1, HT - HB - .1, F, '#e4e6ec'], [HT, .1, F - .16, '#c3c8d4']]) { k.boite('lisse', c, 10, h, 2 * r, 0, y, 0); rev(k, 'lisse', c, [[r, y], [r, y + h], [0, y + h]], 22, -5, 0, 0, { a0: PI, a1: TAU }); rev(k, 'lisse', c, [[r, y], [r, y + h], [0, y + h]], 22, 5, 0, 0, { a0: 0, a1: PI }); }
}
export function facade(k) {
  /* grain du cuir : petits hublots chauds qui disent l'échelle, levier du retardateur, prises de flash */
  for (const [x, y] of [[-3.05, 4.25], [-3.95, 4.25], [-4.85, 4.25]]) { tore(k, 'metal', T.chrome, .27, .06, x, y, F + .02, { n: 18 }); k.cyl('lumineux', '#ffc27a', .24, .24, .05, 14, x, y - .025, F, { rx: PI / 2 }); k.boite('metal', T.chrome2, .035, .5, .03, x, y - .25, F + .04); k.boite('metal', T.chrome2, .5, .035, .03, x, y - .018, F + .04); }
  k.cyl('metal', T.chrome, .42, .46, .16, 20, -3.75, 2.87, F + .08, { rx: PI / 2 }); k.boite('metal', T.chrome2, .3, 1.35, .14, -3.75, 1.7, F + .2); k.boule('metal', T.rouge, .1, -3.75, 1.86, F + .28, { n: 8 }); for (const y of [2.0, 1.5]) { k.cyl('metal', T.chrome, .14, .16, .12, 12, -4.95, y, F + .06, { rx: PI / 2 }); k.cyl('metal', T.noirF, .08, .08, .13, 10, -4.95, y, F + .07, { rx: PI / 2 }); }
  /* porte des visiteurs */ k.boite('bois', T.boisF, .86, 1.36, .1, -2.95, 1.02, F + .03); k.boite('bois', T.boisC, .68, 1.2, .1, -2.95, 1.06, F + .06); k.boule('metal', T.laiton, .045, -2.72, 1.6, F + .14, { n: 7 }); for (let i = 0; i < 2; i++) k.boite('pierre', T.craie, 1.1, .16, .4, -2.95, .54 + (1 - i) * .16, F + .2 + i * .3);
  /* œillets de courroie */ for (const v of [-1, 1]) { tore(k, 'metal', T.chrome, .24, .06, v * 6.68, 4.75, 0, { ry: PI / 2, n: 14 }); k.cyl('metal', T.chrome2, .16, .16, .3, 10, v * 6.45, 4.68, 0, { rz: PI / 2 }); }
}
/* La courroie de cuir pend à gauche, traîne par terre et finit en boucle */
export function courroie(k) { const L = [[-6.75, 4.55, .05], [-7.0, 3.4, .5], [-7.0, 1.7, 1.2], [-6.7, .55, 2.3], [-5.9, .1, 3.2], [-4.8, .08, 3.5], [-4.2, .1, 3.0], [-4.7, .12, 2.65], [-5.5, .14, 3.1]], C = new THREE.CatmullRomCurve3(L.map(p => new THREE.Vector3(...p))), n = 40, P = [], ep = .05, w = .3, T1 = new THREE.Vector3(), S = new THREE.Vector3(), N = new THREE.Vector3(), pt = i => { const u = i / n, p = C.getPoint(u); C.getTangent(u, T1); S.set(-T1.z * .2 + .05, 0, T1.x + .5 * (1 - u)).normalize(); S.addScaledVector(T1, -S.dot(T1)).normalize(); N.crossVectors(T1, S).normalize(); const q = (a, b) => [p.x + S.x * a + N.x * b, p.y + S.y * a + N.y * b, p.z + S.z * a + N.z * b]; return [q(-w, ep), q(w, ep), q(w, -ep), q(-w, -ep)]; };
  for (let i = 0; i < n; i++) { const a = pt(i), b = pt(i + 1); for (let j = 0; j < 4; j++) { const e = (j + 1) % 4; P.push(...a[j], ...a[e], ...b[e], ...a[j], ...b[e], ...b[j]); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); k.add('platre', g, '#a86040'); }
/* --- Chambre du miroir et objectif --- */
export function chambreNoire(k) {
  const trou = Array.from({ length: 40 }, (_, i) => [cos(i / 40 * TAU) * 2.12, CY + sin(i / 40 * TAU) * 2.12]).reverse(); k.plaque('metal', T.noir, [[-2.5, .56], [2.5, .56], [2.5, HB + .1], [2.0, HT + .05], [-2.0, HT + .05], [-2.5, HB + .1]], .3, 0, 0, F + .1, { trous: [trou] });
  const d = '#2a2433'; k.boite('lisse', d, .1, 4.9, 1.3, -2.42, .6, .9); k.boite('lisse', d, .1, 4.9, 1.3, 2.42, .6, .9); k.boite('lisse', d, 4.9, .1, 1.3, 0, .58, .9); k.boite('lisse', d, 4.9, .1, 1.3, 0, 5.4, .9);
  /* le film, au fond : le paysage d'en face, tête en bas et gauche-droite inversées, comme dans toute chambre noire */
  k.boite('lisse', '#1c1823', 4.9, 4.9, .1, 0, .6, .22); const e = k.eclat; k.eclat = .92; k.pousse(0, CY, .3, 0, 1, 0, PI); k.etire(4.7, 4.7, 1, q => paysage(q, 'lumineux', .008)); k.tire(); k.eclat = e;
  for (const y of [.72, 5.2]) for (let i = 0; i < 12; i++) k.boite('lisse', '#d9b98a', .2, .14, .02, -2.2 + i * .4, y, .3);
}
const PROFIL = [[2.32, 0], [2.36, .2], [2.36, .62], [2.22, .68], [2.22, .82], [2.46, .88], [2.46, 1.66], [2.28, 1.72], [2.28, 1.86], [2.52, 1.96], [2.52, 2.5], [2.42, 2.58], [2.2, 2.58], [2.08, 2.42], [2.05, 1.9]];
export function objectif(k) {
  k.dans(0, CY, F + .2, 0, 1, () => { const P = PROFIL, a = (i, j, m, c) => rev(k, m, c, P.slice(i, j + 1), 44, 0, 0, 0, { rx: PI / 2 }); a(0, 2, 'metal', T.chrome); a(2, 5, 'metal', T.chrome2); a(5, 6, 'metal', T.noir); a(6, 9, 'metal', T.noir2); a(9, 10, 'metal', T.noir); a(10, 12, 'metal', T.chrome); a(12, 14, 'lisse', '#2a2433'); rev(k, 'lisse', '#2a2433', [[2.0, 1.9], [2.05, 1.9]].reverse(), 44, 0, 0, 0, { rx: PI / 2 }); rev(k, 'lisse', '#241f2c', [[2.05, 1.9], [2.05, -.3]], 36, 0, 0, 0, { rx: PI / 2 });
    tore(k, 'lumineux', '#ff5a7a', 2.485, .03, 0, 0, 1.92, { n: 44, f: 4 }); });
}
export function bagues(k) { // bague moletée, valeurs de diaphragme gravées dessus
  k.dans(0, CY, F + .2, 0, 1, () => { tourne(44, a => k.boite('lisse', T.noir2, .16, .09, .7, cos(a) * 2.48, sin(a) * 2.48 - .045, 1.27, 0, 0, a - PI / 2)); const V = ['2', '2.8', '4', '5.6', '8', '11', '16']; V.forEach((v, i) => { const a = PI / 2 + (3 - i) * .2; k.pousse(cos(a) * 2.365, sin(a) * 2.365, .4, 0, 1, 0, a - PI / 2); k.pousse(0, 0, 0, 0, 1, -PI / 2, 0); nombre(k.fins, 'lisse', i === 3 ? T.rouge : '#2a2433', v, .22, 0, -.11, .008, .012, .2); k.tire(); k.tire(); }); k.cone('lisse', T.rouge, .1, .18, 4, 0, 2.3, .75, { rx: PI / 2 }); });
}
/* La trace de doigt géante sur la lentille, et le laveur de vitres pendu au capot */
export function laveur(k) {
  const z = F + 2.5; for (let i = 0; i < 6; i++) tore(k.fins, 'lisse', '#dfe6f5', .1 + i * .085, .014, -1.05, 4.05, z, { n: 20, f: 4, sy: 1.3, arc: i > 3 ? 4.6 : TAU, rz: i > 3 ? -.7 : 0 });
  k.boite('planches', T.boisC, 1.25, .09, .5, 1.05, 2.1, F + 3.12); for (const v of [-1, 1]) { corde(k, [1.05 + v * .58, 2.16, F + 3.12], [1.05 + v * .5, HT + .15, F + .05], 0, '#e8d3a8', .018); k.boite('metal', T.chrome2, .06, .1, .54, 1.05 + v * .56, 2.06, F + 3.12); } k.cyl('metal', '#5fb8d8', .12, .09, .2, 10, 1.5, 2.19, F + 3.2); k.boule('lisse', '#ffffff', .1, 1.5, 2.41, F + 3.2, { n: 7, sy: .5 });
}
export const vitrier = k => { const g = ancre(k, .92, 2.19, F + 3.14, PI + .5), m = vivant({ p: 1, cv: 'brun', c: '#5fb8d8', bas: '#3f6fa8', coiffe: ['bequet', '#ffd24a', '#e0862e'], d: 'haut', g: 'hanche', bouche: 'moue', tient: q => { q.boite('lisse', '#ff9ab4', .16, .1, .03, 0, .02, .03); } }); g.add(m); return { groupe: g, maj(t) { m.rotation.z = .1 * sin(t * 2.2); m.position.x = .1 * sin(t * 2.2 + .6); } }; };
/* --- Molettes, déclencheur, prisme, sabot du flash --- */
export function molettes(k) {
  const y = HT + .1; k.cyl('metal', T.chrome2, 1.0, 1.02, .12, 28, -2.75 - .35, y, .1); k.cyl('metal', T.noir, .92, .95, .38, 26, -3.1, y + .1, .1); tourne(26, a => k.boite('metal', T.noir2, .1, .34, .07, -3.1 + sin(a) * .94, y + .11, .1 + cos(a) * .94, a)); k.cyl('metal', T.chrome, .84, .84, .05, 26, -3.1, y + .47, .1);
  ['1', '8', '30', '60', '125', '500'].forEach((v, i) => { const a = -1.5 + i * .6; k.pousse(-3.1 + sin(a) * .6, y + .525, .1 + cos(a) * .6, a, 1, -PI / 2, 0); nombre(k.fins, 'lisse', i === 3 ? T.rouge : '#2a2433', v, .19, 0, -.09, .006, .01, .2); k.tire(); });
  k.cyl('metal', T.chrome2, .72, .78, .16, 24, -5.05, y - .02, .1); k.boite('metal', T.chrome, 1.5, .1, .34, -5.6, y + .12, -.75, .5); k.cyl('metal', T.chrome2, .34, .36, .2, 16, -5.05, y + .04, -.62); // levier d'armement
  k.cyl('metal', T.chrome2, .78, .82, .14, 24, 4.4, y, .05); k.cyl('metal', T.chrome, .66, .68, .3, 24, 4.4, y + .13, .05); k.boite('metal', T.chrome2, 1.1, .09, .22, 4.4, y + .44, .05, .6); k.cyl('metal', T.noir, .1, .1, .3, 9, 4.8, y + .5, -.23);
}
export function prisme(k) {
  const y = HT, P = [[-2.15, 0], [2.15, 0], [1.75, 1.0], [1.05, 1.62], [-1.05, 1.62], [-1.75, 1.0]]; k.plaque('metal', T.noir, P, 2.5, 0, y, 0, { bord: .06 }); k.plaque('metal', T.chrome, P.map(([a, b]) => [a * .8, .12 + b * .72]), .12, 0, y, 1.34); k.plaque('metal', T.noir2, P.map(([a, b]) => [a * .7, .2 + b * .6]), .12, 0, y, 1.38);
  tore(k, 'lumineux', '#ff7a9a', .32, .05, 0, y + .72, 1.47, { n: 24 }); tourne(6, a => barre(k, 'lumineux', '#ff7a9a', [cos(a) * .31, y + .72 + sin(a) * .31, 1.47], [cos(a + 1.35) * .14, y + .72 + sin(a + 1.35) * .14, 1.47], .04)); // petit diaphragme en enseigne
  /* maison du petit oiseau : le flash */ const b = y + 1.68; k.boite('metal', T.chrome2, 1.7, .1, 1.3, 0, b, 0); for (const v of [-1, 1]) k.boite('metal', T.noir, .1, .62, 1.3, v * .85, b + .08, 0); k.boite('metal', T.noir, 1.7, .62, .1, 0, b + .08, -.6); k.boite('metal', T.noir, 1.7, .16, .1, 0, b + .08, .6); k.boite('lumineux', '#fff0d0', 1.5, .36, .06, 0, b + .23, .6); k.boite('lisse', '#ffb84a', 1.55, .04, 1.1, 0, b + .1, 0);
}
/* --- Les coulisses, porte ouverte --- */
export function coulisses(k) {
  const x0 = 2.52, x1 = 6.1, w = x1 - x0, cx = (x0 + x1) / 2; k.boite('platre', '#f3d3a0', w, HB - .6, .1, cx, .6, -1.34); k.boite('platre', '#e8bf88', .1, HB - .6, 2.7, x0 - .04, .6, .0); k.boite('platre', '#e8bf88', .12, HB - .6, 1.9, 6.1, .6, -.4); for (const y of [.86, 2.93]) k.boite('planches', '#a86a3f', w, .16, 2.75, cx, y, .02); k.boite('platre', '#c98a5a', w, .08, 2.7, cx, HB - .1, 0);
  k.boite('metal', T.chrome, .14, HB - 1.0, .16, x0 + .06, 1.0, F); k.boite('metal', T.chrome, .14, HB - 1.0, .16, 5.0, 1.0, F); k.boite('metal', T.chrome, 2.55, .16, .2, 3.75, 2.92, F); k.boite('metal', T.chrome, 2.55, .14, .2, 3.75, .92, F); k.boite('metal', T.chrome, 2.55, .14, .2, 3.75, HB - .14, F);
  /* la porte du dos, grande ouverte */ k.pousse(5.08, 1.05, F + .06, .62); k.boite('tissu', CUIR, .14, HB - 1.1, 1.9, 0, 0, .98); k.boite('metal', T.chrome, .2, .12, 1.94, 0, -.02, .98); k.boite('metal', T.chrome, .2, .12, 1.94, 0, HB - 1.2, .98); k.boite('metal', T.noir, .06, 1.0, 1.2, -.1, 1.4, .95); for (const y of [.5, 3.2]) k.cyl('metal', T.chrome, .09, .09, .5, 9, 0, y, 0); k.tire();
  for (const [x, y] of [[3.7, HB - .42], [4.4, 2.62]]) { perche(k, T.noir, [x, y + .1, .3], [x, y + .4, .3], .015); k.boule('lumineux', '#ffe0a0', .11, x, y, .3, { n: 10 }); }
}
export function peintre(k) { // à l'étage : les photos se peignent à la main, et vite
  const y = 3.09; k.pousse(3.3, y, .0, .35); for (const v of [-1, 1]) perche(k, T.boisC, [v * .28, 0, .12], [v * .06, 1.35, -.05], .025, .02, 'bois', 5); perche(k, T.boisC, [0, 0, -.35], [0, 1.3, -.06], .025, .02, 'bois', 5); k.pousse(0, .88, .06, 0, 1, -.12); tirage(k.fins, .74, .58, paysage); k.tire(); k.tire();
  for (let i = 0; i < 9; i++) k.fins.boite('lisse', i % 3 ? T.papier : '#8fd0ee', .52, .035, .4, 5.35 + .03 * sin(i * 3), y + i * .04, -.6 + .03 * cos(i * 5), sin(i * 7) * .2); for (const [a, x, z] of [[0, 4.6, -.9], [1, 4.85, -.95], [2, 4.72, -.65], [4, 3.0, .75]]) { k.fins.cyl('metal', T.chrome2, .09, .08, .15, 9, x, y, z); k.fins.cyl('lisse', ['#e0362e', '#ffd24a', '#3f8fd0', '#fff', '#6d9a3c'][a], .08, .08, .02, 9, x, y + .145, z); }
  pave(k.fins, T.papier, 4.2, y + .95, 4.85, y + 1.45, -1.27); k.dans(4.525, y + 1.2, -1.262, 0, 1, () => k.fins.etire(.55, .4, 1, q => paysage(q)));
}
export const peintreFou = k => { const g = ancre(k, 3.98, 3.09, .42, -2.05), m = vivant({ p: 0, cv: 'chatain', barbe: 'moustache', coif: 'raie', c: '#f4efe6', bas: '#5a4a6a', coiffe: ['beret', '#c0394a'], tablier: '#9fc0d8', d: 'montre', g: 'porte', yeux: 'ronds', bouche: 'moue', tient: q => { q.pousse(0, 0, 0, 0, 1, PI / 2.4); q.cyl('lisse', T.boisC, .012, .01, .26, 6, 0, -.05, 0); q.cone('lisse', '#e0362e', .02, .06, 6, 0, .2, 0); q.tire(); }, porte: q => { q.cyl('lisse', T.boisC, .13, .13, .015, 12, -.02, .02, .06); for (let i = 0; i < 4; i++) q.boule('lisse', ['#e0362e', '#ffd24a', '#3f8fd0', '#6d9a3c'][i], .026, -.02 + cos(i * 1.4) * .08, .04, .06 + sin(i * 1.4) * .08, { n: 6 }); } }); g.add(m); return { groupe: g, maj(t) { m.rotation.y = .16 * sin(t * 6.5); m.position.y = .03 * Math.abs(sin(t * 6.5)); m.rotation.x = .05 * sin(t * 3.1); } }; };
export function bobines(k) { // en bas : la pellicule passe d'une bobine à l'autre
  const y = 1.02; for (const [x, r] of [[2.95, .3], [5.45, .42]]) { k.cyl('metal', T.noir, .06, .06, 1.75, 9, x, y, -.85); for (const h of [.14, 1.5]) k.cyl('metal', T.chrome2, r + .12, r + .12, .06, 20, x, y + h, -.85); k.cyl('lisse', '#6a3a2c', r, r, 1.3, 20, x, y + .2, -.85); }
  k.boite('lisse', '#6a3a2c', 2.3, 1.2, .02, 4.2, y + .25, -.58); for (let i = 0; i < 4; i++) { pave(k.fins, '#e8b98a', 3.22 + i * .52, y + .5, 3.66 + i * .52, y + 1.2, -.56); } for (const h of [.33, 1.33]) for (let i = 0; i < 11; i++) k.fins.boite('lisse', '#f3dcb8', .09, .07, .012, 3.16 + i * .21, y + h - .02, -.565);
  for (const v of [-1, 1]) { perche(k, T.boisF, [4.05 + v * .55, y, .3], [4.05, y + .92, .3], .035, .035, 'bois', 5); perche(k, T.boisF, [4.05 + v * .55, y, .95], [4.05, y + .92, .95], .035, .035, 'bois', 5); }
}
export const coureur = k => { const g = ancre(k, 4.05, 1.94, .62, 0), r = mobile(q => { for (const z of [-.26, .26]) tore(q, 'lisse', T.boisC, .84, .04, 0, 0, z, { n: 26, f: 5 }); tourne(16, a => q.boite('lisse', T.bois, .1, .03, .54, cos(a) * .82, sin(a) * .82 - .015, 0, 0, 0, a + PI / 2)); tourne(6, a => perche(q, T.laiton, [0, 0, -.27], [cos(a) * .82, sin(a) * .82, -.27], .018, .018, 'lisse', 4)); }), m = vivant({ p: 5, coif: 'crepu', cv: 'noir', c: '#ffd24a', manche: 'sans', bas: '#e0362e', short: true, coiffe: ['bandeau', '#ff7a9a'], jambes: 'court', d: 'poing', g: 'hanche', bouche: 'oh', s: .98 }); m.rotation.y = PI / 2; m.position.y = -.82; g.add(r, m); return { groupe: g, maj(t) { r.rotation.z = t * 1.6; m.position.y = -.8 + .06 * Math.abs(sin(t * 5)); m.rotation.x = 0; m.rotation.z = .04 * sin(t * 5); } }; };
/* --- Ceux qui posent devant, et ceux que l'oiseau surprend --- */
export function poseurs(k) {
  const z = 4.9; personne(k, -4.0, 0, 4.4, 2.5, { p: 2, coif: 'boucles', cv: 'noir', c: '#ff7a9a', bas: '#3d5a8a', d: 'haut', g: 'hanche', bouche: 'rit' }); personne(k, -3.35, 0, z - .1, 2.9, { p: 6, coif: 'court', cv: 'roux', enfant: true, c: '#5fc0e8', bas: '#6a4f9a', short: true, d: 'haut', g: 'haut', jambes: 'saute', bouche: 'crie' });
  personne(k, 2.1, 0, 4.7, -2.6, { p: 4, coif: 'crepu', cv: 'noir', c: '#fff3e0', gilet: '#7a8a5a', bas: '#5a4a3a', d: 'montre', g: 'bas', hoche: -.45, bouche: 'oh' }); personne(k, 2.75, 0, 4.45, -2.9, { p: 7, coif: 'tresses', cv: 'noir', enfant: true, robe: '#ffd24a', c: '#ffd24a', d: 'joue', g: 'joue', hoche: -.5, yeux: 'ronds', bouche: 'oh' });
}
/* --- La chaîne de causes et d'effets --- */
export function mecanique(k) {
  const g = ancre(k), D = 20, ir = iris(2.05, { n: 8, c: '#8a8398', c2: '#5e5770', rel: .12 }); ir.groupe.position.set(0, CY, F + 2.12); // devant le miroir, derrière la lentille
  const mir = new THREE.Group(); mir.position.set(0, 5.25, .42); const mm = mobile(q => { q.boite('lisse', '#8f97ab', 4.1, .08, 3.6, 0, -.04, 1.8); q.boite('lisse', '#cfe3f2', 3.95, .02, 3.45, 0, .045, 1.8); for (const [x, l] of [[-1.2, 2.6], [-.85, 1.8], [1.1, 2.2]]) q.boite('lisse', '#f4fbff', .16, .01, l, x, .066, 1.75, .35); }); mir.add(mm); mir.userData.vif = true;
  const bouton = mobile(q => { q.cyl('metal', T.rouge, .46, .5, .26, 20, 0, 0, 0); q.cyl('metal', '#ff6a5a', .34, .34, .02, 18, 0, .26, 0); }); bouton.position.set(-5.05, HT + .22, .1);
  const saut = vivant({ p: 3, coif: 'queue', cv: 'noir', enfant: true, c: '#ffb020', bas: '#3f6fa8', d: 'haut', g: 'haut', jambes: 'saute', bouche: 'crie', s: 1.25 }); saut.position.set(-5.05, 0, .1); saut.rotation.y = .3;
  const y = HT + 1.68, lid = mobile(q => { q.boite('metal', T.noir, 1.9, .12, 1.42, 0, 0, .71); q.boite('lisse', '#fff0d0', 1.6, .02, 1.1, 0, -.02, .71); q.boule('lisse', T.rouge, .09, 0, .16, 1.2, { n: 8 }); }); lid.position.set(0, y + .72, -.66);
  const res = mobile(q => { const P = Array.from({ length: 49 }, (_, i) => { const a = i / 48 * TAU * 5; return [cos(a) * .3, i / 48, sin(a) * .3]; }); q.tube('lisse', T.chrome, P, .035, 90, 5); }), oi = mobile(oiseau); res.position.set(0, y + .12, 0);
  g.add(ir.groupe, mir, bouton, saut, lid, res, oi); const base = HT + .48;
  return { groupe: g, maj(t) {
    const u = tour(t, D, .02), el = .07, j = u < el ? sin(u / el * PI) : 0, enf = fen(u, el - .005, .13, .012); saut.position.y = base + 1.15 * j - .14 * enf + (u > .13 ? .05 * Math.abs(sin(t * 3)) : 0); saut.rotation.z = u < el ? 0 : .05 * sin(t * 3); bouton.position.y = HT + .22 - .14 * enf;
    const m = fen(u, .085, .5, .03); mir.rotation.x = .82 * (1 - m); mir.scale.z = mix(1, .33, m); // au repos à 45° environ, puis relevé sous le viseur
    ir.ouvre(mix(1.9 - .75 * fen(u, .58, .9, .1), 1.45, fen(u, .08, .52, .03)));
    const o = fen(u, .14, .46, .03); lid.rotation.x = -1.95 * o; const s = u > .165 && u < .45 ? 1 - Math.exp(-(u - .165) * 60) * cos((u - .165) * 170) : 0, h = max(.02, u < .43 ? s : s * (1 - lisse(.43, .45, u))); res.scale.y = .05 + 1.25 * h; oi.position.y = y + .12 + res.scale.y - .02; oi.scale.setScalar(.35 + .72 * lisse(0, .25, h)); oi.rotation.y = .5 * sin(t * 1.7) * o; oi.rotation.z = .1 * sin(t * 4) * o; oi.visible = res.visible = o > .05;
  } };
}
/* Verre frontal : un simple reflet courbe */
export function verre(k) { const g = voile(q => { q.dans(0, CY, F + 2.46, 0, 1, () => { for (const [r, a, l, w] of [[1.72, 1.9, .85, .2], [1.4, 2.0, .5, .1], [1.75, 5.2, .5, .1]]) { const P = []; for (let i = 0; i <= 12; i++) { const b = a + l * i / 12, e = w * sin(i / 12 * PI) ** .6; P.push([[cos(b) * (r - e), sin(b) * (r - e)], [cos(b) * (r + e), sin(b) * (r + e)]]); } for (let i = 0; i < 12; i++) q.add('lumineux', new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([...P[i][0], 0, ...P[i][1], 0, ...P[i + 1][1], 0, ...P[i][0], 0, ...P[i + 1][1], 0, ...P[i + 1][0], 0], 3)), '#ffffff'); } pastille(q, '#b89aff', 2.0, 0, 0, -.02, { n: 32, m: 'lumineux' }); }); }, .13); g.position.set(0, 0, 0); const a = ancre(k); a.add(g); return a; }
void gradins; void enMain; void fonce; void etoile; void une;
