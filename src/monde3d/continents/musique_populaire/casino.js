/* LE CASINO : sous l'enseigne en losange cernée d'ampoules, un chanteur en combinaison blanche à col haut, ceinture d'or, cape courte, pattes d'éléphant
   et banane noire, une main au micro sur pied, l'autre pointée vers le ciel ; déhanché compris. À côté, la machine à sous sur 7-7-7.
   Repère : milieu du podium, le joueur est en +z. */
import { THREE, M, TOUT, une, revG, mat, coul, perche, disque, extrude, adouci, etoile, pied, lisse, PI, TAU, sin, cos, abs, max } from './communs.js';
import { musicien } from './corps.js';
import { tous } from './rock.js';
const BLANC = '#fbf7ee', OR = '#f0b93c', ROUGE = '#d8283c', YE = 2.72, ZE = -.92;
/* Les quatre couleurs des cartes, autour de (0, 0), hautes de 1 */
const coeur = () => adouci([[0, -.5], [-.3, -.2], [-.48, .1], [-.42, .36], [-.22, .46], [0, .28], [.22, .46], [.42, .36], [.48, .1], [.3, -.2]], 3), carreau = () => [[0, -.5], [-.36, 0], [0, .5], [.36, 0]];
const pique = () => [...adouci([[0, .5], [.3, .2], [.48, -.1], [.42, -.32], [.2, -.38], [.06, -.26]], 3).slice(0, -1), [.14, -.5], [-.14, -.5], ...adouci([[-.06, -.26], [-.2, -.38], [-.42, -.32], [-.48, -.1], [-.3, .2], [0, .5]], 3).slice(0, -1)];
const contourE = () => [[-1.25, 0], [-.82, .46], [.82, .46], [1.25, 0], [.82, -.46], [-.82, -.46]];
export function casino(k) {
  /* podium rond à deux marches */
  k.cyl('lisse', '#4a2a6a', 1.02, 1.06, .1, 28, 0, 0, 0); k.cyl('lisse', BLANC, .88, .9, .1, 28, 0, .1, 0); k.cyl('lisse', ROUGE, .8, .8, .02, 28, 0, .2, 0); k.add('lisse', extrude('cas-et', () => etoile(5, .5, .2), .012), OR, { y: .222, rx: -PI / 2 });
  /* enseigne : deux mâts, losange allongé, sept pastilles en haut, étoile filante au sommet */
  for (const v of [-1, 1]) perche(k, BLANC, [v * .62, .05, ZE], [v * .62, YE + .3, ZE], .045, .04, 'metal', 7);
  k.add('lisse', extrude('cas-e1', contourE, .12, .02), ROUGE, { y: YE, z: ZE }); k.add('lisse', extrude('cas-e2', () => contourE().map(([x, y]) => [x * .9, y * .84]), .14), BLANC, { y: YE, z: ZE });
  const S = [[pique, '#1d1a22'], [coeur, ROUGE], [() => [], '#1d1a22'], [carreau, ROUGE]]; S.forEach(([f, c], i) => { const x = -.66 + i * .44; if (i === 2) { for (const [u, v] of [[0, .1], [-.11, -.06], [.11, -.06]]) k.cyl('lisse', c, .1, .1, .03, 12, x + u, YE + v - .015, ZE + .075, { rx: PI / 2 }); k.boite('lisse', c, .06, .2, .03, x, YE - .25, ZE + .075); } else k.add('lisse', extrude('cas-s' + i, f, .03), c, { x, y: YE, z: ZE + .075, sx: .42, sy: .42 }); });
  for (let i = 0; i < 7; i++) { const x = -.84 + i * .28; k.cyl('lisse', BLANC, .125, .125, .05, 14, x, YE + .58 - .025, ZE, { rx: PI / 2 }); k.cyl('lisse', ROUGE, .135, .135, .03, 14, x, YE + .58 - .015, ZE - .01, { rx: PI / 2 }); }
  perche(k, BLANC, [-.62, YE + .3, ZE], [-.92, YE + 1.12, ZE], .03, .02, 'metal', 5); k.add('lisse', extrude('cas-st', () => etoile(8, .34, .13), .06, .01), ROUGE, { x: -.92, y: YE + 1.14, z: ZE }); k.add('lumineux', extrude('cas-st2', () => etoile(8, .2, .08), .08), '#ffe08a', { x: -.92, y: YE + 1.14, z: ZE });
  /* machine à sous : trois 7, levier à boule rouge */
  k.dans(-1.42, 0, .0, .4, 1, () => { k.boite('lisse', ROUGE, .62, .5, .5, 0, 0, 0); k.boite('metal', '#d9dde8', .66, .08, .54, 0, .5, 0); k.boite('lisse', ROUGE, .62, .6, .46, 0, .58, -.02); k.cyl('lisse', OR, .31, .31, .46, 16, 0, 1.18 - .23, -.02, { rx: PI / 2 }); k.boite('lisse', BLANC, .5, .26, .03, 0, .72, .215);
    for (let i = 0; i < 3; i++) { const x = -.16 + i * .16; k.boite('lisse', ROUGE, .1, .03, .012, x, .915, .235); k.boite('lisse', ROUGE, .032, .15, .012, x + .012, .765, .235, 0, 0, -.3); } k.boite('lumineux', '#ffe08a', .4, .07, .02, 0, 1.06, .22); k.boite('metal', '#d9dde8', .4, .05, .16, 0, .5, .3);
    perche(k, '#d9dde8', [.33, .66, 0], [.44, .7, 0], .025, .025, 'metal', 5); perche(k, '#d9dde8', [.44, .7, 0], [.47, 1.08, .06], .02, .02, 'metal', 5); k.boule('lisse', ROUGE, .06, .47, 1.1, .06, { n: 8 }); });
  pied(k, .11, .22, .38, 1.07, { c: '#c9c2d8' });
}
/* Ampoules de l'enseigne et du podium : la lumière court tout autour */
export function vie(k) {
  const P = [], C = contourE(); for (let i = 0; i < 6; i++) { const a = C[i], b = C[(i + 1) % 6], n = i % 3 === 1 ? 7 : 3; for (let j = 0; j < n; j++) P.push([a[0] + (b[0] - a[0]) * j / n, YE + a[1] + (b[1] - a[1]) * j / n, ZE + .075]); } const ne = P.length; for (let i = 0; i < 18; i++) P.push([cos(i / 18 * TAU) * .95, .16, sin(i / 18 * TAU) * .95]);
  const g = new THREE.SphereGeometry(.05, 6, 4).toNonIndexed(); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const o = new THREE.InstancedMesh(g, mat('lumineux'), P.length), m = new THREE.Matrix4(), c = new THREE.Color(), a = coul('#8a5a2a'), b = coul('#ffe9a8').multiplyScalar(1.9);
  P.forEach((p, i) => o.setMatrixAt(i, m.makeTranslation(...p).premultiply(k.M.at(-1)))); o.frustumCulled = false; o.userData.vif = true; o.name = 'ampoules';
  const L = [musicien(k, 0, .22, .02, .12, { s: 1.5, peau: 0, coiffe: 'banane', teinte: '#17131f', haut: BLANC, bas: BLANC, chauss: BLANC, manches: true, col: true, ceinture: OR, pattes: true, bande: OR, chante: true, lunettes: '#b88a2a', grosses: true,
    cou: [.0, .578, -.005], pd: [-.15, .03, .03], pg: [.12, .03, -.03], genoux: [0, 0, 1], md: [-.27, .78, .04], cd: [-1, -.3, -.2], mg: [.08, .6, .21], cg: [1, -.6, .1],
    tient: q => { q.add('tissu', une('cas-cape', () => revG([[.21, .2], [.17, .36], [.115, .56]], 9, { a0: PI * .56, a1: PI * 1.44 })), BLANC); q.add('tissu', une('cas-cape2', () => revG([[.2, .2], [.162, .36], [.11, .555]], 9, { a0: PI * .6, a1: PI * 1.4 })), ROUGE); q.tore('tissu', ROUGE, .05, .016, 0, .565, .01, { rx: PI / 2, n: 10 }); q.boite('lisse', OR, .07, .06, .02, 0, .325, .085); for (const v of [-1, 1]) for (let i = 0; i < 3; i++) q.boule('lisse', OR, .012, v * (.03 + i * .012), .44 + i * .035, .082 - i * .004, { n: 4 }); } },
    { danse: .2, vit: 2.3, saut: .012 })];
  const G = tous(L); G.add(o); const maj = t => { for (let i = 0; i < P.length; i++) { const u = i < ne ? i / ne : (i - ne) / 18, f = max(0, sin(TAU * (u * 3 - t * .7))) ** 3; o.setColorAt(i, c.copy(a).lerp(b, .25 + .75 * f)); } o.instanceColor.needsUpdate = true; }; maj(0);
  return { groupe: G, maj(t) { maj(t); for (const q of L) q.maj(t); } };
}
