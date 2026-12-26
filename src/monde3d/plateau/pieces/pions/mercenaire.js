/* MERCENAIRE : casque d'acier clair à visière sombre, yeux turquoise, long manteau clair ouvert. Aucune arme. */
import { galet, corne, lisse, borne, jambes, bras, buste, veste, ceinture, genouilleres } from './communs.js';
import { surface, manteau, colHaut, revers, epaulieres, foulee } from './_mystere.js';
const ACIER = '#d3d9e2', ACIER2 = '#9aa5b5', SOMBRE = '#2a2f3d', NOIR = '#1b1e28', CREME = '#efe6d3', FAUVE = '#d49a52', TURQ = '#35f0e2', Y = .85;
/* surface du casque : a = angle (0 = devant), h = −1…1, e = échelle */
const casque = (a, h, e = 1) => { const r = Math.sqrt(Math.max(0, 1 - h * h)), b = Math.max(0, -h), R = r ** .82; return [Math.sin(a) * R * .17 * (1 - .2 * b * b) * e, Y + h * (h > 0 ? .182 : .17) * e, Math.cos(a) * R * (.162 + (Math.cos(a) > 0 ? .012 * b : 0)) * (1 - .06 * b) * e]; };
const PI = Math.PI, ligne = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
export default {
  graine: 22, col: .668, cou: .1, haut: 1.1, anime: foulee,
  construire(A, couleur) {
    const { k, sur } = A;
    jambes(A, { pantalon: SOMBRE, bottes: NOIR, semelle: '#101218', revers: '#3c4354', haut: .165 }); genouilleres(A, { c: '#6b768a', sangle: NOIR, y: .222 });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) {
      sur('pied' + L, () => { galet(k, 'metal', ACIER2, d => { d.set(d.x * .046, Math.max(-.1, d.y) * .034, d.z * .046); }, s * .076, .042, .078, 4); k.boite('lisse', '#6b768a', .05, .05, .014, s * .0735, .085, .062, 0, -.05); });
      sur('jambe' + L, () => { k.boite('lisse', '#4a5266', .02, .06, .05, s * .137, .275, .004, 0, 0, s * .1); });
    }
    bras(A, { manche: SOMBRE, gant: NOIR, ep: 1.02 });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) sur('main' + L, () => { k.pousse(s * .2085, .405, .036, 0, 1, -.42, s * .12); k.tour('metal', ACIER, [[.046, -.026], [.057, -.02], [.0605, .02], [.059, .066], [.047, .074]], 22); for (const h of [-.016, .06]) k.tore('metal', ACIER2, .058, .0055, 0, h, 0, { rx: PI / 2, n: 20 }); k.pousse(s * .058, .022, .012, s * 1.35); k.boite('metal', '#6b768a', .036, .05, .012, 0, -.024, .0); k.eclat = 1.25; k.boite('lumineux', TURQ, .018, .03, .006, 0, -.014, .007); k.tire(); k.tire(); });
    manteau(A, { c: CREME, doublure: FAUVE, lisere: '#c08a48', bas: .125, r: .212, rh: .134, ouvert: 1.35, evase: .45, pointe: .025, gros: .0055 });
    sur('torse', () => {
      buste(k, 'lisse', SOMBRE, 1.02);
      /* plastron : deux pectoraux, abdominaux, emblème ailé */
      surface(k, 'metal', '#66738c', 28, 14, (u, v) => { const a = (u * 2 - 1) * (.98 - .34 * v * v), y = .612 - .118 * v - .016 * v * v * Math.cos(a * 1.5), b = Math.sin(Math.min(1, v * 1.02) * PI) ** .35 * Math.max(0, Math.cos((u * 2 - 1) * 1.5708)) ** .3, R = .114 + .02 * b + .006 * Math.exp(-((a / .09) ** 2)); return [Math.sin(a) * R, y, Math.cos(a) * R * .84]; });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) surface(k, 'lisse', '#465069', 8, 6, (u, v) => { const a = s * (.05 + (s > 0 ? u : 1 - u) * (.52 - i * .05)), b = Math.sin(v * PI) ** .4 * Math.sin((.04 + .92 * u) * PI) ** .4, R = .106 + .013 * b; return [Math.sin(a) * R, .476 - i * .034 - v * .03, Math.cos(a) * R * .84]; });
      k.eclat = 1.35; for (const s of [-1, 1]) { corne(k, 'lumineux', TURQ, [[s * .006, .548, .121], [s * .034, .563, .1165], [s * .07, .59, .0965]], .0065, .003, 8, 6); corne(k, 'lumineux', TURQ, [[s * .01, .535, .121], [s * .034, .544, .1165], [s * .058, .56, .105]], .0045, .002, 6, 6); } k.boule('metal', ACIER, .016, 0, .54, .12, { n: 14, sz: .5 }); k.boule('lumineux', TURQ, .0095, 0, .54, .126, { n: 12, sz: .5 });
    });
    veste(A, { c: CREME, ouvert: 1.4, g: 1.03 }); revers(A, { c: '#fbf5e8', lisere: '#c08a48', ouvert: 1.4, l: .42, g: 1.03, gros: .0055 }); colHaut(A, { c: CREME, doublure: FAUVE, lisere: '#c08a48', H: .105, ouvert: 1.9 });
    /* dos : longue couture et martingale */
    sur('torse', () => { corne(k, 'lisse', '#d8c9a8', ligne(6, i => [0, .4 + i * .22, -.119 + (i > .8 ? (i - .8) * .07 : 0)]), .004, .004, 10, 5); });
    epaulieres(A, { c: ACIER, bord: ACIER2, coeur: TURQ, r: .077 });
    ceinture(A, { c: '#4a3a30', r: .148, sz: .87, y: .346, boucle: '#c9ced8', poches: [[.95, '#6d5a48'], [-.95, '#6d5a48'], [2.4, '#6d5a48']] });
    sur('tete', () => {
      corne(k, 'lisse', NOIR, [[0, .65, 0], [0, .74, 0]], .06, .07, 3, 16);
      surface(k, 'cristal', '#141a26', 40, 22, (u, v) => casque(u * 2 * PI, Math.cos(v * PI), .945)); // visière
      /* calotte : elle s'arrête au-dessus des yeux, descend jusqu'à la nuque */
      const AB = .95, sourcil = a => .2 - .1 * (1 - borne(Math.abs(a) / .8)) ** 2, G = [...ligne(24, i => -AB + 2 * AB * i)], T = [...ligne(18, i => -PI + (PI - AB - .02) * i), ...G, ...ligne(18, i => AB + .02 + (PI - AB - .02) * i)], N = T.length - 1;
      surface(k, 'lisse', ACIER, N, 20, (u, v) => { const a = T[Math.round(u * N)], bas = Math.abs(a) <= AB + .001 ? sourcil(a) : -.97; return casque(a, Math.cos(Math.acos(bas) * v), 1.02); });
      corne(k, 'lisse', ACIER2, [...ligne(5, i => casque(-AB, -.3 + .46 * i, 1.012)), ...G.slice(1, -1).filter((_, i) => i % 2).map(a => casque(a, sourcil(a), 1.012)), ...ligne(5, i => casque(AB, .16 - .46 * i, 1.012))], .0078, .0078, 70, 6, { bouts: true });
      /* joues et menton : deux plaques séparées par une grille */
      for (const s of [-1, 1]) { const dedans = h => .3 + .5 * lisse(-.42, -.2, h) * .9, dehors = AB + .05, h0 = -.2, h1 = -.93; surface(k, 'lisse', ACIER, 12, 12, (u, v) => { const h = h0 + (h1 - h0) * v, i = dedans(h), q = s < 0 ? u : 1 - u; return casque(-s * -1 * (i + (dehors - i) * (s < 0 ? 1 - q : 1 - q)), h, 1.03); }); corne(k, 'lisse', ACIER2, ligne(14, i => { const h = h0 + (h1 - h0) * i; return casque(s * dedans(h), h, 1.02); }), .0068, .0068, 24, 6, { bouts: true }); }
      for (let i = -1; i <= 1; i++) { const p = casque(i * .13, -.55, .97); k.boite('metal', '#6b768a', .009, .05, .012, p[0], p[1] - .025, p[2]); }
      /* arête centrale et plaques latérales */
      corne(k, 'metal', ACIER2, ligne(16, i => { const h = .2 + i * 2.2; return h < 1.5708 - .0 ? casque(0, Math.sin(h), 1.02) : casque(PI, Math.sin(PI - h), 1.02); }), .015, .013, 26, 8, { bouts: true });
      for (const s of [-1, 1]) {
        corne(k, 'lisse', ACIER2, ligne(12, i => casque(s * (.62 + i * 1.9), .5 + .18 * Math.sin(i * PI), 1.02)), .0045, .0045, 20, 5);
        k.pousse(s * .172, Y - .012, -.004, s * PI / 2); k.tour('metal', ACIER2, [[.047, -.02], [.05, .008], [.043, .018], [.03, .019]], 26, 0, 0, 0, { rx: PI / 2 }); k.tour('lisse', SOMBRE, [[.001, .012], [.032, .012]], 20, 0, 0, 0, { rx: PI / 2 }); k.eclat = 1.3; k.tore('lumineux', TURQ, .021, .0045, 0, 0, .0165, { n: 20 }); k.boule('metal', ACIER, .011, 0, 0, .014, { n: 10, sz: .6 }); k.tire();
        galet(k, 'lisse', ACIER, d => { const u = .5 + .5 * d.y; d.set(d.x * .011, d.y * .05, d.z * .028 * (1 - .65 * u) - .04 * u * u); }, s * .186, Y + .055, -.012, 5);
        /* yeux */ const p = casque(s * .4, .0, .955); k.pousse(p[0], p[1], p[2], s * .42, 1, .02, s * .13); k.eclat = 1.45; galet(k, 'lumineux', '#0fe3df', d => { const q = .5 + .5 * d.x * s; d.set(d.x * .047, d.y * (.021 + .008 * q) - .003 * (1 - q), d.z * .009); }, 0, 0, 0, 5); k.eclat = 1.1; k.boule('lumineux', '#ffffff', .0075, .014, .009, .0075, { n: 10, sx: 1.2, sz: .4 }); k.boule('lumineux', '#c8fffb', .004, -.014, -.008, .0085, { n: 6, sz: .4 }); k.tire();
      }
      /* nuque : grille d'aération */
      for (let i = 0; i < 3; i++) corne(k, 'lisse', '#59647a', ligne(6, u => casque(PI + (u - .5) * (.9 - i * .14), -.3 - i * .17, 1.018)), .0065, .0065, 10, 5, { bouts: true });
    });
  },
};
