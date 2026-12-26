/* LE TIGRE : capitaine orange rayé de noir, favoris blancs, long manteau crème à galons d'or, queue annelée */
import { V3, corne, galet, melange, lisse, jambes, bras, buste, ceinture, pans, pli, poidsQueue } from './communs.js';
import { tete, modeler, pelage, yeux, truffe, oreille, trait, bande, moustaches, coller, corps, membre, axeBras, blouson, coutures, epaulieres, brassards, fourreau, galonPans, lacets, anneauBras } from './_museaux.js';
const ORANGE = '#f28a1e', FONCE = '#d96a10', BLANC = '#fff5e4', NOIR = '#2a1b1c', CREME = '#efe4cb', OR = '#eab045', Y = .85;
const QUEUE = [[0, .325, -.075], [.04, .26, -.19], [.125, .215, -.285], [.225, .235, -.33], [.285, .325, -.335], [.3, .425, -.32]];
const long3 = (a, b, c) => Math.sqrt(a * a + b * b + c * c);
/* rayures du côté gauche (l'autre est en miroir) : points, demi-largeur, bouts effilés [début, fin] */
const RAYURES = [
  [[[-.002, .1, .14], [.028, .109, .13], [.06, .106, .12]], .0075, [0, 1]], [[[-.002, .126, .12], [.034, .134, .11], [.078, .122, .085]], .0085, [0, 1]], [[[-.002, .15, .085], [.04, .152, .07], [.07, .143, .05]], .009, [0, 1]], [[[.018, .072, .15], [.026, .086, .145], [.03, .1, .135]], .0055, [1, 1]],
  [[[-.002, .165, .02], [.04, .158, .012], [.07, .145, 0]], .01, [0, 1]], [[[-.002, .155, -.05], [.06, .135, -.055], [.115, .085, -.06]], .0105, [0, 1]], [[[-.002, .12, -.1], [.06, .1, -.1], [.13, .035, -.07]], .0105, [0, 1]], [[[-.002, .06, -.14], [.06, .04, -.13], [.13, -.02, -.08]], .0105, [0, 1]], [[[-.002, -.005, -.15], [.055, -.025, -.13], [.11, -.07, -.08]], .01, [0, 1]],
  [[[.108, .078, .09], [.138, .048, .07], [.15, .0, .06]], .0088, [1, 1]], [[[.146, .075, .03], [.165, .03, .025], [.172, -.025, .02]], .0098, [1, 1]], [[[.112, .012, .1], [.132, -.015, .085], [.133, -.05, .075]], .0068, [1, 1]], [[[.104, -.058, .1], [.132, -.082, .07], [.15, -.088, .04]], .0065, [1, 1]], [[[.15, .06, -.035], [.168, .01, -.035], [.172, -.03, -.035]], .009, [1, 1]]];
export default {
  graine: 44, col: .684, cou: .101, haut: 1.12, queue: QUEUE, os: { oreilleG: ['tete', .1, Y + .1, -.01], oreilleD: ['tete', -.1, Y + .1, -.01] },
  construire(A, col) { const { k, sur } = A, PANS = { bas: .14, r: .2, ouvert: .72, plis: 6, haut: .385, rh: .13 };
    jambes(A, { pantalon: '#2f3240', bottes: '#8f5524', semelle: '#4a2a18', revers: '#b57a3c', haut: .165, large: .84 }); lacets(A, { c: '#e8c078' });
    bras(A, { manche: CREME, gant: ORANGE, court: true, peau: ORANGE, ep: 1.05 });
    /* rayures des avant-bras et des mains */
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) { const M = membre(axeBras(s), .0425); sur(pli('bras' + L, 'main' + L, .5, .03), () => { for (const h of [.517, .488]) bande(k, M, NOIR, [[s * .236, h + .004, -.02], [s * .225, h, .032], [s * .185, h - .004, .046], [s * .15, h + .002, .02]], .0062, { h: .0035, n: 10 }); });
      sur('bras' + L, () => { anneauBras(k, s, .4, OR, { r: .055, e: .0075 }); });
      sur('main' + L, () => { k.pousse(s * .212, .385, .045, 0, 1, -.3, s * .1); for (const [y, z] of [[-.024, .012], [-.04, -.006]]) corne(k, 'lisse', NOIR, [[s * .012, y, z + .042], [s * .034, y + .003, z + .012], [s * .029, y + .008, z - .022]], .0052, .0015, 8, 6); k.tire(); }); }
    const B = corps(1);
    sur('torse', () => { buste(k, 'lisse', '#343748', 1); for (const s of [-1, 1]) { bande(k, B, OR, [[s * .04, .4, .1], [0, .465, .1], [-s * .045, .53, .1]], .0062, { h: .005, bout: [0, 0], n: 12 }); bande(k, B, OR, [[s * .04, .47, .1], [0, .52, .1], [-s * .045, .57, .1]], .0062, { h: .005, bout: [0, 0], n: 12 }); } });
    blouson(A, { c: CREME, bord: OR, m: 'lisse', ouvert: .8, bas: .366, evase: .133, g: 1.03 }); coutures(A, '#cdb98e', { r: .144, bas: .39 });
    pans(A, { c: CREME, lisere: OR, ...PANS }); galonPans(A, OR, PANS);
    ceinture(A, { c: '#6b3f26', boucle: OR, r: .146, sz: .85, y: .352, poches: [[1.15, '#8a5630'], [-1.15, '#8a5630']] });
    sur('torse', () => { for (const s of [-1, 1]) { /* revers à médaillon */ k.pousse(s * .082, .562, .1, s * .5, 1, -.12); k.boule('metal', OR, .025, 0, 0, 0, { n: 16, sz: .4 }); k.boule('cristal', '#3f8fb0', .016, 0, 0, .006, { n: 14, sz: .45 }); k.tire(); corne(k, 'lisse', '#dccba4', [[s * .106, .4, .092], [s * .104, .47, .09], [s * .11, .52, .092]], .0045, .0045, 8, 5, { bouts: true }); }
      galet(k, 'lisse', OR, d => { d.set(d.x * .03, d.y * .008, d.z * .01); }, 0, .47, -.113, 3); });
    epaulieres(A, { c: '#6f7a90', bord: OR, motif: ['#33485f', OR], lames: 2 }); brassards(A, { c: '#5d6a82', bord: OR, joyau: '#4fc3d8', r: .05, h: .062 });
    /* tête : large et ronde, museau court et puissant */
    const f = tete({ crane: [.158, .145, .142], leve: .02, joue: [.078, -.045, .015, .092], museau: { y0: -.04, z0: .08, r0: .064, y1: -.046, z1: .146, r1: .045, sx: .8, k: .05 }, menton: { y: -.1, z: .134, r: .025, k: .034 }, babines: { x: .032, y: -.066, z: .158, r: .04 }, orbite: [.07, .016, .034], arcade: 0,
      meches: [[[.115, .0, -.01], [.2, -.006, -.035], .046, .009], [[.11, -.04, .0], [.218, -.056, -.02], .052, .009], [[.1, -.075, .01], [.19, -.115, .0], .05, .01], [[.05, -.03, -.1], [.07, -.112, -.165], .055, .01], [[.1, -.03, -.06], [.15, -.098, -.1], .05, .01]] });
    const blanc = (x, y, z) => { const a = Math.abs(x); return Math.max(lisse(-.078, -.092, y) * lisse(-.03, .01, z), lisse(1.12, .9, long3(a / .083, (y + .084) / .055, 0)) * lisse(.07, .1, z), lisse(-.008, .008, .5 * (a - .1) - (y + .022) - .5 * Math.max(0, .02 - z)) * lisse(.07, .1, a - .1 * Math.min(0, y + .06)) * lisse(-.07, -.03, z), lisse(1.2, .8, long3((a - .066) / .038, (y - .06) / .026, 0)) * lisse(.03, .07, z)); };
    const peint = pelage(ORANGE, [[FONCE, (x, y, z) => .7 * lisse(.0, -.12, z)], [FONCE, (x, y, z) => .5 * lisse(.08, .15, y)], [BLANC, blanc]]);
    sur('tete', () => { k.pousse(0, Y, 0); modeler(k, 'lisse', f, peint, [-.235, -.215, -.19, .235, .185, .215], .0109);
      for (const [p, w, bout] of RAYURES) for (const s of [-1, 1]) bande(k, f, NOIR, p.map(([x, y, z]) => [x * s, y, z]), w, { h: .0036, n: 10, bout });
      yeux(k, f, .07, .014, { r: .0345, iris: '#d9921a', ry: .38, cerne: '#23181a', dedans: -.001, coin: .35, paup: { c: BLANC, cil: '#23181a', y: .6, pente: .18 } });
      for (const s of [-1, 1]) { trait(k, f, '#3a2020', [[0, -.076, .2], [s * .018, -.094, .19], [s * .044, -.094, .175], [s * .068, -.074, .15]], .0042, { r1: .0022 }); for (const [x, y] of [[.034, -.056], [.048, -.062], [.038, -.07], [.052, -.075]]) { const p = coller(f, V3(s * x, y, .2)); k.boule('lisse', '#4a3230', .0032, p.x, p.y, p.z, { n: 6 }); } }
      trait(k, f, '#3a2020', [[0, -.045, .2], [0, -.076, .2]], .0038, { n: 4 }); moustaches(k, f, [[[.044, -.055, .185], [.2, -.03, .16]], [[.048, -.066, .185], [.21, -.075, .155]], [[.044, -.077, .18], [.19, -.118, .15]]], '#ffffff', .0025);
      truffe(k, 0, -.034, .194, .024, '#e88a78', { narines: '#5a2a28', plat: .66, rx: -.2 }); k.tire(); });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) sur('oreille' + L, () => { k.pousse(0, Y, 0); oreille(k, s, { pied: [.098, .098, -.012], haut: [.152, .192, -.018], r0: .05, plat: .62, avance: .024, creux: .72, dos: NOIR, dedans: '#fbe6cc', bord: NOIR, ronde: 1, tourne: .3 }); galet(k, 'lisse', BLANC, d => { d.set(d.x * .02, d.y * .023, d.z * .011); }, s * .136, .152, -.048, 4, { ry: s * .3, rz: -s * .5 }); k.tire(); }); // l'ocelle blanc au dos de l'oreille
    const Q = melange(ORANGE, ORANGE, 0), Qf = melange(FONCE, FONCE, 0), Qn = melange(NOIR, NOIR, 0), Qb = melange(BLANC, BLANC, 0), AN = [.32, .46, .59, .71, .82], an = (u, a) => Math.max(lisse(.9, .912, u), ...AN.map(q => lisse(.03, .021, Math.abs(u - q - .008 * Math.sin(a * 3 + q * 30)))));
    sur(poidsQueue(QUEUE), () => fourreau(k, 'lisse', QUEUE, u => (.036 - .006 * u) * Math.min(1, Math.sqrt(Math.max(0, 1 - u) * 11)), (u, a) => Qf.clone().lerp(Q, lisse(0, .3, u)).lerp(Qb, .55 * lisse(.4, .9, Math.sin(a)) * lisse(.2, .4, u)).lerp(Qn, an(u, a)), { n: 84, rad: 16, relief: (u, a) => 1 + .1 * an(u, a) * lisse(1, .93, u) }));
  },
};
