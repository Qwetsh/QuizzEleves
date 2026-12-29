/* LES REPÈRES DU CHEMIN : cadran solaire et boussole géante.
   Cadran horizontal pour une latitude de 48° : le style est parallèle à l'axe de la Terre et pointe vers le nord (le fond de l'île) ; angle de la ligne d'heure h : tan θ = sin 48° × tan(15° × (h − 12)).
   Avec le soleil du décor (sud-ouest, 34° de haut), l'ombre vraie tombe vers 14 h 45. */
import { THREE, Kit, T, geo, rev, tourne, perche, barre, humain, feuillage, TAU, PI, sin, cos, atan2, allege, unir } from './communs.js';
import { nombre } from '../jeux_de_societe/communs.js';
const PHI = 48 * PI / 180;
export const ligne = h => atan2(Math.sin((h - 12) * PI / 12) * sin(PHI), Math.cos((h - 12) * PI / 12)); // angle depuis le nord, vers l'est
export function cadran(k) {
  rev(k, 'pierre', T.pierre, [[1.62, -.3], [1.62, .08], [1.52, .12]], 40); rev(k, 'pierre', '#efd3a6', [[1.42, .1], [1.42, .3], [1.34, .34]], 40); rev(k, 'lisse', '#fbf0da', [[1.34, .34], [0, .341]], 40);
  k.pousse(0, .345, .42); for (let h = 6; h <= 18; h++) { const a = ligne(h), d = [sin(a), -cos(a)], e = lim(d, h % 3 ? 1.5 : 1.6); barre(k, 'lisse', h % 3 ? '#b0603c' : '#8f2f2a', [d[0] * .16, .004, d[1] * .16], [d[0] * e, .004, d[1] * e], h % 3 ? .014 : .024, .01); const u = e + .12; nombre(k, '#3a2a3a', String(h), .15, d[0] * u, .009, d[1] * u, { rx: -PI / 2, gras: .2 }); } 
  k.plaque('metal', T.laiton, [[0, 0], [.9, 0], [.9, .9 * Math.tan(PHI)]], .05, 0, 0, 0, { ry: PI / 2 }); k.tire(); // le style : son arête monte vers le nord sous 48°
  tourne(4, a => { const x = cos(a + PI / 4) * 1.5, z = sin(a + PI / 4) * 1.5; k.boule('pierre', T.pierre2, .13, x, .16, z, { n: 9 }); });
}
const lim = ([x, z], l) => { let e = l; for (let i = 0; i < 40; i++) { if (Math.hypot(x * e, z * e + .42) < 1.1) break; e -= .025; } return e; }; // reste dans la table ronde
/* Boussole : boîtier de laiton, limbe gradué, verre, couvercle ouvert ; la pointe rouge cherche le nord */
export function boitier(k) {
  rev(k, 'pierre', T.pierre2, [[1.12, -.3], [1.12, .08], [1.02, .12]], 34); rev(k, 'metal', T.laiton, [[.86, .1], [.98, .14], [1.0, .34], [.96, .42], [.86, .42], [.84, .3], [0, .3]], 40); rev(k, 'lisse', '#fff3da', [[.84, .305], [0, .306]], 40);
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, l = i % 18 ? i % 6 ? .05 : .09 : .15; barre(k, 'lisse', i ? '#3a2a3a' : '#d8412f', [sin(a) * .81, .31, -cos(a) * .81], [sin(a) * (.81 - l), .31, -cos(a) * (.81 - l)], i % 18 ? .012 : .026, .006); }
  for (let i = 0; i < 8; i++) { const a = i * PI / 4, l = i % 2 ? .3 : .5, w = i % 2 ? .06 : .09; for (const s of [1, -1]) { const p = [0, .312, 0], q = [sin(a) * l, .312, -cos(a) * l], m = [sin(a) * l * .25 + cos(a) * w * s, .312, -cos(a) * l * .25 + sin(a) * w * s], u = (q[2] - p[2]) * (m[0] - p[0]) - (q[0] - p[0]) * (m[2] - p[2]); k.add('lisse', geo((u > 0 ? [p, q, m] : [p, m, q]).flat()), s > 0 ? '#e9c48a' : '#c98f4e'); } }
  for (const [a, n] of [[0, 0], [PI / 2, 90], [PI, 180], [PI * 1.5, 270]]) nombre(k, '#3a2a3a', String(n), .12, sin(a) * .6, .316, -cos(a) * .6, { rx: -PI / 2, gras: .2 });
  k.dans(0, .4, -1.0, PI / 2, 1, () => { k.cyl('metal', T.laitonF, .05, .05, .3, 9, 0, -.02, -.15, { rx: PI / 2 }); k.pousse(0, .02, 0, 0, 1, 0, 1.2); k.cyl('metal', T.laiton, .95, .98, .06, 36, .98, 0, 0); k.cyl('lisse', '#2a8f96', .84, .84, .012, 32, .98, .062, 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4; k.plaque('metal', '#ffd98a', [[0, -.09], [.56, 0], [0, .09]], .01, .98, .078, 0, { rx: -PI / 2, rz: a }); } k.tire(); });
  k.tore('metal', T.laiton, .16, .035, 0, .36, 1.12, { rx: PI / 2, n: 18 }); k.cyl('metal', T.laitonF, .05, .05, .1, 9, 0, .33, .96, { rx: PI / 2 });
}
export function aiguille(k) {
  const q = new Kit(3); q.varie = 0; q.eclat = 1; for (const [s, c, c2] of [[-1, '#e8412f', '#b92a26'], [1, '#f6f2ea', '#c8ccd6']]) for (const v of [1, -1]) { const P = [[0, .05, 0], [0, .03, s * .68], [v * .1, .0, 0]]; const u = (P[1][2] - P[0][2]) * (P[2][0] - P[0][0]) - (P[1][0] - P[0][0]) * (P[2][2] - P[0][2]); q.add('lisse', geo((u > 0 ? P : [P[0], P[2], P[1]]).flat()), v > 0 ? c : c2); } q.cyl('metal', T.laiton, .06, .07, .06, 12, 0, 0, 0);
  const g = new THREE.Group(); k.pousse(0, .335, 0); k.M.at(-1).decompose(g.position, g.quaternion, g.scale); k.tire(); g.userData.vif = true; g.add(unir(q).groupe()); return { groupe: g, maj(t) { g.rotation.y = .1 * sin(t * .7) + .05 * sin(t * 1.9 + 1); } };
}
