/* LE RENARD : aviateur roux, blouson de cuir à col de mouton, lunettes au cou, grosse queue à bout blanc */
import { V3, corne, melange, lisse, jambes, bras, buste, ceinture, ecusson, touffes, poidsQueue } from './communs.js';
import { tete, modeler, pelage, yeux, truffe, oreille, trait, bande, fourreau, blouson, col as colLaine, lacets, lunettes, moustaches, coutures, coller } from './_museaux.js';
const ROUX = '#ee7420', ROUX2 = '#c9500f', BLANC = '#fff3e0', NOIR = '#2b1d1c', CUIR = '#7a4323', LAINE = '#f6e8cc', Y = .845;
const QUEUE = [[0, .372, -.085], [.02, .345, -.17], [.075, .325, -.265], [.145, .312, -.335], [.22, .338, -.372], [.268, .41, -.375], [.278, .495, -.355]];
export default {
  graine: 41, col: .68, cou: .096, haut: 1.18, queue: QUEUE, os: { oreilleG: ['tete', .085, Y + .1, -.01], oreilleD: ['tete', -.085, Y + .1, -.01] },
  construire(A, col) { const { k, sur } = A;
    jambes(A, { pantalon: '#34618f', bottes: '#54301f', semelle: '#2a1b17', revers: LAINE, haut: .165 }); lacets(A, { c: '#d9a45a', boucle: '#ffd070' });
    bras(A, { manche: CUIR, gant: '#4a4148', poignet: '#5b3320' });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) { sur('main' + L, () => { k.pousse(s * .212, .385, .045, 0, 1, -.3, s * .1); k.tore('lisse', '#c98a45', .0555, .006, 0, .009, 0, { rx: Math.PI / 2, n: 20 }); k.boite('metal', '#ffd070', .024, .024, .01, s * .03, -.003, .049, s * .55); k.boule('cristal', '#49c6e8', .008, s * .033, .009, .055, { n: 8, sz: .5 }); k.tire(); });
      sur('bras' + L, () => corne(k, 'lisse', '#5b3320', [[s * .13, .643, -.02], [s * .17, .612, -.02], [s * .222, .52, -.012]], .008, .008, 8, 6, { bouts: true })); }
    sur('torse', () => { buste(k, 'lisse', '#66724a', .97); for (const h of [.45, .5, .55]) k.boule('metal', '#ffd070', .0075, 0, h, .093 - (h - .45) * .02 + (h > .5 ? .006 : 0), { n: 8, sz: .5 }); });
    blouson(A, { c: CUIR, bord: '#d9a45a', ouvert: .72 }); coutures(A, '#5a2f18'); colLaine(A, { c: LAINE, c2: '#cfa977' });
    sur('torse', () => { for (const s of [-1, 1]) { k.pousse(s * .108, .352, .086, s * .82, 1, -.05); k.boite('lisse', '#6b391d', .062, .06, .018, 0, 0, 0); k.boite('lisse', '#935530', .068, .02, .024, 0, .048, 0); k.boule('metal', '#ffd070', .0065, 0, .056, .014, { n: 8 }); k.tire(); }
      /* lunettes au cou, sur la sangle */ k.pousse(0, .607, .148, 0, 1, -.16); lunettes(k, { e: .039, r: .029 }); k.tire(); for (const s of [-1, 1]) corne(k, 'lisse', '#3f251a', [[s * .07, .608, .142], [s * .112, .62, .117], [s * .157, .645, .04], [s * .15, .652, -.04]], .0085, .0085, 16, 6); });
    ceinture(A, { c: '#4a2c1e', r: .121 }); ecusson(A, { c: '#2f6fc0', cote: 1, motif: '#ffd070' });
    /* tête */
    const f = tete({ crane: [.147, .136, .138], leve: .02, joue: [.074, -.043, .015, .082], museau: { y0: -.045, z0: .085, r0: .06, y1: -.064, z1: .222, r1: .0245, sx: .9, k: .06 }, menton: { y: -.09, z: .17, r: .016 }, orbite: [.066, .01, .036], arcade: 0,
      meches: [[[.1, -.03, 0], [.197, -.055, -.03], .05, .007], [[.095, -.065, .005], [.172, -.112, -.02], .046, .008], [[.03, .13, .02], [.012, .178, .035], .022, .005, .016]] });
    const blanc = (x, y, z) => { x = Math.abs(x); return lisse(-.006, .007, -.024 - .3 * Math.max(0, .13 - z) - y + .18 * Math.max(0, x - .06)) * lisse(-.05, -.01, z); };
    const peint = pelage(ROUX, [[ROUX2, (x, y, z) => .5 * lisse(.05, -.1, z) * lisse(-.12, .1, y)], [ROUX2, (x, y, z) => .5 * lisse(.03, .008, Math.abs(x)) * lisse(.08, .12, z) * lisse(-.06, .06, y)], [BLANC, blanc], ['#8a3a14', (x, y, z) => .55 * lisse(.012, .0, Math.abs(Math.abs(x) - .05 + .12 * Math.max(0, z - .1)) ) * lisse(.1, .13, z) * lisse(.19, .15, z) * lisse(-.055, -.03, y) * lisse(.0, -.02, y)]]);
    sur('tete', () => { k.pousse(0, Y, 0); modeler(k, 'lisse', f, peint, [-.215, -.22, -.17, .215, .2, .27], .0102);
      yeux(k, f, .066, .008, { r: .034, iris: '#b5701a', haute: 1.35,  ry: .44, dedans: -.001, coin: .3, paup: { c: ROUX, y: .6, pente: .15 } });
      for (const s of [-1, 1]) { bande(k, f, '#ffd9a8', [[s * .036, .054, .15], [s * .06, .066, .14], [s * .09, .058, .12]], .0085, { h: .006 }); trait(k, f, '#4a2320', [[0, -.076, .232], [s * .014, -.086, .208], [s * .034, -.083, .17], [s * .056, -.066, .13]], .0034, { r1: .002 }); for (const [y, z] of [[-.058, .19], [-.068, .178], [-.056, .165]]) { const p = coller(f, V3(s * .04, y, z)); k.boule('lisse', '#8a4a2c', .0028, p.x, p.y, p.z, { n: 6 }); } }
      trait(k, f, '#4a2320', [[0, -.062, .245], [0, -.076, .235]], .0034, { n: 4 });
      moustaches(k, f, [[[.04, -.056, .185], [.125, -.05, .17]], [[.04, -.066, .175], [.12, -.085, .155]]], '#3a2420', .0018);
      truffe(k, 0, -.05, .243, .024);
      k.tire(); });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) sur('oreille' + L, () => { k.pousse(0, Y, 0); oreille(k, s, { pied: [.08, .088, -.012], haut: [.138, .282, -.03], r0: .062, r1: .008, plat: .72, avance: .036, dos: NOIR, dedans: '#ffe9d0', bord: ROUX }); k.tire(); });
    const Q1 = melange(ROUX, ROUX, 0), Q2 = melange(BLANC, BLANC, 0), Q3 = melange(ROUX2, ROUX, .2);
    sur(poidsQueue(QUEUE), () => fourreau(k, 'lisse', QUEUE, u => .034 + .066 * Math.sin(Math.min(1, u * 1.3) * 1.5708) * (1 - lisse(.6, 1, u)) - .032 * lisse(.62, 1, u), (u, a) => Q3.clone().lerp(Q1, lisse(0, .35, u)).lerp(Q2, lisse(-.012, .012, u - .68 - .035 * Math.sin(a * 6 + .5))), { n: 50, rad: 24, relief: (u, a) => 1 + .05 * lisse(.05, .25, u) * lisse(1, .8, u) * Math.sin(a * 6 + u * 9) }));
  },
};
