/* LE GRAND PLANÉTAIRE : système solaire mécanique en laiton, planètes sur bras tournants. */
import { THREE } from '../../socle/index.js';
import { Kit, C, tore, vif, anneau, surMur, tourne, etoilePts, planete, terre, marches } from './communs.js';
const PI = Math.PI, HY = 2.05; // hauteur du plan des orbites
/* Les huit planètes, dans l'ordre. Jupiter et Saturne sont portées haut : elles passent au-dessus de leurs voisines sans les toucher.
   nom, rayon d'orbite, hauteur du bras, hauteur du centre de la planète (toutes deux par rapport à HY), vitesse, départ, dessin */
const PLAN = [
  ['Mercure', .78, -.5, -.27, .62, 4.2, k => k.boule('lisse', '#b9a797', .085, 0, 0, 0, { n: 14 })],
  ['Vénus', .99, -.56, -.28, .46, 2.5, k => planete(k, 'lisse', .125, [['#f1d9a0', .3], ['#e6bd78', .55], ['#f3dfae', .8], ['#dcae6c', 1]])],
  ['Terre', 1.35, -.64, -.33, .36, 5.2, k => { terre(k, .15, 0, 0, 0, 36, { rz: -.4 }); k.boule('os', '#ece7dc', .04, .2, .05, -.03, { n: 9 }); tore(k, 'metal', C.laiton, .2, .008, 0, 0, 0, { rx: PI / 2 + .25 }); }],
  ['Mars', 1.68, -.72, -.45, .3, 3.9, k => planete(k, 'lisse', .11, [['#fff4ea', .14], ['#d9643a', .5], ['#b84a2a', .68], ['#d9643a', 1]])],
  ['Jupiter', 1.9, -.8, .3, .2, 2.6, k => { planete(k, 'lisse', .32, [['#cda27c', .16], ['#f2e0c2', .3], ['#c07a4c', .4], ['#f6e8cf', .5], ['#d99a63', .6], ['#f0dcbc', .72], ['#b98560', .84], ['#d8b48e', 1]]); k.boule('lisse', '#c4472e', .08, .24, -.09, .185, { n: 10, sy: .55, sz: .6 }); }],
  ['Saturne', 2.62, -.9, .45, .14, 0.35, k => { k.pousse(0, 0, 0, 0, 1, .42, .12); planete(k, 'lisse', .235, [['#cfa766', .2], ['#f3d99c', .38], ['#ddb673', .5], ['#f6e2b0', .66], ['#d3a660', 1]]); for (const [a, b, c] of [[.28, .33, '#f2dba6'], [.336, .365, '#c39a5e'], [.37, .425, '#e9cc92']]) anneau(k, 'lisse', c, a, b, .012, 0, -.006, 0, 44); k.tire(); }],
  ['Uranus', 2.8, -1, -.7, .1, 3.6, k => { planete(k, 'lisse', .135, [['#c4f3ef', .3], ['#8fdfe2', .7], ['#a9e8ea', 1]]); tore(k, 'metal', '#cfe9ee', .16, .006, 0, 0, 0, { ry: .5 }); }],
  ['Neptune', 3.07, -1.1, -.8, .075, 5, k => { planete(k, 'lisse', .135, [['#5f8df0', .22], ['#2f5fd8', .46], ['#4a7cec', .6], ['#2a55c8', 1]]); k.boule('lisse', '#e4efff', .035, .05, .06, .1, { n: 8, sx: 1.7, sy: .35 }); }],
];
export function socleMecanique(k) {
  k.varie = .04; [[2.95, .1], [2.74, .24], [2.53, .38]].forEach(([r, h]) => vif(k, 'pierre', C.pierre, [[r + .06, -.5], [r, h - .04], [r, h], [0, h]], 56)); for (const [r, h] of [[2.95, .1], [2.74, .24], [2.53, .38]]) anneau(k, 'lisse', C.clair, r - .1, r + .03, .035, 0, h - .012, 0, 56);
  k.cyl('lisse', C.nuit, 2.42, 2.42, .02, 56, 0, .385, 0); for (const r of [2.4, 1.98, 1.3]) anneau(k, 'metal', C.laiton, r - .025, r + .025, .02, 0, .4, 0, 56); tourne(24, (a, i) => k.dans(Math.sin(a) * 2.19, .4, Math.cos(a) * 2.19, a, 1, () => k.boite('metal', C.laiton, .03, .015, i % 2 ? .14 : .34))); tourne(12, (a, i) => k.plaque('metal', C.laiton, etoilePts(i % 3 ? .1 : .17, i % 3 ? .04 : .06, i % 3 ? 5 : 8), .02, Math.sin(a) * 1.64, .415, Math.cos(a) * 1.64, { rx: -PI / 2 }), PI / 24);
  // pied central : pierre, rouages, colonne de laiton
  vif(k, 'lisse', C.clair, [[1, 0], [1, .12], [.86, .18], [.72, .22], [.72, .42], [.84, .5], [.84, .56], [0, .56]], 8, 0, .39, 0); vif(k, 'metal', C.laiton, [[.55, 0], [.55, .08], [.34, .14], [.24, .3], [.2, HY - 1.75], [.3, HY - 1.6], [.3, HY - 1.5], [.1, HY - 1.46]], 28, 0, .95, 0);
  for (const [x, z, r, y, n] of [[.42, .38, .3, 1, 14], [-.44, .3, .24, 1.02, 12], [.02, .62, .17, 1.05, 9], [-.2, -.5, .3, 1, 14]]) { k.cyl('metal', C.laitonF, r, r, .06, 24, x, y, z); k.cyl('metal', C.laiton, r * .3, r * .3, .12, 12, x, y, z); tourne(n, a => k.boite('metal', C.laitonF, r * .2, .06, r * .26, x + Math.sin(a) * r * 1.06, y, z + Math.cos(a) * r * 1.06, a)); }
  // cercles d'orbite portés par huit montants
  for (const [, R, dy] of PLAN) { const y = HY + dy - .055; tore(k, 'metal', C.laiton, R, .026, 0, y, 0, { rx: PI / 2, n: 60 }); }
  tourne(6, a => { const s = Math.sin(a), c = Math.cos(a), L = PLAN.map(([, r, dy]) => [r, HY + dy - .055]).reverse(); k.tube('metal', C.laitonF, L.map(([r, y]) => [s * r, y - .05, c * r]), .026, 18, 6); k.tube('metal', C.laiton, [[s * 2.62, .3, c * 2.62], [s * 2.86, .55, c * 2.86], [s * 3.04, HY - 1.17, c * 3.04]], .045, 8, 7); k.boule('metal', C.laiton, .075, s * 2.86, .55, c * 2.86, { n: 8 }); vif(k, 'metal', C.laiton, [[.14, 0], [.14, .04], [.06, .1]], 12, s * 2.62, .23, c * 2.62); }, PI / 6);
  k.dans(0, 0, 2.9, 0, 1, () => marches(k, 1.1, 1.3, .12, .3, 2, { bas: .3 }));
}
export function planetes(groupe) {
  const L = []; const s = new Kit(31); s.eclat = 2.3; s.boule('lumineux', '#ff9f2c', .56, 0, 0, 0, { n: 32 }); s.boule('metal', C.laiton, .545, 0, 0, 0, { n: 28 }); s.pousse(0, 0, 0); tourne(3, a => tore(s, 'metal', C.laiton, .66, .025, 0, 0, 0, { ry: a / 2, n: 40 })); tore(s, 'metal', C.laiton, .68, .04, 0, 0, 0, { rx: PI / 2, n: 44 }); tourne(16, (a, i) => s.add('metal', new THREE.ConeGeometry(.06, i % 2 ? .12 : .2, 4), C.laiton, { x: Math.sin(a) * (i % 2 ? .74 : .78), z: Math.cos(a) * (i % 2 ? .74 : .78), rx: PI / 2, ry: a })); s.tour('metal', C.laiton, [[.05, .6], [.09, .7], [.03, .78], [.002, 1.02]], 10); s.cyl('metal', C.laiton, .1, .16, .5, 16, 0, -1.02, 0); s.tire(); const so = s.groupe(); so.position.y = HY + .1; groupe.add(so); L.push([so, .12, 0]);
  PLAN.forEach(([, R, dy, haut, v, d, dessin], i) => { const k = new Kit(40 + i), y = HY + dy, c = HY + haut; k.varie = .02; k.cyl('metal', C.laitonF, .17 + i * .012, .17 + i * .012, .07, 20, 0, y - .035, 0); k.tube('metal', C.laiton, [[.12, y, 0], [R * .5, y + .02, 0], [R, y, 0]], .028, 8, 7); k.boule('metal', C.laiton, .06, R, y, 0, { n: 10 }); k.cyl('metal', C.laiton, .016, .028, c - y, 8, R, y, 0);
    if (i > 2) { k.boule('metal', C.laitonF, .08 + i * .008, -.42, y, 0, { n: 12 }); k.tube('metal', C.laiton, [[-.1, y, 0], [-.25, y, 0], [-.4, y, 0]], .028, 2, 6); } k.dans(R, c, 0, 0, 1, () => dessin(k)); const g = k.groupe(); groupe.add(g); L.push([g, v * .55, d]); });
  return t => { for (const [g, v, d] of L) g.rotation.y = d + t * v; };
}
