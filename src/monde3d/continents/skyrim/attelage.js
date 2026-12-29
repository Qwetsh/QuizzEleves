/* LE CHEVAL DE LA CHARRETTE : un lourd bai à liste blanche, crinière tombante et fanons, sous son collier de trait. Même repère que equide.js. */
import { PI, sin, cos, mix, lisse, coul, borne, hach } from './outils.js';
import { THREE } from './outils.js';
import { equide, surTete, meche, courroie, etoffe, bride, fanons, surface, crete, projeter } from './equide.js';
const C = Object.fromEntries(Object.entries({ dos: '#3b2219', flanc: '#6e4231', ventre: '#9a6c4a', noir: '#231712', blanc: '#f4ecdd', mufle: '#40302c' }).map(([n, c]) => [n, coul(c)])), t = new THREE.Color();
function robe(x, y, z, n, u, b) {
  t.copy(C.flanc).lerp(C.dos, .8 * lisse(.15, .95, n[1])).lerp(C.ventre, .7 * lisse(-.15, -.85, n[1])); t.multiplyScalar(1 + .07 * sin(x * 31 + 3 * sin(y * 17)) * sin(y * 29 + z * 23) * lisse(.5, .7, y));
  if (u > -.5) { t.lerp(C.mufle, .9 * lisse(.33, .4, u)); const f = n[0] * .768 + n[1] * .64; t.lerp(C.blanc, lisse(.45, .7, f) * lisse(.044, .014, Math.abs(z) - .012 * lisse(.2, .05, u) - .01 * lisse(.3, .4, u)) * lisse(.03, .07, u)); return t; }
  return t.lerp(C.noir, lisse(.56, .4, y)).lerp(C.blanc, .95 * lisse(.235, .2, y));
}
const DEUX = [-1, 1], CUIR = '#5b2f1c', CUIRF = '#3a2015', OR = '#e2b34a';
/* guides : où tiennent les mains du cocher, dans le repère du cheval */
export function attelage({ guides = [-.745, 1.075, .109, .022] } = {}) {
  const e = equide({ teinte: robe, oreilles: '#5d3728', dedans: '#2c1b15', habiller(q) {
    const k = q.peau, d = surface(), r = i => hach(i, 5);
    /* crinière : deux rangs de mèches qui retombent du côté du spectateur, quelques-unes derrière */
    const tombe = (u, v, l, g, z0) => { const [x, y] = crete(u), P = [[x, y - .006, v * (z0 - .012)], [x - .004, y + .022, v * .03]]; for (const [f, o] of [[.35, .02], [.7, .026], [1, .016]]) P.push(projeter(d, [x - .03 - f * .05 + .018 * sin(g + f * 4), y - .02 - l * f, v * (.13 + .05 * (1 - u))], o)); return P; };
    for (let i = 0; i < 17; i++) { const u = (i + .3) / 17; meche(k, tombe(u, 1, .3 + .09 * r(i) - .05 * u, i, .0), .075, .017, '#1d1310', i % 3 ? '#46302a' : '#5b4036', [.75, .66, 0], 6); } for (let i = 0; i < 12; i++) { const u = (i + .7) / 12; meche(k, tombe(u, 1, .19 + .06 * r(i + 30), i * 2.3, -.01), .06, .015, '#2a1c17', '#604438', [.75, .66, 0], 5); } for (let i = 0; i < 8; i++) meche(k, tombe((i + .5) / 8, -1, .17 + .06 * r(i + 9), i, .01), .085, .015, '#1d1310', '#3f2b25', [.75, .66, 0], 4);
    const f = q.sur('tete'); for (let i = 0; i < 6; i++) { const z = (i - 2.5) * .017; meche(f, [surTete(-.03, .005, z * .7), surTete(.03, .05, z), surTete(.1, .038, z * 1.5 + .008 * sin(i * 2)), surTete(.165 + .03 * r(i), .022, z * 1.7)], .036, .012, '#1d1310', '#553a30', [0, 0, 1], 5); }
    /* queue nouée court par le haut, longue et ondulée */
    const kq = q.sur('queue1'); for (let i = 0; i < 13; i++) { const a = i * 2.4, w = .045 * Math.sqrt((i + 1) / 13), x = cos(a) * w, z = sin(a) * w, L = .62 + .16 * r(i + 50); meche(kq, [[-.5, .93, z * .4], [-.595, .935 + x * .4, z * .7], [-.665 + x, .82, z * 1.3], [-.7 + x * 1.5 + .012 * sin(i), .6, z * 1.8 + .02 * sin(i * 1.7)], [-.675 + x * 1.5, .93 - L, z * 1.5]], .07, .024, '#1d1310', i % 3 ? '#4a332a' : '#654a3c', [-z, .1, x + .02], 7); }
    fanons(q, '#d9c9ac', '#fdf7ea');
    /* collier rembourré, attelles à boules, grelots */
    const an = (o, n = 20) => { let L = Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI; return projeter(d, [.425 - .125 * cos(a), .925 + .165 * cos(a), .15 * sin(a)], o); }); for (let q = 0; q < 2; q++) L = L.map((p, i) => p.map((v, j) => .5 * v + .25 * (L[(i + 1) % n][j] + L[(i + n - 1) % n][j]))); return L; }; k.tube('lisse', CUIRF, an(.03), .042, 26, 7, true); k.tube('lisse', '#a5432f', an(.062), .018, 26, 5, true); const A = an(.082); k.tube('lisse', OR, A.slice(1, 10), .011, 14, 5); k.tube('lisse', OR, A.slice(11), .011, 14, 5); for (const v of DEUX) { const h = v > 0 ? A[1] : A[19]; k.tube('lisse', OR, [h, [h[0] - .02, h[1] + .03, h[2] * 1.2], [h[0] - .03, h[1] + .06, h[2] * 1.4]], .012, 6, 5); k.boule('lisse', OR, .022, h[0] - .032, h[1] + .072, h[2] * 1.45, { n: 8 }); } for (const i of [7, 8, 9, 10, 11, 12, 13]) k.boule('lisse', OR, .02, A[i][0] + .012, A[i][1] - .018, A[i][2], { n: 8 });
    /* sellette, sangle, avaloire, croupière, porte-brancards */
    etoffe(k, (u, v) => ({ x: mix(.0, .16, u), a: mix(-.75, .75, v), e: .028 * lisse(0, .2, Math.min(u, 1 - u)) * lisse(0, .12, Math.min(v, 1 - v)), c: u < .2 || u > .8 ? CUIRF : '#7a4024' }), 5, 12); const ceint = (x, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = mix(a0, a1, i / (n - 1)); return [x, .78 + .25 * cos(a), .22 * sin(a)]; }); courroie(k, CUIRF, ceint(.08, .7, 2 * PI - .7, 12), .04, .009);
    courroie(k, CUIR, [[-.0, 1.0, 0], [-.2, 1.0, 0], [-.4, 1.0, 0], [-.52, .95, 0]], .026, .008); for (const v of DEUX) { courroie(k, CUIR, [[-.3, 1.0, 0], [-.33, .95, v * .12], [-.36, .82, v * .19], [-.38, .71, v * .2]], .024, .008); courroie(k, CUIRF, [[.45, .83, v * .16], [.27, .75, v * .2], [.08, .715, v * .2], [-.15, .71, v * .2], [-.38, .705, v * .2], [-.51, .71, v * .14], [-.56, .71, v * .02]], .034, .009); k.tore('lisse', OR, .036, .009, .08, .715, v * .25, { n: 12, ry: PI / 2 }); k.tore('lisse', OR, .016, .005, .09, 1.035, v * .075, { n: 8, ry: PI / 2 }); }
    bride(q, CUIRF, OR);
    /* les guides, du mors aux mains du cocher : elles suivent la tête à un bout, le corps à l'autre */
    const g = q.sur('renes'); for (const v of DEUX) g.tube('lisse', CUIRF, [surTete(.35, -.088, v * .056), [.62, 1.03, v * .125], [.36, 1.06, v * .1], [.09, 1.035, v * .076], [-.25, 1.06, v * .085], [guides[0], guides[1], v * guides[2] + guides[3]]], .0085, 22, 4); q.renes = (x) => { const a = borne((x - .3) / .45), s = a * a * (3 - 2 * a); return [[2, s], [0, 1 - s]]; };
  } });
  /* il patiente : une jambe au repos, la tête qui dodeline, les oreilles et la queue qui chassent les mouches */
  const { os } = e; e.jambe(0, .015, 0); e.jambe(1, -.05, 0); e.jambe(2, -.03, 0); e.jambe(3, .1, .03, -.35);
  const maj = s => { const c = s % 9, hoche = lisse(5.2, 5.8, c) * (1 - lisse(7.1, 7.7, c)), m = s % 6.5, fouet = lisse(.2, .7, m) * (1 - lisse(1.6, 2.3, m)); os.cou.rotation.z = -.1 + .025 * sin(s * .8) + .07 * hoche * sin(s * 8); os.cou.rotation.y = .06 * sin(s * .37); os.tete.rotation.z = -.04 + .03 * sin(s * .8 + 1) + .1 * hoche * sin(s * 8 - .8); os.tete.rotation.y = .16 * sin(s * .41 + 1); os.tete.rotation.x = .05 * sin(s * .53);
    os.oreilleG.rotation.x = .12 * sin(s * 1.3) + .5 * Math.max(0, sin(s * 2.1)) ** 18; os.oreilleD.rotation.x = -.1 * sin(s * 1.1) - .5 * Math.max(0, sin(s * 1.7 + 2)) ** 18; os.queue1.rotation.x = .1 * sin(s * 1.1) + .75 * fouet * sin(s * 5); os.queue2.rotation.x = .14 * sin(s * 1.1 - .8) + .8 * fouet * sin(s * 5 - .9); os.corps.position.y = .8 + .003 * sin(s * 1.6); };
  maj(0); return { groupe: e.groupe, maj, triangles: e.triangles };
}
