/* LE GRAND RESTAURANT (phare de l'île) : rotonde de brique coiffée d'une toque de cuisinier plissée, cuisine ouverte sous un auvent rayé
   en éventail, deux ailes couvertes de tuiles, podium et grand escalier. Repère : centre de la rotonde, y = 0 sur le podium. */
import { C, Kit, rev, surface, socle, toile, barre, tige, baie, jardiniere, feuilles, pot, jarre, lanterne, habitant, tourne, geo, THREE, allege, lisse, mix, max, min, abs, sin, cos, PI, TAU } from './communs.js';
import { LEGUMES as V, FRUITS as F, baguette } from './aliments.js';
export const RP = 5.55, HP = 1, R = 3.25, MUR = 4.7;
const arc = (r, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return [sin(a) * r, cos(a) * r]; });
export function podium(k) {
  const fond = [[6.75, .5], [6.75, -2.9], [-6.75, -2.9], [-6.75, .5]], av = arc(RP, -1.42, 1.42, 26);
  socle(k, 'brique', C.brique, [...av, ...fond], -1.3, -.12); const bord = 1.02; socle(k, 'pierre', C.creme, [...av.map(([x, z]) => [x * bord, z * bord]), [6.88, .55], [6.88, -3], [-6.88, -3], [-6.88, .55]], -.12, 0);
  socle(k, 'pierre', C.creme, [...arc(RP * 1.02, -1.42, 1.42, 26), [6.8, .55], [6.8, .4], [-6.8, .4], [-6.8, .55]], -.98, -.86);
  /* carrelage de la terrasse : damier discret crème et terre cuite */
  for (let i = -8; i <= 8; i++) for (let j = 0; j < 9; j++) { const x = i * .62, z = 1 + j * .62; if ((i + j) % 2 || Math.hypot(x, z) > RP - .45 || Math.hypot(x, z) < R + .2) continue; k.boite('lisse', C.briqueC, .6, .012, .6, x, 0, z); }
  /* escalier */
  for (let i = 0; i < 5; i++) { const w = 3.5 + i * .16; k.boite('pierre', i % 2 ? C.creme : '#e2b880', w, .19, .34, 0, -.19 * (i + 1) - .01, RP - .12 + i * .3); } for (const s of [-1, 1]) { k.boite('brique', C.brique, .42, 1.1, 1.75, s * 2.18, -1.12, RP + .42); k.boite('pierre', C.creme, .54, .1, 1.87, s * 2.18, -.03, RP + .42); }
  /* garde-corps bas le long de la terrasse, bacs de basilic */
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = s * (.5 + i * .17), x = sin(a) * (RP - .2), z = cos(a) * (RP - .2); k.pousse(x, 0, z, a); jardiniere(k, 0, 0, 0, .74, { p: .24, h: .26 }); if (i === 4) k.boite('pierre', C.creme, .24, .5, .24, s * .5, 0, 0); k.tire(); }
}
/* Toque : bandeau plissé fin, puis ballon qui s'évase en grosses fronces, légèrement penché */
export function toque(k, y0) {
  const n = allege() ? 72 : 126, Rb = 2.92, plis = 42, ombre = '#b9a7b4', clair = '#efe7da';
  const mel = q => new THREE.Color(ombre).lerp(new THREE.Color(clair), max(0, min(1, q)));
  k.tore('tissu', '#e2d8ca', Rb + .02, .11, 0, y0 + .06, 0, { rx: PI / 2, n: 48 });
  surface(k, 'tissu', (u, v) => { const a = PI + u * TAU, r = Rb + .16 * v + .045 * cos(a * plis) * lisse(0, .12, v); return [sin(a) * r, y0 + 1.72 * v, cos(a) * r]; }, n, 4, (u, v) => mel(.55 + .45 * cos((PI + u * TAU) * plis) + .12 * v), { ferme: true });
  /* ballon : t = 0 au bandeau, 1 au sommet */
  const P = [[3.05, 1.66], [3.5, 1.86], [4.12, 2.42], [4.4, 3.12], [4.2, 3.82], [3.5, 4.4], [2.35, 4.72], [1.1, 4.78], [0, 4.7]], cv = new THREE.CatmullRomCurve3(P.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'catmullrom', .5);
  const pt = P.length && Array.from({ length: 65 }, (_, i) => cv.getPoint(i / 64)), bal = (u, v) => { const a = PI + u * TAU, p = pt[Math.round(v * 64)], fr = lisse(.0, .1, v) * (1 - lisse(.2, .72, v)), gros = sin(PI * min(1, v * 1.06)) ** .8, o = cos(a * plis / 2 + .6 * sin(a * 3)), g = cos(a * 11 + 1.7 * sin(a * 2 + 1) + 2.2 * v), r = p.x * (1 + .035 * fr * o + .052 * gros * g) + .05 * sin(a * 5 + 1) * gros, y = p.y + .11 * sin(a * 3 + .8) * gros * v + .07 * g * lisse(.45, .8, v) * (1 - lisse(.94, 1, v)); return [sin(a) * r + .5 * v ** 1.6, y0 + y - .16 * sin(a - .4) * lisse(.1, .6, v), cos(a) * r + .18 * v]; };
  surface(k, 'tissu', bal, n, allege() ? 18 : 28, (u, v) => { const a = PI + u * TAU, fr = 1 - lisse(.12, .55, v), o = cos(a * plis / 2 + .6 * sin(a * 3)), g = cos(a * 11 + 1.7 * sin(a * 2 + 1) + 2.2 * v); return mel(.72 + .24 * o * fr + .28 * g * (1 - .4 * v) - .25 * (1 - lisse(0, .08, v))); }, { ferme: true });
}
export function rotonde(k) {
  rev(k, 'pierre', C.creme, [[R + .14, 0], [R + .14, .34], [R + .04, .4]], 40); rev(k, 'brique', C.brique, [[R, .3], [R, MUR]], 40); for (const [y, e, h] of [[3.52, .1, .14], [MUR - .12, .16, .16], [MUR + .04, .26, .14]]) rev(k, 'pierre', C.creme, [[R - .1, y], [R + e, y + .03], [R + e, y + h], [R - .2, y + h + .02]], 40);
  tourne(24, (a, i) => { if (cos(a) < -.3) return; k.pousse(sin(a) * R, 0, cos(a) * R, a); k.boite('pierre', C.creme, .1, .16, .22, 0, MUR - .26, .06); k.tire(); }); // modillons sous la corniche
  /* fenêtres du tambour, au-dessus de l'auvent, et médaillon : cuillère et fourchette croisées */
  for (const a of [-1.22, -.82, -.42, .42, .82, 1.22]) { k.pousse(sin(a) * (R - .02), 3.72, cos(a) * (R - .02), a); baie(k, 0, 0, .5, .74, 0); k.tire(); }
  k.pousse(0, 4.2, R + .1); k.cyl('lisse', C.tomate, .68, .68, .1, 30, 0, 0, 0, { rx: PI / 2 }); k.tore('metal', C.laiton, .68, .05, 0, .05, .06, { n: 36 }); k.pousse(0, .05, .14, 0, 1.12); couvert(k); k.tire().tire();
}
function couvert(k) { // la fourchette croise la cuillère
  k.pousse(0, 0, 0, 0, 1, 0, .7); k.boite('metal', C.creme, .055, .74, .03, 0, -.5, 0); k.boite('metal', C.creme, .19, .08, .03, 0, .2, 0); for (let i = 0; i < 4; i++) k.boite('metal', C.creme, .026, .22, .03, -.082 + i * .055, .26, 0); k.tire();
  k.pousse(0, 0, .03, 0, 1, 0, -.7); k.boite('metal', C.creme, .055, .76, .03, 0, -.5, 0); k.boule('metal', C.creme, .12, 0, .34, 0, { sy: 1.4, sz: .3 }); k.tire();
}
export function auventEventail(k) { // toile rayée tomate et crème, en éventail autour de la rotonde
  const A = 1.32, h1 = 3.5, h0 = 2.98, r0 = R + .02, r1 = 5.05; toile(k, (u, v) => { const a = mix(-A, A, u), r = mix(r0, r1, v); return [sin(a) * r, mix(h1, h0, v) - .1 * sin(PI * v), cos(a) * r]; }, allege() ? 18 : 22, [C.tomate, C.creme], { nv: 3, feston: .24 });
  for (const a of [-A, -.86, -.4, .4, .86, A]) { const x = sin(a) * (r1 - .1), z = cos(a) * (r1 - .1); k.cyl('metal', C.laiton, .045, .055, h0, 8, x, 0, z); k.cyl('metal', C.laiton, .1, .12, .08, 10, x, 0, z); lanterne(k, sin(a) * (r1 + .02), h0 - .5, cos(a) * (r1 + .02) + .02, .95); }
  tige(k, 'metal', C.laiton, arc(r1 - .1, -A, A, 12).map(([x, z]) => [x, h0 - .02, z]), .03, .03, 26, 5);
  /* rail aux casseroles : tailles décroissantes, manche en haut */
  const ra = 4.42, y = 2.72; for (const s of [-1, 1]) { tige(k, 'metal', C.acierF, arc(ra, s * .2, s * 1.1, 6).map(([x, z]) => [x, y, z]), .018, .018, 12, 5); for (let i = 0; i < 8; i++) { const a = s * (.27 + i * .112); k.dans(sin(a) * ra, y, cos(a) * ra, a, 1, () => casserole(k, .17 - .009 * i, i % 3 === 2)); } }
}
function casserole(k, r, poele) { k.boite('metal', C.cuivreF, .03, .34, .02, 0, -.36, 0); k.tore('metal', C.cuivreF, .024, .008, 0, -.01, 0, { n: 8 }); k.pousse(0, -.36 - r * .95, 0, 0, 1, PI / 2); rev(k, 'metal', C.cuivre, poele ? [[0, 0], [r * .85, 0], [r * 1.08, .06], [r * 1.0, .06], [r * .8, .015], [0, .015]] : [[0, 0], [r * .95, 0], [r, r * .95], [r * 1.07, r * .97], [r * .94, r * .94], [r * .9, .02], [0, .02]], 14, 0, -r * .4, 0); k.tire(); }
/* La cuisine : grand fourneau contre le mur, plans de travail en arc, billot, étagères */
export function cuisine(k) {
  const z = R + .34; k.boite('lisse', C.tomate, 3, .86, .72, 0, .06, z); k.boite('metal', C.acierF, 3.06, .07, .78, 0, .9, z); k.boite('lisse', C.noir, 2.9, .08, .6, 0, 0, z); tige(k, 'metal', C.laiton, [[-1.4, .8, z + .46], [1.4, .8, z + .46]], .025, .025, 1, 6);
  for (let i = 0; i < 4; i++) { const x = -1.1 + i * .73; k.boite('metal', C.laiton, .6, .5, .03, x, .2, z + .36); k.boite('lisse', C.tomateF, .54, .44, .03, x, .23, z + .37); k.boite(i % 2 ? 'lumineux' : 'metal', i % 2 ? '#ff8a34' : C.acierF, .36, .16, .02, x, .38, z + .39); for (let j = 0; j < 2; j++) k.cyl('metal', C.laiton, .035, .035, .04, 8, x - .14 + j * .28, .74, z + .37, { rx: PI / 2 }); }
  for (const [x, r, h, c] of [[-1.15, .26, .4, C.cuivre], [-.42, .2, .26, C.acier], [1.15, .28, .46, C.cuivre]]) { rev(k, 'metal', c, [[0, 0], [r, 0], [r, h], [r * 1.07, h + .02], [r * .95, h + .02], [r * .93, h * .86], [0, h * .86]], 18, x, .97, z - .02); k.cyl('lisse', ['#c9502a', '#e7c25a', '#7fa84a'][x < -1 ? 0 : x < 0 ? 1 : 2], r * .92, r * .92, .02, 14, x, .97 + h * .86, z - .02); for (const s of [-1, 1]) k.tore('metal', C.laiton, .06, .014, x + s * (r + .03), .97 + h * .72, z, { ry: PI / 2, n: 10 }); tige(k, 'bois', C.boisC, [[x + .05, .97 + h * .8, z], [x + r * .8, 1.02 + h * 1.7, z + .06]], .016, .02, 1, 5); }
  /* hotte de cuivre */
  k.pousse(0, 2.2, R + .22); k.add('metal', (() => { const g = new THREE.CylinderGeometry(.9, 2.05, .6, 4, 1); g.rotateY(PI / 4); return g; })(), C.cuivre, { y: .3, sz: .3 }); k.boite('metal', C.laiton, 2.94, .08, .5, 0, -.04, .02); k.tire();
  /* plans de travail en arc, de part et d'autre du passage */
  const ra = 4.42; for (const s of [-1, 1]) { const a0 = s > 0 ? .3 : -1.12, a1 = s > 0 ? 1.12 : -.3; rev(k, 'brique', C.briqueC, [[ra + .26, 0], [ra + .26, .78]], 14, 0, 0, 0, { a0, a1 }); rev(k, 'brique', C.briqueC, [[ra - .22, .78], [ra - .22, 0]], 14, 0, 0, 0, { a0, a1 }); rev(k, 'pierre', '#f0e6d2', [[ra - .3, .78], [ra + .36, .78], [ra + .36, .88], [ra - .3, .88], [ra - .3, .78]], 14, 0, 0, 0, { a0: a0 - .015, a1: a1 + .015 }); for (const a of [a0, a1]) { k.pousse(sin(a) * (ra + .02), 0, cos(a) * (ra + .02), a); k.boite('brique', C.briqueC, .06, .78, .48, 0, 0, 0); k.tire(); }
    const pose = (a, dr, f) => k.dans(sin(a) * (ra + dr), .88, cos(a) * (ra + dr), a, 1, f), planche = (l = .5) => { k.boite('bois', C.boisC, l, .035, .3, 0, 0, 0); };
    if (s < 0) { pose(-.46, .06, () => { planche(.62); for (let i = 0; i < 3; i++) V.tomate(k, -.2 + i * .13, .035, .06, .85); for (let i = 0; i < 4; i++) k.cyl('lisse', '#e2503a', .045, .045, .012, 9, .12 + i * .035, .04 + i * .004, -.05, { rz: .3 }); k.boite('metal', C.acier, .2, .012, .05, .1, .038, .1, .3); k.boite('bois', C.boisF, .1, .025, .03, .24, .035, .06, .3); }); pose(-.66, .06, () => { assiette(k, .16); feuilles(k, '#7fc24a', .1, 0, .03, 0, 1, .7); for (let i = 0; i < 4; i++) k.boule('lisse', C.tomate, .024, .06 * cos(i * 1.6), .055, .06 * sin(i * 1.6)); }); pose(-.84, .04, () => { rev(k, 'lisse', '#d8c08a', [[.08, 0], [.19, .13], [.2, .15], [.17, .13], [0, .08]], 16); V.salade(k, 0, .07, 0, .9); }); pose(-1.02, .02, () => { V.poivron(k, -.12, 0, .06, 1.1); V.poivron(k, .04, 0, .08, 1.1, '#e8b52c'); V.aubergine(k, .06, 0, -.1, 1, .3); V.oignon(k, -.14, 0, -.12); }); }
    else { pose(.42, .06, () => { assiette(k, .17); k.dome('metal', C.acier, .16, 0, .02, 0, { n: 16 }); k.boule('metal', C.laiton, .025, 0, .19, 0); }); pose(.6, .06, () => { planche(.56); k.cyl('lisse', '#ecd6a4', .17, .17, .02, 18, 0, .035, 0); tige(k, 'bois', C.bois, [[-.24, .09, .02], [.24, .09, .02]], [.018, .045, .045, .045, .018], 0, 8, 7); }); pose(.8, .06, () => { rev(k, 'metal', C.cuivre, [[.09, 0], [.17, .06], [.19, .17], [.2, .18], [.17, .16], [0, .1]], 16); k.cyl('lisse', '#f3ead0', .16, .16, .01, 14, 0, .12, 0); tige(k, 'metal', C.acier, [[0, .13, 0], [.16, .32, .02]], .03, .012, 3, 5); for (const x of [-.27, -.33]) k.boule('lisse', '#e8c9a0', .034, x, .03, .05 + x * .1, { sy: 1.25 }); }); pose(1.0, .04, () => { for (let i = 0; i < 3; i++) baguette(k, 0, .01 + .05 * (i === 2), (i % 3 - 1) * .1 * (i < 2 ? 1 : 0) + (i === 2 ? .05 : 0), .5, { a: .12 }); }); } }
  /* étagères du mur : bocaux et piles d'assiettes */
  for (const s of [-1, 1]) for (const q of [0, 1]) { const y = 1.45 + q * .5; rev(k, 'bois', C.bois, [[R, y], [R + .26, y], [R + .26, y + .04], [R, y + .04]], 5, 0, 0, 0, { a0: s > 0 ? .62 : -1.12, a1: s > 0 ? 1.12 : -.62 }); for (let i = 0; i < 6; i++) { const a = s * (.67 + i * .08), x = sin(a) * (R + .13), z2 = cos(a) * (R + .13), c = ['#d9a23c', '#8f3a26', '#5d8a3a', '#efe0c2', '#c8501e', '#6b4128'][(i + q * 2) % 6]; if ((i + q) % 4 === 3) for (let j = 0; j < 4; j++) k.cyl('lisse', C.creme, .1, .07, .025, 12, x, y + .04 + j * .028, z2); else { k.cyl('lisse', c, .075, .075, .2, 9, x, y + .04, z2); k.cyl('bois', C.boisC, .06, .06, .04, 8, x, y + .24, z2); } } }
}
export function assiette(k, r = .16, c = '#ede4d4') { rev(k, 'lisse', c, [[0, 0], [r * .6, 0], [r, .025], [r * .97, .033], [r * .62, .012], [0, .012]], 18); }
/* La brigade : cheffe au passe, commis au billot, pâtissier, plongeur ; clients au comptoir */
export function brigade(k) {
  const au = (a, r, o, ry = a) => habitant(k, sin(a) * r, 0, cos(a) * r, ry, { haut: C.blanc, bas: '#4a4a58', chapeau: 'toque', tablier: C.creme, foulard: C.tomate, ...o });
  au(-.46, 3.9, { p: 1, ch: 0, mains: [[-.1, .42, .22], [.13, .4, .24]], penche: .15 }); au(-.84, 3.92, { p: 3, ch: 5, coif: 'long', mains: [[-.13, .42, .2], [.1, .44, .2]], tablier: C.basilic }); au(.6, 3.9, { p: 2, ch: 3, mains: [[-.17, .39, .2], [.17, .39, .2]], penche: .2 }); au(.8 + .14, 3.9, { p: 0, ch: 2, coif: 'long', mains: [[-.05, .46, .2], [.12, .5, .18]], tablier: C.safran });
  habitant(k, .95, 0, R + 1.02, PI - .15, { haut: C.blanc, bas: '#4a4a58', chapeau: 'toque', tablier: C.creme, p: 4, mains: [[-.12, .56, .22], [.14, .72, .2]] });
}
/* Une aile : bloc de brique à chaînages crème, baie cintrée, toit de tuiles en pavillon */
export function aile(k, s) {
  k.pousse(s * 5.2, 0, -1.25); k.boite('brique', C.briqueC, 2.7, 2.75, 2.9, 0, 0, 0); k.boite('pierre', C.creme, 2.84, .3, 3.04, 0, 0, 0); k.boite('pierre', C.creme, 2.94, .16, 3.14, 0, 2.7, 0); for (const x of [-1, 1]) for (let i = 0; i < 6; i++) k.boite('pierre', C.creme, i % 2 ? .22 : .34, .36, .07, x * (1.35 - (i % 2 ? .09 : .15)), .36 + i * .385, 1.46);
  k.add('tuile', (() => { const g = new THREE.CylinderGeometry(.12, 2.42, 1.45, 4, 1); g.rotateY(PI / 4); const q = g.toNonIndexed(); q.computeVertexNormals(); return q; })(), C.terre, { y: 3.58, sz: 1.06 }); k.boite('pierre', C.creme, .34, .2, .34, 0, 4.22, 0); k.boule('metal', C.laiton, .15, 0, 4.55, 0); k.cone('metal', C.laiton, .05, .3, 8, 0, 4.66, 0);
  if (s < 0) { baie(k, 0, 0, .95, 1.75, 1.45, { plein: C.basilicF }); k.boite('pierre', C.creme, 1.4, .08, .4, 0, 0, 1.6); k.boule('metal', C.laiton, .045, .3, .85, 1.56); for (const x of [-.86, .86]) { pot(k, x, 0, 1.75, 1.3); feuilles(k, '#4f9f3c', .3, x, .3, 1.75, x, 1.4); feuilles(k, '#79b548', .22, x, .45, 1.75, x + 2, 1.4); } } else { baie(k, 0, .75, 1.25, 1.55, 1.45, { fleurs: true, volet: C.basilicF }); jarre(k, -.95, 0, 1.75, .9); jarre(k, .98, 0, 1.72, .72, C.briqueC); }
  k.pousse(s * 1.36, 1, 0, s * PI / 2); baie(k, 0, 0, .7, 1.2, 0); k.tire();
  if (s > 0) { k.boite('brique', C.brique, .55, 2.5, .55, .75, 2.6, -.8); k.boite('pierre', C.creme, .7, .12, .7, .75, 5.05, -.8); for (const x of [-.13, .13]) k.cyl('lisse', C.terre, .09, .1, .28, 9, .75 + x, 5.15, -.8); } k.tire();
}
export const CHEMINEE = [5.95, 5.5, -2.05], VAPEURS = [[-1.15, 1.5, R + .3], [1.15, 1.55, R + .3]];
/* La crêpe qui saute : elle part de la poêle avec un demi-tour et retombe selon une vraie parabole */
export function crepe() {
  const g = new THREE.Group(), k = new Kit(301).fondre({ lisse: 'tissu', bois: 'tissu' }); habitant(k, 0, 0, 0, 0, { haut: C.blanc, bas: '#4a4a58', chapeau: 'toque', tablier: C.tomate, foulard: C.basilic, p: 5, ch: 3, mains: [[-.13, .36, .16], [.04, .42, .24]] }); g.add(k.groupe());
  const q = new Kit(302), pl = new Kit(303); rev(q, 'metal', C.noir, [[0, 0], [.17, 0], [.22, .05], [.2, .05], [.16, .012], [0, .012]], 18); barre(q, 'metal', C.acierF, [0, .03, -.2], [0, .06, -.5], .035, .02); const P = q.groupe(); P.position.set(.05, .56, .78); g.add(P);
  rev(pl, 'tissu', '#e6b765', [[0, 0], [.165, .004], [.17, .012], [.1, .018], [0, .018]], 18); tourne(7, (a, i) => pl.boule('tissu', '#b9742e', .02 + .006 * (i % 3), sin(a) * .1, .016, cos(a) * .1, { sy: .2 })); const c = pl.groupe(); g.add(c);
  return { groupe: g, maj(t) { const T = 2.6, v = .95, q = (t % T) / T, s = q < v * .42 ? q / (v * .42) : 1, vol = s < 1; const h = vol ? 4 * .95 * s * (1 - s) : 0; c.position.set(.05, .585 + h, .78); c.rotation.x = vol ? -PI * 2 * s : 0; const e = vol ? max(0, 1 - s * 7) + max(0, (s - .9) * 6) : 0; P.position.y = .56 + .07 * e; P.rotation.x = -.18 * e; } };
}
