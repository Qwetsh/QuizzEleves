/* AQUILA : l'aigle de la légion, en insigne. Un aigle d'or aux ailes levées, serres fermées sur le foudre de Jupiter, devant une couronne de laurier
   à baies rouges ; au pied, un cartouche à queues d'aronde (tabula ansata) émaillé de rouge où se lit SPQR ; deux rubans (lemnisques) pendent de la couronne.
   legionAquila({ laiton, laitonClair, rouge, rougeSombre, rougeClair, or, orClair, orSombre })
   Repère : de face vers +z, centre de la couronne en (0, 0), pointe des ailes vers y = .62. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, uni, oeuf, os2, pas01, mele, fois, finesse } from '../../menus/inventaire/sculpture.js';
import { plumeGeo, feuilleGeo, repere, fusion } from '../garnitures.js';
import { LEGION, TAU, teintes, rgb, legionNappe, legionPiece as piece, legionMonter as monter } from './legionOutils.js';

/* trait plein d'épaisseur variable le long d'une courbe : contour d'une lettre ; w = [[t, demi-largeur], …] */
function trait(pts, w, n = 26) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))), G = [], D = [];
  for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPoint(t), q = c.getTangent(t); let j = 0; while (j < w.length - 2 && w[j + 1][0] < t) j++; const [t0, a] = w[j], [t1, b] = w[j + 1], e = a + (b - a) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); G.push([p.x - q.y * e, p.y + q.x * e]); D.unshift([p.x + q.y * e, p.y - q.x * e]); }
  return [...G, ...D];
}
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], anneau = (cx, cy, a, b, n = 30) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [cx + Math.cos(t) * a, cy + Math.sin(t) * b]; });
const empatt = (x, y, l = .17) => rect(x - l, y - .035, x + l, y + .035);
/* capitales romaines (hauteur 1, centrées en x) : pleins et déliés, empattements */
const panse = (y0, y1, x1) => ({ p: [[-.16, y1], [x1 - .22, y1], [x1 - .07, y1 - .05], [x1, (y0 + y1) / 2], [x1 - .07, y0 + .05], [x1 - .22, y0], [-.16, y0]], t: [[-.06, y1 - .07], [x1 - .25, y1 - .07], [x1 - .17, y1 - .11], [x1 - .135, (y0 + y1) / 2], [x1 - .17, y0 + .11], [x1 - .25, y0 + .07], [-.06, y0 + .07]] });
const fut = [{ p: rect(-.25, .0, -.07, 1) }, { p: empatt(-.16, .035) }, { p: rect(-.34, .93, -.07, 1) }];
const LETTRES = {
  S: [{ p: trait([[.25, .8], [.14, .95], [-.06, .95], [-.22, .78], [-.08, .58], [.12, .44], [.24, .24], [.06, .05], [-.16, .05], [-.27, .22]], [[0, .03], [.16, .045], [.5, .1], [.84, .045], [1, .03]], 40) }, { p: rect(.215, .74, .275, .98) }, { p: rect(-.295, .02, -.235, .28) }],
  P: [...fut, panse(.42, 1, .33)],
  Q: [{ p: anneau(0, .5, .4, .5), t: anneau(0, .5, .215, .42) }, { p: trait([[.0, .1], [.16, -.06], [.36, -.17], [.52, -.13]], [[0, .05], [.5, .075], [1, .015]], 14) }],
  R: [...fut, panse(.48, 1, .29), { p: [[.02, .5], [.2, .5], [.44, .07], [.52, .07], [.52, 0], [.3, 0]] }],
};

export function legionAquila(P = {}) {
  const o = { ...LEGION, or: '#d79a2c', orClair: '#ffe08c', orSombre: '#7a4a10', ...P }, T = teintes(o), OR = rgb(o.or), OC = rgb(o.orClair), OS = rgb(o.orSombre);
  const g = new THREE.Group(), k = new Kit(181); k.varie = .03; const M4 = () => new THREE.Matrix4();
  const gr = finesse(100) < 90 ? 2.2 : 1.25;

  /* ---- couronne de laurier : deux rameaux qui montent du nœud, feuilles par trois, baies rouges ---- */
  const RW = .285, CY = -.01, feuilles = [];
  for (const s of [1, -1]) {
    const ou = (a, e = 0) => [s * Math.sin(a) * (RW + e), CY - Math.cos(a) * (RW + e), 0];
    k.tube('laiton', o.laiton, Array.from({ length: 15 }, (_, i) => ou(.06 + 2.62 * i / 14)), .0125, 40, 7);
    for (let i = 0; i < 13; i++) { const a = .2 + i * .2, L = .135 * (1 - .22 * (i / 12) ** 2), tx = Math.cos(a), ty = Math.sin(a);   // direction de croissance
      for (const [dr, da, z, incl] of [[.022, -.5, .004, .28], [-.02, .5, .006, .28], [0, 0, .02, .42]]) { const q = ou(a + (da ? 0 : .07), dr), rz = Math.atan2(-s * tx, ty) + s * da, c = (i + (da ? 1 : 0)) % 2;
        feuilles.push(feuilleGeo('laurier', L, { grain: 2.4 * gr, base: mele(OR, OS, .8), bord: mele(OR, OS, c ? .2 : .5), pli: .42, courbe: .12, onde: .02 }).applyMatrix4(M4().makeRotationX(incl)).applyMatrix4(M4().makeRotationZ(rz).setPosition(q[0], q[1], z))); }
      if (i % 2 && i < 12) for (const dr of [.062, -.055]) { const [x, y] = ou(a + .05, dr); k.boule('email', o.rouge, .0155, x, y, .03, { n: 10 }); k.boule('laiton', o.laitonClair, .005, x, y, .045, { n: 6 }); }
    }
  }
  g.add(piece('laitonMince', fusion(feuilles)));

  /* ---- lemnisques : rubans de laine rouge, fendus au bout, qui ondulent ---- */
  const tranche = [...Array.from({ length: 9 }, (_, i) => [i / 4 - 1, 1]), ...Array.from({ length: 9 }, (_, i) => [1 - i / 4, -1])], nr = finesse(30);
  for (const s of [1, -1]) g.add(piece('laine', legionNappe([...tranche.map((_, i) => i), tranche.length], nr, (i, t) => { const [w, f] = tranche[i % tranche.length], L = .345 + .055 * Math.abs(w), y = -.2 - L * t, l = .03 + .018 * t;
    const x = s * (.062 + .19 * t + .03 * Math.sin(t * 5.2) + w * l), z = -.014 + .03 * Math.sin(t * 7 + s * .6) + .011 * Math.sin(w * 2.6 + t * 5) + f * .0062 * (1 - w ** 8) * Math.min(1, (1 - t) * 14);
    const galon = pas01(.045, .035, Math.abs(t - .9)); return [[x, y, z], mele(mele(T.rouge, T.rougeSombre, .55 * pas01(.3, -1, Math.cos(t * 7 + s * .6 + w)) + .3 * pas01(.8, 1, Math.abs(w))), OC, .85 * galon)]; }, { ferme: true, sens: s })));

  /* ---- cartouche à queues d'aronde, émail rouge, SPQR en relief ---- */
  const YT = -.285, W = .262, H = .082, Z = .062, queue = (w, h, a, d) => [[-w, -h], [w, -h], [w, -d], [w + a, -h * .82], [w + a, h * .82], [w, d], [w, h], [-w, h], [-w, d], [-w - a, h * .82], [-w - a, -h * .82], [-w, -d]];
  k.pousse(0, YT, Z, 0, 1, -.06);
  k.plaque('laiton', o.laiton, queue(W, H, .085, .022), .022, 0, 0, 0, { bord: .007 });
  k.plaque('email', o.rouge, rect(-W + .022, -H + .02, W - .022, H - .02), .008, 0, 0, .0165, { bord: .002 });
  k.tube('laiton', o.laitonClair, [...[[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([x, y], i, A) => { const [x2, y2] = A[(i + 1) % 4]; return Array.from({ length: 8 }, (_, j) => { const t = (j + .5) / 8; return [(x + (x2 - x) * t) * (W - .02), (y + (y2 - y) * t) * (H - .018), .02]; }); })], .0055, 120, 6, true);
  for (const s of [1, -1]) { k.boule('laiton', o.laitonClair, .0155, s * (W + .052), 0, .016, { n: 14, sz: .7 }); k.tore('laiton', o.laitonClair, .023, .004, s * (W + .052), 0, .016, { n: 18 }); }
  const HL = .094; 'SPQR'.split('').forEach((c, i) => { const x = (i - 1.5) * .117 + (c === 'Q' ? -.006 : 0); for (const { p, t } of LETTRES[c]) k.plaque('laiton', o.orClair, p.map(([a, b]) => [a * HL, (b - .5) * HL]), .008, x, .002, .026, { trous: t ? [t.map(([a, b]) => [a * HL, (b - .5) * HL])] : [], bord: .0016 }); if (i < 3) k.boule('laiton', o.orClair, .0062, x + .0585, .002, .024, { n: 8 }); });
  k.tire();

  /* ---- l'aigle : corps, cou, tête de profil, bec crochu, cuisses emplumées, queue ---- */
  const TX = -.02, TY = .392, corpsA = (x, y, z) => {
    let d = oeuf(x, y - .1, z - .075, .088, .165, .078); d = uni(d, oeuf(x, y - .172, z - .09, .112, .1, .08), .04);          // poitrine bombée
    d = uni(d, os2(x, y, z, [0, .22, .085], [TX, TY - .035, .1], .07, .054), .05); d = uni(d, oeuf(x - TX + .014, y - TY, z - .104, .075, .06, .056), .03);
    for (const s of [1, -1]) d = uni(d, os2(x, y, z, [s * .052, .005, .085], [s * .07, -.115, .102], .05, .018), .014);              // cuisses
    return d; };
  const ZT = .104, bec = (x, y, z) => { let d = os2(x, y, z, [TX - .066, TY + .004, ZT], [TX - .128, TY - .002, ZT], .034, .024); d = uni(d, os2(x, y, z, [TX - .126, TY - .006, ZT], [TX - .152, TY - .062, ZT], .0225, .004), .016); return Math.min(d, os2(x, y, z, [TX - .06, TY - .032, ZT], [TX - .115, TY - .038, ZT], .016, .007)); };
  const tete = (x, y, z) => { let d = uni(corpsA(x, y, z), bec(x, y, z), .008); for (const s of [1, -1]) d = uni(d, os2(x, y, z, [TX - .078, TY + .024, ZT + s * .04], [TX + .01, TY + .038, ZT + s * .052], .0115, .007), .01); return d; };   // arcades sourcilières
  g.add(piece('laiton', sculpte(tete, [-.2, -.16, -.02, .14, .48, .2], .0078, { ombre: .6, couleur: (x, y, z, nx, ny) => bec(x, y, z) < .003 ? mele(OC, OR, .25) : mele(mele(OS, OR, .75), OC, .35 * Math.max(0, ny)) })));
  for (const s of [1, -1]) k.boule('email', '#3a0508', .0115, TX - .04, TY + .012, ZT + s * .0515, { n: 12 });
  // plumes du corps : rangs d'écailles qui descendent du cou aux cuisses
  const petites = [], vise = (x, y) => surface(corpsA, [x, y, .6], [0, 0, -1]);
  for (let j = 0; j < 14; j++) { const y = -.07 + j * .034, n = y > .25 ? 6 : 7, l = y > .25 ? .058 : .098 * Math.sqrt(Math.max(.2, 1 - ((y - .11) / .2) ** 2)); for (let i = 0; i < n; i++) { const x = (y > .25 ? TX * (y - .2) / .14 : 0) + ((i + (j % 2) * .5) / (n - .5) * 2 - 1) * l; if (y > .33 && x < TX + .01) continue; const [q, nn] = vise(x, y + .02); if (nn[2] < .12) continue;
    const C = (i + j) % 3 === 0 ? .9 : .55; petites.push(plumeGeo(.062, .021, 1, { grain: 2.9 * gr, base: mele(OS, OR, .5), bout: mele(OR, OC, C), creux: -.35, tombe: .12, bas: 1 }).applyMatrix4(repere(q, nn, -Math.PI / 2 + x * 1.5, 0, .003 + j * .0004))); } }
  for (const s of [1, -1]) for (let j = 0; j < 4; j++) for (const e of [-1, 1]) { const [q, nn] = vise(s * (.062 + .004 * j) + e * .014, -.105 + .03 * j); petites.push(plumeGeo(.05, .017, 1, { grain: 2.9 * gr, base: mele(OS, OR, .5), bout: OC, creux: -.35, tombe: .1, bas: 1 }).applyMatrix4(repere(q, nn, -Math.PI / 2, 0, .003))); }
  g.add(piece('laitonMince', fusion(petites)));
  // queue : éventail de rectrices, entre les pattes
  const queueP = []; for (let i = 0; i < 7; i++) { const t = (i - 3) / 3; queueP.push(plumeGeo(.2 - .02 * t * t, .034, 1, { grain: 1.8 * gr, base: mele(OS, OR, .4), bout: OC, creux: -.4, tombe: .0, bas: 1 }).applyMatrix4(M4().makeRotationZ(-Math.PI / 2 + t * .42).setPosition(t * .025, -.02, .045 - .006 * Math.abs(t) * 3))); } g.add(piece('laitonMince', fusion(queueP)));

  /* ---- ailes levées : trois rangs de plumes le long du bras, des secondaires presque couchées aux rémiges dressées ---- */
  for (const s of [1, -1]) {
    const A = new THREE.Group(), bras = new THREE.CatmullRomCurve3([[.03, .135, 0], [.085, .25, .01], [.145, .345, .014], [.2, .43, .008]].map(p => new THREE.Vector3(s * p[0], p[1], p[2])));
    const rang = (n, L0, L1, W, z, a0, a1, c, grain) => fusion(Array.from({ length: n }, (_, i) => { const t = i / (n - 1), b = bras.getPoint(.06 + .94 * t), a = a0 + (a1 - a0) * Math.pow(t, .85), L = L0 + (L1 - L0) * t;
      return plumeGeo(L, W, s, { grain: grain * gr, base: mele(OS, OR, .55), bout: c, bord: mele(OR, OS, .25), creux: -.5, tombe: -.06 }).applyMatrix4(M4().makeRotationFromEuler(new THREE.Euler(.06, 0, s > 0 ? a : Math.PI - a, 'YXZ')).setPosition(b.x, b.y, b.z + z + .0035 * (n - i))); }));
    A.add(piece('laitonMince', rang(12, .225, .33, .05, -.03, -.62, 1.28, mele(OR, OC, .75), 1.05)), piece('laitonMince', rang(11, .14, .2, .04, .0, -.55, 1.2, OC, 1.5)), piece('laitonMince', rang(10, .075, .11, .03, .022, -.5, 1.15, mele(OR, OC, .9), 1.9)));
    const kb = new Kit(182); kb.tube('laiton', o.or, bras.getPoints(8).map(v => [v.x - s * .004, v.y, v.z + .03]), .0165, 24, 8); for (let i = 0; i <= 11; i++) { const b = bras.getPoint(i / 11); kb.boule('laiton', i % 2 ? o.orClair : o.or, .0185 - .0006 * i, b.x - s * .006, b.y, b.z + .036, { n: 10, sz: .85 }); } A.add(monter(kb));
    A.position.set(s * .045, -.005, .055); A.rotation.set(-.08, -s * .2, 0, 'YXZ'); g.add(A);
  }

  /* ---- foudre de Jupiter dans les serres : faisceau torsadé, dards en zigzag ---- */
  const YF = -.137, ZF = .118;
  for (let b = 0; b < 3; b++) k.tube('laiton', b ? o.or : o.orClair, Array.from({ length: 25 }, (_, i) => { const t = i / 24 * 2 - 1, r = .0155 * (1 - .35 * t * t), f = t * 7 + b * TAU / 3; return [t * .15, YF + Math.cos(f) * r, ZF + Math.sin(f) * r]; }), .0115, 48, 7);
  for (const s of [1, -1]) { k.tore('laiton', o.laitonClair, .024, .0075, s * .03, YF, ZF, { ry: Math.PI / 2, n: 18 });
    for (const [a, l] of [[.34, .1], [0, .13], [-.34, .1]]) { k.pousse(s * .145, YF, ZF, 0, 1, 0, s * a); const z = [[0, .009], [.45, .02], [.4, .005], [1, -.0], [.5, -.014], [.55, .0], [0, -.009]].map(([x, y]) => [s * x * l, y * 1.15]); k.plaque('laiton', o.orClair, s > 0 ? [...z].reverse() : z, .007, 0, 0, 0, { bord: .002 }); k.tire(); }
    for (const e of [-1, 0, 1]) { const x = s * .072 + e * .0175; k.tube('laiton', o.orClair, [[s * .07, -.112, .108], [x, YF + .026, ZF + .016], [x + e * .003, YF + .004, ZF + .031], [x + e * .003, YF - .02, ZF + .022]], .0075, 12, 7); k.cone('laiton', o.orSombre, .0062, .02, 8, x + e * .003, YF - .036, ZF + .019, { rx: Math.PI }); } }
  g.add(monter(k)); return g;
}
