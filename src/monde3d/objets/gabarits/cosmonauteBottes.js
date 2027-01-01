/* BOTTES LUNAIRES : surbottes de toile blanche, épaisses, sur une semelle de silicone bleu à barres transversales (celle qui a laissé les fameuses empreintes),
   bout et talon renforcés, soufflets à la cheville, deux sangles à boucle, bague de serrage en haut, tirant orange, poussière de Lune.
   cosmonauteBottes({ blanc, orange, bleu, hauteur, paire }) ; seule = 1 ou -1 (une botte, garnie du côté +x ou -x), grain > 1 (maillage plus lâche).
   Repère d'une botte : semelle sur y = 0, pointe vers +z ; chaque botte garde dans userData.gaine { sdf, haut, marge } le volume plein où rentrent les jambes (voir botte.js). */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, uni, moins, inter, oeuf, os2, pas01, rgb, mele, fois, bruit3, grossier, finesse } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { COSMO, habillerCosmo, pieceCosmo, sangle, tisse, bague, vis, ecusson } from './cosmonauteOutils.js';

const TAU = Math.PI * 2, PI2 = Math.PI / 2;

export function cosmonauteBottes(P = {}) {
  const o = { ...COSMO, hauteur: .78, paire: true, ...P }, top = o.hauteur;
  const axe = y => -.045 - .03 * pas01(.2, top, y), rTige = y => .146 + .012 * pas01(.3, top, y);
  const plein = (x, y, z) => { // pied rond et haut, talon, tige
    let d = oeuf(x, y - .15, z - .13, .15, .125, .265); d = uni(d, oeuf(x, y - .135, z - .25, .142, .1, .145), .06); d = uni(d, oeuf(x, y - .18, z + .065, .15, .17, .15), .08);
    return uni(d, os2(x, y, z, [0, .24, axe(.24)], [0, top, axe(top)], rTige(.24), rTige(top)), .1); };
  const pli = (x, y, z) => y + .28 * (z - axe(y)) * pas01(.5, .3, y);                                   // les soufflets suivent le cou-de-pied
  const soufflet = (x, y, z) => { const u = pli(x, y, z), m = pas01(.235, .27, u) * pas01(.475, .44, u) * pas01(.19, .11, z); return m ? m * (.018 * Math.sqrt(Math.sin((u - .25) / .068 * Math.PI) ** 2 + .03) - .007) : 0; };
  const fBout = (y, z) => z - .25 + .3 * (y - .1), fTalon = (y, z) => .2 - Math.hypot(z + .235, y - .085);     // renforts du bout et du talon (positifs dedans)
  const pique = (x, y, z) => .012 * Math.exp(-(((y - .575) / .013) ** 2));
  /* semelle : contour de galoche ; barres en travers, séparées par des rainures, et une rainure au milieu du talon */
  const contour = (x, z) => os2(x, 0, z, [0, 0, -.085], [0, 0, .255], .145, .162);
  const PAS = .0735, semelle = (x, y, z) => { const d = inter(contour(x, z), Math.max(y - .094, -y), .014), u = (z + .235) / PAS; return moins(d, Math.max(Math.abs(u - Math.round(u)) * PAS - .0135, y - .05), .007); };
  const corps = (x, y, z) => { let d = plein(x, y, z) - soufflet(x, y, z) + pique(x, y, z) - .004 * (bruit3(x * 12, y * 12, z * 12) - .5);
    d = Math.max(d, .075 - y, y - top); return moins(d, Math.max(Math.hypot(x, z - axe(y)) - rTige(y) + .03, top - .2 - y), .014); };
  const W = rgb(o.blanc), W2 = rgb(o.creme), OM = rgb(o.ombre), G = rgb(o.gris), GF = rgb(o.grisF), N = rgb(o.noir), PO = rgb('#6d6a66'), S = rgb('#0d2c66'), S2 = rgb('#1c4f9c');
  const teinte = (x, y, z, nx, ny, nz) => {
    const Rr = Math.hypot(x, z - axe(y)); if (y > top - .22 && (nx * x + nz * (z - axe(y))) / (Rr + 1e-6) < -.15) return N;
    const renfort = Math.max(y < .33 ? fBout(y, z) : -1, fTalon(y, z)); let c = renfort > 0 ? mele(G, GF, .55 + .45 * bruit3(x * 8, y * 8, z * 8)) : mele(W, OM, .3 * bruit3(x * 6, y * 6, z * 6));
    c = mele(c, G, Math.min(.75, 50 * pique(x, y, z))); c = mele(c, fois(W2, 1), .3 * Math.max(0, ny) * (renfort > 0 ? .3 : 1));
    return mele(c, PO, (renfort > 0 ? .5 : .85) * pas01(.25, .08, y) * (.3 + .7 * bruit3(x * 15, y * 15, z * 15))); };                                             // poussière de Lune, au ras du sol
  const gaine = (x, y, z) => Math.max(Math.min(plein(x, y, z), Math.max(Math.hypot(x, z - axe(top)) - rTige(top), top - .06 - y)), -y);
  const une = cote => grossier(o.grain || 1, () => {
    const g = new THREE.Group(); g.add(pieceCosmo('cosmoToile', sculpte(corps, [-.2, .05, -.26, .2, top + .03, .44], .0105, { couleur: teinte, ombre: .6 })));
    g.add(pieceCosmo('cosmoGomme', sculpte(semelle, [-.2, -.02, -.26, .2, .12, .45], .0095, { couleur: (x, y, z, nx, ny) => mele(mele(S, S2, .35 * bruit3(x * 9, y * 9, z * 9) + .3 * Math.max(0, ny)), PO, .35 * bruit3(x * 20, y * 20, z * 20)), ombre: .45 })));
    const k = new Kit(cote > 0 ? 7 : 9); k.varie = .02;
    const surf = (p, d) => surface(plein, p, d), autour = (y, a) => surf([Math.sin(a) * .5, y, axe(y) + Math.cos(a) * .5], [-Math.sin(a), 0, -Math.cos(a)]), pose = ([q, n], h, fn, rz = 0) => { const v = vers(n); k.pousse(q[0] + n[0] * h, q[1] + n[1] * h, q[2] + n[2] * h, v.ry, 1, v.rx, rz); fn(); k.tire(); };
    const ruban = (pts, w, e, c, lis, leve) => g.add(pieceCosmo('cosmoToile', sangle(pts, w, e, tisse(c, lis), { leve, grain: o.grain || 1 })));
    const boucle = (w) => { k.plaque('argent', o.acier, [[-w * .9, -w * 1.25], [w * .9, -w * 1.25], [w * .9, w * 1.25], [-w * .9, w * 1.25]], .01, 0, 0, 0, { trous: [[[-w * .55, -w * .85], [w * .55, -w * .85], [w * .55, w * .85], [-w * .55, w * .85]]], bord: .003 }); k.cyl('argent', o.acier, .0045, .0045, w * 2.1, 10, 0, -w * 1.05, .006); k.boite('argent', '#e4e8ec', w * 1.1, .01, .008, w * .35, -.005, .01); };
    { const pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, D = [Math.sin(a), 0, Math.cos(a)], c = [0, 0, .085]; let t = .6; for (let j = 0; j < 20; j++) t -= contour(c[0] + D[0] * t, c[2] + D[2] * t); pts.push([D[0] * (t - .003), .088, c[2] + D[2] * (t - .003)]); } k.tube('cosmoGomme', o.grisF, pts, .0155, finesse(120, 60), 7, true); }   // bourrelet au-dessus de la semelle
    // passepoils des renforts
    { const pts = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * i / 30; let q = surf([Math.cos(a) * .4, .1 + Math.sin(a) * .4, .2], [-Math.cos(a), -Math.sin(a), 0]); for (let j = 0; j < 6; j++) { const z = .25 - .3 * (q[0][1] - .1); q = surf([Math.cos(a) * .4, .1 + Math.sin(a) * .4, z], [-Math.cos(a), -Math.sin(a), 0]); } pts.push(q[0]); } k.tube('cosmoGomme', o.grisF, pts, .0075, finesse(70, 36), 6); }
    { const pts = []; for (const s of [1, -1]) { const L = []; for (let i = 0; i <= 14; i++) { const b = 1.42 * i / 14; L.push(surf([s * .5, .085 + Math.sin(b) * .2, -.235 + Math.cos(b) * .2], [-s, 0, 0])[0]); } const bon = L.filter(q => Math.abs(q[0]) > .02 && fTalon(q[1], q[2]) < .01); pts.push(...(s > 0 ? bon : bon.reverse())); } k.tube('cosmoGomme', o.grisF, pts, .0075, finesse(70, 36), 6); }
    // sangle du cou-de-pied : d'un bord de semelle à l'autre, languette orange côté extérieur
    { const pts = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * (.0 + i / 18); pts.push(surf([Math.cos(a) * .45, .1 + Math.sin(a) * .45, .165 - .015 * Math.sin(a)], [-Math.cos(a), -Math.sin(a), 0])); } ruban(pts, .027, .011, '#39516f', '#1b2a40', .004);
      const i = cote > 0 ? 5 : 13; pose(pts[i], .02, () => boucle(.03), cote > 0 ? PI2 : -PI2); const j = cote > 0 ? [2, 3, 4] : [16, 15, 14]; ruban(j.map(q => pts[q]), .021, .008, o.orange, '#7d2604', .016); }
    // sangle de la tige, au-dessus des soufflets
    { const pts = []; for (let i = 0; i <= 24; i++) pts.push(autour(.5, i / 24 * TAU + cote * .9)); ruban(pts, .022, .01, '#39516f', '#1b2a40', .005); pose(autour(.5, cote * .9), .018, () => boucle(.025)); ruban([.16, .28, .42, .56].map(a => autour(.5, cote * (.9 + a))), .017, .008, o.orange, '#7d2604', .015); }
    // bague de serrage, puis le bourrelet du haut
    { const y = .645; k.pousse(0, y, axe(y)); bague(k, rTige(y) + .012, .07, { couleur: o.orange, loquets: [cote * .75, cote * 2.5, -cote * 1.3], crans: 26, e: .024 }); k.tire(); }
    k.tore('cosmoGomme', o.gris, rTige(top) - .013, .0155, 0, top - .006, axe(top), { rx: PI2, n: 48 });
    // tirant de sangle à l'arrière
    { const zq = axe(top) - rTige(top), B = [0, 0, -1]; ruban([[[0, .69, zq + .002], B], [[0, .74, zq - .014], B], [[0, .8, zq - .026], B], [[0, .845, zq - .018], [0, .7, -.7]], [[0, .858, zq + .006], [0, 1, 0]], [[0, .84, zq + .026], [0, .6, .8]], [[0, .78, zq + .034], [0, 0, 1]]], .019, .007, o.orange, '#7d2604', 0); }
    for (let i = 0; i < 9; i++) { const a = TAU * (i + .5) / 9, [q, n] = [[Math.sin(a) * .149, .084, .085 + Math.cos(a) * .32], null]; if (Math.abs(q[2] - .085) > .18) continue; pose([[Math.sign(q[0]) * .156, .083, q[2]], [Math.sign(q[0]), 0, 0]], .002, () => vis(k, .009)); }
    pose(autour(.575, cote * 1.45), .012, () => ecusson(k, .05));
    g.add(monter(k)); habillerCosmo(g); g.userData.gaine = { sdf: gaine, haut: top, marge: .03 }; return g;
  });
  if (o.seule) return une(o.seule);
  const tout = new THREE.Group(); tout.add(une(1));
  if (o.paire) { const b = une(-1), Q = { x: .37, z: -.29, ry: .34, ...o.seconde }; b.rotation.y = Q.ry; b.position.set(Q.x, 0, Q.z); tout.add(b); }
  return tout;
}
