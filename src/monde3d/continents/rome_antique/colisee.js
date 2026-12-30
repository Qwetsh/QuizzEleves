/* LE COLISÉE, OUVERT COMME UN GÂTEAU. On a retiré la part de devant : on voit les voûtes qui portent les gradins, la foule, le grand voile que les marins de la flotte de Misène halent depuis les mâts, et sous le sable les galeries, les cages et les monte-charge.
   Le clou du spectacle : la trappe s'ouvre… sur un lion qui aurait préféré rester couché. Le rétiaire s'est pris dans son propre filet, l'arbitre soupire, le public agite ses mouchoirs. */
import { THREE, ancre, R, PI, TAU, sin, cos, abs, max, min, mix, lisse, hach, allege, anneau, surEllipse, arcade, baie, vitre, colonne, barre, perche, corde, rev, tore, fonce, mini, mobile, vif, echelle, tour, bond, nappe, tourne } from './base.js';
import { lion, ours, lievre } from './betes.js';
import { scene, quidam, pose, homme, senateur, soldat, casque, scutum, T, souffle } from './gens.js';
export const A = 5.55, B = 4.05, OUV = .86, H = 5.6, SOL = 1.2; // demi-axes, demi-ouverture de la part, hauteur, niveau du sable
const A0 = PI / 2 + OUV, A1 = PI / 2 - OUV + TAU, IN = -2.45, BAS = 1.62, HAUT = 4.45, NR = 10;
/* angles espacés d'une longueur constante le long de l'ellipse au retrait d */
const pasEgaux = (d, l, a0 = A0, a1 = A1) => { const N = 240, S = [0]; let p = surEllipse(A, B, a0, d); for (let i = 1; i <= N; i++) { const q = surEllipse(A, B, mix(a0, a1, i / N), d); S.push(S[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; } const n = Math.round(S[N] / l), O = []; let j = 0; for (let i = 0; i < n; i++) { const s = (i + .5) / n * S[N]; while (S[j + 1] < s) j++; O.push(mix(a0, a1, (j + (s - S[j]) / (S[j + 1] - S[j])) / N)); } return { O, l: S[N] / n }; };
const rang = i => { const u = i / (NR - 1); return [mix(IN + .14, -.62, u), mix(BAS + .05, HAUT - .16, u)]; };
export function gradinade(k) {
  const f = k.fins, o = { bouts: false };
  /* gradins : trois ceintures de couleurs, deux promenoirs */
  const C = i => i < 3 ? R.marbre : i < 7 ? '#f2c98e' : '#d98f55'; for (let i = NR - 1; i >= 0; i--) { const [d, y] = rang(i), e = .11; anneau(f, 'lisse', i % 2 ? C(i) : fonce(C(i), .93), A, B, [[d + e, y], [d - e, y], [d - e, i ? rang(i - 1)[1] : BAS - .2]], A0, A1, 72, o); }
  anneau(k, 'lisse', R.rouge, A, B, [[IN + .04, BAS + .1], [IN - .02, BAS + .1], [IN - .02, SOL]], A0, A1, 72); anneau(f, 'lisse', R.or, A, B, [[IN + .05, BAS + .1], [IN + .05, BAS + .17], [IN - .05, BAS + .17], [IN - .05, BAS + .09]], A0, A1, 72);
  /* dessous des gradins, vu par la coupe */
  anneau(k, 'pierre', R.trav2, A, B, [[-.62, HAUT - .3], [IN + .1, BAS - .25], [IN + .1, -.2]].reverse(), A0, A1, 60);
  /* les deux faces coupées : voûtes, piliers, escaliers */
  for (const [a, s] of [[A0, 1], [A1, -1]]) { const [x, z, ry] = surEllipse(A, B, a, 0), L = -IN; k.dans(x, 0, z, ry - PI / 2, 1, () => { const X = d => d, voute = (x0, x1, y0, y1) => { const r = (x1 - x0) / 2, P = [[x0, y0], [x0, max(y0, y1 - r)]]; for (let i = 1; i < 8; i++) P.push([x0 + r - cos(i / 8 * PI) * r, max(y0, y1 - r) + sin(i / 8 * PI) * min(r, y1 - y0)]); P.push([x1, max(y0, y1 - r)], [x1, y0]); return P; };
    k.plaque('lisse', '#e0a06a', [[X(-L), -.2], [X(0), -.2], [X(0), H - .15], [X(-.42), H - .15], [X(-.42), HAUT], [X(-.6), HAUT - .1], [X(-L), BAS - .1]], .14, 0, 0, s * .07, { trous: [voute(-.52, -.1, .06, 1.28), voute(-1.16, -.66, .06, 1.28), voute(-1.78, -1.3, .06, 1.18), voute(-2.3, -1.9, .06, .95), voute(-.52, -.1, 1.52, 2.7), voute(-1.16, -.66, 1.52, 2.55), voute(-1.72, -1.3, 1.5, 2.02), voute(-.52, -.1, 2.95, 4.05), voute(-1.02, -.66, 2.95, 3.45)] });
    for (const [y, l] of [[-.02, L], [1.4, 1.85], [2.82, 1.15]]) k.boite('lisse', R.marbre, l, .1, .22, -l / 2, y - .02, s * .06); k.boite('lisse', '#b0623f', L, .95 + BAS, .05, -L / 2, .0, s * .62); k.boite('lisse', '#b0623f', 1.2, 3.2, .05, -.62, 1.2, s * .62); }); }
}
/* La façade : trois étages d'arcades, trois ordres de colonnes, statues peintes, attique à boucliers de bronze */
export function facade(k) {
  const { O, l } = pasEgaux(0, .84), f = k.fins, ET = [[0, 1.52, R.trav, R.rouge], [1.52, 1.44, '#fbe0ae', R.bleu], [2.96, 1.38, R.trav, R.ocre]];
  for (const [y, h, c, c2] of ET) { anneau(k, 'lisse', y ? '#c97a4e' : '#a85a3c', A, B, [[-.44, y], [-.44, y + h]], A0, A1, 60); anneau(k, 'lisse', R.trav2, A, B, [[-.44, y + .02], [-.02, y + .02]].reverse(), A0, A1, 60); anneau(k, 'lisse', R.marbre, A, B, [[-.05, y + h - .16], [.06, y + h - .14], [.12, y + h - .04], [.12, y + h + .01], [-.3, y + h + .01]], A0, A1, 72);
    for (const [i, a] of O.entries()) { const [x, z, ry] = surEllipse(A, B, a, 0), al = a % TAU, dos = al > PI * 1.12 && al < PI * 1.88; k.pousse(x, 0, z, ry); baie(f, 'lisse', c, l * 1.02, h, .3, { lo: l * .58, hs: h * .52, n: 8, dos: false }, 0, y, 0); if (!dos) { tore(f, 'lisse', c2, l * .33, .03, 0, y + h * .52, .01, { arc: PI, n: 12, f: 4 }); const X = l / 2; f.cyl('lisse', R.marbre, .05, .06, h - .3, 7, X, y + .08, .015); f.boite('lisse', y ? R.or : R.marbre2, .16, .07, .1, X, y + h - .24, .02); f.boite('lisse', R.marbre2, .16, .08, .1, X, y, .02); if (y) mini(k, 0, y + .06, -.12, 0, i * 5 + (y > 2 ? 3 : 0), { s: 1.75, bras: (i + (y > 2 ? 1 : 0)) % 3 }); } k.tire(); } }
  /* attique */
  anneau(k, 'lisse', '#fbe0ae', A, B, [[0, 4.34], [0, H - .16], [.12, H - .1], [.12, H], [-.42, H], [-.42, HAUT - .02]], A0, A1, 72); for (const [i, a] of O.entries()) { const [x, z, ry] = surEllipse(A, B, a, 0), al = a % TAU; if (al > PI * 1.12 && al < PI * 1.88) continue; f.pousse(x, 0, z, ry); if (i % 2) { f.boule('lisse', R.or, .19, 0, 4.88, .0, { n: 12, sz: .3 }); f.boule('lisse', R.rouge, .1, 0, 4.88, .05, { n: 8, sz: .3 }); } else { f.boite('lisse', R.boisF, .24, .34, .03, 0, 4.7, .0); f.boite('lisse', R.rouge, .3, .05, .06, 0, 5.04, .0); } f.boite('lisse', R.trav2, .05, 1.0, .05, l / 2, 4.42, .01); f.tire(); }
}
/* L'arène : plancher de bois sablé percé de deux trappes ; dessous, murs de brique, cages, treuil */
export const TR = [-.35, -.35, .74, .62]; // trappe : x, z, largeur, profondeur
const ai = A + IN, bi = B + IN;
export function arene(k) {
  const f = k.fins, E = Array.from({ length: 40 }, (_, i) => { const p = surEllipse(A, B, i / 40 * TAU, IN); return [p[0], -min(p[1], .62)]; }), [tx, tz, tl, tp] = TR, tr = [[tx - tl / 2, -tz - tp / 2], [tx + tl / 2, -tz - tp / 2], [tx + tl / 2, -tz + tp / 2], [tx - tl / 2, -tz + tp / 2]];
  k.plaque('lisse', '#f7cf7c', E, .05, 0, SOL - .025, 0, { rx: -PI / 2, trous: [tr] }); k.plaque('lisse', R.boisC, E, .07, 0, SOL - .09, 0, { rx: -PI / 2, trous: [tr] }); const xa = ai * .92; for (let i = 0; i < 15; i++) f.boite('lisse', i % 2 ? R.bois : R.boisC, xa * 2 / 15 - .02, .1, .05, -xa + (i + .5) * xa * 2 / 15, SOL - .12, .62); f.boite('lisse', R.boisF, xa * 2, .06, .08, 0, SOL - .17, .6);
  for (const v of [-1, 1]) { f.boite('lisse', R.rouge, .05, .05, tp + .1, tx + v * (tl / 2 + .02), SOL, tz); f.boite('lisse', R.rouge, tl + .1, .05, .05, tx, SOL, tz + v * (tp / 2 + .02)); }
  /* sous-sol */
  k.boite('lisse', '#8a4a34', ai * 1.9, SOL - .1, .1, 0, 0, -.95); k.boite('lisse', '#d9b27e', ai * 2.0, .05, 2.6, 0, .0, .1); for (const [i, x] of [-2.75, -1.95, -1.05, .35, 1.2, 2.05, 2.8].entries()) { arcade(k, .3, SOL - .12, 1.3, .001, .5, x, .03, .52, 0, { c: i % 2 ? R.brique : R.brique2, clav: null }); f.boite('lisse', R.trav2, .34, .06, .06, x, SOL - .3, .53); }
  /* cages : l'ours dort, le lièvre s'est évadé */
  for (const [x, w] of [[-1.5, .58], [.78, .52], [1.62, .52]]) { for (let i = 0; i <= 5; i++) f.cyl('lisse', R.ferF, .012, .012, .72, 4, x - w / 2 + i * w / 5, .05, .5); f.boite('lisse', R.ferF, w, .035, .035, x, .76, .5); } k.dans(-1.52, .06, .16, .1, .62, () => ours(k)); k.dans(.72, .06, .82, .5, .62, () => lievre(k)); f.boite('lisse', R.boisC, .3, .05, .2, 1.62, .05, .2);
  for (const x of [-1.05, .35, 2.05]) { f.cyl('lisse', R.boisF, .035, .015, .16, 6, x, .46, .57); f.eclat = 1.6; f.cone('lumineux', '#ffb03a', .035, .12, 6, x, .62, .57); f.eclat = 1.35; }
  /* deux portes de l'arène, tentures */
  for (const a of [PI * 1.5]) { const [x, z, ry] = surEllipse(A, B, a, IN); k.dans(x, SOL, z, ry + PI, 1, () => { arcade(k, 1.0, .82, .1, .54, .36, 0, 0, .06, 0, { c: R.marbre, clav: [R.rouge, R.or] }); vitre(k, 'lisse', '#4a2230', .54, .36, 'plein', 0, 0, .0); }); }
  /* tribune impériale */
  const [lx, lz, lr] = surEllipse(A, B, PI * 1.5, IN + .5); k.dans(lx, BAS + .1, lz, lr + PI, 1, () => { k.boite('lisse', R.marbre, 1.5, .42, .8, 0, 0, .1); k.boite('lisse', R.pourpre, 1.3, .2, .03, 0, .18, .51); for (const x of [-.66, .66]) for (const z of [-.2, .44]) colonne(k, x, .42, z, 1.0, .045, { bas: R.rouge }); for (let i = 0; i < 6; i++) f.boite('lisse', i % 2 ? R.pourpre : R.or, .26, .04, .84, -.65 + i * .26, 1.44, .12); quidam(k, 0, .42, .02, 0, pose('assis', { h: .3, md: [-.13, .12, .2], mg: [.13, .3, .2], t: [0, .1] }), senateur({ p: 1, c: R.pourpre, b: R.or, couronne: true, cv: 'brun', bouche: 'moue', yeux: 'plisses', s: .8 })); k.boite('lisse', R.or, .34, .24, .3, 0, .42, -.02); });
}
/* La foule : un rang sur trois est mobile, par paquets */
export function foule(k) {
  const G = ancre(k), al = allege() ? 2 : 1; for (let r = 0; r < NR; r++) { const [d, y] = rang(r), { O } = pasEgaux(d, .275 * al); O.forEach((a, i) => { const h = hach(i * 7.1 + r * 31); if (h < .1) return; const m = Math.abs(((a / TAU) % 1) - .75) * TAU * (A + d); if (r < 4 && m < .95) return; const [x, z, ry] = surEllipse(A, B, a, d); mini(k, x, y, z, ry + PI + .5 * (hach(i + r * 9) - .5), i * 3 + r * 7, { s: .92 + .14 * h, c: r < 3 ? (i % 4 ? R.marbre : '#f3dcc0') : null, bras: h > .84 ? 1 : h > .72 ? 2 : 0 }); }); }
  const L = Array.from({ length: 9 }, (_, j) => { const g = mobile(q => { const f = q; for (let i = 0; i < 5; i++) { const r = (j * 3 + i) % (NR - 2) + 1, a = A0 + (j + .5 + .09 * (i - 2)) / 9 * (A1 - A0); if (r < 4 && abs((a / TAU) % 1 - .75) * TAU * A < 1.3) continue; const [d, y] = rang(r), [x, z, ry] = surEllipse(A, B, a, d); mini(f, x, y, z, ry + PI, i * 5 + j, { bras: 1 }); f.boite('lisse', [R.lin, R.rouge, R.ocre][i % 3], .11, .08, .012, x + .1 * cos(ry), y + .42, z - .1 * sin(ry), ry); } }); G.add(g); return g; });
  return { groupe: G, maj(t) { L.forEach((g, i) => { g.position.y = .1 * bond(t, 4.2 + .3 * (i % 3), i * 1.3) * lisse(-.2, .4, sin(t * .7 - i * .7)); }); } };
}
/* LE VELUM : fuseaux de lin teint tendus des mâts à l'anneau de cordage */
export const YV = 5.35, DV = -3.0; const TV = [R.ocre, R.rouge, '#fff0cc', R.pourpre];
export function velum(k, V) {
  const f = k.fins, { O, l } = pasEgaux(.02, 1.0), n = O.length; void l; const P = (a, d, y) => { const p = surEllipse(A, B, a, d); return [p[0], y, p[1]]; };
  O.forEach((a, i) => { const [x, y, z] = P(a, .1, H - .5); f.cyl('lisse', R.boisF, .026, .036, 1.75, 6, x, y, z); f.boule('lisse', R.or, .05, x, y + 1.78, z, { n: 6 }); const m = P(a, .1, H + 1.05), b = P(a, DV, YV), w = P(a, -.3, H + .02); corde(f, m, b, -.05, R.boisC, .01); perche(f, R.boisC, m, w, .008, .008, 'lisse', 3);
    if (i < n - 1) { const a2 = O[i + 1], rep = [0, .5, 0, 0, .28, 0, 0, 0, .4, 0][i % 10], c = TV[i % 4]; V.pose(k, (u, v) => { const q = mix(a, a2, v), d = mix(-.02, mix(DV, -.4, rep), u), e = mix(H + 1.0, YV, (d + .02) / (DV + .02)); const p = P(q, d, e); p[1] -= .12 * sin(PI * v) + .1 * sin(PI * u); return p; }, 7, 4, (u, v) => u > .93 ? R.lin : v < .12 ? fonce(c, .8) : c, (u, v) => .4 * sin(PI * u) * sin(PI * v), i); if (rep) for (let j = 0; j < 5; j++) { const p = P(mix(a, a2, j / 4), mix(DV, -.4, rep), 0); f.boule('lisse', c, .1, p[0], mix(H + 1.0, YV, (mix(DV, -.4, rep) + .02) / (DV + .02)) - .06, p[2], { n: 6, sy: .7 }); } } });
  const an = Array.from({ length: 49 }, (_, i) => P(mix(O[0], O[n - 1], i / 48), DV, YV)); f.tube('lisse', R.boisC, an, .022, 60, 5); corde(f, an[0], P(PI / 2 + OUV * .97, .1, H + 1.05), -.1, R.boisC, .012); corde(f, an[48], P(PI / 2 - OUV * .97, .1, H + 1.05), -.1, R.boisC, .012);
  for (const v of [-1, 1]) { const [x, , z] = P(PI / 2 + v * OUV * .97, .1, 0); k.cyl('lisse', R.boisF, .035, .055, H + 1.15, 7, x, 0, z); f.boule('lisse', R.or, .08, x, H + 1.18, z, { n: 7 }); tore(f, 'lisse', R.rouge, .06, .02, x, H + .6, z, { rx: PI / 2 }); }
}
/* Les marins au bout des cordes, sur la corniche */
export function marins(k) {
  const L = [PI * .985, PI * 2.02].map((a, i) => { const [x, z, ry] = surEllipse(A, B, a, -.2); return [x, H, z, ry + PI, homme({ p: i + 1, c: [R.bleu, '#4aa0c8'][i % 2], cv: ['noir', 'brun', 'roux', 'noir'][i], barbe: i % 2 ? 'courte' : null, bouche: 'serre', chapeau: ['bandeau', R.lin] }), t => { const m = .5 + .5 * sin(t * 1.9 + i * 1.7); return pose('ferme', { h: .33, pen: -.12 - .28 * m, md: [-.05, .3 + .02 * m, .3 - .12 * m], mg: [.05, .34, .24 - .1 * m], pd: [-.1, .045, .14], pg: [.1, .045, -.12], t: [0, -.2] }); }, .78]; });
  return scene(k, L, G => { const cor = L.map(([x, y, z, ry]) => { const g = mobile(q => perche(q, R.boisC, [0, .27, .26], [0, .95, 1.1], .012, .012, 'lisse', 4)); g.position.set(x, y, z); g.rotation.y = ry; G.add(g); return g; }); return t => cor.forEach((g, i) => { g.scale.z = 1 - .18 * (.5 + .5 * sin(t * 1.9 + i * 1.7)); }); });
}
/* Le spectacle : la trappe, le lion, le rétiaire et son filet, l'arbitre ; au sous-sol le treuil */
export function spectacle(k) {
  const [tx, tz, tl, tp] = TR, cyc = t => tour(t, 14), haut = u => lisse(.06, .3, u) * (1 - lisse(.78, .95, u)), S = .74;
  return scene(k, [
    [1.3, SOL, -.1, -1.35, homme({ p: 2, c: R.lin, g: R.rouge, cv: 'noir', bouche: 'moue', tient: T.baton, yeux: 'plisses' }), t => { const h = haut(cyc(t)); return pose('hanches', { md: [-.2, .1, .16], od: { d: [0, 1, .1] }, t: [.3 * sin(t * .6), .2, .2 * h] }); }, S],
    [-1.62, SOL, .06, 1.2, homme({ p: 3, c: '#4aa0c8', cv: 'noir', barbe: 'courte', yeux: 'ronds', bouche: 'oh', plus: q => { rev(q, 'lisse', R.or, [[.09, .22], [.12, .27], [.07, .33]], 8, .1, 0, 0); } }), (t, g) => { const h = haut(cyc(t)), m = t * 9; g.position.y = SOL + .03 * bond(t, 9) * h; return { h: .31, pen: .12 - .3 * h, pd: [-.05, .045, .04 + .02 * sin(m)], pg: [.05, .045, -.02], md: [-.16, .24 + .05 * sin(m) * h, .14], mg: [.16, .2 - .05 * sin(m) * h, .16], t: [0, .1] }; }, S],
    [2.15, SOL, -.55, -1.2, soldat({ p: 4, c: R.rouge, bouche: 'rit', porte: q => q.dans(0, 0, .05, 0, .62, () => scutum(q, { c: R.vert })) }), t => pose('ferme', { h: .33, pen: .12 + .06 * sin(t * 6), md: [.02, .1, .16], mg: [.16, .16, .16], t: [0, .12 + .1 * sin(t * 6)] }), S],
    [-.95, .06, .82, .5, homme({ p: 0, c: '#c8782e', bouche: 'serre' }), t => { const a = t * .8; return { h: .32, pen: .4, pd: [-.07, .05 + .04 * max(0, sin(t * 4)), .1 * cos(t * 4)], pg: [.07, .05 + .04 * max(0, -sin(t * 4)), -.1 * cos(t * 4)], md: [-.07, .2, .24], mg: [.07, .2, .24], t: [a * 0, -.2] }; }, .7],
    [.25, .06, .84, -1.2, homme({ p: 4, c: R.vert, bouche: 'crie', barbe: 'courte' }), t => { const h = haut(cyc(t)); return pose('leve', { md: [-.1, .42, .12 + .05 * sin(t * 5)], mg: [.17, .1, .12], t: [0, -.3 - .1 * h] }); }, .7]
  ], G => {
    const L = vif(G); L.add(mobile(q => { q.boite('lisse', R.boisC, tl - .06, .05, tp - .06, 0, -.05, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) q.cyl('lisse', R.ferF, .014, .014, .74, 4, x * (tl / 2 - .06), 0, z * (tp / 2 - .06)); q.dans(-.02, 0, 0, -PI / 2 + .3, .78, () => lion(q)); })); L.position.set(tx, 0, tz);
    const filet = mobile(q => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; q.tube('lisse', R.lin, [[0, .95, 0], [sin(a) * .16, .72, cos(a) * .15], [sin(a + .3) * .2, .4, cos(a + .3) * .2], [sin(a + .5) * .3, .03, cos(a + .5) * .3]], .009, 7, 3); } for (const [y, r] of [[.78, .13], [.6, .18], [.42, .2], [.22, .25], [.03, .31]]) tore(q, 'lisse', R.lin, r, .009, 0, y, 0, { rx: PI / 2, n: 12, f: 3 }); }); filet.scale.setScalar(.86); filet.position.set(-1.62, SOL, .06); G.add(filet);
    const tri = mobile(q => { q.cyl('lisse', R.boisC, .014, .014, .95, 5, 0, -.4, 0); for (const v of [-1, 0, 1]) q.cone('lisse', R.fer, .016, .2, 4, v * .06, .56, 0); q.boite('lisse', R.fer, .15, .025, .025, 0, .54, 0); }); tri.position.set(-1.1, SOL + .03, .32); tri.rotation.set(PI / 2, .9, 0); G.add(tri);
    const tr = mobile(q => { q.cyl('lisse', R.bois, .06, .07, .62, 9, 0, .04, 0); tore(q, 'lisse', R.boisC, .075, .02, 0, .3, 0, { rx: PI / 2 }); q.boite('lisse', R.boisC, .84, .04, .04, 0, .4, 0); q.boite('lisse', R.boisC, .04, .04, .84, 0, .4, 0); }); tr.position.set(-.62, .05, 1.0); G.add(tr);
    return t => { const u = cyc(t), h = haut(u), y = mix(.08, SOL + .02, h); L.position.y = y + (h > .02 && h < .98 ? .008 * sin(t * 30) : 0); tr.rotation.y = h * 11; filet.rotation.y = .12 * sin(t * 9) * h; filet.position.y = SOL + .03 * bond(t, 9) * h; };
  });
}
void barre; void echelle; void nappe; void tourne; void casque; void souffle; void cos;
