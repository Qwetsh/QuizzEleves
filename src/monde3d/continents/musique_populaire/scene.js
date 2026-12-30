/* LE PHARE : la grande scène. Des ondes en arche s'échappent du plateau, une couronne de barres de spectre rayonne derrière elles.
   Repère : centre du plateau au sol, le public est en +z. Le plancher est à y = SOL. */
import { THREE, Kit, M, TOUT, une, geo, revG, barre, perche, tourne, nappe, extrude, roundBox, enceinte, hautParleur, retour, treillis, projecteur, coneLueur, pied, tabouret, cable, plan, mobile, degrade, mat, coul, mix, lisse, borne, allege, seg, PI, TAU, sin, cos, hypot, atan2, max, min, abs, round } from './communs.js';
import { perso, musicien } from './corps.js';
import { tenue, batterie, baguette, synthe, FUTS, CYMBALES } from './instruments.js';
export const SOL = 1.0, OR = [[0, '#5a35b8'], [.3, '#a24fe0'], [.62, '#ff62a8'], [1, '#ffb066']];
/* Contour du plancher en (x, z) : fond droit, avant bombé, avancée dans le public */
const contour = () => { const P = [[-5.3, -2.7], [5.3, -2.7], [5.3, .6]]; for (let i = 0; i <= 8; i++) { const a = i / 8, x = mix(5.1, .75, a); P.push([x, .9 + 1.45 * Math.sqrt(1 - (x / 5.4) ** 2)]); } for (let i = 0; i <= 8; i++) { const a = i / 8 * PI; P.push([.75 * cos(a), 3.75 + .55 * sin(a)]); } for (let i = 8; i >= 0; i--) { const a = i / 8, x = mix(5.1, .75, a); P.push([-x, .9 + 1.45 * Math.sqrt(1 - (x / 5.4) ** 2)]); } P.push([-5.3, .6]); return P; };
export function plateau(k) {
  const C = contour(), n = C.length; k.add('lisse', extrude('plancher', () => C.map(([x, z]) => [x, -z]), .12), '#8c5a86', { y: SOL - .06, rx: -PI / 2 }); k.add('lisse', extrude('plancher2', () => C.map(([x, z]) => [x * .975, -z * .985]), SOL - .1), M.prune, { y: (SOL - .1) / 2, rx: -PI / 2 });
  for (let x = -5; x < 5.1; x += .5) { const z1 = abs(x) < .72 ? 4.0 : .8 + 1.4 * Math.sqrt(1 - (x / 5.4) ** 2); k.boite('lisse', '#6d4170', .012, .006, z1 + 2.6, x, SOL, (z1 - 2.6) / 2); }
  /* jupe : lames de bois chaud, ourlet lumineux doux */
  for (let i = 2; i < n; i++) { const a = C[i], b = C[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < .05 || i === n - 1) continue; const m = max(1, round(l / .24)), ry = atan2(-(b[1] - a[1]), b[0] - a[0]); for (let j = 0; j < m; j++) { const t = (j + .5) / m; k.boite('bois', (i + j) % 2 ? M.bois : '#a8663a', l / m * .86, SOL - .16, .05, mix(a[0], b[0], t), .02, mix(a[1], b[1], t), ry); } k.boite('lumineux', '#ff9ac8', l + .02, .045, .03, (a[0] + b[0]) / 2, SOL - .1, (a[1] + b[1]) / 2 + .02, ry); }
  /* estrade du batteur, praticable du clavier */
  k.cyl('lisse', '#5a3a78', 1.35, 1.35, .32, 32, 0, SOL, -1.25); k.cyl('lisse', M.rose, 1.37, 1.37, .05, 32, 0, SOL + .24, -1.25); k.boite('lisse', '#5a3a78', 1.7, .18, 1.1, -3.05, SOL, -.55, .35);
  /* escaliers de côté */
  for (const v of [-1, 1]) for (let i = 0; i < 5; i++) k.boite('bois', M.bois, .26, SOL * (5 - i) / 5.5, .9, v * (5.42 + i * .25), 0, -1.6);
}
/* Bande d'arche : demi-ellipse sur deux pieds, dehors ondulé comme un son. rx, ry : bord intérieur */
const bande = (rx, ry, ep, onde, n) => { const I = [], O = [], N = allege() ? 40 : 84; for (let i = 0; i <= N; i++) { const a = PI * i / N, c = cos(a), s = sin(a), q = ep + onde * sin(a * n) * sin(a); I.push([c * rx, s * ry]); O.push([c * (rx + q), s * (ry + q)]); } return { I: [[rx, -SOL], ...I, [-rx, -SOL]], O: [[rx + ep, -SOL], ...O, [-rx - ep, -SOL]] }; };
export const ARCHES = [[4.15, 4.35, .6, .10, 17, 1.25, '#5b35ba', '#8a50e8'], [4.75, 5.0, .62, .12, 15, .55, '#8d44d6', '#e55fcf'], [5.38, 5.7, .64, .14, 13, -.15, '#d050c0', '#ff8f9a']];
export function arche(k) {
  for (const [i, [rx, ry, ep, on, n, z, c1, c2]] of ARCHES.entries()) { const { I, O } = bande(rx, ry, ep, on, n), t = new THREE.Color(), a = coul(c1), b = coul(c2); k.peindre('lisse', extrude('arche' + i, () => [...O, ...I.slice().reverse()], .72, .05, 2), (x, y) => t.copy(a).lerp(b, lisse(-1, ry * 1.05, y)), { y: SOL, z }); const L = O.map(([x, y]) => [x * .992, SOL + y - .05, z + .375]); k.tube('lumineux', ['#c99bff', '#ff9ae0', '#ffc09a'][i], L, .034, allege() ? 60 : 150, 5); }
  /* conque de toile derrière les arches */
  k.varie = 0; const t = new THREE.Color(), g = nappe((u, v) => { const a = PI * u, r = cos(v * PI / 2 * .8), d = sin(v * PI / 2 * .8) * 2.7; return [cos(a) * 5.6 * r, SOL + max(0, sin(a)) * 5.9 * r - (v > 0 ? 0 : 0), -.5 - d]; }, allege() ? 20 : 36, 6, true); k.peindre('lisse', g, (x, y, z) => t.copy(coul(Math.floor((atan2(y - SOL, x) / PI) * 18 + .01) % 2 ? '#c7a2f2' : '#a77be4'))); k.boite('lisse', '#7d52c4', 7.2, 3.7, .2, 0, SOL, -3.1); k.varie = .05;
  /* fond de scène : cadre du mur d'images */
  k.boite('lisse', '#2f2450', 8.0, 3.95, .16, 0, SOL, -2.55); k.boite('lisse', '#4a3580', 7.7, .1, .06, 0, SOL + .1, -2.44); k.boite('lisse', '#4a3580', 7.7, .1, .06, 0, SOL + 3.72, -2.44);
}
/* Son et lumière : deux mâts de treillis, colonnes d'enceintes en J, caissons, rampe de projecteurs */
export function sonorisation(k) {
  for (const v of [-1, 1]) { const x = v * 5.75; treillis(k, [x, 0, 1.75], [x, 5.3, 1.75], .3, '#b79be8', .026); treillis(k, [x, 5.15, 1.75], [x - v * .1, 5.15, 2.75], .22, '#b79be8', .02); k.boite('lisse', M.prune, .9, .12, .9, x, 0, 1.75); let y = 4.62, z = 2.55, r = -.04; for (let i = 0; i < 8; i++) { k.pousse(x, y, z, v * -.12, 1, r); k.boite('lisse', i % 2 ? '#44356e' : '#3d2f64', .95, .36, .46); k.boite('lisse', '#241c3c', .84, .27, .02, 0, .045, .235); for (const u of [-1, 1]) hautParleur(k, .115, u * .27, .18, .24, '#54447e', '#8a7ab4'); k.boite('lisse', M.or, .14, .05, .02, 0, .155, .245); k.tire(); const h = .375; y -= h * cos(r); z -= h * sin(-r) * -1 * .5; r += .062; } for (let i = 0; i < 2; i++) enceinte(k, 1.15, .72, .7, x, i * .73, 3.0, v * -.12, { c: '#3d2f64', hp: [[0, .5, .42]] }); }
  treillis(k, [-4.0, 4.05, 1.95], [4.0, 4.05, 1.95], .26, '#c9a8f5', .022); for (const v of [-1, 1]) perche(k, M.gris, [v * 3.6, 4.05, 1.95], [v * 3.2, 5.3, 1.6], .018, .018, 'metal', 4);
  for (const [x, z] of [[-2.1, 2.05], [2.0, 2.05], [-.42, 4.0], [.42, 4.0], [-3.7, 1.5]]) retour(k, x, SOL, z, x < -1 ? .25 : x > 1 ? -.25 : 0, 1.5);
  for (const [x, c] of [[-1.95, M.corail], [1.95, M.turq]]) { enceinte(k, .8, .75, .45, x, SOL, -1.6, 0, { c: '#4a2f55', bord: c, hp: [[-.24, .36, .2], [.24, .36, .2], [-.24, .7, .13], [.24, .7, .13]] }); k.boite('lisse', c, .8, .2, .4, x, SOL + .76, -1.6); for (let i = 0; i < 5; i++) k.cyl('lisse', M.creme, .02, .024, .03, 7, x - .26 + i * .13, SOL + .86, -1.4, { rx: PI / 2 }); }
  cable(k, '#2b2540', [[-1.7, SOL + .8, -1.38], [-1.7, SOL + .03, -.9], [-2.3, SOL + .02, -.1], [-2.2, SOL + .02, .8], [-2.3, SOL + .5, 1.2]]); cable(k, '#2b2540', [[1.8, SOL + .8, -1.38], [1.7, SOL + .03, -.7], [2.6, SOL + .02, .2], [2.1, SOL + .5, 1.15]]);
}
const LUMS = ['#c58bff', '#ff8ac0', '#ffcf7a', '#8fe6e0', '#8fe6e0', '#ffcf7a', '#ff8ac0', '#c58bff'];
/* Ce qui vit : musiciens, rampe qui balaie lentement, mur de barres, couronne de spectre */
export function vie(k) {
  const G = new THREE.Group(), maj = [], ajoute = m => { G.add(m.groupe); maj.push(m.maj); }, S = 1.5;
  /* chant */
  const c = tenue('electrique', { L: .36, c: '#8c1f24', plaque: '#17131f' }), b = tenue('basse', { L: .44, c: M.turq, angle: 26 });
  /* le chanteur : veste jaune à sangles, pantalon blanc à galon rouge, le poing levé vers le stade, le micro et son demi-pied dans l'autre main */
  ajoute(musicien(k, 0, SOL, 3.3, 0, { s: S * 1.12, peau: 0, coiffe: 'court', teinte: '#17131f', haut: '#ffd21f', bas: '#fbf7ee', bande: '#d8283c', chauss: '#fbf7ee', manches: true, ceinture: '#17131f', chante: true, bassin: [0, .335, .01], cou: [0, .578, -.022], regard: [0, .35, 1], md: [-.17, .86, .0], mg: [.17, .4, .12], cg: [1, -.3, -.5], pd: [-.15, .03, .0], pg: [.13, .03, .06], genoux: [0, 0, 1],
    tient: q => { perche(q, M.argent, [.3, .2, .24], [.1, .52, .08], .011, .011, 'metal', 5); q.boule('lisse', '#3a3454', .028, .09, .545, .07, { n: 7 }); q.boite('lisse', '#fbf7ee', .08, .15, .02, 0, .41, .084); for (let i = 0; i < 3; i++) q.boite('lisse', '#17131f', .2, .014, .02, 0, .37 + i * .055, .09); } }, { danse: .08, vit: 1.7, battre: { d: [3.4, .22] } }));
  ajoute(musicien(k, -2.25, SOL, 1.15, .22, { s: S, peau: 0, coiffe: 'boucles', teinte: '#2a1c18', haut: '#fbf7ee', bas: '#17131f', manches: true, md: c.md, mg: c.mg, pd: [-.12, .03, .02], pg: [.12, .03, .04], tient: c.tient }, { danse: .1, vit: 2.1, ph: 1 }));
  ajoute(musicien(k, 2.2, SOL, 1.05, -.2, { s: S, peau: 2, coiffe: 'crane', barbe: true, chev: 3, haut: '#ff62a8', bas: '#2f3d64', md: b.md, mg: b.mg, pd: [-.11, .03, .03], pg: [.11, .03, 0], tient: b.tient }, { danse: .09, vit: 1.7, ph: 2.2 }));
  k.dans(0, SOL + .32, -1.05, 0, 1.75, () => batterie(k, { c: '#ff5f9e', face: M.or }));
  k.dans(0, SOL + .32, -1.05, 0, 1.75, () => { ajoute(musicien(k, .02, 0, -.36, 0, { s: 1, peau: 4, coiffe: 'queue', chev: 1, haut: '#27b8bd', bas: '#3c4f86', bassin: [0, .33, 0], cou: [0, .57, .03], pd: [-.05, .06, .25], pg: [.33, .05, .24], genoux: [0, 1, .4], md: [-.12, .46, .19], mg: [.15, .44, .2] }, { danse: .03, vit: 3.4, saut: .003, battre: { d: [3.4, .38], g: [1.7, .42, 1.2] }, outil: (q, c) => baguette(q, c === 'd' ? [-.12, .46, .17] : [.15, .44, .18], c === 'd' ? [-.2, .5, .36] : [.23, .43, .33]) })); });
  k.dans(-3.05, SOL + .18, -.55, .35, 1.5, () => { synthe(k, { n: 61, c: M.violet2 }); k.dans(0, .115, -.0, 0, 1, () => { k.boite('lisse', M.nuit, .5, .035, .15, 0, .29, -.0); k.boite('lisse', M.rose, .5, .012, .05, 0, .325, .05); }); });
  k.dans(-3.05, SOL + .18, -.55, .35, 1.5, () => ajoute(musicien(k, 0, 0, -.28, 0, { s: 1, peau: 1, coiffe: 'chignon', chev: 5, haut: '#fbf2e2', robe: '#8d5ae0', lunettes: '#d23a3a', md: [-.15, .4, .2], mg: [.13, .4, .2] }, { danse: .06, vit: 1.7, ph: 3 })));
  /* pieds de micro du guitariste et du clavier */
  pied(k, -2.0, SOL, 1.75, .92, { c: '#6a5f88' }); pied(k, 2.45, SOL, 1.7, .92, { c: '#6a5f88' });
  for (let i = 0; i < 8; i++) { const x = -3.5 + i, a = new THREE.Group(); k.pousse(x, 3.93, 1.95); k.M.at(-1).decompose(a.position, a.quaternion, a.scale); k.tire(); const q = new Kit(5); q.eclat = 1.3; q.fondre({ metal: 'lisse' }); projecteur(q, LUMS[i], 0, 0, 0, 0, 0, 1.15); a.add(q.groupe({ ombre: false }), coneLueur(LUMS[i], .1, .62, 3.0, .3)); a.children[1].position.y = -.2; a.userData.vif = true; a.rotation.order = 'ZXY'; G.add(a); maj.push(t => { a.rotation.x = .42 + .16 * sin(t * .31 + i * .7); a.rotation.z = .3 * sin(t * .23 + i * .9); }); }
  const mur = barres(k), cour = couronne(k); G.add(mur.maille, cour.maille); maj.push(mur.maj, cour.maj);
  return { groupe: G, maj(t) { for (const f of maj) f(t); } };
}
/* Mur d'images : 21 colonnes de 11 pavés ; les hauteurs montent et descendent doucement (période > 6 s) */
const blanc = g => { g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); return g; };
function barres(k) {
  const NC = 21, NL = 11, g = blanc(new THREE.BoxGeometry(.3, .235, .05).toNonIndexed()), o = new THREE.InstancedMesh(g, mat('lumineux'), NC * NL), m = new THREE.Matrix4(), c = new THREE.Color(), vides = coul('#3a2a66'), T = Array.from({ length: NL }, (_, j) => degrade(OR, .15 + .85 * j / (NL - 1)).multiplyScalar(1.25));
  for (let i = 0; i < NC; i++) for (let j = 0; j < NL; j++) { m.makeTranslation((i - (NC - 1) / 2) * .36, SOL + .36 + j * .31, -2.43).premultiply(k.M.at(-1)); o.setMatrixAt(i * NL + j, m); } o.frustumCulled = false; o.name = 'spectre'; o.userData.vif = true;
  const maj = t => { for (let i = 0; i < NC; i++) { const x = (i - 10) / 10, h = NL * (.2 + .55 * (1 - x * x * .7) * (.5 + .28 * sin(t * .55 + i * .62) + .22 * sin(t * .83 - i * 1.17))) + 1; for (let j = 0; j < NL; j++) { c.copy(vides).lerp(T[j], lisse(j, j + 1, h)); o.setColorAt(i * NL + j, c); } } o.instanceColor.needsUpdate = true; }; maj(0); return { maille: o, maj };
}
/* Couronne : barres de spectre dressées sur l'arche, longueur qui respire ; symétrique */
function couronne(k) {
  const N = 47, g = extrude('barreau', () => roundBox(1, 1, .3, 3).map(([x, y]) => [x, y + .5]), .34, .04, 1).clone(); blanc(g); const o = new THREE.InstancedMesh(g, mat('lisse'), N), O = new THREE.Object3D(), c = new THREE.Color(), L = []; for (let i = 0; i < N; i++) { const u = (i + .5) / N, a = PI * mix(.03, .97, u), s = abs(2 * u - 1), nx = cos(a) / 6.15, ny = sin(a) / 6.45, l = hypot(nx, ny); L.push([cos(a) * 6.16, SOL + sin(a) * 6.5, atan2(ny / l, nx / l) - PI / 2, s]); o.setColorAt(i, c.copy(degrade([[0, '#ffd27a'], [.3, '#ff9a6a'], [.62, '#ff62a8'], [1, '#a24fe0']], s))); }
  o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.name = 'couronne'; o.userData.vif = true;
  const maj = t => { L.forEach(([x, y, r, s], i) => { const q = i < N / 2 ? i : N - 1 - i, h = .42 + (1 - s * .62) * (.62 + .42 * sin(q * 1.9) ** 2 + .36 * sin(q * .85 + t * .6) + .24 * sin(q * 2.3 - t * .43)); O.position.set(x, y, -.62); O.rotation.set(0, 0, r); O.scale.set(.27, max(.25, h), 1); O.updateMatrix(); o.setMatrixAt(i, O.matrix.premultiply(k0)); }); o.instanceMatrix.needsUpdate = true; }, k0 = k.M.at(-1).clone(); maj(0); return { maille: o, maj };
}
