/* EXPLORATRICE : carré turquoise, casque audio blanc à petite antenne, long manteau crème à poignets turquoise, combinaison noire à lignes lumineuses. */
import { corne, galet, lisse, melange, bras, buste, calotte, veste, ceinture, ecusson } from './communs.js';
import { minois, meches, casque, jambesSur, botte, coussin, surBuste, poche, auPoignet } from './_humains.js';
import { manteau, revers, surVeste, foulee } from './_mystere.js';
const CREME = '#e9d3a8', CREME2 = '#f8ebcd', DOUBLE = '#b0916f', TURQ = '#1fa7a2', VIF = '#46ead8', OR = '#f2b440', NOIR = '#23262f', NOIR2 = '#30343f', CUIR = '#7b4a26', TIF = '#1fa9a8', PEAU = '#b3866a', Y = .835, PI = Math.PI;
export default {
  graine: 6, rythme: 5.1, col: .666, cou: .098, haut: 1.2,
  os: { antenne: ['tete', -.035, Y + .2, .004] },
  anime(os, t, dt, o) { foulee(os, t, dt, o); const { m, p, d } = o; os.antenne.rotation.set(.05 * Math.sin(t * 3.3 + d) - m * (.1 + .12 * Math.sin(p * 2)), 0, .06 * Math.sin(t * 2.4 + d)); },
  construire(A) {
    const { k, sur } = A, lueur = f => { const e = k.eclat; k.eclat = 1.1; f(); k.eclat = e; };
    /* combinaison noire, bottines à lacets et semelle turquoise */
    jambesSur(A, { c: NOIR, r0: .072, r1: .053, bas: .12, pli: .001, chausse: x => { botte(k, x, { c: NOIR2, bout: '#3c4350', semelle: TURQ, lacet: '#4fd8cc', haut: .152, tours: 2 }); k.tore('lisse', TURQ, .0655, .0085, x, .15, -.004, { rx: PI / 2, n: 24 }); coussin(k, 'lisse', TURQ, .07, .016, .02, x, .05, .124, { n: 3 }); } });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) {
      sur('jambe' + L, () => lueur(() => corne(k, 'lumineux', VIF, [[s * .083, .345, .068], [s * .092, .3, .067], [s * .09, .25, .066]], .0042, .0042, 8, 6, { bouts: true })));
      sur('pied' + L, () => { k.pousse(s * .074, .212, .058, s * .1); coussin(k, 'lisse', TURQ, .058, .05, .02, 0, 0, 0, { n: 3, dur: 3 }); coussin(k, 'lisse', '#5fd9cd', .034, .012, .01, 0, .008, .0085, { n: 2 }); k.tire(); });
    }
    bras(A, { manche: CREME, gant: '#262a34', ep: 1.08 });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) sur('main' + L, () => auPoignet(k, s, () => { k.tour('lisse', TURQ, [[.026, .004], [.05, .002], [.06, -.002], [.0625, .014], [.061, .036], [.054, .042], [.046, .042]], 26); for (const h of [-.002, .038]) k.tore('lisse', OR, h > 0 ? .0585 : .0605, .0055, 0, h, 0, { rx: PI / 2, n: 26 }); k.pousse(s * .061, .018, .012, s * 1.38); coussin(k, 'lisse', '#ffd98a', .026, .02, .009, 0, 0, 0, { n: 2 }); k.tire(); k.pousse(s * .031, -.036, .014, s * 1.3); coussin(k, 'lisse', TURQ, .034, .028, .012, 0, 0, 0, { n: 3 }); k.tire(); }));
    /* long manteau */
    manteau(A, { c: CREME, doublure: DOUBLE, lisere: '#dfa65a', bas: .125, r: .214, rh: .133, ouvert: .98, evase: .5, pointe: .03, creux: .045, ourlet: .02, gros: .0055 });
    sur('torse', () => {
      buste(k, 'lisse', NOIR, .99); for (const s of [-1, 1]) { corne(k, 'lisse', '#3d4350', [[s * .052, .4, .083], [s * .044, .47, .0875], [s * .05, .54, .0905], [s * .062, .61, .075]], .0045, .0045, 14, 6); surBuste(k, s * .3, .548, .119, .8, () => coussin(k, 'lisse', '#2b7f80', .034, .03, .01, 0, 0, 0, { n: 3, rz: s * .3 })); }
      corne(k, 'lisse', '#3d4350', [[0, .39, .0925], [0, .45, .087], [0, .53, .0955]], .0036, .0036, 12, 5); lueur(() => { for (const s of [-1, 1]) corne(k, 'lumineux', VIF, [[s * .026, .4, .0905], [s * .023, .43, .0865], [s * .024, .465, .0875]], .0034, .0034, 8, 5, { bouts: true }); });
      corne(k, 'metal', OR, [[-.036, .598, .0905], [-.018, .578, .0965], [0, .57, .0985], [.018, .578, .0965], [.036, .598, .0905]], .0042, .0042, 16, 6); k.boule('metal', OR, .013, 0, .558, .0995, { n: 14, sz: .5 }); k.boule('cristal', VIF, .0075, 0, .558, .1055, { n: 10, sz: .5 });
    });
    veste(A, { c: CREME, ouvert: 1.0, g: 1.02 }); revers(A, { c: CREME2, lisere: TURQ, ouvert: 1.0, l: .42, y0: .47, g: 1.02, gros: .0075 });
    sur('torse', () => { /* poche turquoise à fermeture dorée, coutures du dos */
      surBuste(k, .98, .5, .1385, .84, () => { coussin(k, 'lisse', TURQ, .056, .05, .014, 0, 0, 0, { n: 3, dur: 3.4 }); coussin(k, 'metal', OR, .04, .0065, .006, 0, .009, .007, { n: 2, rz: .35 }); });
      corne(k, 'lisse', '#c4a778', [[-1.02, .56], [-1.8, .572], [-2.6, .575], [-3.14, .575], [-3.7, .575], [-4.5, .572], [-5.26, .56]].map(([a, y]) => surVeste(a, y, .002, 1.02)), .0036, .0036, 30, 5); corne(k, 'lisse', '#c4a778', [.4, .45, .51, .57].map(y => surVeste(PI, y, .002, 1.02)), .0036, .0036, 10, 5);
    });
    ecusson(A, { c: TURQ, bord: OR, cote: 1, motif: '#ffe08a' });
    ceinture(A, { c: CUIR, boucle: OR, r: .1235, sz: .84, y: .338 });
    sur('bassin', () => { k.boule('cristal', VIF, .0105, 0, .355, .1135, { n: 12, sz: .5 }); for (const s of [-1, 1]) surBuste(k, s * .98, .325, .153, .9, () => { coussin(k, 'lisse', s > 0 ? CUIR : TURQ, .056, .056, .028, 0, 0, 0, { n: 3 }); coussin(k, 'lisse', s > 0 ? melange(CUIR, '#ffffff', .16) : '#4cc4bd', .06, .022, .033, 0, .02, 0, { n: 2 }); k.boule('metal', OR, .0062, 0, .014, .018, { n: 8 }); }); });
    sur('tete', () => {
      minois(k, PEAU, { yeux: '#15719c', sourcils: '#14494d', joues: '#b85c4e', humeur: 'sourire', decide: .4, bouche: '#8a3b36' }); calotte(k, TIF, Y, { front: .5, gonfle: 1.12, bas: -.78, meches: .01 });
      /* dessus lisse, d'où partent les mèches */ galet(k, 'lisse', TIF, d => { const q = 1.06 + .115 * lisse(.42, .8, d.y); d.set(d.x * .165 * q, d.y * .17 * q, d.z * .156 * q * (d.z > 0 && d.y < .5 ? .8 : 1)); }, 0, Y, 0, 9);
      meches(k, TIF, [
        /* frange en pointes, la plus longue au milieu */
        [.034, .018, [-6, 70, 1.06], [-20, 46, 1.18], [-32, 26, 1.17], [-38, 9, 1.13]], [.034, .018, [0, 70, 1.06], [-6, 46, 1.19], [-10, 24, 1.18], [-9, 3, 1.13]], [.032, .018, [4, 70, 1.06], [8, 46, 1.19], [10, 27, 1.18], [7, 11, 1.14]], [.034, .018, [8, 70, 1.06], [24, 46, 1.18], [30, 26, 1.17], [30, 8, 1.13]], [.032, .018, [-12, 68, 1.06], [-38, 44, 1.17], [-50, 22, 1.17], [-52, 4, 1.14]], [.032, .018, [12, 68, 1.06], [38, 44, 1.17], [50, 22, 1.17], [52, 4, 1.14]],
        /* longues mèches qui encadrent le visage */
        ...[-1, 1].flatMap(s => [[.036, .022, [s * 40, 58, 1.1], [s * 60, 24, 1.18], [s * 62, -12, 1.17], [s * 55, -42, 1.2], [s * 42, -56, 1.27]], [.028, .018, [s * 46, 50, 1.1], [s * 68, 14, 1.17], [s * 72, -20, 1.16], [s * 66, -50, 1.24], [s * 60, -60, 1.36]]]),
        /* carré : deux rangs, pointes relevées */
        ...[100, 122, 144, 168, 192, 216, 238, 260].map((a, i) => [.044, .022, [180 + (a - 180) * .6, 50, 1.06], [a, 24, 1.13], [a, -8, 1.17], [a, -36, 1.2], [a + (a > 180 ? 5 : -5), -48 - i % 2 * 5, 1.36]]),
        ...[112, 134, 157, 180, 203, 226, 248].map((a, i) => [.04, .02, [a, 10, 1.0], [a, -14, 1.1], [a, -40, 1.14], [a, -56 - i % 2 * 4, 1.24]])], { n: 9, rad: 8 });
      casque(k, { c: '#f3eee6', c2: '#4a4650', arceau: '#f3eee6', lueur: '#5ff0e2', haut: .193, R: .192 }); for (const s of [-1, 1]) { k.pousse(s * .176, Y - .008, -.004, s * 1.5708 - s * .1); k.boule('cristal', '#1f8fc0', .0165, 0, 0, .0545, { n: 14, sz: .4 }); k.tire(); }
    });
    sur('antenne', () => { k.pousse(-.035, Y + .196, .004, 0, 1, .06, .12); k.tour('lisse', '#4a4650', [[.0175, 0], [.017, .012], [.01, .02], [.007, .026]], 16); corne(k, 'metal', '#d5dce6', [[0, .015, 0], [0, .05, 0], [.004, .088, 0]], .0058, .0048, 8, 8); k.boule('lisse', '#f7f4ee', .0165, .005, .1, 0, { n: 14, sy: 1.25 }); k.tire(); });
  },
};
