/* LE HANDBALL, 7 contre 7 : 40 × 20 m ; zone du gardien à 6 m (deux quarts de cercle depuis les poteaux et 3 m de droite), jet franc à 9 m en tirets, trait des 7 m, repère des 4 m. */
import { trait, rect, cadre, arcSol, secteur, nappe, cage, socle, C, PI, TAU, sin, cos, max, min, abs, mix, borne, hypot, round } from './communs.js';
import { Partie } from './partie.js'; import { equipe, arbitre } from './equipes.js'; import { ballon } from './ballons.js';
export const HANDB = { L: 40, l: 20, but: 3, zone: 6, franc: 9, sept: 7, quatre: 4, joueurs: 7 }, EH = .191, SH = .54;
export function terrainHand(k) {
  const e = EH, H = HANDB, X = H.L / 2 * e, Z = H.l / 2 * e, W = '#fdf8ea', w = .034, y = .02; socle(k, '#e8d9ba', 2 * X + .92, 2 * Z + .8, 0, 'platre'); rect(k, 'lisse', '#234a9e', 0, 0, 2 * X + .8, 2 * Z + .68, .005); rect(k, 'lisse', '#2f74cf', 0, 0, 2 * X, 2 * Z, .009);
  for (const s of [-1, 1]) { const b = H.but / 2 * e, r = H.zone * e; // zone pleine
    rect(k, 'lisse', '#ffbf3f', s * (X - r / 2), 0, r, 2 * b, .013); for (const q of [-1, 1]) { const a0 = s > 0 ? (q > 0 ? PI / 2 : PI) : (q > 0 ? 0 : -PI / 2); secteur(k, 'lisse', '#ffbf3f', s * X, q * b, 0, r, a0, a0 + PI / 2, .013, 14); arcSol(k, W, s * X, q * b, r, a0, a0 + PI / 2, w, y, 16);
      const R9 = H.franc * e, am = Math.acos(min(1, 0)) , zmax = Z - q * 0 - b, t = Math.asin(min(1, zmax / R9)), n = 7; for (let i = 0; i < n; i++) { const u = t * (i + .25) / n, v = t * (i + .8) / n, f = a => s > 0 ? PI - q * a : q * a; arcSol(k, W, s * X, q * b, R9, min(f(u), f(v)), max(f(u), f(v)), w, y, 3); } }
    trait(k, W, s * (X - r), -b, s * (X - r), b, w, y); for (const [a, c] of [[-b, -b * .4], [b * .4, b]]) trait(k, W, s * (X - H.franc * e), a, s * (X - H.franc * e), c, w, y); trait(k, W, s * (X - H.sept * e), -.5 * e * 1.3, s * (X - H.sept * e), .5 * e * 1.3, w, y); trait(k, W, s * (X - H.quatre * e), -.05, s * (X - H.quatre * e), .05, w, y);
    k.dans(s * (X + .01), .01, 0, -s * PI / 2, 1, () => cage(k, .92, .6, .27, { r: .026, c2: s > 0 ? C.rouge : C.marine, mailles: 9 })); }
  cadre(k, W, 0, 0, 2 * X, 2 * Z, w, y); trait(k, W, 0, -Z, 0, Z, w, y);
}
/* ---------- Le jeu ---------- rôles : 0 gardien, 1 ailier gauche, 2 arrière gauche, 3 demi-centre, 4 arrière droit, 5 ailier droit, 6 pivot */
const D = [[-19.2, 0], [-2.5, -8], [-3.2, -4], [-.9, 0], [-3.2, 4], [-2.5, 8], [-6, -1.6]], F = [[-19.2, 0], [-9.5, -6.8], [-9, -4], [-8, -1.3], [-8, 1.3], [-9, 4], [-9.5, 6.8]];
const PLACE = [[-17, 0], [15.3, -8.5], [9.2, -5.2], [8.2, 0], [9.2, 5.2], [15.3, 8.5], [12.9, 1.5]];
const attaque = (r, t, c) => { const [x, z] = PLACE[r]; if (!r) return [-17.5, 0]; if (r === 6) { const b = c.lente(t)[1]; return [12.9 - .25 * abs(sin(t)), borne(b * .3, -1.4, 1.4)]; } return [x + .5 * sin(t * .8 + r * 2), z]; };
/* Ligne de défense à u mètres de l'axe, le long de la zone, à r mètres du but */
export const surZone = (u, r) => { if (abs(u) < 1.5) return [20 - r, u]; const a = min(1.45, (abs(u) - 1.5) / r); return [20 - r * cos(a), (u < 0 ? -1 : 1) * (1.5 + r * sin(a))]; };
const RANG = [0, 8.2, 4.9, 1.7, -1.7, -4.9, -8.2]; // vus par l'équipe qui défend (elle regarde vers −x : sa gauche est +z)
const defense = (r, t, c) => { const [bx, bz] = c.lente(t); if (!r) return [19.0, borne(bz * .16, -1.3, 1.3)]; const u = RANG[r] * .92 + bz * .24, p = surZone(u, 6.9), d = Math.exp(-((bz - p[1]) ** 2) / 5) * (bx > 5 && bx < 13 ? 1 : 0); return surZone(u, 6.9 + 1.5 * d); };
const M = { garde: 'mains' }, R = { garde: 'dribble' };
export const BUTH = { T: 17.4, D, F, attaque, defense, debut: [1, 4], fin: [11.9, 16.6],
  touches: [[0, 3, -.4, 0, null, { ...M, y: .62 * SH }], [1, 3, -.2, 0, 'passeH'], [1.6, 2, -2.4, -4, 'recoit', R], [4.1, 2, 8.4, -5, 'passeH'], [4.7, 3, 7.4, -.4, 'recoit', M], [5.4, 3, 8.2, .2, 'passeH'], [6, 4, 8.6, 5, 'recoit', M], [6.7, 4, 9.4, 5.2, 'passeH'], [7.25, 5, 14.4, 8.4, 'recoit', M], [7.9, 5, 14.3, 8.2, 'passeH'], [8.45, 4, 9, 5, 'recoit', M], [9.0, 4, 9.6, 4.6, 'passeH'], [9.55, 3, 7.8, 1.4, 'recoit', M], [10.4, 3, 11.4, -.6, 'tirH', { vol: .0, f: 90 }], [10.8, -1, 20.9, 1.35, null, { y: .44 }], [11.2, -1, 21.1, 1.5], [12.4, -1, 21, 1.4], [12.7, 7, 20.5, 1, 'ramasse', M], [13.9, 7, 18.6, .3, 'main', { vol: .7 }], [15.7, 10, .8, .1, 'recoit', M], [17.4, 10, .4, 0, null, { ...M, y: .62 * SH }]],
  courses: { 7: [[10.1, 19, -.2], [10.55, 19, -1.0], [11.4, 19, -1.0]] },
  gestes: [[10.62, 7, 'ecran'], [10.3, 10, 'contre'], [10.35, 11, 'contre'], [11.7, 3, 'joie2'], [11.8, 4, 'joie2'], [11.8, 2, 'tape'], [11.9, 6, 'tape']], points: [[10.8, 1]] };
export const SUITE_H = [BUTH, BUTH];
export function hand(k, E, A, lieu, T) {
  const eq = [equipe(E, 7, SH, { maillot: C.rouge, short: '#26232e', bas: C.rouge, gardien: '#7fd13f', shortG: '#26232e', foulard: '#26232e', gants: false }, 4), equipe(E, 7, SH, { maillot: '#fbf3e2', short: C.vert, bas: '#fbf3e2', gardien: C.rose, shortG: '#26232e', foulard: C.vert, gants: false }, 13)], J = [arbitre(E, SH * .97, 2, C.citron), arbitre(E, SH * .97, 5, C.citron)];
  const P = new Partie({ e: EH, s: SH, lieu: [lieu[0], lieu[1], lieu[2] + .015, lieu[3]], equipes: eq, suite: SUITE_H, attente: ['pret', 'garde'], rb: .05, tau: 1.2, seuil: 2.6, vmax: 6.4, foulee: .7, cycles: 5 }), B = ballon(k, 'hand', P.rb); let L; k.dans(T[0], T[2], T[1], T[3], 1, () => { L = [-1, 1].map(s => A.poser(k, s * .5, .64, .09, .38, '#fff3d0')); });
  return Object.assign(t => { P.maj(t); B.suivre(P.bal); A.mettre(L[0], P.points[0]); A.mettre(L[1], P.points[1]); const d = P.d; J.forEach((p, i) => { P.accompagner(p, u => { const [n, d] = P.quand(u), q = n % 2 ? -1 : 1, a = P.films[n].lente(d - .3), w = max(0, 1 - min(d, P.suite[n].T - d) / 2.4), v = w * w * (3 - 2 * w); return i ? [mix(q > 0 ? borne(a[0] + 6, 2, 20.4) : borne(-a[0] - 5, -13, 4), 3, v), -10.5] : [mix(q > 0 ? borne(a[0] - 5, -4, 13) : borne(-a[0] - 6, -20.4, -2), -3, v), 10.5]; }, t); }); if (d > 10.8 && d < 14) P.geste(J[(P.i + 1) % 2], 'bras', d - 11.3); }, { P, eq, objets: [B.o] });
}
