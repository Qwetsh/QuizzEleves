/* CAPITAINE : barbe courte, cheveux en bataille, long manteau bleu nuit à liserés dorés. */
import { galet, corne, melange, lisse, jambes, bras, buste, calotte, veste, ceinture } from './communs.js';
import { manteau, colHaut, revers, epaulieres, foulee } from './_mystere.js';
import { minois, meches } from './_humains.js';
const NUIT = '#22397e', NUIT2 = '#2f4d9c', DOUBLE = '#152450', OR = '#f2b440', CUIR = '#7a4a2a', BRUN = '#4a2c20', POIL = '#33221d', PEAU = '#d9955f', Y = .835;
export default {
  graine: 21, col: .66, cou: .1, haut: 1.1,
  construire(A, couleur) {
    const { k, sur } = A;
    jambes(A, { pantalon: '#333a55', bottes: CUIR, semelle: '#2c1c18', revers: '#99633a', haut: .19, large: .96 });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) sur('pied' + L, () => { for (const h of [.085, .14]) { k.tore('lisse', BRUN, .064, .0085, s * .0735, h, -.003, { rx: Math.PI / 2, n: 20 }); k.boite('metal', OR, .026, .022, .01, s * .0735, h - .011, .063); } galet(k, 'metal', OR, d => { d.set(d.x * .044, Math.max(-.1, d.y) * .034, d.z * .044); }, s * .076, .042, .079, 4); });
    bras(A, { manche: NUIT, gant: BRUN, poignet: NUIT2, ep: 1.04 });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) sur('main' + L, () => { k.pousse(s * .212, .385, .045, 0, 1, -.3, s * .1); for (const h of [-.006, .036]) k.tore('lisse', OR, h > 0 ? .051 : .055, .0065, 0, h, 0, { rx: Math.PI / 2, n: 22 }); k.boule('metal', OR, .011, s * .055, .014, .01, { n: 10, sx: .5 }); k.tire(); });
    manteau(A, { c: NUIT, doublure: DOUBLE, lisere: OR, bas: .145, r: .205, rh: .134, ouvert: .56, evase: .5, pointe: .022 });
    sur('torse', () => { buste(k, 'lisse', '#8a5a36', 1.0); for (let i = 0; i < 4; i++) k.boule('metal', OR, .0095, 0, .418 + i * .047, [.089, .094, .098, .096][i], { n: 10, sz: .6 }); for (const s of [-1, 1]) corne(k, 'lisse', BRUN, [[s * .034, .385, .09], [s * .032, .46, .092], [s * .036, .53, .0965], [s * .036, .61, .082]], .004, .004, 10, 5); });
    veste(A, { c: NUIT, ouvert: .82, g: 1.02 }); revers(A, { c: NUIT2, lisere: OR, ouvert: .82, l: .52, g: 1.02 }); colHaut(A, { c: NUIT, doublure: NUIT2, lisere: OR, H: .125 });
    epaulieres(A, { c: '#d99a35', bord: '#ffd77a', coeur: couleur });
    ceinture(A, { c: BRUN, r: .147, sz: .87, y: .346, poches: [[.78, CUIR], [-.78, CUIR], [2.5, CUIR]] });
    sur('tete', () => {
      minois(k, PEAU, { yeux: '#4a2a18', sourcils: '#2a1914', y: Y, joues: '#c9644a', cils: 0, epais: 1.3, decide: .55, humeur: 'coin', bouche: '#8f4236' });
      /* barbe courte : elle épouse la mâchoire, laisse les joues libres et remonte en pattes devant les oreilles */
      galet(k, 'lisse', POIL, d => { const b = Math.max(0, -d.y), f = Math.max(0, d.z), a = Math.abs(Math.atan2(d.x, d.z)), h = -.38 - .12 * lisse(.2, .5, a) + .8 * lisse(.86, 1.26, a), q = lisse(h + .06, h - .06, d.y) * lisse(1.62, 1.46, a), o = .9 + q * (.175 + .01 * Math.sin(a * 14)); d.set(d.x * .163 * (1 - .3 * b * b) * o, d.y * (.168 + .006 * f) * (.92 + q * .12), d.z * .152 * (1 - .1 * b) * o); }, 0, Y, 0, 12);
      for (const s of [-1, 1]) { corne(k, 'lisse', POIL, [[s * .002, Y - .068, .148], [s * .022, Y - .07, .1475], [s * .043, Y - .09, .134]], .0105, .007, 8, 7, { bouts: true });
        galet(k, 'lisse', PEAU, d => { d.set(d.x * .02, d.y * .038, d.z * .028); }, s * .171, Y - .012, -.012, 4); k.boule('lisse', melange(PEAU, '#c8604a', .4), .017, s * .1865, Y - .01, -.008, { n: 10, sx: .4, sy: 1.25 }); }
      corne(k, 'lisse', '#8f4236', [[-.026, Y - .0885, .1395], [-.012, Y - .0965, .143], [.012, Y - .0955, .143], [.027, Y - .084, .1395]], .0058, .0058, 10, 6, { bouts: true });
      calotte(k, POIL, Y, { front: .56, gonfle: 1.085, bas: -.5, meches: .012 });
      /* cheveux courts en bataille, ramenés vers l'arrière */
      meches(k, POIL, [
        ...[[0, 6], [-22, -14], [22, 31], [-43, -36], [43, 54], [-60, -54], [60, 70]].map(([a, b], i) => [.037, .025, [a, 27 + (i % 3) * 2 - Math.abs(a) * .12, 1.0], [a, 44, 1.24 - i % 2 * .03], [b, 68, 1.4 + (i % 3) * .035], [b + 16, 82, 1.47 + (i % 3) * .05]]),
        ...[[-10, 0], [16, 24], [-40, -30], [44, 54], [-72, -66], [76, 84]].map(([a, b], i) => [.042, .028, [a, 58 - Math.abs(a) * .22, 1.0], [b, 70 - Math.abs(a) * .3, 1.3], [b * 1.5, 78 - Math.abs(a) * .42, 1.45], [b * 2 + 12, 74 - Math.abs(a) * .5, 1.56 - i % 2 * .05]]),
        ...[[180, 176], [150, 146], [210, 216], [122, 118], [238, 242]].map(([a, b], i) => [.046, .03, [a, 74, 1.0], [a, 64, 1.28], [b, 48, 1.38 + i % 2 * .04], [b, 34, 1.46 + i % 2 * .05]]),
        ...[108, 132, 156, 180, 204, 228, 252].map((a, i) => [.04, .021, [a, 48, .98], [a, 28, 1.15], [a + 3, 4, 1.19], [a + 5, -10 - i % 2 * 5, 1.23]]),
        ...[140, 166, 194, 220].map((a, i) => [.036, .017, [a, 10, .98], [a, -8, 1.11], [a + 1, -22, 1.12], [a + 2, -33 - i % 2 * 4, 1.12]]),
      ], { n: 8, rad: 8 });
    });
  },
  anime: foulee,
};
