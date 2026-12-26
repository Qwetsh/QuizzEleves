/* LA DENT EN COUPE : molaire du bas à deux racines. Émail sur la couronne seulement, dentine dessous jusqu'au bout des racines, cément mince sur les racines,
   pulpe avec ses cornes et ses canaux (artère rouge, veine bleue, nerf jaune entrant par le bout des racines), gencive, os et ligament entre l'os et la racine. */
import { Kit, C, vif, barre, THREE, PI, sin, cos } from './communs.js';
import { contour, poser, tuyau, sculpter, prisme, ell, seg3 } from './sculpt.js';
import { allege } from '../../socle/index.js';
const lisseP = (P, n = 84) => contour(P, allege() ? 36 : n);
const EXT = [[-.62, .02], [-.72, .3], [-.66, .62], [-.42, .72], [-.2, .6], [0, .54], [.2, .6], [.42, .72], [.66, .62], [.72, .3], [.62, .02], [.6, -.4], [.56, -.9], [.44, -1.32], [.32, -1.3], [.26, -.9], [.2, -.5], [0, -.34], [-.2, -.5], [-.26, -.9], [-.32, -1.3], [-.44, -1.32], [-.56, -.9], [-.6, -.4]];
const DEN = [[-.58, .0], [-.58, .26], [-.52, .46], [-.4, .52], [-.2, .42], [0, .37], [.2, .42], [.4, .52], [.52, .46], [.58, .26], [.58, 0], [.555, -.4], [.52, -.9], [.42, -1.26], [.34, -1.25], [.3, -.9], [.24, -.46], [0, -.29], [-.24, -.46], [-.3, -.9], [-.34, -1.25], [-.42, -1.26], [-.52, -.9], [-.555, -.4]];
const PUL = [[-.28, .0], [-.3, .14], [-.32, .28], [-.22, .16], [0, .1], [.22, .16], [.32, .28], [.3, .14], [.28, 0], [.37, -.3], [.43, -.8], [.405, -1.24], [.365, -1.24], [.36, -.8], [.28, -.34], [.14, -.14], [0, -.1], [-.14, -.14], [-.28, -.34], [-.36, -.8], [-.365, -1.24], [-.405, -1.24], [-.43, -.8], [-.37, -.3]];
export function dent(k, x, y, z, ry = 0) {
  const T = 1.5; k.dans(x, y, z, ry, 1, () => { vif(k, 'pierre', C.soub, [[1.75, -.6], [1.72, .1]], 40, 0, 0, 0, { sz: .72 }); vif(k, 'lisse', C.clair, [[1.72, .1], [1.8, .13], [1.8, .2], [0, .2]], 40, 0, 0, 0, { sz: .72 });
    k.pousse(0, 1.63, .1, 0, .97); const e = lisseP(EXT), d = lisseP(DEN), p = lisseP(PUL), pl = (c, P, z0, ep, m = 'lisse', t = {}) => k.plaque(m, c, P, ep, 0, 0, z0, t);
    // le volume de la dent, derrière la coupe
    poser(k, 'vernis', sculpter({ min: [-.8, -1.4, -.75], max: [.8, .85, .04], pas: .05, F: [ell(0, .28, -.02, .74, .52, .62, { k: .05, c: '#f6f1e4' }), ...[-1, 1].flatMap(q => [ell(q * .4, .5, -.3, .28, .24, .26, { k: .14, c: '#f6f1e4' }), ell(q * .4, .5, .05, .28, .24, .26, { k: .14, c: '#f6f1e4' }), seg3([q * .4, -.05, -.05], [q * .4, -1.2, -.05], .3, .1, { k: .12, c: '#ecd6a6' })]), { ...prisme([[-.9, -1.5], [.9, -1.5], [.9, 1], [-.9, 1]], -2, 0), op: '&', k: .001 }] }));
    // os et gencive de part et d'autre, évidés autour des racines
    const bloc = (y0, y1, c, w, pf, m) => { const g = [[-w, y0], [w, y0], [w, y1], [.64, y1 + .05], [.63, -.4], [.6, -.9], [.47, -1.4], [.29, -1.38], [.22, -.9], [.16, -.55], [0, -.42], [-.16, -.55], [-.22, -.9], [-.29, -1.38], [-.47, -1.4], [-.6, -.9], [-.63, -.4], [-.64, y1 + .05], [-w, y1]]; k.plaque(m, c, g, pf, 0, 0, -pf / 2 - .02, { bord: .03 }); }; bloc(-1.47, -.32, '#e2c79c', 1.28, .95, 'os');
    for (const s of [-1, 1]) { k.plaque('vernis', '#ec8f8b', contour([[s * .655, -.34], [s * 1.31, -.34], [s * 1.33, -.02], [s * 1.1, .07], [s * .84, .1], [s * .7, .17], [s * .665, .05]], 30), 1.0, 0, 0, -.5, { bord: .035 }); k.plaque('lisse', '#f3dfc0', [[s * .63, -.38], [s * .665, -.38], [s * .62, -.92], [s * .5, -1.42], [s * .46, -1.4], [s * .58, -.9]], .03, 0, 0, 0); }
    // plans de coupe, en légers degrés
    pl('#e4bd7e', e.map(([X, Y]) => [X, Y]), .012, .05); k.plaque('vernis', '#fdfaf0', emailC(e, d), .1, 0, 0, .03); pl('#f0cf8c', d, .05, .06); pl('#e0675c', p, .085, .05, 'vernis');
    for (const s of [-1, 1]) for (const [c, o] of [['#d92f2c', -.03], ['#3c66cc', 0], ['#ffd34d', .03]]) poser(k, 'lisse', tuyau([[s * .39 + o * .5, -1.42, .09], [s * .4 + o * .5, -1.1, .125], [s * .4 + o, -.7, .125], [s * .33 + o, -.3, .125], [s * .24 + o * 1.4, 0, .125], [s * .28 + o, .17, .12]], u => .013 * (1.1 - .5 * u), { n: 16, rad: 5 }), {}, c);
    k.tire(); });
}
/* Émail : la bande entre le contour externe et la dentine, au-dessus du collet (y > 0,02) */
function emailC(e, d) { const h = P => { const L = P.filter(p => p[1] > .0); const i = L.findIndex((p, j) => j && Math.hypot(p[0] - L[j - 1][0], p[1] - L[j - 1][1]) > .5); return (i > 0 ? [...L.slice(i), ...L.slice(0, i)] : L); }, A = h(e), B = h(d); if (A[0][0] > A.at(-1)[0]) A.reverse(); if (B[0][0] > B.at(-1)[0]) B.reverse(); return [...A, ...B.reverse()]; }
/* Brosse à dents géante posée sur un support */
export function brosse(k, x, y, z, ry) { k.dans(x, y, z, ry, 1, () => { for (const X of [-.95, .75]) k.tour('lisse', C.clair, [[.14, 0], [.12, .06], [.07, .12], [.08, .24], [.12, .3], [0, .3]], 12, X, 0, 0); k.pousse(0, .36, 0, 0, 1, 0, .02); poser(k, 'vernis', tuyau([[-1.5, 0, 0], [-.9, .03, 0], [-.2, -.01, 0], [.45, .03, 0], [.85, .02, 0]], u => .1 - .055 * sin(Math.min(1, u * 1.15) * PI * .62) + (u < .6 ? .03 * sin(u * PI * 1.6) : 0), { n: 40, rad: 10 }), {}, C.corail); k.boite('vernis', C.corail, .8, .07, .24, 1.2, -.02, 0); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) k.boite('lisse', j === 1 ? '#fbf6ea' : C.turq, .06, .22, .05, .88 + i * .08, .05, (j - 1) * .07); k.tire(); }); }
