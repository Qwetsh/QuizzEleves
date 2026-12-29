/* L'ÉCLUSE DU CANAL, EN COUPE. À droite la mer (niveau bas), à gauche le bief haut où le cargo fait demi-tour, entre les deux le sas.
   Règle jamais trahie (vérifiée par captures/.tmp/mers_deserts_reperes/verif.mjs) : une porte ne s'ouvre que si l'eau est au même niveau des deux côtés, et les deux portes ne sont jamais ouvertes ensemble.
   Portes busquées : le V pointe vers le bief haut, l'eau haute les plaque l'une contre l'autre. */
import { THREE, Kit, T, C, geo, mix, lisse, allege, rev, tourne, perche, barre, marches, humain, corde, TAU, PI, sin, cos, atan2, max, min } from './communs.js';
import { finir, unir } from './communs.js';
import { BIEF, Y_MER, Y_BIEF } from './plan.js';
import { maillageEau } from './eau.js';
import { respire } from '../../socle/respire.js';
export const ZL = 6.9, W = .46, XA = 5.35, XB = 8.25, SOL = -.62, SEUIL = .2, HAUT = 1.0, XF = 9.35;
/* --- Le temps du passage : 70 secondes --- */
export const CYCLE = 70, ETAPES = [[18, 'bief'], [21, 'ferme amont'], [28, 'vide'], [31, 'ouvre aval'], [57, 'mer'], [60, 'ferme aval'], [67, 'remplit'], [70, 'ouvre amont']];
const rampe = (a, b, t) => lisse(a, b, t);
export function etat(t) { t = (t % CYCLE + CYCLE) % CYCLE; const niveau = mix(Y_BIEF, Y_MER, rampe(21, 28, t) - rampe(60, 67, t)); return { t, niveau, amont: 1 - rampe(18, 21, t) + rampe(67, 70, t), aval: rampe(28, 31, t) - rampe(57, 60, t) }; } // amont, aval : 1 ouverte, 0 fermée
const courbe = P => new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'), XC = (XA + XB) / 2 + .05;
const boucles = () => [courbe([[XC, ZL], [6.2, ZL], [5.5, ZL], [4.7, 6.92], [3.75, 7.2], [2.75, 7.3], [2.1, 6.75], [2.05, 5.95], [2.65, 5.42], [3.4, 5.6], [3.95, 6.25], [4.55, 6.75], [5.15, 6.88], [5.8, ZL], [6.3, ZL], [XC, ZL]]), courbe([[XC, ZL], [7.6, ZL], [8.6, ZL], [9.6, 6.98], [10.6, 7.3], [11.45, 6.95], [11.75, 6.1], [11.4, 5.25], [10.65, 5.0], [10.0, 5.45], [9.65, 6.25], [9.25, 6.8], [8.75, ZL], [7.8, ZL], [XC, ZL]])];
/* --- Maçonnerie coupée : on regarde dans le sas depuis l'avant --- */
export async function maconnerie(k, eau) {
  const zf = ZL + W, zb = ZL - W, P = T.pierre, P2 = T.pierre2; // zf : plan de coupe
  await respire(); k.boite('pierre', P, XF - 4.55, HAUT - SOL + .3, .46, (XF + 4.55) / 2, SOL - .3, zb - .23); await respire(); k.boite('pierre', '#eccfa6', XF - 4.55 + .1, .09, .56, (XF + 4.55) / 2, HAUT - .02, zb - .24); // mur du fond et son couronnement
  await respire(); k.boite('pierre', P2, XF - XA + .2, .3, 2 * W, (XF + XA) / 2 - .1, SOL - .3, ZL); await respire(); k.boite('pierre', P2, XA - 4.4, SEUIL - SOL + .3, 2 * W, (XA + 4.4) / 2 + .01, SOL - .3, ZL); // radier, mur de chute sous la porte haute
  await respire(); for (const x of [XA + .06, XB + .06]) { await respire(); k.boite('pierre', '#e8c79c', .3, HAUT + .1 - SOL, .2, x + .1, SOL, zf + .11); k.boite('pierre', '#f3dcb4', .36, .08, .27, x + .1, HAUT + .08, zf + .11); k.cyl('metal', T.noir, .05, .06, .15, 9, x + .1, HAUT + .16, zf + .11); } // montants des portes, côté coupé
  await respire(); k.boite('pierre', '#e8c79c', XF - XB - .3, .26, .2, (XF + XB) / 2 + .2, SOL - .1, zf + .11);
  /* bief haut : bassin rond, mur au dehors, fond de sable, ouverture vers le sas */
  const { x, z, r } = BIEF, a0 = PI / 2 - .015, a1 = PI / 2 - .5 + TAU; k.pousse(x, 0, z); await respire(); rev(k, 'pierre', P, [[r + .3, -.75], [r + .26, HAUT - .08]], 60, 0, 0, 0, { a0, a1 }); await respire(); rev(k, 'pierre', '#f0d3a8', [[r + .34, HAUT - .1], [r + .34, HAUT], [r - .02, HAUT], [r - .02, .1]], 60, 0, 0, 0, { a0, a1 }); await respire(); rev(k, 'lisse', '#e2c08c', [[r + .1, SEUIL], [0, SEUIL + .001]], 40);
  await respire(); for (let i = 0; i < 13; i++) { await respire(); const a = a0 + .25 + (a1 - a0 - .5) * i / 12, X = sin(a) * (r + .3), Z = cos(a) * (r + .3); k.boite('pierre', P2, .22, HAUT + .52, .16, X, -.7, Z, a); if (i % 2 === 0) { k.cyl('metal', T.noir, .035, .045, .12, 8, sin(a) * (r + .16), HAUT, cos(a) * (r + .16)); } } k.tire();
  /* échelle des niveaux, peinte au mur du sas : un trait tous les 25 cm */
  await respire(); for (let i = 0; i < 13; i++) k.boite('lisse', i % 2 ? T.chaux : T.noir, .1, .125, .02, 6.75, SOL + .02 + i * .125, zb + .012); await respire(); for (const [y, c] of [[Y_BIEF, T.turq], [Y_MER, T.rouge]]) k.boite('lisse', c, .3, .035, .022, 6.75, y - .017, zb + .014);
  /* aqueduc de remplissage : l'eau descend par gravité du bief au sas, puis du sas à la mer, sans pompe */
  await respire(); for (const X of [XA + .5, XB - .35]) { await respire(); k.boite('lisse', '#3a2d3a', .26, .16, .03, X, SOL + .03, zb + .012); k.boite('metal', T.acier, .3, .04, .05, X, SOL + .2, zb + .02); }
  /* maison de l'éclusier, feux, éclusière */
  await respire(); k.dans(6.55, HAUT + .05, zb - .32, 0, 1, () => { k.boite('platre', T.chaux, .8, .55, .42, 0, 0, -.05); k.prisme('tuile', '#2f8f98', .56, .26, .92, 0, .55, -.05, PI / 2); k.boite('lumineux', '#ffcf86', .5, .2, .02, .02, .24, .17); k.boite('planches', T.rouge, .16, .36, .03, -.29, .01, .17); }); await respire(); humain(k, 7.55, HAUT + .07, zb - .28, .2, { p: 3, ch: 1, c: '#ff9a2e', d: 'leve', chapeau: '#2f6f9a' });
  await respire(); for (const X of [5.05, 8.7]) { await respire(); perche(k, T.noir, [X, HAUT, zb - .3], [X, HAUT + .62, zb - .3], .025, .025); k.boite('metal', T.noir, .13, .26, .1, X, HAUT + .5, zb - .3); k.boule('lisse', '#1f5a38', .036, X, HAUT + .57, zb - .24, { n: 7 }); k.boule('lisse', '#7a2a26', .036, X, HAUT + .69, zb - .24, { n: 7 }); }
  /* parapet de cordage le long du mur du fond */ await respire(); for (let X = 4.7; X < XF - .1; X += .62) { await respire(); perche(k, T.boisF, [X, HAUT + .05, zb - .06], [X, HAUT + .3, zb - .06], .02, .016, 'bois', 5); if (X + .62 < XF - .1) corde(k, [X, HAUT + .27, zb - .06], [X + .62, HAUT + .27, zb - .06], .04, '#f0dcb0', .009); }
}
/* --- Les eaux fixes : bief haut, rond, et son chenal coupé --- */
const face = (P, A, I, x0, x1, y0, y1, z, n = 6) => { const b = P.length / 3; for (let i = 0; i <= n; i++) for (const [y, d] of [[y1, 0], [y1 - .035, .035], [mix(y1, y0, .5), .12], [y0, .24]]) { P.push(mix(x0, x1, i / n), y, z); A.push(d, 1, 3.2, 0); } for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = b + i * 4 + j; I.push(a, a + 1, a + 4, a + 4, a + 1, a + 5); } };
const plat = (P, A, I, L, y, d = .5) => { const b = P.length / 3; for (const [x, z] of L) { P.push(x, y, z); A.push(d, 0, 1.15, 0); } for (let i = 1; i + 1 < L.length; i++) I.push(b, b + i, b + i + 1); };
export function eaux() {
  const P = [], A = [], I = [], zf = ZL + W, zb = ZL - W, { x, z, r } = BIEF; plat(P, A, I, Array.from({ length: 40 }, (_, i) => [x + cos(-i / 40 * TAU) * r, z + sin(-i / 40 * TAU) * r]), Y_BIEF, .8); plat(P, A, I, [[4.78, zf], [XA, zf], [XA, zb], [4.93, zb]], Y_BIEF, .8); face(P, A, I, 4.72, XA, SEUIL, Y_BIEF, zf);
  return maillageEau(P, A, I);
}
/* --- Portes, eau du sas, cargo --- */
function vantail(q) { const k = new Kit(7), l = W / cos(20 * PI / 180) - .01; return h => { k.boite('planches', '#8f5f3c', l, h, .05, l / 2, 0, 0); for (const y of [.03, h * .5, h - .1]) k.boite('metal', T.noir, l, .045, .066, l / 2, y, 0); k.boite('metal', T.laiton, .04, h + .03, .07, 0, 0, 0); k.boite('bois', T.boisC, .5, .04, .05, l / 2 - .1, h + .02, 0); return unir(k, 'planches').groupe(); }; }
export function vieEcluse(parent) {
  const G = new THREE.Group(); G.userData.vif = true; parent.add(G); const V = []; for (const [x, y0, nom] of [[XA + .05, SEUIL, 'amont'], [XB + .05, SOL, 'aval']]) for (const s of [1, -1]) { const g = vantail()(HAUT - .02 - y0); g.position.set(x, y0, ZL + s * (W - .015)); G.add(g); V.push([g, s, nom]); }
  const P = [], A = [], I = []; plat(P, A, I, [[XA, ZL + W], [XB, ZL + W], [XB, ZL - W], [XA, ZL - W]], 0, .6); const dessus = maillageEau(P, A, I); const Q = [], B = [], J = []; face(Q, B, J, XA, XB, 0, 1, ZL + W); const devant = maillageEau(Q, B, J, 3); G.add(dessus, devant);
  const k = new Kit(9); cargo(k); const bateau = finir(unir(k)), [L1, L2] = boucles(), p = new THREE.Vector3(), d = new THREE.Vector3(); bateau.userData.vif = true; bateau.rotation.order = 'YXZ'; parent.add(bateau);
  const F = [['amont', 5.05], ['aval', 8.7]].map(([nom, X]) => [nom, ...[['#4dff8a', .57], ['#ff4a3a', .69]].map(([c, y]) => { const q = new Kit(3); q.eclat = 1.6; q.boule('lumineux', c, .042, X, HAUT + y, ZL - W - .235, { n: 8 }); const o = finir(q, { ombre: false }); o.userData.vif = true; G.add(o); return o; })]); // un feu par porte : vert seulement quand elle est grande ouverte
  return t0 => { const e = etat(t0), t = e.t; for (const [nom, vert, rouge] of F) { vert.visible = e[nom] > .98; rouge.visible = !vert.visible; } for (const [g, s, nom] of V) { const a = mix(20, 90, e[nom]) * PI / 180; /* direction du vantail : (-sin a, -s cos a) */ g.rotation.y = atan2(s * cos(a), -sin(a)); } dessus.position.y = e.niveau; devant.scale.y = e.niveau - SOL; devant.position.y = SOL;
    let y = e.niveau, u, c; if (t < 18) { c = L1; u = lisse(0, 18, t) * .35 + t / 18 * .65; y = Y_BIEF; } else if (t >= 31 && t < 57) { c = L2; u = lisse(31, 57, t) * .35 + (t - 31) / 26 * .65; y = Y_MER; } else { c = t < 31 ? L1 : L2; u = 1; } c.getPointAt(u, p); c.getTangentAt(min(.999, max(.001, u)), d); bateau.position.set(p.x, y + .012 * sin(t0 * 1.3), p.z); bateau.rotation.set(.012 * sin(t0 * 1.1), atan2(-d.z, d.x), 0); };
}
/* Porte-conteneurs, 2 de long, flottaison à y = 0 */
function cargo(k) {
  const S = [[-.98, .2], [-.9, .235], [-.4, .245], [.45, .24], [.75, .17], [.92, .07], [1.0, 0]], P = [], cote = (y, e) => [...S.map(([x, z]) => [x + (x > .7 ? e * (x - .5) * .4 : 0), y, z * (1 + e)]), ...S.slice(0, -1).reverse().map(([x, z]) => [x + (x > .7 ? e * (x - .5) * .4 : 0), y, -z * (1 + e)])], n = 13, L = [[-.2, -.18, '#b23a30'], [0, 0, '#b23a30'], [.03, .0, '#fff3e0'], [.24, .06, '#1f5f86'], [.28, .06, '#fff3e0']];
  for (let i = 0; i + 1 < L.length; i++) { const a = cote(L[i][0], L[i][1]), b = cote(L[i + 1][0], L[i + 1][1]), T3 = []; for (let j = 0; j < n; j++) { const q = (j + 1) % n; T3.push(...a[j], ...a[q], ...b[j], ...b[j], ...a[q], ...b[q]); } k.add('lisse', geo(T3), L[i + 1][2]); } const H = cote(.25, .05), D = []; for (let j = 1; j + 1 < n; j++) D.push(...H[0], ...H[j], ...H[j + 1]); k.add('lisse', geo(D), '#c46a4a');
  const CO = ['#e8503a', '#ffc53a', '#2f9fb0', '#f3ead9', '#5fa84a', '#e58f4a']; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) for (let h = 0; h < (i === 4 ? 1 : i % 2 ? 2 : 3); h++) k.boite('lisse', CO[(i * 2 + j * 3 + h) % 6], .225, .115, .13, -.38 + i * .24, .26 + h * .118, (j - 1) * .137);
  k.boite('lisse', T.chaux, .26, .42, .4, -.72, .26, 0); k.boite('lisse', '#1f4f72', .02, .07, .36, -.585, .56, 0); k.boite('lisse', T.chaux, .18, .06, .52, -.7, .66, 0); k.cyl('lisse', '#e8503a', .05, .055, .2, 9, -.86, .66, 0); perche(k, T.noir, [-.68, .72, 0], [-.68, .95, 0], .01, .006); perche(k, T.chaux, [.82, .28, 0], [.82, .5, 0], .012, .008);
}
