/* SANDALES DE LA VALLÉE DES ROIS : semelle d'or au bout relevé et enroulé, rayée d'or et de lapis comme le némès ; lanière d'orteil,
   large lanière de cou-de-pied et manchette de cheville en rangs d'émaux (comme l'ousekh), disque solaire ailé sur le cou-de-pied, talon d'or.
   pharaonSandale({ paire, seule, grain })   seule = 1 ou -1 : une sandale ; grain > 1 : plus lâche (portée).
   Repère de botte.js : semelle sur y = 0, pointe vers +z ; userData.gaine { sdf, haut, marge } : le pied que les lanières enserrent (le même que celui des sandales du catalogue). */
import { THREE, Kit } from '../../socle/index.js';
import { uni, oeuf, os2, rgb, mele, finesse, grossier } from '../../menus/inventaire/sculpture.js';
import { piece } from '../matieres.js';
import { fusion, cadre } from '../garnitures.js';
import { PHARAON, TAU, pierre, monterPharaon, nappe, suite, colle, ruban, rangPerles, goutte } from './pharaonOutils.js';

const pied = (x, y, z) => { let d = oeuf(x, y - .1, z - .13, .104, .098, .25); d = uni(d, oeuf(x, y - .14, z + .06, .112, .14, .13), .07); return uni(d, os2(x, y, z, [0, .2, -.045], [0, .75, -.06], .1, .11), .1); };
/* ligne de la semelle [z, y, demi-largeur] : talon, voûte, plante, puis le bout qui s'affine, se relève et s'enroule */
const LIGNE = [[-.212, .02, .004], [-.206, .02, .036], [-.19, .02, .063], [-.16, .02, .084], [-.11, .02, .096], [-.03, .02, .096], [.08, .02, .1], [.18, .02, .117], [.27, .021, .112], [.345, .03, .082], [.41, .056, .052], [.462, .105, .034], [.487, .17, .026], [.472, .232, .022], [.427, .258, .02], [.39, .236, .018], [.392, .205, .012]];
const axeS = new THREE.CatmullRomCurve3(LIGNE.map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal'), largS = new THREE.CatmullRomCurve3(LIGNE.map((p, i) => new THREE.Vector3(i, p[2], 0)));

function une(cote, o) {
  const g = new THREE.Group(), k = new Kit(cote > 0 ? 17 : 19); k.varie = .03;
  const OR = rgb(o.or), CL = rgb(o.orClair), OS = rgb(o.orSombre), LA = rgb(o.lapis), LS = rgb(o.lapisSombre), E3 = [['lapis', o.lapis], ['lapis', o.lapis], ['emaux', o.turquoise], ['emaux', o.cornaline], ['emaux', o.turquoise]];
  /* point de la semelle : t le long (talon → bout), v en travers, h au-dessus */
  const sem = (t, v, h = 0) => { const q = Math.max(0, Math.min(1, t)), p = axeS.getPoint(q), a = axeS.getPoint(Math.max(0, q - .01)), b = axeS.getPoint(Math.min(1, q + .01)), w = largS.getPoint(q).y, l = Math.hypot(b.y - a.y, b.z - a.z) || 1, ny = (b.z - a.z) / l, nz = -(b.y - a.y) / l; return [v * w, p.y + ny * h, p.z + nz * h]; };
  const Ts = suite(0, 1, finesse(64, 34)), Vt = suite(-1, 1, finesse(8, 5));
  g.add(piece('or', fusion([nappe((t, v) => sem(t, v, .010), Ts, Vt, () => mele(OR, CL, .2)), nappe((t, v) => sem(t, v, -.014), Ts, Vt.slice().reverse(), () => mele(OR, OS, .4))])));
  const tour = [...suite(0, 1, 60).map(t => sem(t, 1)), ...suite(1, 0, 60).slice(1, -1).map(t => sem(t, -1))]; k.tube('or', o.or, tour, .0155, finesse(260, 130), 8, true);
  const tour2 = [...suite(.09, .74, 40).map(t => sem(t, .87, .013)), ...suite(.74, .09, 40).map(t => sem(t, -.87, .013))]; k.tube('or', o.orClair, tour2, .0055, finesse(160, 80), 6, true);
  // première : raies d'or et de lapis en travers, bombées
  const raies = [], n = 13; for (let i = 0; i < n; i++) { const a = .165 + i * .0425, b = a + .026; raies.push(nappe((t, v) => sem(t, v * .8, .0115 + .006 * Math.sin(Math.PI * Math.max(0, Math.min(1, (t - a) / (b - a))))), suite(a, b, 4), Vt, t => mele(LS, LA, .1 + .6 * Math.sin(Math.PI * (t - a) / (b - a))))); }
  g.add(pierre('lapis', fusion(raies)));

  /* lanière : bande d'or bombée couchée sur le pied, bords roulés, rang d'émaux au milieu si perles */
  const laniere = (pts, w, { perles = true, d = .008, lw = w * .55, n: m = 48 } = {}) => { const r = ruban(pied, pts, d, m), W = typeof w === 'function' ? w : () => w;
    g.add(piece('or', fusion([nappe((t, v) => r(t, v * W(t), .006 * (1 - v * v)), suite(0, 1, finesse(36, 18)), suite(-1, 1, 4), () => mele(OR, CL, .15)), nappe((t, v) => r(t, v * W(t), -.004), suite(0, 1, finesse(36, 18)), suite(1, -1, 1), () => OS)])));
    for (const s of [-1, 1]) k.tube('or', o.orClair, suite(0, 1, 30).map(t => r(t, s * W(t), .002)), .0062, finesse(60, 30), 6);
    if (perles) { const nb = Math.round(r.long / .0215 / 5) * 5; rangPerles(k, r.ou, nb, r.long / nb * .46, lw, E3, .007); }
    return r; };
  // cou-de-pied : le disque solaire ailé. La bande d'or part d'un bord de la semelle, passe sur le pied et redescend de l'autre côté en reculant vers la cheville ;
  // les ailes d'émail s'y couchent de part et d'autre du disque : un rang court de cornaline, puis de longues plumes de lapis et de turquoise
  const arche = suite(-1, 1, 12).map(s => { const a = s * 2.1, zz = .128 - .11 * Math.abs(s) ** 1.6; return [Math.sin(a) * .2, .085 + Math.cos(a) * .2, zz]; }), LB = t => .056 - .018 * Math.abs(2 * t - 1) ** 2, rb = laniere(arche, LB, { perles: false }), plumes = { lapis: [], emaux: [] };
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) for (const [a, b, m, c] of [[.075, .14, 'emaux', i % 2 ? o.or : o.cornaline], [.152, .375 - .02 * Math.abs(i - 1.2), i % 2 ? 'emaux' : 'lapis', i % 2 ? o.turquoise : o.lapis]]) {
    const vc = (i - 1.5) / 2.1, C = rgb(c), f = (u, w) => { const x = Math.max(0, Math.min(1, u)), ro = Math.sqrt(Math.max(.02, 1 - Math.max(0, (x - .8) / .2) ** 2)), t = .5 + s * (a + (b - a) * u); return rb(t, LB(t) * (vc + .195 * w * ro), .0075 + .006 * (1 - w * w)); };
    plumes[m].push(nappe(f, [0, .25, .5, .8, .88, .94, 1], s > 0 ? suite(-1, 1, 4) : suite(1, -1, 4), () => C)); }
  for (const [m, l] of Object.entries(plumes)) g.add(pierre(m, fusion(l)));
  // orteil : du bout de la plante jusqu'à la bande
  laniere([[0, .045, .335], [0, .12, .315], [0, .19, .25], [0, .215, .19], [0, .235, .135]], t => .013 + .012 * t, { perles: false });
  // devant de la cheville, et derrière jusqu'au talon
  laniere([[0, .24, .1], [0, .27, .07], [0, .33, .06], [0, .38, .055]], .02, { lw: .01 });
  for (const s of [1, -1]) laniere([[s * .13, .03, -.06], [s * .14, .12, -.075], [s * .13, .22, -.09], [s * .12, .33, -.1]], .017, { lw: .0085 });
  // talonnette d'or ciselé, bordée, avec un filet de lapis
  const tal = (a, v, h = 0) => { const y = .03 + .115 * v * (.62 + .38 * Math.cos(a * .8)), p = colle(pied, [Math.sin(a) * .2, y, -.06 - Math.cos(a) * .2], .008 + h); return [p[0], y, p[2]]; };
  g.add(piece('or', fusion([nappe((a, v) => tal(a, v), suite(-1.5, 1.5, finesse(30, 16)), suite(1, 0, 6), () => mele(OR, CL, .15)), nappe((a, v) => tal(a, v, -.006), suite(-1.5, 1.5, finesse(20, 10)), suite(0, 1, 3), () => OS)])));
  k.tube('or', o.orClair, suite(-1.5, 1.5, 30).map(a => tal(a, 1, .002)), .0075, finesse(60, 30), 6); k.tube('lapis', o.lapis, suite(-1.42, 1.42, 30).map(a => tal(a, .7, .003)), .006, finesse(60, 30), 6);

  // --- manchette de cheville : plaque d'or, deux rangs d'émaux, trois fils, gouttes pendues ---
  const Y0 = .335, Y1 = .455, man = (a, y, h = 0) => { const p = colle(pied, [Math.sin(a) * .2, y, -.05 + Math.cos(a) * .2], .014 + h); return [p[0], y, p[2]]; };
  const ouM = (y, h = 0) => t => { const a = t * TAU, q = man(a, y, h); return [q, [Math.cos(a), 0, -Math.sin(a)], [Math.sin(a), 0, Math.cos(a)]]; };
  g.add(piece('or', fusion([nappe((a, y) => man(a, y), suite(0, TAU, finesse(48, 26)), suite(Y0, Y1, 3), () => mele(OR, OS, .3)), nappe((a, y) => man(a, y, -.008), suite(TAU, 0, finesse(36, 20)), suite(Y0, Y1, 1), () => OS)])));
  rangPerles(k, ouM(.3685), 35, .0098, .0235, [['lapis', o.lapis]], .003); rangPerles(k, ouM(.4215), 35, .0098, .0235, [['emaux', o.turquoise], ['emaux', o.turquoise], ['emaux', o.cornaline], ['emaux', o.cornaline], ['or', o.orClair]], .003);
  for (const [y, r] of [[Y0, .0095], [.395, .006], [Y1, .0115]]) k.tube('or', o.orClair, suite(0, 1, 40).slice(0, 40).map(t => ouM(y, .004)(t)[0]), r, finesse(80, 40), 7, true);
  for (let i = 0; i < 20; i++) { const [q, t, n] = ouM(Y0 - .006, .004)((i + .5) / 20); cadre(k, q, t, n); goutte(k, i % 2 ? 'emaux' : 'lapis', i % 2 ? o.turquoise : o.lapis, .0115, .038); k.tire(); }

  // --- le disque, au sommet de la bande ---
  const [q0, , n0] = rb.ou(.5), rx = -Math.asin(n0[1]);
  k.pousse(q0[0], q0[1] + n0[1] * .01, q0[2] + n0[2] * .01, 0, 1, rx); k.cyl('or', o.or, .05, .054, .018, 30, 0, -.009, 0, { rx: Math.PI / 2 }); k.dome('emaux', o.cornaline, .042, 0, 0, .006, { rx: Math.PI / 2, sy: .62, n: 26 }); k.tore('or', o.orClair, .043, .0085, 0, 0, .009, { n: 32 }); k.tire();
  g.add(monterPharaon(k)); g.userData.gaine = { sdf: pied, haut: .56, marge: .014 }; return g;
}
export function pharaonSandale(P = {}) {
  const o = { paire: true, ...PHARAON, ...P };
  return grossier(o.grain || 1, () => {
    if (o.seule) return une(o.seule, o);
    const tout = new THREE.Group(); tout.add(une(1, o)); if (o.paire) { const b = une(-1, o); b.position.set(.33, 0, -.25); b.rotation.y = .3; tout.add(b); } return tout;
  });
}
