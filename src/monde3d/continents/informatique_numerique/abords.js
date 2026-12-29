/* LES ABORDS : l'établi de réparation et ses trois bacs de tri, les portes logiques ET et OU, les visiteurs. */
import { THREE, Kit, T, une, geo, revG, trait, troupe, mobileIci, Voyants, bit, zero, un, piste3, robot, gens, perche, barre, plaqueG, formeG, rondi, pupitre, puce, cms, condo, coul, allege, hach, borne, lisse, mix, phase, PI, TAU, sin, cos, min, max, abs, round } from './communs.js';
import { S, HISTOIRE, REGISTRE, TRI, RUBAN, FERME, COFFRES, DISQUE, RAM, CPU, BLOCS, PIXELS } from './plan.js';
import { respire } from '../../socle/respire.js';
/* ---------- Réparer plutôt que jeter ---------- */
export function etabli(k) {
  k.boite('lisse', T.creme, 5.6, .12, 2.1, 0, 0, 0); k.boite('lisse', '#d98e4a', 3.1, .12, 1.05, -1.05, .62, -.15); for (const x of [-2.4, .3]) for (const z of [-.55, .25]) k.boite('lisse', T.noir3, .12, .52, .12, x, .12, z); k.boite('lisse', T.turq2, 3.16, .06, 1.1, -1.05, .56, -.15);
  // le robot en réparation, ouvert, et ses pièces rangées dans l'ordre
  k.penche(-1.5, .86, -.1, 0, 0, PI / 2, () => { robot(k, 0, 0, 0, 0, { s: 1.0, c2: '#ff8a4a', bras: 'bas', yeux: '#5a7a80' }); }); k.boite('lisse', T.vert, .3, .04, .3, -1.9, 1.06, -.1); cms(k, -1.9, 1.1, -.1, 0, T.noir3, .7);
  for (let i = 0; i < 4; i++) k.cyl('lisse', T.or, .05, .05, .04, 6, -.55 + i * .16, .74, .2); k.boite('lisse', T.noir, .3, .07, .3, -.45, .74, -.25); k.boite('metal', T.or, .16, .015, .16, -.45, .81, -.25);
  perche(k, T.ambre2, [.05, .8, .15], [.38, .8, .0], .05, .05, 'lisse', 8); perche(k, T.alu, [.38, .8, .0], [.72 - .1, .8, -.12], .02, .02, 'metal', 6); // tournevis
  k.cyl('lisse', T.noir3, .16, .18, .05, 14, .25, .74, -.45); perche(k, T.turq, [.25, .78, -.45], [.1, 1.2, -.45], .03, .03, 'lisse', 6); perche(k, T.turq, [.1, 1.2, -.45], [-.35, 1.3, -.35], .03, .03, 'lisse', 6); k.penche(-.55, 1.27, -.3, .7, 0, 0, () => { k.tore('lisse', T.creme, .24, .05, 0, 0, 0, { rx: PI / 2, n: 20 }); k.cyl('lumineux', '#fff0c0', .2, .2, .02, 18, 0, -.02, 0); }); // lampe-loupe
  // les trois bacs : câbles, cartes, piles
  for (const [i, c] of [T.ambre2, T.turq2, T.violet].entries()) k.dans(.98 + i * .72, .12, -.15, 0, 1, () => { k.boite('lisse', c, .62, .7, .8, 0, 0, 0); k.boite('lisse', T.noir2, .52, .02, .7, 0, .7, 0); for (const z of [-1, 1]) k.boite('lisse', coul(c).clone().lerp(coul('#ffffff'), .25), .68, .08, .06, 0, .66, z * .4); fleches(k, 0, .36, .405);
    if (!i) for (let q = 0; q < 3; q++) k.tore('lisse', ['#2f7fe0', T.creme, T.rouge][q], .16, .035, -.08 + q * .08, .78 + q * .04, -.15 + q * .14, { rx: PI / 2 - .3 + q * .3, n: 16 }); if (i === 1) for (let q = 0; q < 4; q++) k.boite('lisse', q % 2 ? '#2f5fc0' : T.vert, .4, .34, .04, -.04 + q * .03, .64, -.24 + q * .15, .1 * q, -.2, .12 - q * .08); if (i === 2) for (let q = 0; q < 5; q++) k.penche(-.16 + (q % 3) * .16, .76 + (q > 2 ? .1 : 0), -.15 + (q % 2) * .22, PI / 2, 0, .4 * q, () => { k.cyl('lisse', q % 2 ? T.or : T.noir3, .075, .075, .26, 10, 0, -.13, 0); k.cyl('metal', T.alu, .03, .03, .04, 6, 0, .13, 0); }); });
  k.dans(1.95, .12, .72, -.25, 1, () => { k.boite('lisse', T.rouge, .8, .34, .4, 0, 0, 0); k.boite('lisse', T.creme, .82, .06, .42, 0, .3, 0); k.tore('lisse', T.noir3, .14, .03, 0, .38, 0, { n: 14 }); k.boite('metal', T.or, .12, .1, .03, 0, .22, .21); }); // boîte à outils
  gens(k, -1.55, .12, .68, PI + .2, { s: 1.05, p: 4, c: '#ff8a4a', bas: '#3b4a6b', chapeau: T.turq2, d: 'pousse', g: 'pousse' }); gens(k, -.35, .12, .72, PI - .4, { s: .95, p: 2, c: T.turq, bas: '#3b4a6b', enfant: true, d: 'montre' });
}
/* Trois flèches qui tournent : on récupère, on répare, on réemploie */
const fleches = (k, x, y, z) => k.add('lisse', une('recyc', () => { const P = []; for (let i = 0; i < 3; i++) { const a = PI / 2 + i * TAU / 3, p = (t, r) => [cos(a + t) * r, sin(a + t) * r]; trait([p(.1, .17), p(-.5, .17), p(-1.05, .17)], .065, P); const A = p(-1.62, .17), B = p(-1.02, .26), C = p(-1.02, .08); P.push(...A, 0, ...B, 0, ...C, 0, ...A, 0, ...C, 0, ...B, 0); } return geo(P); }), T.blanc, { x, y, z });
/* ---------- Deux portes logiques : la même paire d'interrupteurs commande une porte ET (&) et une porte OU (≥1) ---------- */
export const et = (a, b) => a & b, ou = (a, b) => a | b, ENTREES = [[0, 0], [0, 1], [1, 1], [1, 0]], entreesA = t => ENTREES[((Math.floor(t / 2.6) % 4) + 4) % 4];
const PB = [0, .42, 0, 4.3, 1.75, .95], EN = [[-1.72, .42], [-1.72, -.42]], POR = [[.1, .42], [.1, -.42]], SOR = [[1.62, .42], [1.62, -.42]];
/* Fils, du départ à l'arrivée, portés par A (0) ou B (1) */
const FILS = [[0, [[-1.44, .5], [-.36, .5]]], [0, [[-1.1, .5], [-1.1, -.34], [-.36, -.34]]], [1, [[-1.44, -.5], [-.36, -.5]]], [1, [[-.74, -.5], [-.74, .34], [-.36, .34]]]];
export function portes(k) {
  k.boite('lisse', T.noir, 4.7, .24, 1.75, 0, 0, 0); pupitre(k, T.creme, PB[3], PB[4], PB[0], PB[1] - .1, PB[2], PB[5], k => {
    for (const [x, y] of EN) k.boite('lisse', T.nuit, .52, .6, .03, x, y - .3, 0); for (const [i, [x, y]] of POR.entries()) { k.boite('lisse', T.noir, .92, .68, .12, x, y - .34, 0); if (!i) esperluette(k, x, y, .125); else { piste3(k, T.blanc, [[x - .3, y + .2], [x - .06, y + .08], [x - .3, y - .04]], .06, .125); piste3(k, T.blanc, [[x - .3, y - .17], [x - .06, y - .17]], .06, .125); un(k, T.blanc, .42, x + .2, y, .125); } }
    for (const [x, y] of SOR) { k.cyl('lisse', T.or, .29, .31, .08, 20, x, y, .04 - .04, { rx: PI / 2 }); } });
}
const esperluette = (k, x, y, z) => k.add('lisse', une('esper', () => geo(trait([[.24, -.2], [-.13, .13], [-.1, .23], [0, .27], [.09, .22], [.08, .12], [-.14, -.02], [-.17, -.13], [-.08, -.22], [.06, -.2], [.18, -.06], [.21, .02]], .065, []))), T.blanc, { x, y, z });
export function viePortes(k) {
  const v = new Voyants(), B = [], F = [], L = [], O = []; const boule = revG([[.24, 0], [.25, .1], [.17, .22], [0, .27]], 16), c = new THREE.Color();
  v.k.dans(PB[0], PB[1] - .1, PB[2], 0, 1, () => v.k.penche(0, PB[4] / 2 * cos(PB[5]), 0, -PB[5], 0, 0, () => { for (const [x, y] of EN) B.push(bit(v, x, y, .035, .5, T.nuit, '#ffd27a', 1.25)); for (const [q, P] of FILS) F.push([q, v.lampe(k => { piste3(k, '#ffffff', P, .07, .008, 'lumineux'); const p = P[0]; if (P.length > 2) k.cyl('lumineux', '#ffffff', .07, .07, .012, 10, p[0], p[1], .004, { rx: PI / 2 }); })]); for (const [i, [x, y]] of SOR.entries()) { O.push(v.lampe(k => piste3(k, '#ffffff', [[POR[i][0] + .46, y], [x - .28, y]], .07, .008, 'lumineux'))); L.push(v.lampe(k => k.peindre('lumineux', boule, (a, h, b) => c.setScalar(.6 + .4 * lisse(.02, .22, h)), { x, y, z: .08, rx: PI / 2 }))); } }));
  v.fini(k); return { groupe: v.groupe, v, L, maj(t) { const e = entreesA(t), s = [et(...e), ou(...e)], f = b => b ? ['#ffb02e', 1.35] : ['#1d8f95', 1]; e.forEach((b, i) => B[i](b)); F.forEach(([q, i]) => v.regle(i, ...f(e[q]))); s.forEach((b, i) => { v.regle(O[i], ...f(b)); v.regle(L[i], b ? '#ffb63a' : '#5d7f80', b ? 1.5 : 1); }); } };
}
/* ---------- Trois câbles débranchés pendent au bord avant : prise réseau à huit fils, fiche ronde, fiche plate ---------- */
export async function cables(k, ile) {
  await respire(); for (const [i, [x, c, l]] of [[-9.2, T.ambre, 2.6], [-2.2, T.turq, 3.3], [5.0, '#8a5be0', 2.3]].entries()) { await respire(); let z = 15; while (z > 6 && ile.dedans(x, z) < 0) z -= .05; const e = i === 2 ? .5 : 0; k.tube('lisse', c, [[x - .5, S - .06, z - 1.5], [x - .2, .16, z - .6], [x, .2, z + .3], [x + .05, -.3, z + .85 + e * .5], [x, -1.2, z + .98 + e], [x - .06, -l, z + .95 + e]], .13, allege() ? 16 : 30, 8);
    k.penche(x - .06, -l, z + .95 + e, 0, .25, .06, () => { k.boite('lisse', T.noir2, .34, .3, .3, 0, -.28, 0); if (i === 0) { k.boite('lisse', T.creme, .62, .7, .5, 0, -.95, 0); for (let q = 0; q < 8; q++) k.boite('lisse', T.or, .04, .26, .03, -.24 + q * .0686, -.93, .25); k.boite('lisse', T.beige2, .22, .5, .08, 0, -.8, -.28); } if (i === 1) { k.cyl('lisse', T.noir, .27, .24, .5, 16, 0, -.76, 0); k.cyl('lisse', T.or, .1, .1, .75, 12, 0, -1.5, 0); for (const y of [-1.05, -1.25]) k.cyl('lisse', T.noir2, .104, .104, .05, 12, 0, y, 0); k.dome('lisse', T.or, .12, 0, -1.5, 0, { n: 10, rx: PI }); } if (i === 2) { k.boite('lisse', T.noir, .56, .5, .3, 0, -.76, 0); k.boite('lisse', T.alu, .42, .4, .2, 0, -1.14, 0); for (const s of [-1, 1]) k.boite('lisse', T.noir2, .09, .09, .02, s * .1, -.98, .1); } }); }
}
/* ---------- Visiteurs, tous hors de la route : cinq couleurs de hauts, un seul bleu pour les bas, une casquette ronde ---------- */
const HAUT = [T.turq, '#ff8a4a', '#ffcb52', '#8a5be0', '#e8493c'], BAS = '#3b4a6b';
export function visiteurs(k) {
  for (const [i, [x, z, ry, o]] of [
    [-8.2, 4.95, PI - .1, { d: 'montre', p: 1 }], [-7.75, 5.1, PI - .3, { enfant: true, p: 1, ch: 2 }], [-2.4, 4.9, PI + .35, { p: 3, ch: 1, robe: true }],
    [-4.7, 8.75, PI + .1, { p: 5, d: 'leve' }], [-1.9, 9.0, PI - .1, { p: 0, sac: '#ffb02e' }], [-6.3, 12.45, PI, { p: 2, chapeau: T.turq2, d: 'montre' }], [-1.2, 12.4, PI - .3, { p: 4, ch: 3 }], [-.75, 12.5, PI + .1, { p: 4, enfant: true, d: 'leve' }],
    [1.7, 10.05, PI + .2, { p: 1, ch: 4, sac: T.turq2 }], [3.9, 12.4, PI - .3, { p: 3, robe: true, ch: 3 }], [7.3, 12.35, PI + .4, { p: 0, chapeau: '#e88a1c' }],
    [2.35, -2.2, PI / 2 + .4, { p: 2, d: 'montre' }], [6.8, -4.5, -PI / 2 - .2, { p: 5, ch: 2 }], [10.6, -1.75, -PI / 2 - .9, { p: 1, robe: true, ch: 5 }], [.95, -6.2, PI - .5, { p: 3, sac: '#e8493c' }],
    [9.6, 3.85, .3, { p: 4, ch: 2 }], [10.1, 3.75, 0, { p: 0, enfant: true, d: 'montre' }], [-12.2, 7.4, 1.2, { p: 5, enfant: true, d: 'leve' }], [15.0, 3.6, PI / 2, { p: 2, chapeau: T.turq2 }]
  ].entries()) gens(k, x, S, z, ry, { s: 1.0, c: HAUT[i % 5], bas: BAS, ...o });
}
