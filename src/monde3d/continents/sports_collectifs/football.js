/* LE FOOTBALL, 11 contre 11 : tracés réglementaires à l'échelle (105 × 68 m), deux actions complètes écrites en mètres.
   Les joueurs et les buts sont agrandis pour qu'on les voie ; les lignes, elles, gardent leurs vraies proportions. */
import { GESTES, gester } from './gestes.js';
import { Partie } from './partie.js';
import { equipe, arbitre } from './equipes.js';
import { ballon } from './ballons.js';
import { TABLEAU } from './stade.js';
import { trait, rect, cadre, arcSol, secteur, cage, piquet, C, PI, TAU, sin, cos, max, min, hypot, mix, borne } from './communs.js';
const bosse = u => u >= 1 ? 0 : 1 - u * u * u * (u * (u * 6 - 15) + 10);
export const FOOT = { L: 105, l: 68, surface: [16.5, 40.32], but: [5.5, 18.32], penalty: 11, rayon: 9.15, cage: 7.32, coin: 1, joueurs: 11 };
export const EF = 9.8 / FOOT.L, SF = .5;
export function terrainFoot(k) {
  const e = EF, X = FOOT.L / 2 * e, Z = FOOT.l / 2 * e, W = '#fbfaf2', y = .016, w = .034, n = 14, m = X + .42;
  rect(k, 'lisse', C.gazon, 0, 0, 2 * m, 2 * Z + .7, .004); for (let i = 0; i < n; i++) rect(k, 'lisse', i % 2 ? C.gazon2 : C.gazon, -X + (i + .5) * 2 * X / n, 0, 2 * X / n, 2 * Z + .7, .009);
  cadre(k, W, 0, 0, 2 * X, 2 * Z, w, y); trait(k, W, 0, -Z, 0, Z, w, y); arcSol(k, W, 0, 0, FOOT.rayon * e, 0, TAU, w, y, 40); secteur(k, 'lisse', W, 0, 0, 0, .05, 0, TAU, y, 10);
  for (const s of [-1, 1]) {
    for (const [p, l] of [FOOT.surface, FOOT.but]) { const x = s * (X - p * e), z = l / 2 * e; trait(k, W, x, -z - w / 2, x, z + w / 2, w, y); for (const q of [-1, 1]) trait(k, W, s * X, q * z, x, q * z, w, y); }
    const xp = s * (X - FOOT.penalty * e); secteur(k, 'lisse', W, xp, 0, 0, .04, 0, TAU, y, 9); const a = Math.acos((FOOT.surface[0] - FOOT.penalty) / FOOT.rayon); arcSol(k, W, xp, 0, FOOT.rayon * e, s > 0 ? PI - a : -a, s > 0 ? PI + a : a, w, y, 14); // l'arc de cercle, hors de la surface seulement
    for (const q of [-1, 1]) { const a0 = s > 0 ? (q > 0 ? PI : PI / 2) : (q > 0 ? -PI / 2 : 0); arcSol(k, W, s * X, q * Z, max(.12, FOOT.coin * e), a0, a0 + PI / 2, w * .8, y, 5); piquet(k, s * X, q * Z, s > 0 ? C.orange : C.bleu, .32); }
    k.dans(s * (X + .01), 0, 0, -s * PI / 2, 1, () => cage(k, 1.2, .56, .4, { r: .024, mailles: 10 }));
  }
}
/* ---------- Les places ---------- rôles : 0 gardien ; 1 à 4 défenseurs ; 5 à 7 milieux ; 8 à 10 attaquants. La gauche du terrain, pour qui attaque vers +x, est du côté de −z. */
const D = [[-49, 0], [-30, -22], [-35, -8], [-35, 8], [-30, 22], [-14, -13], [-19, 1], [-14, 13], [-4, -24], [1.1, 0], [-4, 24]];
const F = [[-49, 0], [-31, -22], [-35, -8], [-35, 8], [-31, 22], [-17, -13], [-21, 0], [-17, 13], [-11, -22], [-12, -3], [-11, 20]]; // l'autre équipe, vue de son côté : à plus de 9,15 m du ballon
const FD = F.map(([x, z]) => [-x, -z]);
export const attaqueF = (r, t, c) => { const [bx, bz] = c.lente(t); if (!r) return [borne(-47 + .18 * (bx + 40), -50, -34), borne(bz * .1, -4, 4)]; const [x, z] = D[r], L = r < 5 ? [-24, .72] : r < 8 ? [-7, .8] : [8, .84]; return [borne(L[0] + L[1] * bx + (r === 1 || r === 4 ? 6 : 0), -40, r < 5 ? 14 : r < 8 ? 36 : 45), borne(z * .95 + .22 * bz, -31, 31)]; };
export const defenseF = (r, t, c) => { const [bx, bz] = c.lente(t); if (!r) return [borne(50.5 - .06 * (30 - bx), 45, 50.8), borne(bz * .09, -3, 3)]; const [, z] = FD[r], L = r < 5 ? [32, .26] : r < 8 ? [19, .42] : [9, .2]; return [borne(L[0] + L[1] * bx, 4, r < 5 ? 46.5 : 40), borne(z * (.86 - .003 * max(0, bx)) + .34 * bz, -31, 31)]; };
/* Action 1 : engagement, une-deux au milieu, débordement à droite, centre, tête, but */
const roue = (cx, cz, r) => (i, n) => [cx + cos(i / n * TAU) * r, cz + sin(i / n * TAU) * r];
const fete = (cx, cz, t0, t1, L) => Object.fromEntries(L.map(([r, dt], i) => { const [x, z] = roue(cx, cz, 5.2)(i, L.length); return [r, [[t0 + dt, x, z], [t1, x, z]]]; }));
export const ACTION1 = { T: 36, D, F, attaque: attaqueF, defense: defenseF, debut: [.9, 3.2], fin: [18.0, 34.8],
  touches: [[0, -1, 0, 0], [1.1, 9, 0, 0, 'passe'], [2.2, 6, -12, 1, 'controle', { garde: 'pied' }], [3.4, 6, -7, 2, 'passe'], [4.4, 7, 0, 14, 'controle', { garde: 'pied' }], [5.6, 7, 6, 15, 'passe'], [6.4, 5, 10, 3, 'passe'], [7.3, 7, 16, 13, 'passe'], [8.5, 10, 29, 26, 'controle', { garde: 'pied' }], [10.8, 10, 46, 25, 'frappe', { vol: .95 }], [11.9, 9, 43.6, 1, 'tete', { y: .66, f: 100 }], [12.4, -1, 53.4, -4.4, null, { y: .44 }], [12.9, -1, 55.2, -4], [16.2, -1, 55, -3.8], [16.7, 11, 53.6, -2.6, 'ramasse', { garde: 'mains' }], [18.4, 11, 49, 0, 'main', { vol: 1.5 }], [21.6, 18, 10, 4, 'controle', { garde: 'pied' }], [24.4, 18, .5, .6, 'passe'], [25, -1, 0, 0], [36, -1, 0, 0]],
  courses: { 10: [[13.6, 43, 27], [17.6, 43, 27]], 9: [[15.0, 41.5, 24], [17.6, 41.5, 24]], 7: [[14.4, 37.6, 26], [17.6, 37.6, 26]], 5: [[15.2, 36, 21.4], [17.6, 36, 21.4]], 11: [[12.0, 49.8, 1.2], [12.5, 49.8, .4], [14.6, 49.8, .4]], 13: [[10.9, 44.5, 6.4], [11.9, 45, 4.6]], 12: [[10.9, 45.5, -5], [11.9, 45.4, -4]] },
  gestes: [[12.4, 11, 'plonge1'], [15.1, 9, 'joie'], [14.1, 10, 'joie'], [14.7, 7, 'joie'], [15.6, 8, 'joie2'], [15.4, 5, 'joie2'], [13.3, 13, 'depit'], [13.5, 12, 'depit'], [13.9, 16, 'depit']],
  points: [[12.35, 1]] };
/* Action 2 : jeu à gauche, centre à ras de terre repoussé, frappe de loin, le gardien détourne ; corner, but de la tête du défenseur */
export const ACTION2 = { T: 42, D, F, attaque: attaqueF, defense: defenseF, debut: [.9, 3.2], fin: [22.6, 40.8],
  touches: [[0, -1, 0, 0], [1.1, 9, 0, 0, 'passe'], [2.3, 5, -10, -9, 'controle', { garde: 'pied' }], [3.8, 5, -3, -12, 'passe'], [5, 8, 13, -25, 'controle', { garde: 'pied' }], [7.2, 8, 29, -25, 'passe'], [8.2, 5, 20, -13, 'controle', { garde: 'pied' }], [9.2, 5, 24, -10, 'passe'], [10, 6, 27, 0, 'frappe', { vol: .12 }], [10.85, 11, 50.6, 2.8, 'plonge2', { y: .24, vol: .3, f: -90, off: 0, ecart: [0, -3.2] }], [11.7, -1, 55, 12], [12.6, -1, 56, 13.5], [15.4, -1, 52.2, 33.6], [16.6, 10, 52.2, 33.6, 'frappe', { vol: 1.05 }], [18, 3, 43.8, 1.4, 'tete', { y: .66, f: 95 }], [18.5, -1, 53.4, 4.6, null, { y: .4 }], [19, -1, 55.2, 4.6], [21.6, -1, 55, 4.4], [22.1, 11, 53.6, 3.2, 'ramasse', { garde: 'mains' }], [23.6, 11, 49, 0, 'main', { vol: 1.5 }], [26.4, 18, 9, 4, 'controle', { garde: 'pied' }], [29, 18, .5, .6, 'passe'], [29.6, -1, 0, 0], [42, -1, 0, 0]],
  courses: { 10: [[13.6, 47, 28], [15.2, 50.4, 34.6]], 3: [[14.5, 33, 5], [16.5, 36, 6]], 2: [[14.5, 36, -7], [17.6, 45, -4], [18.4, 46, -4]], 9: [[14.5, 41, 3], [17.6, 47, 5]], 8: [[14.5, 40, -12], [17.6, 45, -9]], 5: [[14.5, 28, -10], [18, 30, -9]], 7: [[14.5, 31, 14], [18, 33, 13]], 6: [[14.5, 24, 1], [18, 25, 1]], 11: [[12.9, 50.6, 1.4], [18.4, 50.6, .4], [20.4, 50.4, .6]], 12: [[14, 48, 4], [18, 48.4, 3.4]], 13: [[14, 43, -4], [18, 44.6, -1.6]], 14: [[14, 45, -9], [18, 46, -7]], 15: [[14, 47, 9], [18, 47, 8]], 16: [[14, 38, 10], [18, 38.6, 9]], 17: [[14, 39, 2], [18, 40.6, 5]] },
  gestes: [[18.45, 11, 'plonge2'], [19.8, 3, 'joie'], [20.2, 2, 'joie'], [20.2, 9, 'joie'], [20.6, 8, 'joie2'], [19.4, 13, 'depit'], [19.6, 14, 'depit']],
  points: [[18.45, 1]] };
export const SUITE_F = [ACTION1, ACTION2, ACTION2, ACTION1];
/* L'arbitre suit le jeu à une dizaine de mètres ; chaque assistant garde, sur sa moitié de terrain, la ligne de l'avant-dernier défenseur (hors-jeu) */
const neutre = (d, T) => max(bosse(d / 2.6), bosse((T - d) / 2.6));
export function ligne(P, t, sens) { const [n, d] = P.quand(t), att = (n % 2 ? -1 : 1) === sens, L = []; for (let r = 0; r < P.n; r++) L.push(P.ou(n, d, att ? r + P.n : r)[0] * sens); L.sort((a, b) => b - a); return sens * borne(L[1], 0, 50); }
export function arbitresF(P, [arbitre, a1, a2], t) {
  P.accompagner(arbitre, u => { const [n, d] = P.quand(u), f = P.films[n], q = n % 2 ? -1 : 1, b = f.lente(d - .3), w = neutre(d, P.suite[n].T); return [mix(q * borne(b[0] - 9, -40, 36), 6, w), mix(q * borne(b[1] * .55 + 9, -20, 20), 13, w)]; }, t);
  const buts = []; let o = t - (((t % P.total) + P.total) % P.total); for (const c of P.suite) { for (const [tp] of c.points) buts.push(o + tp); o += c.T; }
  P.accompagner(a1, u => [ligne(P, u, 1), -36], t); P.accompagner(a2, u => [ligne(P, u, -1), 36], t);
  for (const b of buts) if (t > b - .5 && t < b + 4) { gester(arbitre.P, GESTES.montre, t - b - .7); gester(arbitre.P, GESTES.siffle, t - b - .1); }
}
/* ---------- La partie : deux équipes, trois arbitres, un ballon, deux chiffres au tableau ---------- */
export function foot(k, E, A, lieu) {
  const eq = [equipe(E, 11, SF, { maillot: C.orange, short: C.blanc, bas: C.orange, gardien: '#4fd06a', foulard: C.blanc }, 0), equipe(E, 11, SF, { maillot: C.bleu, short: '#17307e', bas: C.bleu, gardien: '#ffd23f', foulard: '#17307e' }, 5)], juges = [arbitre(E, SF * .98, 0), arbitre(E, SF * .96, 1), arbitre(E, SF, 3)];
  const P = new Partie({ e: EF, s: SF, lieu, equipes: eq, suite: SUITE_F, rb: .055, seuil: 1.2, vmax: 7, vfin: 7.6 }), B = ballon(k, 'foot', P.rb); let D; k.dans(lieu[0], lieu[2], lieu[1], lieu[3], 1, () => { D = [-1, 1].map(s => A.poser(k, TABLEAU.x + s * 1.1, TABLEAU.y + .42, TABLEAU.z + .15, .86, '#fff3d0')); });
  return Object.assign((t, foule) => { P.maj(t); arbitresF(P, juges, t); B.suivre(P.bal); A.mettre(D[0], P.points[0]); A.mettre(D[1], P.points[1]); let a = [0, 0]; const c = P.suite[P.i]; for (const [tp] of c.points) { const v = P.d - tp; if (v > 0 && v < 5.5) a[P.i % 2] = min(1, v * 3) * min(1, (5.5 - v) / 2); } foule.joie(a[0], a[1]); }, { P, juges, eq, objets: [B.o] });
}
