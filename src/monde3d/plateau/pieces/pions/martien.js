/* MARTIEN : tête d'insecte verte et ronde, gros yeux violets, antennes à boule qui dansent au vent, tenue d'explorateur beige. */
import { galet, corne, melange, lisse, jambes, bras, buste, ceinture, genouilleres } from './communs.js';
const VERT = '#79b935', VERT2 = '#578f26', CLAIR = '#b4dc62', BEIGE = '#ecdcb4', BEIGE2 = '#cdb684', CUIR = '#7a4424', CUIR2 = '#9a5c32', FONCE = '#4e2c1c', LAITON = '#f0b548', VIOLET = '#4a22a8', Y = .872, PI = Math.PI;
const ligne = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/* crâne : d = direction unitaire → point ; plus large en haut, museau rond en bas devant */
const crane = (x, y, z, e = 1) => { const b = Math.max(0, -y), f = Math.max(0, z), m = Math.exp(-((x / .42) ** 2) - (((y + .52) / .3) ** 2)) * f; return [x * (.193 - .062 * b * b) * e, y * (.178 - .006 * b) * e, z * (.172 - .03 * b * b + .026 * m) * e]; };
const bones = L => ({ ['ant' + L]: ['tete', (L === 'G' ? 1 : -1) * .066, Y + .155, .03], ['bout' + L]: ['ant' + L, (L === 'G' ? 1 : -1) * .098, Y + .232, .042] });
export default {
  graine: 24, col: .672, cou: .1, haut: 1.2, os: { ...bones('G'), ...bones('D') },
  anime(os, t, _dt, { m, p, d }) { for (const [L, q] of [['G', 0], ['D', 1.3]]) { const v = Math.sin(t * 3.1 + d - q), w = Math.sin(t * 4.7 + d * 2 - q); os['ant' + L].rotation.set(-.05 - .05 * v - m * (.2 + .1 * Math.sin(p * 2 + q)), 0, -.05 - .06 * v); os['bout' + L].rotation.set(-.06 - .09 * w - m * (.22 + .2 * Math.sin(p * 2 - .8 + q)), 0, -.08 - .12 * w); } },
  construire(A, couleur) {
    const { k, sur } = A;
    jambes(A, { pantalon: BEIGE, bottes: CUIR, semelle: '#33201a', revers: CUIR2, haut: .15, large: 1.02 }); genouilleres(A, { c: CUIR2, sangle: FONCE, y: .232, large: 1.05 });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) {
      sur('pied' + L, () => { galet(k, 'lisse', CUIR2, d => { d.set(d.x * .046, Math.max(-.1, d.y) * .035, d.z * .046); }, s * .076, .042, .078, 4); for (const h of [.078, .108]) k.boite('lisse', BEIGE, .044, .009, .012, s * .0735, h, h > .1 ? .0605 : .0615); k.boule('metal', LAITON, .008, s * .074 + s * .044, .232, .036, { n: 8 }); });
      sur('jambe' + L, () => { k.boite('lisse', BEIGE2, .014, .062, .062, s * .126, .275, .004, 0, 0, s * .12); k.boite('lisse', CUIR2, .017, .018, .066, s * .128, .325, .004, 0, 0, s * .12); });
    }
    bras(A, { manche: BEIGE, gant: CUIR, poignet: CUIR2, ep: 1.12, doigts: 3 });
    sur('brasG', () => { k.pousse(.207, .556, .036, .95, 1, -.1, .3); k.boule('metal', LAITON, .029, 0, 0, 0, { n: 18, sz: .4 }); k.boule('cristal', couleur, .0225, 0, 0, .0055, { n: 16, sz: .5 }); k.eclat = 1.1; k.boule('lumineux', '#ffffff', .005, .007, .009, .015, { n: 8, sz: .5 }); k.tire(); });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) { sur('bras' + L, () => { galet(k, 'lisse', CUIR2, d => { d.set(d.x * .034, d.y * .036, d.z * .02); }, s * .192, .497, -.05, 4); }); }
    sur('torse', () => {
      buste(k, 'lisse', BEIGE, 1.08); k.tour('lisse', BEIGE2, [[.06, .628], [.1, .636], [.104, .664], [.08, .672]], 26, 0, 0, 0, { sz: .9 });
      corne(k, 'lisse', BEIGE2, [[0, .385, .1], [0, .45, .0965], [0, .53, .106], [0, .62, .084]], .0085, .0085, 14, 6); for (let i = 0; i < 4; i++) k.boule('metal', LAITON, .0085, 0, .412 + i * .05, [.103, .1, .107, .107][i], { n: 10, sz: .6 });
      /* bretelles : devant, par-dessus l'épaule, croisées dans le dos */
      for (const s of [-1, 1]) {
        corne(k, 'lisse', CUIR, [[s * .066, .375, .088], [s * .067, .45, .087], [s * .072, .54, .0945], [s * .082, .61, .078], [s * .088, .652, 0], [s * .078, .61, -.075], [s * .04, .53, -.102], [s * .002, .48, -.1], [-s * .045, .42, -.09], [-s * .066, .375, -.09]], .0135, .0135, 40, 7);
        k.pousse(s * .0715, .515, .1, s * .5); k.boite('metal', LAITON, .036, .026, .009, 0, 0, 0); k.boite('lisse', FONCE, .02, .012, .011, 0, .007, 0); k.tire();
        k.pousse(s * .082, .4, .083, s * .6); k.boite('lisse', CUIR2, .05, .05, .022, 0, 0, 0); k.boite('lisse', CUIR, .054, .018, .026, 0, .036, 0); k.boule('metal', LAITON, .0055, 0, .04, .014, { n: 8 }); k.tire();
      }
      k.tore('metal', LAITON, .02, .006, 0, .482, -.113, { n: 20 });
      /* tapis de sol roulé, porté bas dans le dos */
      k.cyl('tissu', VERT2, .04, .04, .2, 18, 0, .395 - .1, -.142, { rz: PI / 2 }); for (const s of [-1, 1]) { k.tore('lisse', CUIR, .042, .0075, s * .058, .395, -.142, { ry: PI / 2, n: 20 }); k.tore('tissu', CLAIR, .022, .006, s * .1005, .395, -.142, { ry: PI / 2, n: 14 }); }
    });
    ceinture(A, { c: FONCE, r: .134, sz: .84, y: .335, boucle: LAITON, poches: [[.72, CUIR2], [-.72, CUIR2], [1.5, CUIR], [-1.5, CUIR]] });
    sur('tete', () => {
      corne(k, 'lisse', VERT2, [[0, .65, 0], [0, .74, 0]], .055, .07, 3, 16);
      galet(k, 'lisse', VERT, d => { d.set(...crane(d.x, d.y, d.z)); }, 0, Y, 0, 13);
      /* taches de peau, posées à fleur du crâne */
      const tache = (a, h, r, c = VERT2, sx = 1) => { const q = Math.sqrt(1 - h * h), p = crane(Math.sin(a) * q, h, Math.cos(a) * q, 1); k.pousse(p[0], Y + p[1], p[2], a, 1, -Math.asin(h)); k.boule('lisse', c, r, 0, 0, -.001, { n: 12, sx, sz: .16 }); k.tire(); };
      for (const [a, h, r] of [[.16, .72, .02], [-.22, .62, .014], [-.05, .5, .01], [.5, .78, .014], [-.55, .8, .018], [1.5, .35, .024], [1.75, .02, .015], [1.35, .62, .013], [-1.5, .4, .021], [-1.8, .1, .016], [-1.4, -.2, .012], [2.4, .55, .028], [2.8, .2, .02], [-2.5, .5, .024], [-2.9, .05, .026], [-2.2, .15, .014], [2.3, -.1, .018], [3.1, .75, .02], [-2.6, -.3, .014], [2.9, -.35, .014]]) tache(a, h, r);
      for (const s of [-1, 1]) {
        /* gros yeux brillants, bordés d'un bourrelet */
        k.pousse(s * .1, Y + .012, .1155, s * .6, 1, -.04, -s * .28);
        galet(k, 'lisse', VERT2, d => { d.set(d.x * .078, d.y * .0875, d.z * .036); }, 0, 0, -.004, 6);
        galet(k, 'cristal', VIOLET, d => { d.set(d.x * .069, d.y * .078, d.z * .048); }, 0, 0, .004, 8);
        galet(k, 'cristal', '#8a4df0', d => { d.set(d.x * .049, d.y * .036, d.z * .02); }, -s * .003, -.029, .0285, 5);
        k.eclat = 1.1; k.boule('lumineux', '#ffffff', .0185, .017, .03, .0425, { n: 14, sz: .35, sy: 1.2 }); k.boule('lumineux', '#e4d2ff', .0085, -.02, -.012, .0475, { n: 10, sz: .35 }); k.tire();
        k.boule('lisse', '#4f7d20', .0055, s * .014, Y - .062, .1715, { n: 8, sy: 1.3, sz: .5 });
        { const q = crane(s * .64, -.55, .537); k.pousse(q[0], Y + q[1], q[2], s * .82, 1, .5); } k.boule('lisse', '#ee9a68', .022, 0, 0, .001, { n: 12, sy: .62, sz: .22 }); k.tire();
        k.pousse(s * .066, Y + .152, .03, 0, 1, 0, -s * .35); k.tour('lisse', VERT2, [[.034, -.006], [.027, .012], [.015, .02], [.001, .02]], 18); k.tire();
      }
      /* sourire */
      corne(k, 'lisse', '#3f6a1a', [[-.046, Y - .094, .147], [-.026, Y - .109, .1565], [0, Y - .1145, .159], [.026, Y - .109, .1565], [.046, Y - .094, .147]], .0062, .0062, 16, 7, { bouts: true });
    });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) sur((_x, y) => ['ant' + L, 'bout' + L, lisse(Y + .195, Y + .262, y)], () => { corne(k, 'lisse', VERT2, [[s * .066, Y + .155, .03], [s * .078, Y + .2, .036], [s * .1, Y + .236, .043], [s * .134, Y + .268, .05]], .012, .0085, 14, 9); galet(k, 'lisse', CLAIR, d => { d.multiplyScalar(.029); }, s * .142, Y + .277, .052, 5); });
  },
};
