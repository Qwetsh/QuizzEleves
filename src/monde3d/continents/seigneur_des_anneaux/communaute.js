/* LA COMMUNAUTÉ DE L'ANNEAU en file indienne le long de la route, de la montagne vers le fleuve : le magicien gris en tête avec son bâton et son chapeau pointu, le rôdeur, les quatre hobbits pieds nus,
   le poney chargé de casseroles, le nain roux à la hache qui trottine, l'elfe blond à l'arc, le guerrier au bouclier rond. Neuf marcheurs (et un poney) : ils apparaissent au pied de la montagne et s'effacent au fleuve. */
import { PI, sin, abs, bx, marcheur, monture, HEROS, unHobbit, baton, lisse, phase, GRISM } from './communs.js';
import { zRoute, FILE } from './plan.js';
const ORDRE = ['gandalf', 'aragorn', 'frodon', 'sam', 'poney', 'merry', 'pippin', 'gimli', 'legolas', 'boromir'];
export function communaute(T, ile) {
  const [x0, x1, dz] = FILE, L = x1 - x0, M = ORDRE.map((n, i) => {
    if (n === 'poney') { const P = monture(T, null, { s: .58 }, { c: '#8a6448', crin: '#3a281c', selle: null, jambes: '#7a563c' }, q => { for (const v of [-1, 1]) { bx(q, 'tissu', v > 0 ? '#9a7a4a' : '#7a6a3a', .2, .3, .5, v * .3, .85, -.05); q.cyl('metal', '#9a9aa8', .09, .09, .04, 10, v * .42, 1.0, .15, { rz: PI / 2 }); } bx(q, 'tissu', '#c9a86a', .42, .16, .4, 0, 1.22, -.05); }); return { n, o: P.corps, pas: w => P.allure(w, .5), v: 1.25 }; }
    const hob = HEROS[n][0] < .7, s = HEROS[n][0], o = hob ? unHobbit(n, { nu: true }) : { ...HEROS[n][1] }, plus0 = o.plus;
    if (n === 'gandalf') o.plus = (q, a) => { plus0(q, a); q.tour('tissu', GRISM, [[.22, .05], [.19, .22], [.15, .4], [.13, .5]], 12); };
    const W = marcheur(T, null, { s }, { ...o, robe: false, pieds: hob ? o.peau : (o.pieds || '#3a2a20'), large: hob ? 1.3 : 1, main: n === 'gandalf' ? (q, v, m) => { if (v > 0) baton(q, m, '#6a4a30', 1.35); } : n === 'legolas' ? (q, v, m) => { if (v < 0) q.tore('lisse', '#c8a060', .36, .016, m[0], m[1] + .05, m[2] + .02, { arc: PI * .85, rz: PI * .58, ry: PI / 2, n: 14 }); } : null });
    return { n, o: W.corps, pas: (w, a) => W.marche(w, a * (n === 'gandalf' ? .45 : n === 'gimli' ? 1.1 : .75)), v: n === 'gimli' ? 1.6 : hob ? 1.4 : 1, W };
  });
  const pos = u => { const x = x0 + L * u, z = zRoute(x) + dz + .12 * sin(x * 1.3); return [x, ile.hauteur(x, z), z]; };
  T.anime(t => M.forEach((m, i) => { const u = phase(t, 70, -i / ORDRE.length * .72), p = pos(u), q = pos(u + .003), vis = lisse(0, .03, u) * lisse(1, .96, u), w = t * 5.2 * m.v + i;
    m.pas(w, 1); m.o.position.set(p[0], p[1] + (m.n === 'poney' ? m.o.position.y : .025 * abs(sin(w))), p[2]); m.o.rotation.y = Math.atan2(q[0] - p[0], q[2] - p[2]); m.o.scale.setScalar(Math.max(.001, vis * (m.n === 'poney' ? .58 : HEROS[m.n][0])));
    if (m.n === 'gimli') m.o.rotation.z = .07 * sin(w); }));
  return M;
}
