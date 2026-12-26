/* DRAGON : petit dragon violet dodu, ventre crème à grandes écailles, crête et cornes orange, harnais de cuir à gros cristal bleu. */
import { corne, galet, melange, lisse, pli, poidsQueue } from './communs.js';
import { tete, poser, regard, bouche, narines, ecailles, lame, coussin, sangle, brasReptile, membre, piedGriffu, queue } from './_reptiles.js';
const QUEUE = [[0, .33, -.06], [.004, .245, -.17], [.016, .165, -.285], [.04, .135, -.4], [.075, .175, -.505], [.11, .27, -.56], [.128, .375, -.55]];
/* Rayon du corps en poire à la hauteur y (aplati de .92 en profondeur) */
const P = [[.262, .001], [.268, .07], [.29, .118], [.335, .155], [.385, .164], [.44, .155], [.5, .135], [.56, .114], [.61, .096], [.65, .072], [.675, .001]], SZ = .92;
const R = y => { let i = 0; while (i < P.length - 2 && P[i + 1][0] < y) i++; const [a, r] = P[i], [b, q] = P[i + 1], u = lisse(0, 1, (y - a) / (b - a)) * .3 + (y - a) / (b - a) * .7; return r + (q - r) * u; };
export default {
  graine: 61, col: .682, cou: .1, haut: 1.16, queue: QUEUE,
  construire(A, couleur) {
    const { k, sur } = A, violet = '#8250c8', clair = '#a877e6', sombre = '#5c34a0', creme = '#f3e6c8', orange = '#ff9a26', blanc = '#fff8ea', cuir = '#8a4f22', cuir2 = '#b87430', argent = '#cdd6e4', bleu = '#0a62d8', y = .875;
    /* corps d'un seul tenant : il se tord doucement entre le bassin et le buste */
    sur((_x, h) => ['bassin', 'torse', lisse(.34, .47, h)], () => {
      k.tour('lisse', violet, Array.from({ length: 23 }, (_, i) => { const h = .262 + i / 22 * .413; return [Math.max(.001, R(h)), h]; }), 36, 0, 0, 0, { sz: SZ });
      for (const [h, a, e] of [[.318, .62, .04], [.372, .74, .042], [.428, .74, .042], [.482, .68, .04], [.534, .66, .038], [.584, .62, .036]]) galet(k, 'lisse', melange(creme, '#ffffff', (h - .3) * .5), d => { const s = (Math.abs(d.x) ** 3 + Math.abs(d.y) ** 3 + 1e-9) ** (-1 / 3) * Math.hypot(d.x, d.y), u = d.x * s * a, v = h + d.y * s * e, r = R(v) + (d.z > 0 ? .013 * d.z ** .5 + .004 * (1 - d.y) : -.012); d.set(Math.sin(u) * r, v, Math.cos(u) * r * SZ); }, 0, 0, 0, 5);
    });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) { const x = s * .088;
      sur(pli('jambe' + L, 'pied' + L, .185, .045), () => membre(k, violet, [[s * .066, .385, -.004], [s * .09, .31, .014], [x * 1.04, .22, .01], [x * 1.07, .13, -.004], [x * 1.07, .06, -.004]], [.094, .116, .096, .067, .064], 16, 18));
      sur('pied' + L, () => { piedGriffu(k, violet, blanc, x * 1.1, s); }); }
    brasReptile(A, { manche: violet, main: violet, griffes: blanc, R: [.068, .068, .057, .06, .048], taille: 1.14, ecarte: .01 });
    sur('tete', () => {
      const M = a => y - .114 + .098 * lisse(.12, 1.05, Math.abs(a)), T = tete(k, violet, { centre: [0, y - .01, .02], n: 17, formes: [[0, y + .01, -.012, .186, .172, .172], [0, y - .068, .125, .118, .074, .112, .075], [.047, y - .045, .205, .036, .034, .034, .035], [.105, y - .06, .055, .07, .06, .07, .06], [.082, y + .082, .098, .05, .032, .042, .04]],
        teinte: (() => { const C = melange(creme, creme, 0), H = melange(clair, clair, 0), S = melange(sombre, sombre, 0); return (x, h, z, o) => { const a = Math.atan2(Math.abs(x), z - .02), b = M(a) - .16 * lisse(1.18, 1.75, a); o.lerp(H, .45 * lisse(y - .02, y + .16, h) * lisse(-.05, .12, z) + .3 * lisse(.15, .23, z)); o.lerp(S, .4 * lisse(.02, -.16, z)); o.lerp(C, lisse(b + .003, b - .004 - .045 * lisse(.95, 1.25, a), h) * 1); }; })() });
      bouche(k, T, { c: '#3f2160', y: M, A: .98 }); narines(k, T, { x: .046, y: y - .036, r: .0125, c: '#371a5c' });
      regard(k, T, { x: .094, y: y + .018, r: .054, sx: .82, iris: '#0b66e0', pupille: '#0a0a24', c: violet, haut: .92, arc: .5, penche: -.05, devant: .3 });
      /* crête : quatre lames, puis deux cornes */
      for (const [a, l, w] of [[.36, .13, .066], [-.2, .15, .066], [-.76, .105, .054], [-1.26, .072, .043]]) { const q = T.vers(0, Math.cos(a), Math.sin(a)); lame(k, orange, 0, q.p[1] - .012 * Math.cos(a), q.p[2] - .012 * Math.sin(a), { l, w, e: w * .52, courbe: .42, rx: a * .85, n: 4 }); }
      for (const s of [-1, 1]) { const q = T.vers(s * .72, .8, -.12); corne(k, 'lisse', orange, [[q.p[0] - s * .018, q.p[1] - .024, q.p[2]], [q.p[0] + s * .026, q.p[1] + .036, q.p[2] - .008], [q.p[0] + s * .036, q.p[1] + .092, q.p[2] - .045]], .034, .008, 9, 12, { bouts: true }); }
      for (const s of [-1, 1]) ecailles(k, clair, [[1.42, .012, .013], [1.62, .03, .01], [1.6, -.012, .009], [1.8, .008, .007]].map(([a, h, r]) => [T.flanc(s * a, y + h), r]));
    });
    sur(poidsQueue(QUEUE), () => queue(k, QUEUE, { c: violet, ventre: creme, r0: .098, r1: .018, fin: .85, ce: orange, epines: [[.3, .055, .026], [.44, .056, .026], [.57, .05, .023], [.69, .043, .02], [.8, .036, .017], [.89, .028, .013]] }));
    /* harnais : ceinture de poitrine, gros cristal, bretelles, sac */
    sur('torse', () => {
      const Z = (x, h, e = .008) => [x, h, Math.sqrt(Math.max(.0004, R(h) ** 2 - x * x)) * SZ + e], c0 = .492;
      k.tour('lisse', cuir, [[R(c0) - .01, c0 - .026], [R(c0 - .02) + .012, c0 - .024], [R(c0) + .015, c0], [R(c0 + .02) + .012, c0 + .024], [R(c0) - .014, c0 + .026]], 36, 0, 0, 0, { sz: SZ });
      for (const s of [-1, 1]) { sangle(k, cuir, [Z(s * .078, .5, .014), Z(s * .083, .55, .016), [s * .085, .605, .066], [s * .083, .648, .02], [s * .08, .645, -.04], [s * .078, .58, -.1]], .034, .012);
        k.pousse(...Z(s * .08, .5, .02), s * .6); coussin(k, 'metal', argent, .046, .044, .014, 0, 0, 0, {}, 6, 3); coussin(k, 'cristal', bleu, .026, .024, .012, 0, 0, .005, {}, 6, 3); k.tire();
        k.pousse(s * .118, .487, .068, s * 1.05); coussin(k, 'lisse', cuir2, .044, .056, .03, 0, 0, 0); coussin(k, 'lisse', melange(cuir2, '#ffffff', .18), .048, .022, .034, 0, .02, .001, {}, 5, 3); k.boule('metal', '#ffd070', .0055, 0, .012, .018, { n: 8 }); k.tire(); }
      k.pousse(0, c0, R(c0) * SZ + .032, 0, 1, -.2); k.tour('metal', argent, [[.036, -.034], [.05, -.034], [.053, -.01], [.055, .002], [.05, .012], [.042, .013], [.037, .006]], 30, 0, 0, 0, { rx: Math.PI / 2 }); k.boule('cristal', bleu, .04, 0, 0, .001, { n: 22, sz: .5 }); k.eclat = 1.05; k.boule('lumineux', '#eaf8ff', .0085, -.012, .014, .0175, { n: 10, sx: 1.4, sz: .3, rz: .6 }); k.tire();
      coussin(k, 'lisse', cuir, .19, .2, .11, 0, .5, -.158, {}, 4, 4); coussin(k, 'lisse', cuir2, .2, .085, .124, 0, .572, -.16, {}, 4, 4); coussin(k, 'lisse', cuir2, .11, .085, .04, 0, .452, -.215); coussin(k, 'lisse', melange(cuir2, '#ffffff', .15), .116, .032, .046, 0, .483, -.216);
      for (const s of [-1, 1]) { coussin(k, 'lisse', cuir2, .05, .1, .08, s * .112, .455, -.155); k.boite('lisse', '#5a3218', .018, .1, .01, s * .055, .505, -.221); k.boite('metal', '#ffd070', .025, .02, .01, s * .055, .53, -.225); } coussin(k, 'cristal', bleu, .02, .02, .014, 0, .474, -.238, {}, 5, 3); });
    /* brassard à boucle (couleur d'équipe) sur le bras gauche, simple lien à droite */
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) sur('bras' + L, () => { k.pousse(s * .185, .545, -.003, 0, 1, 0, s * .4); k.tore('lisse', cuir, .063, .011, 0, 0, 0, { rx: Math.PI / 2, n: 24 }); if (s > 0) { k.pousse(.05, 0, .046, .82); coussin(k, 'metal', argent, .056, .05, .018, 0, 0, 0, {}, 5, 4); coussin(k, 'cristal', couleur, .034, .03, .014, 0, 0, .006, {}, 5, 3); k.tire(); } k.tire(); }); },
};
