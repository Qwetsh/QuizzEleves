/* LA MAIN DE SQUELETTE : main droite, paume vers nous (le pouce est donc à droite de l'image). 27 os : 8 du carpe (turquoise clair), 5 métacarpiens (ivoire),
   14 phalanges (rosées : 2 au pouce, 3 aux autres doigts). Dessous, le bout du radius (côté pouce) et de l'ulna. */
import { Kit, C, vif, PI, sin, cos } from './communs.js';
import { ell, seg3, boule, sculpter, poser } from './sculpt.js';
import { allege } from '../../socle/index.js';
const OSC = '#f4e7c8', PH = '#f6cdb8', CA = '#9fd8c4';
/* Os long le long de y : base large, corps creusé, tête ronde ; peu de facettes mais lisse */
function osLong(k, a, b, r, c, tete = 1) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), n = allege() ? 8 : 12, P = [[.001, 0], [.8, .02], [1.05, .08], [.92, .17], [.6, .32], [.52, .55], [.6, .76], [.88, .88], [.92, .94], [.7, .99], [.001, 1]].map(([q, u]) => [q * r * (u > .7 ? tete : 1), u * l]); k.pousse(a[0], a[1], a[2], 0, 1, Math.asin(d[2] / l), -Math.atan2(d[0], d[1])); k.tour('nacre', c, P, n, 0, 0, 0, { sz: .82 }); k.tire(); }
export function mainSquelette(k, x, y, z, ry = 0, s = 1) {
  k.dans(x, y, z, ry, s, () => { vif(k, 'pierre', C.soub, [[.95, -.5], [.92, .12]], 8, 0, 0, 0, { ry: PI / 8 }); vif(k, 'lisse', C.clair, [[.92, .12], [1, .14], [1, .24], [.72, .24], [.66, .42], [.72, .46], [.72, .52], [0, .52]], 8, 0, 0, 0, { ry: PI / 8 }); k.pousse(0, .52, 0);
    k.tour('nacre', OSC, [[.13, 0], [.12, .12], [.17, .26], [.19, .32], [.12, .36], [.001, .37]], 12, .13, 0, 0, { sz: .75 }); k.tour('nacre', OSC, [[.09, 0], [.085, .14], [.105, .26], [.09, .32], [.001, .33]], 12, -.19, 0, 0, { sz: .85 });
    for (const [X, Y, Z, a, b, d, rz] of [[.19, .46, .02, .115, .085, .1, .5], [.0, .46, 0, .085, .09, .1, 0], [-.17, .47, -.01, .085, .08, .085, -.3], [-.205, .5, .12, .055, .055, .05, 0], [.27, .63, .04, .085, .075, .085, .4], [.135, .64, 0, .065, .07, .085, .1], [.0, .63, 0, .075, .115, .1, 0], [-.145, .635, .01, .09, .095, .09, -.2]]) k.boule('nacre', CA, 1, X, Y - .015, Z, { n: 11, sx: a * 1.2, sy: b * 1.24, sz: d * 1.1, rz });
    osLong(k, [.32, .71, .06], [.52, 1.04, .12], .092, OSC); osLong(k, [.535, 1.07, .12], [.66, 1.32, .13], .08, PH); osLong(k, [.67, 1.345, .13], [.76, 1.54, .12], .066, PH, .6);
    for (const [X, Y, X2, m, p1, p2, p3, e] of [[.15, .72, .22, .56, .36, .22, .16, .22], [.01, .755, .02, .55, .4, .26, .17, .03], [-.12, .735, -.17, .5, .37, .25, .17, -.15], [-.215, .72, -.34, .45, .29, .17, .15, -.32]]) { let a = [X, Y, 0], b = [X2, Y + m, .03]; osLong(k, a, b, .082, OSC, 1.12); const v = [sin(e * .8), cos(e * .8)], g = .022; let q = [b[0] + v[0] * g, b[1] + v[1] * g, .03]; for (const [l, r, dz, t] of [[p1, .074, .03, .95], [p2, .066, .05, .95], [p3, .057, .05, .75]]) { const w = [q[0] + v[0] * l, q[1] + v[1] * l, q[2] + dz]; osLong(k, q, w, r, PH, t); q = [w[0] + v[0] * g, w[1] + v[1] * g, w[2]]; } }
    k.tire(); });
}
