/* LE TABLEAU PÉRIODIQUE en terrasse carrelée, tourné vers le joueur : 18 colonnes, 7 périodes, lanthanides et actinides (15 cases chacun) détachés devant.
   Les cases sont posées d'après le numéro atomique ; les vides du haut sont des plates-bandes, jamais des carreaux. */
import { THREE, C, Kit, PI, sin, cos, tan, barre, perso } from './communs.js';
import { memoire } from '../../socle/memoire.js';
import { trace } from './lettres.js';
import { L } from './plan.js';
import { respire } from '../../socle/respire.js';
export const SYMBOLES = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const FAMILLES = { alcalins: ['#ec5a40', 'Li Na K Rb Cs Fr'], alcalinoterreux: ['#f59a3a', 'Be Mg Ca Sr Ba Ra'], pauvres: ['#7cc35c', 'Al Ga In Sn Tl Pb Bi Po Nh Fl Mc Lv'], metalloides: ['#2fb39a', 'B Si Ge As Sb Te'], nonmetaux: ['#4f9ff0', 'H C N O P S Se'], halogenes: ['#4fd3ea', 'F Cl Br I At Ts'], nobles: ['#a071e6', 'He Ne Ar Kr Xe Rn Og'] }, TRANSITION = '#f6d25c', LANTHANIDES = '#f596b8', ACTINIDES = '#d670a8';
const DEBUTS = [1, 3, 11, 19, 37, 55, 87]; // premier élément de chaque période
/* Place de l'élément Z : { periode, colonne } (1 à 18), ou { bloc: 0 | 1, rang: 0..14 } pour les deux rangées détachées */
export function place(Z) { let p = 6; while (DEBUTS[p] > Z) p--; const i = Z - DEBUTS[p]; if (p === 0) return { periode: 1, colonne: i ? 18 : 1 }; if (p < 3) return { periode: p + 1, colonne: i < 2 ? i + 1 : i + 11 }; if (p < 5) return { periode: p + 1, colonne: i + 1 }; return i < 2 ? { periode: p + 1, colonne: i + 1 } : i < 17 ? { bloc: p - 5, rang: i - 2 } : { periode: p + 1, colonne: i - 13 }; }
export function couleur(Z) { const s = SYMBOLES[Z - 1], q = place(Z); if (q.bloc !== undefined) return q.bloc ? ACTINIDES : LANTHANIDES; for (const [c, l] of Object.values(FAMILLES)) if (l.split(' ').includes(s)) return c; return TRANSITION; }
const PAS = .49, ALPHA = .41, S0 = .22, SM = S0 + 2 * PAS + .3, formes = memoire({}); // S0 : début des rangées détachées ; SM : début de la période 7, le long de la pente
const xCol = c => (c - 9.5) * PAS, sPer = p => SM + (7 - p + .5) * PAS, sBloc = b => S0 + (1 - b + .5) * PAS, posZ = Z => { const q = place(Z); return q.bloc === undefined ? [xCol(q.colonne), sPer(q.periode)] : [xCol(3 + q.rang), sBloc(q.bloc)]; };
const carreau = () => formes.c ||= (() => { const a = PAS * .475, b = PAS * .43, h = .075, B = [[-a, 0, a], [a, 0, a], [a, 0, -a], [-a, 0, -a]], T = [[-b, h, b], [b, h, b], [b, h, -b], [-b, h, -b]], P = [...T[0], ...T[1], ...T[2], ...T[0], ...T[2], ...T[3]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; P.push(...B[i], ...B[j], ...T[j], ...B[i], ...T[j], ...T[i]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; })();
export function tableau(k, G, sol) {
  const [X, Z0] = L.table, fin = SM + 7 * PAS + .16, y0 = .3, pente = (s, l, m, c, e, d) => { const u = s[0] * cos(ALPHA), v = s[1] * cos(ALPHA), t = tan(ALPHA); k.plaque(m, c, [[u - d, -.4], [v + d, -.4], [v + d, y0 + v * t - e], [u - d, y0 + u * t - e]], l, 0, 0, 0, { ry: PI / 2 }); }, v0 = k.varie;
  k.pousse(X, 0, Z0);
  /* massifs de pierre et chapes de crépi clair */
  pente([SM - .16, fin], 18 * PAS + .3, 'pierre', C.pierreF, .1, 0); pente([S0 - .14, SM - .14], 15 * PAS + .3, 'pierre', C.pierreF, .1, 0);
  k.pousse(0, y0, 0, 0, 1, ALPHA); const chape = (a, b, l, x = 0) => k.boite('platre', C.creme, l, .12, b - a, x, -.1, -(a + b) / 2);
  chape(SM - .2, fin + .04, 18 * PAS + .36); chape(S0 - .18, SM - .2, 15 * PAS + .36);
  for (const s of [-1, 1]) k.boite('platre', C.blanc, .1, .13, fin - SM + .26, s * (9 * PAS + .17), -.06, -(SM + fin) / 2 + .08); k.boite('platre', C.blanc, 18 * PAS + .44, .15, .12, 0, -.06, -fin); k.boite('platre', C.blanc, 15 * PAS + .44, .12, .1, 0, -.06, -S0 + .13);
  /* carreaux */
  k.varie = .015; const encre = '#2b2648';
  const pose = (x, s, c, txt, num, h) => { k.add('lisse', carreau(), c, { x, y: .02, z: -s }); k.pousse(x, .101, -s, 0, 1, -PI / 2); if (txt) trace(k, 'lisse', encre, txt, h, { x: .015, y: -.13, e: .16 }); if (num) trace(k, 'lisse', encre, num, .078, { x: num.length > 4 ? 0 : -.12, y: .115, e: .17 }); k.tire(); };
  for (let Z = 1; Z <= 118; Z++) { const [x, s] = posZ(Z); pose(x, s, couleur(Z), SYMBOLES[Z - 1], String(Z), .2); }
  for (const [p, c, t] of [[6, LANTHANIDES, '57-71'], [7, ACTINIDES, '89-103']]) { k.add('lisse', carreau(), c, { x: xCol(3), y: .02, z: -sPer(p) }); k.pousse(xCol(3), .101, -sPer(p), 0, 1, -PI / 2); trace(k, 'lisse', encre, t, .095, { y: -.045, e: .17 }); k.tire(); }
  k.varie = v0;
  /* filets de laiton : des cases 57-71 et 89-103 vers leurs rangées */
  { const a = xCol(3) - PAS / 2, y = .035; barre(k, 'metal', C.laiton, [a, y, -sPer(7) + PAS / 2], [a, y, -S0 + .02], .035); barre(k, 'metal', C.laiton, [xCol(3) + PAS / 2, y, -sPer(7) + PAS / 2], [xCol(17) + PAS / 2, y, -(S0 + 2 * PAS) - .04], .03); }
  /* plates-bandes dans les vides : période 1 (colonnes 2 à 17), périodes 2 et 3 (colonnes 3 à 12) */
  const bande = (c0, c1, p0, p1) => { const x0 = xCol(c0) - PAS / 2 + .05, x1 = xCol(c1) + PAS / 2 - .05, s0 = sPer(p1) - PAS / 2 + .05, s1 = sPer(p0) + PAS / 2 - .05, l = x1 - x0, p = s1 - s0, x = (x0 + x1) / 2, z = -(s0 + s1) / 2; k.boite('platre', C.creme2, l, .1, p, x, 0, z); k.boite('mousse', '#6fa04a', l - .1, .16, p - .1, x, 0, z); return [x0, x1, s0, s1]; };
  const r = k.r; for (const b of [bande(2, 17, 1, 1), bande(3, 12, 2, 3)]) { const n = Math.round((b[1] - b[0]) * (b[3] - b[2]) * 13); for (let i = 0; i < n; i++) { const x = r(b[0] + .12, b[1] - .12), s = r(b[2] + .12, b[3] - .12); k.boule('feuille', r.de(['#7fb04c', '#5f8f3c', '#8cba58']), r(.06, .1), x, .16, -s, { n: 6 }); if (i % 2) k.boule('lisse', r.de(['#ffffff', '#bfe9ff', '#ffe08a']), .035, x + .03, .25, -s, { n: 6 }); } }
  k.tire();
  /* contreforts du dos */
  const zf = -fin * cos(ALPHA), hf = y0 + fin * sin(ALPHA); for (let i = 0; i < 6; i++) k.plaque('platre', C.creme2, [[0, -.3], [.5, -.3], [.12, hf - .3], [0, hf - .3]], .22, -4 + i * 1.6, 0, zf, { ry: PI / 2 });
  /* ballon d'hélium attaché à sa case, qui tire vers le haut */
  const [xh, sh] = posZ(2), hy = y0 + sh * sin(ALPHA) + .1, hz = -sh * cos(ALPHA); k.tire();
  const kb = new Kit(8); kb.boule('lisse', '#e8443a', .3, 0, 1.25, 0, { sy: 1.18, n: 20 }); kb.cone('lisse', '#e8443a', .07, .09, 8, 0, .84, 0); kb.boule('lisse', '#ffffff', .06, -.12, 1.42, .2, { n: 8, sx: .6 }); barre(kb, 'lisse', '#ffffff', [0, 0, 0], [0, .86, 0], .014, 3); const b = kb.groupe(); b.position.set(X + xh, hy, Z0 + hz); G.add(b);
  /* cadre lumineux qui parcourt les cases dans l'ordre des numéros atomiques, une case par seconde */
  const kc = new Kit(9); kc.eclat = 1.25; kc.varie = 0; const e = PAS * .49; for (const s of [-1, 1]) { kc.boite('lumineux', '#ffffff', 2 * e + .04, .05, .04, 0, 0, s * e); kc.boite('lumineux', '#ffffff', .04, .05, 2 * e, s * e, 0, 0); } const cadre = kc.groupe({ ombre: false }); cadre.rotation.x = ALPHA; G.add(cadre);
  return t => { b.rotation.set(.07 * sin(t * .7), 0, .09 * sin(t * .9 + 1)); const q = t % 118, i = q | 0, f = Math.min(1, (q - i) / .35), u = f * f * (3 - 2 * f), [x1, s1] = posZ(i + 1), [x0, s0] = posZ(i ? i : 118), x = x0 + (x1 - x0) * u, s = s0 + (s1 - s0) * u; cadre.position.set(X + x, y0 + s * sin(ALPHA) + .07 * cos(ALPHA), Z0 - s * cos(ALPHA) + .07 * sin(ALPHA)); };
}
export async function visiteurs(k, sol) { const [X, Z] = L.table; await respire(); perso(k, X - 4.95, sol(X - 4.95, Z - 2.6), Z - 2.6, 1.9, { blouse: '#3fa7b8', bas: '#e6d2ad', lunettes: false, gants: null, haut: '#3fa7b8', bras: [.2, 2.0], peau: '#8a5a3c', cheveux: '#1f1a22', s: .95 }); await respire(); perso(k, X - 5.1, sol(X - 5.1, Z - 3.5), Z - 3.5, 1.5, { blouse: '#f08a3a', lunettes: false, gants: null, bras: [.2, .3], cheveux: '#c98a3c', long: true, peau: '#f0c39a', s: .9 }); }

