/* LE GRAND GLOBE ET SA ROSE DES VENTS. Axe penché de 23,4° dans le plan du méridien de laiton, qui fait face au joueur ; le globe tourne d'ouest en est (dans le sens inverse des aiguilles d'une montre, vu du pôle Nord).
   Cercles : équateur rouge, tropiques à 23,4° en or, cercles polaires à 66,6° en blanc. Au sol, la rose des vents : le nord est vers le fond de l'île. */
import { THREE, Kit, T, geo, coul, mix, lisse, fbm, allege, rev, tourne, perche, barre, humain, motif, geoC, TAU, PI, sin, cos, abs, atan2, une } from './communs.js';
import { mat } from '../../socle/index.js';
import { nombre } from '../jeux_de_societe/communs.js';
import { terre, milieu } from './monde.js';
export const R = 1.95, YG = 3.42, AXE = 23.4 * PI / 180;
const rad = PI / 180, lonlat = (x, y, z) => { const l = Math.hypot(x, y, z); return [atan2(x, z) / rad, Math.asin(y / l) / rad]; };
/* Sphère peinte : mer en émail, terres en léger relief, côtes nettes (triangles coupés le long du rivage) */
function sphere(k) {
  const g = new THREE.SphereGeometry(1, allege() ? 72 : 132, allege() ? 40 : 74), p = g.attributes.position, n = p.count, F = new Float32Array(n), C = [], c = new THREE.Color(), a = coul('#1d8fc0'), b = coul('#0f5c9c'), cl = coul('#35b9cf'); for (let i = 0; i < n; i++) { const [lo, la] = lonlat(p.getX(i), p.getY(i), p.getZ(i)), d = F[i] = terre(lo, la), r = R * (1 + .022 * lisse(0, 5, d)); p.setXYZ(i, p.getX(i) * r, p.getY(i) * r, p.getZ(i) * r); c.copy(cl).lerp(a, lisse(0, -4, d)).lerp(b, .8 * lisse(-2.5, -10.5, d)); C.push(c.r, c.g, c.b); }
  g.computeVertexNormals(); const N = g.attributes.normal, w = (allege() ? 72 : 132) + 1; for (let j = 0; j < p.count / w; j++) { const i = j * w, e = i + w - 1, x = N.getX(i) + N.getX(e), y = N.getY(i) + N.getY(e), z = N.getZ(i) + N.getZ(e), l = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / l, y / l, z / l); N.setXYZ(e, x / l, y / l, z / l); }
  const G = geoC(Array.from(p.array), Array.from(N.array), C, Array.from(g.index.array)), v = coul('#5fae52'), f = coul('#2f8a4a'), s = coul('#eeb766'), s2 = coul('#d98f4c'), gl = coul('#ffffff'); let q = 0;
  const M = motif(G, () => F[q++], (x, y, z) => { const [lo, la] = lonlat(x, y, z), [d, h] = milieu(lo, la), u = fbm(lo * .09 + 20, la * .13 + 9, 3); c.copy(v).lerp(f, lisse(24, 6, abs(la)) * .8 + .5 * lisse(.5, .7, u)); c.lerp(coul('#a9b87a'), .5 * lisse(48, 62, abs(la))); c.lerp(u > .5 ? s2 : s, lisse(.1, .6, d)); return c.lerp(gl, h).clone(); }).toNonIndexed(), A = M.attributes.color; q = 0; k.peindre('lisse', M, (x, y, z, ny, i) => c.setRGB(A.getX(i), A.getY(i), A.getZ(i)));
}
const cercle = (k, la, r, c, m = 'lisse', n = 80) => k.tore(m, c, (R + .02) * cos(la * rad), r, 0, (R + .02) * sin(la * rad), 0, { rx: PI / 2, n });
export function sphereEtMeridiens(parent) {
  const g = new THREE.Group(), t0 = new THREE.Group(), k = new Kit(21); k.varie = 0; sphere(k); for (let i = 0; i < 6; i++) k.tore('metal', '#f0c878', R + .018, .0085, 0, 0, 0, { ry: i * PI / 6, n: 72 });
  cercle(k, 0, .026, '#ff3b2e'); for (const s of [1, -1]) { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = (R + .022) * cos(AXE); k.tore('lisse', '#ffd23f', r, .02, 0, s * (R + .022) * sin(AXE), 0, { rx: PI / 2, rz: a, arc: TAU / 24 * .62, n: 6 }); } cercle(k, s * 66.6, .012, '#ffffff', 'lisse', 40); }
  for (const s of [1, -1]) k.cyl('metal', T.laiton, .045, .045, .34, 10, 0, s > 0 ? R - .02 : -R - .32, 0); t0.add(k.groupe()); g.add(t0); g.rotation.z = -AXE; parent.add(g); g.userData.vif = true; return t => { t0.rotation.y = t * TAU / 48 - .75; };
}
/* Le méridien gradué (tous les 10°), l'horizon et ses quatre colonnes */
export function monture(k) {
  const m = R + .3; k.dans(0, YG, 0, 0, 1, () => {
    k.pousse(0, 0, 0, 0, 1, 0, -AXE); for (const [r, e, c] of [[m, .05, T.laiton], [m + .1, .032, T.laitonF], [m - .1, .03, T.laitonF]]) k.tore('metal', c, r, e, 0, 0, 0, { n: 96 }); k.add('metal', une('mer-anneau', () => { const s = new THREE.Shape(); s.absarc(0, 0, m + .1, 0, TAU); const h = new THREE.Path(); h.absarc(0, 0, m - .1, 0, TAU, true); s.holes.push(h); return new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false, curveSegments: allege() ? 40 : 72 }).translate(0, 0, -.025); }), '#f0c060');
    for (let d = 0; d < 360; d += 10) { const a = d * rad, l = d % 30 ? .05 : .085; barre(k, 'lisse', T.boisF, [cos(a) * (m + .08), sin(a) * (m + .08), .034], [cos(a) * (m + .08 - l), sin(a) * (m + .08 - l), .034], .014); } for (const s of [1, -1]) k.boule('metal', T.laiton, .11, 0, s * (m + .02), 0, { n: 12 });
    for (const [d, c] of [[0, '#ff3b2e'], [23.4, '#ffd23f'], [-23.4, '#ffd23f'], [66.6, '#ffffff'], [-66.6, '#ffffff']]) for (const s of [1, -1]) { const a = d * rad; k.boule('lisse', c, .042, s * cos(a) * m, sin(a) * m, .04, { n: 8 }); } k.tire();
    rev(k, 'bois', T.bois, [[m + .13, -.1], [m + .4, -.1], [m + .44, -.05], [m + .4, 0], [m + .13, 0], [m + .13, -.1]], 64); rev(k, 'metal', T.laiton, [[m + .38, .004], [m + .3, .012]], 64); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, l = i % 9 ? .05 : .1; barre(k, 'lisse', T.boisF, [cos(a) * (m + .28), .006, sin(a) * (m + .28)], [cos(a) * (m + .28 - l), .006, sin(a) * (m + .28 - l)], .012); }
  });
  for (const a of [PI * .25, PI * .75, PI * 1.25, PI * 1.75]) { const x = cos(a) * (m + .26), z = sin(a) * (m + .26); rev(k, 'bois', T.bois, [[.24, .34], [.24, .42], [.13, .52], [.1, .7], [.17, 1.05], [.19, 1.25], [.11, 1.6], [.085, 2.5], [.13, 2.95], [.2, 3.1], [.2, YG - .1]], 14, x, 0, z); k.boule('metal', T.laiton, .1, x, .44, z, { n: 9, sy: .7 }); }
  rev(k, 'metal', T.laiton, [[.62, .34], [.62, .42], [.3, .55], [.16, .8], [.13, .98], [.24, 1.08], [.2, 1.16]], 22); k.tore('metal', T.laiton, .3, .05, 0, 1.16, 0, { rx: PI / 2, n: 20 });
}
/* Estrade ronde et rose des vents à trente-deux rumbs ; le nord porte une fleur de lys, comme sur les cartes marines */
export function rose(k) {
  rev(k, 'pierre', T.pierre, [[3.28, -.3], [3.28, .06], [3.2, .1]], 60); rev(k, 'lisse', '#f6e2c0', [[3.2, .1], [0, .101]], 60); const e = .008, dard = (a, l, w, y, c1, c2, r0 = 0) => { const X = u => [sin(a) * u, -cos(a) * u], N = [cos(a), sin(a)], P = q => { const [x, z] = X(q[0]); return [x + N[0] * q[1], y, z + N[1] * q[1]]; }, O = P([r0, 0]), S = P([l, 0]), G = P([r0 + (l - r0) * .22, -w]), D = P([r0 + (l - r0) * .22, w]); for (const [L, c] of [[[O, S, G], c1], [[O, S, D], c2]]) { const [p, q, r] = L, u = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]); k.add('lisse', geo((u > 0 ? [p, q, r] : [p, r, q]).flat()), c); } };
  rev(k, 'lisse', '#2a6f8e', [[3.1, .1 + e], [2.98, .1 + e]], 60); rev(k, 'lisse', T.corail, [[2.42, .1 + e], [2.36, .1 + e]], 60);
  for (let i = 0; i < 16; i++) dard((i + .5) * PI / 8, 2.9, .09, .1 + e, '#8cc7c4', '#4e9fb0', 1.6); for (let i = 0; i < 8; i++) dard((i + .5) * PI / 4, 2.92, .17, .104 + e, '#f2a75c', '#c9703f', 1.4); for (let i = 0; i < 4; i++) dard((i + .5) * PI / 2, 2.96, .27, .108 + e, '#38b8ae', '#1c7f8c', .8); for (let i = 0; i < 4; i++) dard(i * PI / 2, 3.08, .36, .112 + e, i ? '#e2604a' : '#e8412f', i ? '#8f2f34' : '#8f1f2a', .6);
  k.dans(0, .125, -3.05, 0, .55, () => { for (const s of [1, -1]) k.plaque('lisse', '#e8412f', [[0, -.1], [s * .16, .02], [s * .34, .22], [s * .3, .38], [s * .16, .32], [s * .07, .12]].map(p => p), .02, 0, 0, 0, { rx: -PI / 2 }); k.plaque('lisse', '#e8412f', [[0, -.16], [.12, .2], [0, .62], [-.12, .2]], .02, 0, 0, 0, { rx: -PI / 2 }); });
  rev(k, 'pierre', T.pierre2, [[1.72, .1], [1.72, .22], [1.6, .24], [1.6, .32], [1.48, .34], [0, .345]], 44);
  humain(k, -1.9, .1, 2.15, 2.5, { p: 1, ch: 2, c: T.corail, g: 'montre', sac: T.turq }); humain(k, -1.35, .1, 2.45, 2.9, { p: 4, ch: 1, enfant: true, c: '#ffd23f', d: 'leve' }); humain(k, 2.05, .1, 2.05, -2.6, { p: 3, ch: 3, robe: true, c: '#2f8a8f', c2: T.sable2, d: 'carte', g: 'carte', tient: 'carte' });
}
