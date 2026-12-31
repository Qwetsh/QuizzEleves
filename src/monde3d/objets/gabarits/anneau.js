/* ANNEAU : bague épaisse sculptée d'un seul jet (épaules qui s'élargissent vers le chaton), chaton au choix, pierre tenue par des griffes.
   anneau({ metal, couleur, clair, R, t, w, epaule, chaton, pierre, r, griffes, cotes, runes, felure, grave, de })
   chaton : 'gemme' (brillant sur griffes) | 'chevaliere' (plateau rond, motif gravé) | 'trefle' (quatre pierres en trèfle) | 'de' (gros dé serti)
   runes : couleur de runes lumineuses sur le jonc ; felure : couleur d'une fêlure qui luit (anneau maudit) ; cotes : petites pierres d'épaule.
   Repère : trou selon x, chaton en haut (+y) ; la pose penche le chaton vers nous. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, vers, uni, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { taille, griffes, PI } from './joaillerie.js';

const rrect = (u, v, a, b, r) => { const qx = Math.abs(u) - a + r, qy = Math.abs(v) - b + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
/* glyphes de runes, traits dans [-1, 1]² */
const RUNES = [[[0, -1, 0, 1], [0, .2, .7, .8], [0, -.3, .7, .3]], [[0, -1, 0, 1], [0, 1, .7, .5], [.7, .5, 0, 0], [0, 0, .7, -1]], [[0, -1, 0, 1], [0, .1, -.7, .9], [0, .1, .7, .9]], [[-.6, -1, .6, 1], [.6, -1, -.6, 1], [-.6, -1, -.6, 1]], [[0, -1, 0, 1], [-.7, .4, .7, -.4]], [[-.6, 1, 0, 0], [.6, 1, 0, 0], [0, 0, 0, -1]]];

export function anneau(P = {}) {
  const o = { metal: 'or', couleur: '#d9a84e', clair: '#f3d488', R: .27, t: .05, w: .078, epaule: 1.55, chaton: 'gemme', pierre: '#2fb35a', r: .1, griffes: 6, cotes: null, runes: null, felure: null, grave: '#3a2414', de: '#c4162c', points: '#fff6e6', patine: 0, ...P };
  const { R, t: T, w: W } = o, C = rgb(o.couleur), CL = rgb(o.clair);
  const ep = a => 1 - pas01(0, 1.15, Math.abs(a));                                  // 1 sur le chaton, 0 sous la bague
  const ept = a => T * (1 + (o.epaule - 1) * .45 * ep(a)), epw = a => W * (1 + (o.epaule - 1) * ep(a));
  const jonc = (x, y, z) => { const a = Math.atan2(z, y), u = Math.hypot(y, z) - R; return rrect(u, x, ept(a), epw(a), ept(a) * .85); };
  const haut = R + T * 1.4;                                                            // dessus du jonc sous le chaton
  let chaton = () => 9, yp = haut;                                                     // yp : rondiste de la pierre
  if (o.chaton === 'gemme') { const y0 = R, y1 = haut + o.r * .55, rb = o.r * .55, rt = o.r * 1.02; yp = y1 + o.r * .05; chaton = (x, y, z) => { const s = borne01((y - y0) / (y1 - y0)); return Math.max((Math.hypot(x, z) - (rb + (rt - rb) * s)) * .9, y0 - y, y - y1); }; }
  if (o.chaton === 'chevaliere') { const y1 = haut + .035, rs = o.r * 1.15; yp = y1; chaton = (x, y, z) => rrect(Math.hypot(x, z) - rs * .5, y - (R + y1) / 2, rs * .5, (y1 - R) / 2, .014); }
  if (o.chaton === 'trefle') { const y1 = haut + .03, rs = o.r * 1.12; yp = y1; chaton = (x, y, z) => rrect(Math.hypot(x, z) - rs * .5, y - (R + y1) / 2, rs * .5, (y1 - R) / 2, .02); }
  if (o.chaton === 'de') { const y1 = haut + .03, s = o.r * .62; yp = y1; chaton = (x, y, z) => rrect(Math.max(Math.abs(x), Math.abs(z)) - s * .5, y - (R + y1) / 2, s * .5, (y1 - R) / 2, .015); }
  const f = (x, y, z) => uni(jonc(x, y, z), chaton(x, y, z), .035);
  const teinte = (x, y, z, nx, ny, nz) => {
    let c = mele(C, CL, .18 + .3 * Math.max(0, ny));
    if (Math.hypot(y, z) < R + .004) c = fois(c, .72);                                   // dedans du jonc plus sombre : le trou se lit
    if (o.patine) c = mele(c, fois(C, .45), o.patine * pas01(.35, .75, bruit3(x * 18, y * 18, z * 18)));
    return c;
  };
  const wm = W * o.epaule + .03, B = [-wm, -R - T - .02, -R - T * 1.3 - .02, wm, yp + .02, R + T * 1.3 + .02];
  const g = new THREE.Group(); g.add(piece(o.metal, sculpte(f, B, .0048, { couleur: teinte, ombre: .55 })));
  const k = new Kit(53); k.varie = .03;
  if (o.chaton === 'gemme') { taille(k, o.pierre, o.r, o.r * .95, 8, { y: yp }); griffes(k, o.metal, o.clair, o.r, o.r * .26, o.griffes, { y: yp }); }
  if (o.chaton === 'trefle') { // quatre pierres rondes en croix, un grain au centre, une petite tige
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, x = Math.sin(a) * o.r * .5, z = Math.cos(a) * o.r * .5; taille(k, o.pierre, o.r * .45, o.r * .42, 7, { x, y: yp + o.r * .2, z }); }
    k.boule(o.metal, o.clair, o.r * .16, 0, yp + o.r * .12, 0, { n: 10 });
  }
  if (o.chaton === 'chevaliere' && o.grave) { // trèfle gravé : quatre cœurs sombres à fleur du plateau, et la tige
    k.pousse(0, yp + .001, 0, 0, 1, -PI / 2);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; k.cyl('velours', o.grave, o.r * .3, o.r * .3, .004, 14, Math.sin(a) * o.r * .32, Math.cos(a) * o.r * .32, -.002, { rx: PI / 2 }); }
    k.boite('velours', o.grave, o.r * .09, o.r * .55, .004, o.r * .12, -o.r * .78, -.002, 0, 0, .5);
    k.tire();
    k.tore(o.metal, o.clair, o.r * 1.08, .01, 0, yp - .004, 0, { rx: PI / 2, n: 40 });   // filet autour du plateau
  }
  if (o.chaton === 'de') { // gros dé posé dans sa coupe carrée, tenu par quatre griffes aux coins
    const s = o.r, y = yp + s * .5 - .01; k.pousse(0, y, 0, .35, 1);
    k.boite('gemme', o.de, s, s, s, 0, -s / 2, 0);
    const face = (n, ax) => { const L = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] }[n]; for (const [u, v] of L) { const q = s * .25; if (ax === 'z') k.boule('email', o.points, s * .09, u * q, v * q, s * .5, { n: 10, sz: .5 }); if (ax === 'y') k.boule('email', o.points, s * .09, u * q, s * .5, v * q, { n: 10, sy: .5 }); if (ax === 'x') k.boule('email', o.points, s * .09, s * .5, v * q, u * q, { n: 10, sx: .5 }); } };
    face(5, 'z'); face(6, 'y'); face(3, 'x');
    k.tire();
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4 + .35; k.tube(o.metal, o.clair, [[Math.sin(a) * s * .55, yp - .01, Math.cos(a) * s * .55], [Math.sin(a) * s * .74, yp + s * .2, Math.cos(a) * s * .74], [Math.sin(a) * s * .62, yp + s * .36, Math.cos(a) * s * .62]], .016, 6, 6); }
  }
  const surJonc = (a, dx = 0, sort = 0) => { const q = R + ept(a) + sort; return [dx, Math.cos(a) * q, Math.sin(a) * q]; };
  if (o.cotes) for (const s of [1, -1]) { const a = s * .62, [x, y, z] = surJonc(a), n = [0, Math.cos(a), Math.sin(a)], v = vers(n); k.pousse(x, y, z, v.ry, 1, v.rx); k.tore(o.metal, o.clair, o.r * .36, .009, 0, 0, .004, { n: 16 }); taille(k, o.cotes, o.r * .32, o.r * .3, 7, { rx: PI / 2, z: .01 }); k.tire(); }
  if (o.runes) { // runes lumineuses en couronne sur le dehors du jonc
    const A = [.95, 1.4, 1.85, 2.3, 2.75, -.95, -1.4, -1.85, -2.3, -2.75];
    A.forEach((a, i) => { const [x, y, z] = surJonc(a, 0, .003), v = vers([0, Math.cos(a), Math.sin(a)]); k.pousse(x, y, z, v.ry, 1, v.rx); const s = W * .78; for (const [x0, y0, x1, y1] of RUNES[i % RUNES.length]) { const l = Math.hypot(x1 - x0, y1 - y0) * s; k.boite('lumineux', o.runes, .016, l + .012, .007, (x0 + x1) / 2 * s, (y0 + y1) / 2 * s - (l + .008) / 2, 0, 0, 0, -Math.atan2(x1 - x0, y1 - y0)); } k.tire(); });
  }
  if (o.felure) { // fêlure noire en éclair, bordée de lumière, qui court sur le jonc ; quelques escarbilles
    const pas = [[.5, -.01], [.72, .035], [.86, -.025], [1.08, .03], [1.24, -.02], [1.5, .025], [1.68, -.005]];
    const p = pas.map(([a, dx]) => surJonc(a, dx * 1.5, .001)), q = pas.map(([a, dx]) => surJonc(a, dx * 1.5, .007));
    for (let i = 0; i + 1 < p.length; i++) { k.tube('orTerni', '#0e080e', [p[i], p[i + 1]], .015, 2, 6); k.tube('lumineux', o.felure, [q[i], q[i + 1]], .0075, 2, 5); k.boule('lumineux', o.felure, .0075, ...q[i + 1], { n: 8 }); }
    const b = [surJonc(.86, -.025 * 1.5, .007), surJonc(.98, .06, .007), surJonc(1.04, .1, .007)]; k.tube('lumineux', o.felure, [b[0], b[1]], .006, 2, 5); k.tube('lumineux', o.felure, [b[1], b[2]], .005, 2, 5);
    for (const [a, dx, h] of [[.75, .07, .05], [1.15, -.06, .08], [.95, .03, .13], [1.4, .07, .06], [1.0, -.02, .2]]) { const [x, y, z] = surJonc(a, dx, h); k.boule('lumineux', o.felure, .007 + .003 * (h < .1), x, y, z, { n: 8 }); }
    if (o.chaton === 'gemme') { const y = yp + o.r * .345; k.tube('lumineux', o.felure, [[-o.r * .45, y, -o.r * .1], [-o.r * .1, y, o.r * .12], [o.r * .05, y, -o.r * .05], [o.r * .4, y, o.r * .2]], .006, 12, 5); }
  }
  g.add(monter(k)); return g;
}
function borne01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
