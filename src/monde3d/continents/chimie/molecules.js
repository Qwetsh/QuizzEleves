/* LE JARDIN DES MOLÉCULES : eau (coudée, 104,5°), dioxyde de carbone (droit, liaisons doubles), méthane (tétraèdre, 109,5°), ammoniac (pyramide, 107°). Couleurs du collège : C noir, O rouge, H blanc, N bleu. */
import { THREE, C, Kit, PI, TAU, sin, cos, sqrt, acos, barre, anneau, perso } from './communs.js';
import { pupitre } from './lettres.js';
import { L } from './plan.js';
export const ATOME = { C: ['#26242c', .34], O: ['#e2231f', .32], H: ['#f7f6f2', .215], N: ['#2f62e0', .33] };
/* atomes = [[symbole, x, y, z], …] ; liaisons = [[i, j, ordre], …] */
export function molecule(k, atomes, liaisons, s = 1) { const V = i => new THREE.Vector3(...atomes[i].slice(1)).multiplyScalar(s); for (const [e, x, y, z] of atomes) k.boule('lisse', ATOME[e][0], ATOME[e][1] * s, x * s, y * s, z * s, { n: 22 }); for (const [i, j, o = 1] of liaisons) { const a = V(i), b = V(j), d = b.clone().sub(a).normalize(), n = new THREE.Vector3(0, 0, 1).cross(d).normalize(); for (let q = 0; q < o; q++) { const u = n.clone().multiplyScalar((q - (o - 1) / 2) * .19 * s); barre(k, 'metal', '#ccd3dd', a.clone().add(u).toArray(), b.clone().add(u).toArray(), (o > 1 ? .1 : .13) * s, 8); } } }
const rad = d => d * PI / 180, d = .82;
export const EAU = [[['O', 0, .12, 0], ['H', d * sin(rad(52.25)), .12 - d * cos(rad(52.25)), 0], ['H', -d * sin(rad(52.25)), .12 - d * cos(rad(52.25)), 0]], [[0, 1], [0, 2]]];
export const CO2 = [[['C', 0, 0, 0], ['O', 1.12, 0, 0], ['O', -1.12, 0, 0]], [[0, 1, 2], [0, 2, 2]]];
export const METHANE = (() => { const t = acos(-1 / 3), A = [['C', 0, 0, 0], ['H', 0, .92, 0]]; for (let i = 0; i < 3; i++) A.push(['H', .92 * sin(t) * cos(i * TAU / 3 + .5), .92 * cos(t), .92 * sin(t) * sin(i * TAU / 3 + .5)]); return [A, [[0, 1], [0, 2], [0, 3], [0, 4]]]; })();
export const AMMONIAC = (() => { const st = sqrt((1 - cos(rad(107))) / 1.5), ct = sqrt(1 - st * st), A = [['N', 0, .16, 0]]; for (let i = 0; i < 3; i++) A.push(['H', .86 * st * cos(i * TAU / 3 + .3), .16 - .86 * ct, .86 * st * sin(i * TAU / 3 + .3)]); return [A, [[0, 1], [0, 2], [0, 3]]]; })();
export function jardinMolecules(k, G, sol) {
  const [X, Z] = L.molecules, y = sol(X, Z) - .02, tourne = [];
  const poste = (x, z, h, M, f, s, ph) => { k.pousse(X + x, y, Z + z); k.cyl('pierre', C.pierreF, .42, .5, .3, 18, 0, -.08); k.tour('platre', C.creme, [[.4, .2], [.4, .28], [.3, .34], [.27, h - .12], [.36, h - .06], [.36, h], [.001, h]], 20); k.cyl('metal', C.laiton, .035, .035, .2 + s * .62, 8, 0, h, 0); pupitre(k, 0, 0, .56, 0, f, { h: .17, haut: .26 }); k.tire();
    const q = new Kit(6); q.varie = .01; molecule(q, ...M, s); const g = q.groupe(); g.position.set(X + x, y + h + .2 + s * .62, Z + z); G.add(g); tourne.push([g, ph]); };
  poste(-1.55, -.35, .62, EAU, 'H2O', .78, .3); poste(.42, -1.35, .78, CO2, 'CO2', .74, 1.2); poste(1.6, -.2, .62, METHANE, 'CH4', .72, 2.1); poste(-.32, 1.15, .4, AMMONIAC, 'NH3', .7, 0);
  /* rosace de laiton au sol, buis taillés */
  anneau(k, 'metal', C.laiton, .62, .025, y + .1, { x: X, z: Z - .1, n: 30 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; if (sin(a) < .2 && Math.abs(cos(a)) < .75 || Math.abs(cos(a)) < .3) continue; k.boule('feuille', i % 2 ? '#6f9f48' : '#82b056', .22, X + cos(a) * 2.55, sol(X + cos(a) * 2.55, Z + sin(a) * 2.3) + .14, Z + sin(a) * 2.3, { n: 9 }); }
  perso(k, X + .85, y, Z + .75, -2.4, { blouse: '#e8574a', lunettes: false, gants: null, haut: '#e8574a', bras: [.3, 1.9], peau: '#f3cfa8', cheveux: '#7a3c22', s: .92 });
  return t => { for (const [g, p] of tourne) g.rotation.y = p + t * .22; };
}
