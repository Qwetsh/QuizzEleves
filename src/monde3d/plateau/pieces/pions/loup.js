/* LE LOUP : éclaireur gris au masque clair, veste sombre à bandes turquoise, épaulières d'acier, bottes à attelles */
import { V3, corne, galet, melange, lisse, jambes, bras, buste, ceinture, genouilleres } from './communs.js';
import { tete, modeler, pelage, yeux, truffe, oreille, trait, bande, moustaches, coller, corps, epaulieres, brassards, anneauBras, lacets } from './_museaux.js';
const GRIS = '#7b838f', FONCE = '#454c58', CLAIR = '#eceae4', NUIT = '#263243', MANCHE = '#1f6675', TURQ = '#22b3ba', ACIER = '#c3cad6', OR = '#e8b85a', Y = .85;
export default {
  graine: 42, col: .682, cou: .1, haut: 1.14, os: { oreilleG: ['tete', .08, Y + .11, -.01], oreilleD: ['tete', -.08, Y + .11, -.01] },
  construire(A, col) { const { k, sur } = A;
    jambes(A, { pantalon: '#262a35', bottes: '#343843', semelle: '#171a22', revers: '#dcdcd6', haut: .165, large: .88 });
    /* bottes à attelles : montants clairs, sangle et plaque de tibia */
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) { sur('pied' + L, () => { const x = s * .0735; k.tore('lisse', '#dcdcd6', .0645, .0085, x, .1, -.003, { rx: Math.PI / 2, n: 22 }); k.boite('lisse', '#dcdcd6', .046, .05, .016, x, .104, .06, 0, -.06); k.boite('metal', ACIER, .026, .016, .01, x, .12, .07); for (const q of [-1, 1]) { k.boite('lisse', '#dcdcd6', .013, .12, .032, x + q * .0655, .045, -.002); k.boule('metal', ACIER, .011, x + q * .073, .06, -.002, { n: 10, sx: .5 }); } });
      sur('jambe' + L, () => corne(k, 'lisse', TURQ, [[s * .1225, .37, .006], [s * .1255, .3, .008], [s * .1245, .24, .009]], .0062, .0055, 8, 6, { bouts: true })); }
    genouilleres(A, { c: '#3f9aa3', sangle: '#1c2029', large: 1.03 });
    bras(A, { manche: MANCHE, gant: '#8f959f', poignet: null, doigts: 3, ep: 1.03 });
    const B = corps(1.07);
    sur('torse', () => { buste(k, 'lisse', NUIT, 1.07);
      for (const s of [-1, 1]) { bande(k, B, TURQ, [[s * .034, .38, .1], [s * .036, .47, .1], [s * .044, .56, .1], [s * .05, .62, .08]], .0125, { bout: [0, 0], h: .005, n: 12 }); bande(k, B, '#1d8a94', [[s * .12, .385, .03], [s * .115, .46, .03], [s * .125, .54, .03]], .02, { bout: [0, 0], h: .004, n: 10 });
        /* harnais */ bande(k, B, '#5a4334', [[s * .078, .375, .09], [s * .076, .46, .09], [s * .086, .55, .09], [s * .084, .625, .05], [s * .08, .64, -.02], [s * .078, .56, -.09], [s * .05, .46, -.1], [s * .02, .38, -.1]], .0125, { bout: [0, 0], h: .008, n: 34 }); k.boite('metal', OR, .034, .026, .01, s * .081, .5, .089, s * .5); k.boite('lisse', '#6d5240', .036, .046, .024, s * .078, .405, .09, s * .5); k.boite('lisse', '#8a6a52', .04, .015, .028, s * .078, .443, .09, s * .5); }
      corne(k, 'metal', ACIER, [[0, .375, .1], [0, .44, .0935], [0, .53, .1045], [0, .6, .1]], .0055, .0055, 12, 6); k.boite('metal', ACIER, .014, .026, .012, 0, .565, .104);
      /* dos : plaque d'acier et bandes */ galet(k, 'metal', '#8d95a6', d => { d.set(d.x * .036, d.y * .052, d.z * .016); }, 0, .545, -.102, 5); k.boule('cristal', TURQ, .016, 0, .56, -.116, { n: 12, sz: .5 }); });
    ceinture(A, { c: '#5a3f2c', boucle: OR, r: .128, poches: [[1.05, '#5f4a3a'], [-1.05, '#5f4a3a'], [2.5, '#4d3b30'], [-2.5, '#4d3b30']] });
    epaulieres(A, { c: ACIER, bord: '#eef1f6', motif: ['#2b6f86', OR] }); brassards(A, { c: '#8d95a6', bord: ACIER, joyau: TURQ });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) sur('bras' + L, () => anneauBras(k, s, .47, TURQ, { r: .046, e: .0085 }));
    /* tête : plus large et plus longue de museau que le renard, collerette */
    const f = tete({ crane: [.15, .142, .142], leve: .022, joue: [.078, -.045, .012, .088], museau: { y0: -.04, z0: .085, r0: .07, y1: -.056, z1: .236, r1: .035, sx: .86, k: .055 }, menton: { y: -.092, z: .19, r: .022 }, orbite: [.069, .02, .034], arcade: .01,
      meches: [[[.11, .01, -.02], [.196, .008, -.055], .045, .007], [[.105, -.03, -.005], [.214, -.058, -.035], .05, .008], [[.1, -.07, .005], [.186, -.118, -.02], .048, .009], [[.06, -.1, .035], [.098, -.158, .045], .038, .008], [[.045, -.05, -.1], [.075, -.128, -.182], .055, .009], [[.09, -.02, -.08], [.156, -.075, -.135], .05, .008], [[.028, .135, .015], [.02, .188, .02], .024, .006, .018], [[.05, .12, -.04], [.045, .17, -.075], .026, .006, .02]] });
    const clair = (x, y, z) => { const a = Math.abs(x), b = -.034 + .052 * lisse(.055, .115, a) - .34 * Math.max(0, .05 - z) - .01 * lisse(.12, .2, z); return lisse(-.007, .007, b - y) * lisse(-.07, -.03, z); };
    const peint = pelage(GRIS, [[FONCE, (x, y, z) => .85 * lisse(.03, .12, y - .35 * z)], [FONCE, (x, y, z) => .7 * lisse(.02, -.1, z) * lisse(-.12, 0, y)], [FONCE, (x, y, z) => .6 * lisse(.022, .008, Math.abs(x)) * lisse(.1, .13, z) * lisse(.09, .02, y)], [CLAIR, clair]]);
    sur('tete', () => { k.pousse(0, Y, 0); modeler(k, 'lisse', f, peint, [-.235, -.21, -.2, .235, .21, .285], .0109);
      yeux(k, f, .069, .018, { r: .0325, iris: '#e0a21c', ry: .42, cerne: '#1f2027', dedans: -.001, coin: .3, paup: { c: '#6a727e', cil: '#1c1c24', y: .64, pente: .17 } });
      for (const s of [-1, 1]) { bande(k, f, CLAIR, [[s * .034, .06, .16], [s * .06, .073, .15], [s * .094, .064, .13]], .0105, { h: .006 }); trait(k, f, '#3a3138', [[0, -.08, .255], [s * .018, -.092, .232], [s * .044, -.09, .185], [s * .072, -.066, .13]], .0038, { r1: .0022 }); for (const [y, z] of [[-.054, .205], [-.066, .19], [-.052, .178]]) { const p = coller(f, V3(s * .05, y, z)); k.boule('lisse', '#5a545c', .0031, p.x, p.y, p.z, { n: 6 }); } }
      trait(k, f, '#3a3138', [[0, -.058, .268], [0, -.08, .258]], .0038, { n: 4 }); moustaches(k, f, [[[.05, -.055, .195], [.14, -.05, .185]], [[.05, -.068, .185], [.135, -.09, .165]]], '#33333c', .0018);
      truffe(k, 0, -.036, .264, .0315, '#1d1a20'); k.tire(); });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) sur('oreille' + L, () => { k.pousse(0, Y, 0); oreille(k, s, { pied: [.078, .098, -.012], haut: [.116, .25, -.03], r0: .054, r1: .009, plat: .78, avance: .034, dos: FONCE, dedans: '#d9cbc4', bord: GRIS }); k.tire(); });
  },
};
