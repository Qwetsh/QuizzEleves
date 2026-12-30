/* LES GENS DU FJORD. Le corps vient de « Tennis et raquettes » (treize pièces posées par leurs mains et leurs pieds) ; ici, on l'habille : tunique ceinturée, chausses, capes agrafées, casques coniques SANS cornes, robes à bretelles et fibules, fichus, tresses et longues barbes peignées.
   homme(o) et femme(o) rendent une tenue pour quidam (immobile) ou acteur (animé). */
import { V, PI, TAU, sin, cos, rev, tore, barre, perche, fonce, bouclier } from './base.js';
import { quidam as q0, acteur as a0, pose, squelette } from '../tennis_raquettes/gens.js';
export { pose, squelette }; export const quidam = q0, acteur = a0;
/* Coiffes, en rayons de tête (tête à l'origine, visage vers +z) */
export const casque = (q, { nasal = true, or = false, yeux = false } = {}) => { rev(q, 'lisse', V.fer, [[1.13, .22], [1.08, .6], [.82, 1.08], [.42, 1.42], [0, 1.6]], 14, 0, 0, -.07); tore(q, 'lisse', or ? V.or : V.ferF, 1.12, .09, 0, .3, -.07, { rx: PI / 2, n: 16, f: 4 }); for (const a of [0, PI / 2]) { const P = [[1.12, .3], [1.09, .62], [.84, 1.1], [.43, 1.45], [0, 1.62]]; for (const v of [-1, 1]) for (let i = 0; i < 4; i++) barre(q, 'lisse', or ? V.or : V.ferF, [sin(a) * v * P[i][0], P[i][1], cos(a) * v * P[i][0] - .07], [sin(a) * v * P[i + 1][0], P[i + 1][1], cos(a) * v * P[i + 1][0] - .07], .13, .06); } if (nasal) q.boite('lisse', or ? V.or : V.ferF, .15, .62, .07, 0, -.22, 1.04); if (yeux) for (const v of [-1, 1]) tore(q, 'lisse', or ? V.or : V.ferF, .29, .06, v * .32, .05, .92, { n: 12, f: 4 }); };
/* Le casque de carnaval : il n'a jamais existé avant les costumes d'opéra */
export const cornes = (q, c = V.or) => { rev(q, 'lisse', c, [[1.13, .24], [1.05, .75], [.7, 1.15], [0, 1.32]], 14, 0, 0, -.07); tore(q, 'lisse', fonce(c, .7), 1.12, .1, 0, .3, -.07, { rx: PI / 2, n: 14, f: 4 }); for (const v of [-1, 1]) { const P = [[v * .95, .72, -.05], [v * 1.5, .85, -.05], [v * 1.85, 1.3, -.05], [v * 1.8, 1.9, -.05], [v * 1.6, 2.25, -.05]], R = [.27, .24, .18, .1, .02]; for (let i = 0; i < 4; i++) { perche(q, i % 2 ? '#fff6dc' : '#f0dcae', P[i], P[i + 1], R[i], R[i + 1], 'lisse', 8); } } };
export const bonnet = (q, c = V.rouge, c2 = V.fourrureC) => { q.dome('lisse', c, 1.08, 0, .28, -.08, { n: 12, sy: .95 }); tore(q, 'lisse', c2, 1.04, .2, 0, .34, -.08, { rx: PI / 2, n: 14, f: 5 }); };
export const fichu = (q, c = V.creme) => { q.dome('lisse', c, 1.12, 0, .16, -.12, { n: 13, sy: .98 }); rev(q, 'lisse', c, [[.62, -.95], [1.0, -.45], [1.12, .2]], 12, 0, 0, -.14, { a0: 1.05, a1: TAU - 1.05 }); };
export const capuche = (q, c) => { rev(q, 'lisse', c, [[1.25, -1.0], [1.08, -.5], [1.16, .2], [1.0, .85], [.45, 1.25], [0, 1.45]], 14, 0, 0, -.1, { a0: .82, a1: TAU - .82 }); q.dome('lisse', c, 1.15, 0, .3, -.12, { n: 12, sy: .98 }); };
const cape = (q, c, fib = V.or, bord = null) => { rev(q, 'lisse', c, [[.235, -.3], [.21, -.1], [.17, .08], [.158, .2], [.125, .262], [.07, .3]], 13, 0, 0, 0, { a0: 1.0, a1: TAU - .55, sz: .92 }); if (bord) tore(q, 'lisse', bord, .235, .014, 0, -.295, 0, { rx: PI / 2, n: 16, sy: .92, f: 4 }); q.boule('lisse', fib, .026, -.075, .262, .088, { n: 7, sz: .6 }); };
const ceinture = (q, c = V.boisF, b = V.or) => { tore(q, 'lisse', c, .121, .014, 0, .025, 0, { rx: PI / 2, n: 14, sy: .84, f: 4 }); q.boite('lisse', b, .034, .03, .014, 0, .01, .106); };
export const epee = (q, x = .13, y = .02, z = 0) => { q.pousse(x, y, z, 0, 1, .5, .12); q.boite('lisse', V.boisF, .05, .36, .022, 0, -.36, 0); q.boite('lisse', V.or, .13, .025, .04, 0, 0, 0); q.cyl('lisse', V.noir, .014, .014, .08, 6, 0, .02, 0); q.boule('lisse', V.or, .028, 0, .115, 0, { n: 7, sz: .7 }); q.tire(); };
/* c tunique, g galon, bas, cape, tete(q) coiffe, epee, ceint, plus tout ce que comprend le corps (p, cv, coif, barbe, bouche, yeux, tient, porte…) */
export function homme({ c = V.rouge, g = V.ocre, bas = '#6d5a48', cape: cp = null, bordC = null, tete = null, epee: ep = false, plus = null, ...o } = {}) {
  return { c, jupe: c, bas, long: 1, manche: 'longue', col: g, pieds: V.boisF, barbe: 'courte', cv: 'blond', coif: 'court', ...o, dos: q => { ceinture(q); tore(q, 'lisse', g, .2, .012, 0, -.095, 0, { rx: PI / 2, n: 16, sy: .86, f: 4 }); if (cp) cape(q, cp, V.or, bordC); if (ep) epee(q); if (plus) plus(q); }, surtete: tete };
}
/* c chemise, t robe à bretelles (devant), f fichu ; deux fibules ovales et un rang de perles */
export function femme({ c = V.creme, t = V.bleu, f = null, cape: cp = null, plus = null, ...o } = {}) {
  return { femme: true, robe: t, cm: c, robeL: 1, manche: 'longue', col: c, pieds: V.boisF, cv: 'blond', coif: 'tresses', ...o, dos: q => { for (const v of [-1, 1]) { q.boule('lisse', V.or, .03, v * .062, .2, .108, { n: 8, sy: 1.25, sz: .55 }); q.boite('lisse', t, .035, .07, .012, v * .062, .215, .088, 0, -.4); } for (let i = 0; i < 7; i++) { const u = (i / 6 - .5) * 2; q.boule('lisse', [V.ambre, V.bleuC, V.rouge, V.ambre, V.vert, V.creme, V.ambre][i], .0135, u * .052, .178 - .026 * (1 - u * u), .122, { n: 5 }); } tore(q, 'lisse', V.ocre, .228, .012, 0, -.232, 0, { rx: PI / 2, n: 16, sy: .86, f: 4 }); if (cp) cape(q, cp); if (plus) plus(q); }, surtete: f ? q => fichu(q, f) : null };
}
/* Outils en main : l'axe +y prolonge le poing */
export const T = {
  marteau: q => { q.cyl('lisse', V.bois, .014, .016, .24, 6, 0, -.05, 0); q.boite('lisse', V.ferF, .13, .06, .06, 0, .17, 0); },
  hache: q => { q.cyl('lisse', V.bois, .014, .017, .42, 6, 0, -.1, 0); q.plaque('lisse', V.fer, [[0, -.035], [.1, -.075], [.125, .0], [.1, .075], [0, .035], [-.03, .03], [-.03, -.03]], .025, 0, .27, 0); },
  corne: q => { const P = [[0, -.03, .02], [0, .03, .03], [.05, .09, .03], [.12, .12, .03]], R = [.012, .026, .036, .044]; for (let i = 0; i < 3; i++) perche(q, i % 2 ? '#efe0bb' : '#d9bd86', P[i], P[i + 1], R[i], R[i + 1], 'lisse', 8); tore(q, 'lisse', V.or, .044, .008, .12, .12, .03, { ry: PI / 2, rx: 0, n: 10, f: 4 }); },
  chope: q => { q.cyl('lisse', V.boisC, .044, .05, .1, 9, .0, -.02, .02); q.cyl('lisse', '#fff6dc', .043, .043, .018, 9, 0, .078, .02); },
  lance: q => { q.cyl('lisse', V.bois, .013, .013, 1.25, 6, 0, -.42, 0); q.plaque('lisse', V.fer, [[-.035, 0], [0, .2], [.035, 0], [0, -.05]], .014, 0, .86, 0); },
  peigne: q => { q.boite('lisse', V.os, .2, .035, .014, 0, .045, 0); for (let i = 0; i < 9; i++) q.boite('lisse', V.os, .01, .06, .01, -.09 + i * .0225, -.012, 0); for (const v of [-1, 0, 1]) tore(q, 'lisse', V.orF, .011, .004, v * .06, .062, .009, { n: 7, f: 3 }); },
  baton: q => q.cyl('lisse', V.boisC, .014, .017, 1.0, 6, 0, -.5, 0)
};
export { bouclier };
