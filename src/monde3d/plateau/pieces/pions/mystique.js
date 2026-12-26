/* MYSTIQUE : grande capuche crème au fond tout noir, deux yeux turquoise qui clignent, robe crème à liserés dorés. */
import { galet, corne, melange, lisse, borne, jambes, bras, buste, veste, ceinture } from './communs.js';
import { surface, manteau, revers, epaulieres, foulee } from './_mystere.js';
const CREME = '#f3e4c2', OMBRE = '#cdb488', OR = '#f0ae34', SOMBRE = '#2c3148', NOIR = '#1f2130', TURQ = '#19e8e4', FOND = '#05060c', Y = .862, PI = Math.PI;
const ligne = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/* valeurs clés reliées en douceur (Catmull-Rom) */
const cle = (T, V) => t => { let i = 0; while (i < T.length - 2 && t > T[i + 1]) i++; const u = borne((t - T[i]) / (T[i + 1] - T[i])), g = j => { const a = Math.max(0, j - 1), b = Math.min(T.length - 1, j + 1); return (V[b] - V[a]) / (T[b] - T[a]) * (T[i + 1] - T[i]); }, u2 = u * u, u3 = u2 * u; return V[i] * (2 * u3 - 3 * u2 + 1) + g(i) * (u3 - 2 * u2 + u) + V[i + 1] * (3 * u2 - 2 * u3) + g(i + 1) * (u3 - u2); };
const T = [0, .16, .42, .66, .84, .94, 1], L = cle(T, [.124, .158, .188, .156, .096, .046, .0002]), H = cle(T, [.143, .176, .197, .166, .097, .046, .0002]), Z = cle(T, [.13, .1, -.012, -.118, -.203, -.258, -.282]), C = cle(T, [0, .002, .004, .02, .054, .072, .076]);
/* capuche : a = tour de l'ouverture (0 = en haut), v = 0 au bord … 1 à la pointe */
const cap = (a, v, e = 1) => { const c = Math.cos(a), s = Math.sin(a), b = 1 - v, pli = 1 + .02 * Math.sin(a * 6 + 1) * lisse(.35, .7, v) * lisse(1, .8, v); return [s * L(v) * e * pli * (1 - .1 * Math.max(0, -c) ** 2 * b), Y + C(v) + c * H(v) * e * pli + .02 * Math.max(0, c) ** 5 * b, Z(v) - .05 * s * s * b * b + .022 * c * b * b]; };
export default {
  graine: 23, col: .668, cou: .103, haut: 1.12,
  os: { yeux: ['tete', 0, Y - .004, .1], pointe: ['tete', 0, Y + .02, -.13], tablier: ['bassin', 0, .36, 0] },
  anime(os, t, dt, o) { foulee(os, t, dt, o); const { m, s, d, r } = o, q = (t * .31 + d * .13) % 1; os.yeux.scale.set(1, 1 - .92 * Math.max(0, 1 - Math.abs(q - .5) / .022), 1); os.pointe.rotation.set(.08 * Math.sin(t * 2.1 + d) - m * .14, .13 * Math.sin(t * 1.6 + d), 0); os.tablier.rotation.set(-m * .8 * Math.abs(s) - r * .015 * (1 + Math.sin(t * 1.9 + d)), 0, 0); },
  construire(A, couleur) {
    const { k, sur } = A;
    jambes(A, { pantalon: NOIR, bottes: '#33303c', semelle: '#15141c', revers: '#4a4654', haut: .16 }); bras(A, { manche: CREME, gant: NOIR, ep: 1.08 });
    for (const [s, B] of [[1, 'G'], [-1, 'D']]) {
      sur('main' + B, () => { k.pousse(s * .2095, .4, .038, 0, 1, -.4, s * .12); k.tour('tissu', CREME, [[.044, .07], [.052, .06], [.057, .02], [.067, -.024], [.061, -.026], [.05, -.004]], 24); k.tore('lisse', OR, .0645, .0068, 0, -.024, 0, { rx: PI / 2, n: 24 }); k.tore('lisse', OR, .0565, .005, 0, .034, 0, { rx: PI / 2, n: 22 }); k.tire(); });
      sur('pied' + B, () => k.boite('metal', OR, .026, .024, .01, s * .0735, .1, .061));
    }
    manteau(A, { c: CREME, doublure: OMBRE, lisere: OR, bas: .085, r: .216, rh: .134, ouvert: .86, evase: .22, pointe: .012, gros: .007, ourlet: .055 });
    /* tablier sombre à bord doré */
    const tab = (u, v, e = 0) => { const a = (u * 2 - 1) * (.6 - .1 * v), R = .118 + .062 * v ** .8 + e; return [Math.sin(a) * R, .372 - .235 * v - .03 * v * (1 - Math.abs(u * 2 - 1)), Math.cos(a) * R * .92]; };
    sur((_x, y) => ['bassin', 'tablier', lisse(.375, .25, y)], () => { surface(k, 'tissu', SOMBRE, 14, 12, (u, v) => tab(u, v)); corne(k, 'lisse', OR, [...ligne(8, i => tab(0, i)), ...ligne(8, i => tab(i, 1)).slice(1), ...ligne(8, i => tab(1, 1 - i)).slice(1)], .006, .006, 48, 6, { bouts: true }); const p = tab(.5, .62, .006); k.pousse(...p, 0, 1, -.2); for (const [q, c, e] of [[.026, OR, 0], [.017, SOMBRE, .003]]) k.plaque('lisse', c, [[0, q * 1.35], [q, 0], [0, -q * 1.35], [-q, 0]], .006, 0, 0, e); k.tire(); });
    sur('torse', () => {
      buste(k, 'lisse', SOMBRE, 1.0);
      for (const s of [-1, 1]) corne(k, 'lisse', '#6d4327', [[s * .012, .39, .091], [s * .03, .45, .0925], [s * .055, .53, .0945], [s * .075, .6, .078]], .0095, .0095, 12, 6);
      k.boule('metal', OR, .023, 0, .5, .095, { n: 16, sz: .45 }); k.boule('cristal', TURQ, .0145, 0, .5, .102, { n: 14, sz: .55 });
      k.tour('tissu', CREME, [[.07, .655], [.1, .652], [.108, .64], [.112, .622]], 30, 0, 0, 0, { sz: .9 }); // pèlerine sous l'écharpe
    });
    veste(A, { c: CREME, ouvert: .92, g: 1.03 }); revers(A, { c: melange(CREME, '#ffffff', .35), lisere: OR, ouvert: .92, l: .5, g: 1.03, gros: .0065 }); epaulieres(A, { c: CREME, bord: OR, m: 'lisse', r: .077 });
    ceinture(A, { c: '#5a3524', r: .149, sz: .87, y: .346, poches: [[.88, '#7a4a2c'], [-.88, '#7a4a2c']] });
    sur('torse', () => { corne(k, 'lisse', OR, ligne(6, i => [0, .4 + i * .2, -.1195]), .0045, .0045, 10, 5); });
    sur((_x, _y, z) => ['tete', 'pointe', lisse(-.1, -.19, z)], () => {
      surface(k, 'tissu', CREME, 52, 34, (u, v) => cap(PI - u * 2 * PI, v));
      corne(k, 'lisse', OR, ligne(40, i => cap(PI + i * 2 * PI, 0)), .0125, .0125, 72, 8); corne(k, 'lisse', OR, ligne(40, i => cap(PI + i * 2 * PI, .13, 1.004)), .0048, .0048, 64, 5);
      corne(k, 'lisse', OMBRE, ligne(16, i => cap(0, .16 + .8 * i, 1.003)), .0045, .0045, 30, 5);
    });
    sur('tete', () => { k.eclat = 1; surface(k, 'lumineux', FOND, 36, 12, (u, v) => cap(PI + u * 2 * PI, v * .72, .976 - .03 * v)); galet(k, 'lumineux', FOND, d => { d.set(d.x * .15, d.y * .172, d.z * .104); }, 0, Y, -.004, 8); });
    sur('yeux', () => { for (const s of [-1, 1]) { k.pousse(s * .056, Y - .004, .0915, s * .4, 1, 0, s * .16); k.eclat = 1; galet(k, 'lumineux', '#0a4650', d => { const q = .5 + .5 * d.x * s; d.set(d.x * .046, d.y * (d.y > 0 ? .038 + .012 * q : .047), d.z * .006); }, 0, 0, -.003, 5); k.eclat = 1.45; galet(k, 'lumineux', '#0fe0dd', d => { const q = .5 + .5 * d.x * s; d.set(d.x * .034, d.y * (d.y > 0 ? .029 + .009 * q : .036), d.z * .01); }, 0, 0, 0, 5); k.eclat = 1.25; k.boule('lumineux', '#ffffff', .0095, .01, .012, .0085, { n: 10, sz: .4 }); k.boule('lumineux', '#c8fffb', .005, -.011, -.012, .0085, { n: 6, sz: .4 }); k.tire(); } });
  },
};
