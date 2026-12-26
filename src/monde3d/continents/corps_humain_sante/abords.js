/* Les abords : arche du départ, oriflammes au vent, massifs, arbres, source et petits rochers. */
import { Kit, C, vif, tore, barre, toitCone, croupe, lampadaire, cerisierBlanc, tilleul, buis, THREE, PI, sin, cos } from './communs.js';
import { enrichir, semer, points, modele, hasard, lisse, rocher, fbm } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
import { poser, sculpter, seg3, nappe } from './sculpt.js';
export const COEUR = Array.from({ length: 36 }, (_, i) => { const t = i / 36 * 2 * PI; return [16 * sin(t) ** 3 / 17, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 17]; }).reverse();
/* Arche en travers de la route : deux piles, un arc, un cœur de verre à la clef */
export function arche(k, x, y, z, ry) {
  k.dans(x, y, z, ry, 1, () => { const e = 1.62; for (const s of [-1, 1]) { k.boite('pierre', C.soub, .82, .9, .82, s * e, -.5, 0); k.boite('lisse', C.clair, .88, .08, .88, s * e, .4, 0); k.boite('platre', C.clair, .6, 1.5, .6, s * e, .46, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('lisse', C.pierre, .13, 1.4, .13, s * e + a * .27, .5, b * .27); k.boite('lisse', C.clair, .82, .12, .82, s * e, 1.92, 0); k.boite('lisse', C.corail, .72, .07, .72, s * e, 1.84, 0); for (const f of [-1, 1]) k.plaque('vernis', C.corail, COEUR.map(p => [p[0] * .15, p[1] * .15]), .05, s * e, 1.18, f * .31); croupe(k, .95, .95, .55, s * (e + .12), 2.62, 0); k.boite('platre', C.clair, .66, .6, .66, s * (e + .12), 2.02, 0); }
    const n = 13; for (let i = 0; i < n; i++) { const a = (i + .5) / n * PI; k.boite('platre', i % 2 ? C.clair : C.pierre, .46, 2 * 1.45 * Math.tan(PI / n / 2) + .06, .56, cos(a) * 1.5, 1.98 + sin(a) * .98 - .15, 0, 0, 0, a); }
    k.dans(0, 2.96, 0, 0, 1, () => { k.boite('lisse', C.clair, .74, .16, .62, 0, .06, 0); k.plaque('vernis', '#e2453f', COEUR.map(p => [p[0] * .4, p[1] * .4]), .2, 0, .68, 0, { bord: .05 }); k.plaque('lisse', C.clair, COEUR.map(p => [p[0] * .47, p[1] * .47]), .12, 0, .68, 0, { bord: .02 }); }); });
}
/* Oriflammes : tissus pendus qui ondulent dans la carte graphique */
const M = memoire({});
const matTissu = () => M.t ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }), { cle: 'chs-oriflamme', sommet: '{float w=sin(uT*2.4+position.x*3.+position.y*4.5+position.z*2.);transformed+=normal*w*.045;}', couleur: 'diffuseColor.rgb*=.92+.14*vn3(vLoc*7.);' });
export function oriflamme(k, kt, x, y, z, c, ry = 0) { k.dans(x, y, z, ry, 1, () => { k.tour('lisse', C.clair, [[.16, 0], [.16, .1], [.08, .16], [.06, .26]], 10); k.cyl('metal', C.turqF, .022, .034, 2.1, 7, 0, .2, 0); k.boule('metal', C.or, .06, 0, 2.34, 0, { n: 8 }); barre(k, 'metal', C.or, [-.04, 2.14, 0], [.56, 2.14, 0], .025); }); kt.dans(x, y, z, ry, 1, () => { poser(kt, 'tissu', nappe((u, v) => { const X = .06 + u * .46, bas = v > .8 ? (1 - Math.abs(u - .5) * 2) * (v - .8) * 1.1 : 0; return [X, 2.12 - v * 1.02 - bas * .9 + .12 * (v > .8 ? (v - .8) * 5 : 0), .01]; }, 6, 10, { teinte: () => c })); }); }
export const tissus = k => { const g = k.groupe({ ombre: false }); g.traverse(m => { if (m.isMesh) { m.material = matTissu(); m.receiveShadow = false; } }); return g; };
/* Rideau d'arbres au fond et aux bouts, cerisiers blancs en bosquets choisis */
export function arbres(ile, choisis) {
  const V = [tilleul(0), cerisierBlanc(0), tilleul(1), modele('cypres', 0), cerisierBlanc(1), tilleul(2), tilleul(3), modele('cypres', 1), cerisierBlanc(2)], L = V.map(() => []), r = hasard(4), zone = (x, z) => { const b = ile.dedans(x, z); if (ile.route.dist(x, z) < 1.8) return 0; return z < -5 ? 1 - lisse(.1, .26, b) : z < 0 ? .5 * lisse(17.5, 19.5, Math.abs(x)) : 0; };
  for (const [v, x, z, s] of choisis) if (ile.dedans(x, z) > .02) { L[v].push({ x, z, s, ry: r(0, 6) }); ile.reserver(x, z, .5 * s); }
  points(ile, { n: 34, ecart: 1.35, reserve: true, s: [.8, 1.15], zone, graine: 2 }).forEach((p, i) => L[[0, 3, 2, 1, 5, 6, 7, 4, 0][i % 9]].push(p)); V.forEach((g, i) => semer(ile, g, L[i], { enfonce: .05 }));
  const B = points(ile, { n: 34, ecart: .8, s: [.55, 1], graine: 6, zone: () => .5 }); for (const v of [0, 2]) semer(ile, modele('buisson', v), B.filter((_, i) => i % 2 === v / 2), { enfonce: .04 });
}
export function rochers(k, ile, L) { for (const [x, z, s, y = 0] of L) k.roc('roche', ['#c9b094', '#b79c84', '#d6c0a4'][Math.abs(x * 10 | 0) % 3], s, x, ile.hauteur(x, z) + y, z, Math.abs(x * 7 | 0), { sy: 1 }); }
/* Parterre en forme de cœur : bordure de buis, fleurs corail et blanches */
export function parterre(k, ile, x, z, r) { const y = (a, b) => ile.hauteur(a, b), P = COEUR.map(p => [x + p[0] * r, z - p[1] * r]); for (let i = 0; i < P.length; i++) { const [a, b] = P[i]; k.boule('mousse', i % 2 ? C.haie : C.haie2, .17, a, y(a, b) + .1, b, { n: 7, sy: .9 }); } const h = hasard(5); for (let i = 0; i < 150; i++) { const u = h() * 36, j = u | 0, f = Math.sqrt(h()) * .84, p = COEUR[j], q = COEUR[(j + 1) % 36], w = u - j, a = x + (p[0] + (q[0] - p[0]) * w) * f * r, b = z - (p[1] + (q[1] - p[1]) * w) * f * r, e = f > .62 ? '#fff3ea' : ['#ff5a4c', '#f0453f', '#ff8a74'][i % 3], Y = y(a, b); k.boule('feuille', C.haie2, .07, a, Y + .05, b, { n: 5 }); k.boule('lisse', e, .062, a, Y + .15 + .03 * h(), b, { n: 6, sy: .7 }); } ile.reserver(x, z, r * 1.12); }
