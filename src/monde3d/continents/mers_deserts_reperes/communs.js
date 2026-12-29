/* Outils communs de l'île : modelage, bêtes sculptées, dalles, palmiers, personnages. Rien n'est gardé ici d'une fabrication à l'autre (voir une et garde). */
import { THREE, coul, hasard, mix, lisse, une, geo, perche, gens, tronc, PI, TAU, sin, cos, hypot, atan2, max, min } from '../villes_monuments/communs.js';
import { respire } from '../../socle/respire.js';
export * from '../villes_monuments/communs.js';
export { sculpter, ell, seg3, chaine, boule as globe3, libre, D, garde, poser, tuyau, voile, oeil, auSol, motif, finir, fondu, geo as geoC, nappe as nappeC, contour as lissee } from '../animaux/sculpt.js';
export const T = { // la palette de l'île
  sable: '#e9b07a', sable2: '#f3cf9e', rose: '#d98a6a', ocre: '#c8703f', gres: '#c9704a', gres2: '#e39a68', creme: '#f3d3a2', brun: '#7b4a32', nuit: '#2b2b45',
  turq: '#27cfc4', lagon: '#6ff0dc', mer: '#1496b8', profond: '#0b4f8c', nuitM: '#071a45', corail: '#ff6f5e', corail2: '#ff9d6b', ecume: '#f4fffb', sel: '#fff6ec',
  laiton: '#e0a63f', laitonF: '#a8722b', bois: '#8a5b3a', boisC: '#b98a5a', boisF: '#5a3a28', pierre: '#d9b48c', pierre2: '#b98f6d', chaux: '#fbf1df', rouge: '#d8412f', vert: '#4f9a4a', palme: '#4f9440', acier: '#5d6f86', noir: '#2a2733'
};
/* Une ligne de dalles irrégulières posées sur le sol */
export function dalles(k, H, pts, { pas = .62, l = .95, c = T.pierre, graine = 1 } = {}) {
  const r = hasard(graine * 13 + 5), cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1]))), n = Math.round(cu.getLength() / pas), g = q => une('dalle' + q, () => { const a = hasard(q + 3), P = [], m = 7, R = Array.from({ length: m }, (_, i) => { const t = i / m * TAU + a(-.2, .2), d = a(.82, 1.05); return [cos(t) * d, sin(t) * d]; }); for (let i = 0; i < m; i++) { const [x, z] = R[i], [X, Z] = R[(i + 1) % m]; P.push(0, .07, 0, X * .9, .06, Z * .9, x * .9, .06, z * .9, x * .9, .06, z * .9, X * .9, .06, Z * .9, X, -.1, Z, x * .9, .06, z * .9, X, -.1, Z, x, -.1, z); } return geo(P); });
  for (let i = 0; i <= n; i++) { const p = cu.getPointAt(i / n), t = cu.getTangentAt(i / n), m = i % 2; for (const s of m ? [-.27, .27] : [0]) { const x = p.x - t.z * s * l + r(-.05, .05), z = p.z + t.x * s * l + r(-.05, .05); k.add('roche', g(r() * 5 | 0), coul(c).clone().multiplyScalar(r(.9, 1.16)), { x, y: H(x, z), z, ry: r(0, 6), sx: l * (m ? .27 : .36), sz: l * (m ? .3 : .32), sy: 1 }); } }
}
/* Palmier dattier : stipe à cicatrices, couronne de palmes pennées qui retombent, régimes de dattes. h = hauteur du stipe */
const palmeG = q => une('palme' + q, () => { // une palme le long de +x : nervure arquée et folioles pliées en V
  const P = [], N = 13, L = 1, at = t => [L * (t - .16 * t * t), .34 * sin(t * 2.5) - .52 * t * t, 0]; for (let i = 1; i <= N; i++) { const t = i / N, a = at(t), l = .34 * sin(PI * min(1, .16 + t * .84)) ** .7 + .04, e = .045; for (const s of [1, -1]) { const b = [a[0] + l * .55, a[1] - l * (.25 + .12 * ((i * 7 + q) % 3)), s * l], c = [a[0] + e, a[1] + .012, 0], d = [a[0] - e, a[1] + .012, 0]; s > 0 ? P.push(...d, ...b, ...c) : P.push(...d, ...c, ...b); } }
  for (let i = 0; i < 6; i++) { const a = at(i / 6), b = at((i + 1) / 6), w = .018 * (1.2 - i / 6); P.push(a[0], a[1], -w, a[0], a[1], w, b[0], b[1], w * .8, a[0], a[1], -w, b[0], b[1], w * .8, b[0], b[1], -w * .8); } return geo(P);
});
export function palmier(k, x, y, z, h = 2, { penche = .2, a = 0, s = 1, dattes = true, coco = false, n = 13, c = T.palme } = {}) {
  const X = cos(a) * penche * h, Z = sin(a) * penche * h, r = hasard(x * 31 + z * 17 | 0 || 3), m = Math.max(5, Math.round(h * (coco ? 4.5 : 5.5)));
  for (let i = 0; i < m; i++) { const t = i / m, q = (.115 - .042 * t + (i ? 0 : .03)) * s, u = (i + .5) / m; k.cyl('lisse', coul(coco ? '#a58c70' : '#94704c').clone().multiplyScalar(i % 2 ? .86 : 1), q * (coco ? 1.04 : 1.2), q * .94, h / m * 1.06, 8, x + X * t * t, y + h * t - (i ? 0 : .1), z + Z * t * t, { rz: -X * 2 * u / h, rx: Z * 2 * u / h }); } // stipe : un anneau par ancienne couronne
  const c0 = coul(c); for (let i = 0; i < n; i++) { const v = i < n * .4 ? .75 : i < n * .8 ? .15 : -.45, t = i * 2.4 + a; k.add('feuille', palmeG(i % 3), c0.clone().offsetHSL(r(-.02, .02), 0, r(-.05, .06) + (v > .5 ? .05 : 0)), { x: x + X, y: y + h, z: z + Z, ry: t, rz: v * .8 + r(-.1, .1), sx: 1.05 * s * r(.9, 1.1), sy: s, sz: s }); }
  if (dattes) for (let i = 0; i < 3; i++) { const t = i * 2.1 + a, u = x + X + cos(t) * .15 * s, w = z + Z + sin(t) * .15 * s; for (let j = 0; j < 5; j++) k.boule('lisse', coco ? '#8a6238' : '#c4702a', (coco ? .06 : .045) * s, u + cos(j * 2.4) * .04 * s, y + h - (.1 + .045 * j) * s, w + sin(j * 2.4) * .04 * s, { n: 5 }); }
}
/* Personnage à l'échelle de l'île (0,8 de haut) ; turban : bande enroulée autour de la tête */
export function humain(k, x, y, z, ry = 0, o = {}) {
  const s = (o.s ?? 1) * (o.enfant ? .74 : 1); gens(k, x, y, z, ry, { ...o, s: o.s ?? 1 }); k.dans(x, y, z, ry, s, () => { const d = o.assis ? -.18 : 0; if (o.turban) { k.tore('tissu', o.turban, .088, .034, 0, .745 + d, -.01, { rx: PI / 2 - .16, n: 10 }); k.boule('tissu', o.turban, .085, 0, .765 + d, -.015, { n: 7, sy: .7 }); if (o.voile) k.boite('tissu', o.turban, .15, .2, .05, 0, .5 + d, -.09); } if (o.bonnet) { k.dome('tissu', o.bonnet, .108, 0, .715 + d, -.01, { n: 9, sy: 1.05 }); k.tore('tissu', o.bord || '#7a5238', .1, .022, 0, .73 + d, -.01, { rx: PI / 2 - .1, n: 9 }); } if (o.large) { k.cyl('chaume', '#e8c879', .19, .195, .014, 12, 0, .755 + d, 0); k.cyl('chaume', '#e8c879', .075, .1, .08, 9, 0, .765 + d, 0); } });
}
/* Corde ou câble qui pend entre deux points */
export const corde = (k, a, b, creux = .1, c = '#e8d3a8', r = .012, m = 'lisse') => k.tube(m, c, [0, .25, .5, .75, 1].map(t => [mix(a[0], b[0], t), mix(a[1], b[1], t) - creux * 4 * t * (1 - t), mix(a[2], b[2], t)]), r, 8, 4);
/* Groupe à part, animé : f remplit un Kit neuf ; tout devient un maillage par matière */
export { perche, mix, lisse, hypot, atan2, max, min };
/* Tout un Kit dans une seule matière (une bête, un bateau : un seul appel de dessin) ; ce qui brille et ce qui est transparent reste à part */
export function unir(k, m = 'lisse') { const t = k.lots[m] ||= { p: [], n: [], c: [] }; for (const [n, l] of Object.entries(k.lots)) if (n !== m && n !== 'verre' && n !== 'lumineux') { for (const q of ['p', 'n', 'c']) for (const v of l[q]) t[q].push(v); delete k.lots[n]; } return k; }
/* Verse quelques matières d'un Kit dans un autre, déplacées de (x, y, z) */
export async function verser(k, o, x, y, z, noms) { await respire(); for (const n of noms) { await respire(); const l = o.lots[n]; delete o.lots[n]; if (!l) continue; const t = k.lots[n] ||= { p: [], n: [], c: [] }; for (let i = 0; i < l.p.length; i += 3) t.p.push(l.p[i] + x, l.p[i + 1] + y, l.p[i + 2] + z); for (const q of ['n', 'c']) for (const v of l[q]) t[q].push(v); } return k; }
