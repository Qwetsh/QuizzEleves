/* CALIGAE : la paire du légionnaire. Semelle épaisse de trois cuirs cousus, ferrée de clous (clavi) ; tige d'une seule pièce de cuir fauve découpée à jour,
   dont les brides montent de la semelle vers le lacet du cou-de-pied et cerclent la cheville ; dedans, au choix, le chausson de laine (udo) ;
   devant le tibia, une jambière (ocrea) de bronze à arête, ourlée, ciselée de rinceaux, sanglée au mollet.
   legionCaliga({ cuir, cuirClair, cuirSombre, bronze, laiton, laitonClair, rouge, laine, clous, hauteur: haut de la jambière, paire, seconde: { x, y, z, rx, ry, rz }, seule, grain, lueur })
   Repère d'une chaussure : clous sur y = 0, pointe vers +z, talon vers -z. userData.gaine { sdf, haut, marge } : la jambe qui y rentre (inventaire/bottes.js). */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte as sculpter, surface, uni, inter, moins, oeuf, os2, pas01, mele, fois, bruit3, finesse } from '../../menus/inventaire/sculpture.js';
import { couture, rinceau } from '../garnitures.js';
import { LEGION, TAU, tenir, teintes, rgb, legionRosette, legionNappe, legionPiece as piece, legionMonter as monter } from './legionOutils.js';

const ES = .058, axe = y => -.045 - .02 * pas01(.25, .8, y);                                        // épaisseur de semelle (clous compris), axe du tibia
const pied = (x, y, z) => { let d = oeuf(x, y - .125, z - .13, .104, .098, .25); d = uni(d, oeuf(x, y - .16, z + .06, .11, .14, .13), .07); return uni(d, os2(x, y, z, [0, .22, -.045], [0, 1.05, -.07], .094, .125), .1); };
const trace = (x, z) => uni(oeuf(x, 0, z - .14, .126, 1, .292), oeuf(x, 0, z + .075, .114, 1, .132), .05);   // empreinte

export function legionCaliga(P = {}) {
  const o = { ...LEGION, bronze: '#bd7a30', bronzeClair: '#eab765', laine: null, clous: '#8b949f', hauteur: .8, paire: true, ...P }, T = teintes(o), top = o.hauteur;

  /* ---- semelle : trois épaisseurs, montées sur le contour de l'empreinte ---- */
  const contour = []; for (let i = 0; i < 240; i++) { const a = TAU * i / 240; let r = .02; for (let j = 0; j < 16; j++) r -= trace(Math.sin(a) * r, .08 + Math.cos(a) * r); contour.push([Math.sin(a) * r, .08 + Math.cos(a) * r]); }
  const bordS = (i, d) => { const A = contour[(i + 239) % 240], B = contour[(i + 1) % 240], [x, z] = contour[i % 240], l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [x + (B[1] - A[1]) / l * d, z - (B[0] - A[0]) / l * d]; };   // contour rentré de d
  const SE = rgb('#4a2812'), TR = []; for (let c = 0; c < 3; c++) { const y0 = .012 + (ES - .012) / 3 * c, h = (ES - .012) / 3; TR.push([y0 + .0012, .0062, 0], [y0 + .0035, .0012, 1], [y0 + h / 2, 0, 1], [y0 + h - .0035, .0012, 1]); } TR.push([ES, .006, 2]);

  /* ---- tige ajourée : coque autour du pied, percée de fentes ; les pleins font les brides ---- */
  const PB = .066, brides = (x, y, z) => { // distance à la fente la plus proche (négative dans le vide)
    const X = Math.abs(x), c = z - axe(y), a = Math.atan2(X, c);
    // dessus du pied : brides obliques, de la semelle vers le lacet
    const w = (z + .62 * (y - ES) - .03) / PB, i = Math.round(w), dw = Math.abs(w - i) * PB, v1 = i >= 0 && i <= 3 ? Math.max(dw - .0165, ES + .022 - y, .03 - X, .02 - z - .5 * (y - .1)) : 9;
    // cheville : trois brides horizontales, reliées au talon par une couture montante
    const k = Math.round((y - .238) / .056), v2 = k >= 0 && k <= 2 ? Math.max(Math.abs(y - .238 - k * .056) - .0135, a - 2.72, .36 - a) : 9;
    // quartier : deux larmes de chaque côté du talon
    const v3 = Math.min(...[[-.085, .125], [-.135, .135]].map(([zz, yy]) => Math.hypot((z - zz + .25 * (y - yy)) * 1.9, y - yy) - .036)), v3b = X > .03 ? v3 * .6 : 9;
    return Math.min(v1, v2, v3b);
  };
  const HT = .385, tige = (x, y, z) => {
    const s = Math.abs(pied(x, y, z) - .0105) - .0085; if (s > .05) return s;
    const X = Math.abs(x); let d = moins(s, brides(x, y, z), .007);
    d = Math.max(d, ES - .012 - y, z + .55 * (y - ES) - .29);                                       // ouverte aux orteils
    if (z > axe(y)) d = moins(d, Math.max(X - .017 - .02 * pas01(.16, .34, y), .05 - z - .45 * Math.max(0, .2 - y)), .007);   // fente du lacet
    return inter(d, y - HT + .03 * Math.cos(Math.atan2(x, z - axe(y)) * 2), .007);
  };
  const cuir = (x, y, z, ny) => mele(mele(T.cuir, T.cuirClair, .05 + .5 * bruit3(x * 7, y * 7, z * 7)), T.cuirSombre, .5 * pas01(.1, .05, y) + .15 * bruit3(x * 30, y * 30, z * 30));

  /* ---- udo : chausson de laine ---- */
  const udo = (x, y, z) => { const d = pied(x, y, z) + .001; return inter(Math.max(d, -(d + .03) - .3 * pas01(HT + .0, HT - .06, y)), Math.max(ES - .006 - y, y - HT - .035), .012) - .0022 * Math.sin(y * 150 + 2 * bruit3(x * 9, y * 9, z * 9)) * pas01(HT - .03, HT, y); };

  /* ---- ocrea : jambière de bronze ---- */
  const R = y => .137 + .02 * Math.sin(Math.PI * pas01(.3, top, y)) + .018 * pas01(.36, .28, y) + .014 * pas01(top - .1, top, y);
  const bH = a => top - .085 * (a / 1.7) ** 2 - .02 * pas01(.0, .5, Math.abs(a)), bB = a => .315 - .03 * pas01(.15, 1.1, Math.abs(a)), AO = 1.72;
  const rel = (a, y) => .017 * Math.exp(-((a / .1) ** 2)) * pas01(top - .2, top - .28, y) + .02 * Math.exp(-((a / .34) ** 2 + ((y - top + .135) / .075) ** 2)) ** .8;
  const rO = (a, y) => R(y) + rel(a, y);
  const surO = (a, y, h = .007) => { const r = rO(a, y) + h; return [[Math.sin(a) * r, y, axe(y) + Math.cos(a) * r], [Math.sin(a), 0, Math.cos(a)]]; };
  const gaine = (x, y, z) => Math.max(uni(pied(x, y, z), os2(x, y, z, [0, .3, axe(.3)], [0, top + .3, axe(top)], .1, .124), .06), -y);

  const une = (cote, GR = o.grain || 1) => {
    const sculpte = (q, B, pas, op) => sculpter(q, B, Math.min(.0108, pas * GR), op);
    const g = new THREE.Group(), k = new Kit(cote > 0 ? 177 : 179); k.varie = .035;
    { const ns = finesse(72), dedans = [1, .66, .33, 0], rang = [...dedans.slice().reverse().map(f => [.0125, f, 3]), ...TR.map(([y, d, c]) => [y, d, c]), ...dedans.map(f => [ES, f, 2])];
      g.add(piece('sangle', legionNappe(ns, rang.map((_, i) => i), (u, i) => { const [y, f, c] = rang[i], m = Math.round(u * 240), plat = i < 4 || i >= 4 + TR.length; let [x, z] = bordS(m, plat ? .007 : f); if (plat) { x *= f; z = .08 + (z - .08) * f; }
        const br = bruit3(x * 20, y * 20 + (c === 3 ? 7 : 0), z * 20); return [[x, y, z], c === 2 ? mele(T.cuir, T.cuirClair, .15 + .25 * br) : c === 3 ? mele(SE, T.cuirSombre, .25 + .5 * br) : c ? mele(SE, T.cuir, .25 + .6 * br) : T.cuirSombre]; }, { ferme: true })));
      if (!o.seule) couture(k, Array.from({ length: 41 }, (_, i) => { const [x, z] = bordS(Math.round(i * 6), .0135); return [[x, ES + .001, z], [0, 1, 0]]; }), '#e0bd84', { pas: .026, r: .0042, matiere: 'sangle' }); }
    if (o.laine) g.add(piece('laine', sculpte(udo, [-.15, ES - .02, -.21, .15, HT + .05, .4], .0108, { ombre: .5, couleur: (x, y, z) => { const c = rgb(o.laine); return mele(c, fois(c, .62), .55 * bruit3(x * 12, y * 12, z * 12) + .25 * Math.abs(Math.sin(y * 75))); } })));
    g.add(piece('sangle', sculpte(tige, [-.15, ES - .02, -.22, .15, HT + .05, .36], .0076, { ombre: .45, couleur: (x, y, z, nx, ny) => { const b = brides(x, y, z); return mele(cuir(x, y, z, ny), T.cuirSombre, .62 * pas01(.016, -.004, b)); } })));
    // clous : un rang au bord, puis en quinconce dessous
    { const B = []; let l = 0; const C = contour.map((_, i) => bordS(i, .021)), L = C.map((p, i) => i ? l += Math.hypot(p[0] - C[i - 1][0], p[1] - C[i - 1][1]) : 0), n = 32; for (let i = 0; i < n; i++) B.push(C[L.findIndex(v => v >= (i + .5) * l / n)]);   // au bord, à pas égaux
      for (let i = -6; i <= 8; i++) for (let j = -2; j <= 2; j++) { const x = (j + (i % 2 ? .5 : 0)) * .046, z = .08 + i * .04; if (trace(x, z) < -.05) B.push([x, z]); }
      for (const [x, z] of B) k.boule('acierFin', o.clous, .0145, x, .0125, z, { n: 7, sy: .86 }); }
    // lacet croisé sur le cou-de-pied, nœud sous la jambière
    { const pt = (s, t) => { const y = .2 + .14 * pas01(.35, 1, t) * 1.02, z0 = .2 - .2 * Math.min(1, t * 1.45), q = surface(pied, [s * .03, t < .55 ? .6 : y, t < .55 ? z0 : .5], t < .55 ? [0, -1, 0] : [0, 0, -1]); return q; }, n = 6, h = ([q, nn], e) => q.map((v, i) => v + nn[i] * e);
      for (let i = 0; i <= n; i++) for (const s of [1, -1]) { const q = pt(s, i / n); tenir(k, q[0], q[1], .021); k.tore('sangle', o.cuirSombre, .0105, .004, 0, 0, 0, { n: 7 }); k.tire(); }
      for (let i = 0; i < n; i++) for (const s of [1, -1]) { const a = pt(s, i / n), b = pt(-s, (i + 1) / n), m = a[0].map((v, j) => (v + b[0][j]) / 2), nm = a[1].map((v, j) => (v + b[1][j]) / 2); k.tube('sangle', o.cuirSombre, [h(a, .022), h([m, nm], .034), h(b, .022)], .0068, 5, 5); } }
    // couture du quartier, à l'arrière
    { const c = []; for (let i = 0; i <= 10; i++) { const y = .1 + .25 * i / 10; c.push(surface(pied, [0, y, -.6], [0, 0, 1])); } couture(k, c.map(([q, n]) => [q.map((v, j) => v + n[j] * .019), n]), '#e0bd84', { pas: .024, r: .005, matiere: 'sangle' }); }

    // jambière, son ourlet doublé de feutre rouge, son dessin
    { const ts = [0, .03, .07, ...Array.from({ length: finesse(30) }, (_, i, A) => .07 + .9 * (i + 1) / finesse(30)), 1], B = rgb(o.bronze), C = rgb(o.bronzeClair), vs = [...ts.map(t => [t, 1]), ...[1, .75, .5, .25, 0].map(t => [t, 0])];   // dehors du bas vers le haut, puis le dedans en redescendant
      g.add(piece('laiton', legionNappe(finesse(64), vs.map((_, i) => i), (u, i) => { const a = (2 * u - 1) * AO, [t, d] = vs[i], y = bB(a) + (bH(a) - bB(a)) * t, [q] = surO(a, y, d ? .007 : -.011), r = rel(a, y);
        return [q, d ? mele(mele(mele(B, fois(B, .55), .5 * bruit3(q[0] * 11, q[1] * 11, q[2] * 11)), fois(B, .55), 1.1 * Math.max(0, .6 - Math.abs(r / .017 - .45) * 2)), C, .3 * Math.exp(-((a / .07) ** 2))) : T.rougeSombre]; }))); }
    const bord = []; for (let i = 0; i < 24; i++) bord.push([-AO + 2 * AO * i / 24, 1]); for (let i = 0; i < 12; i++) bord.push([AO, 1 - i / 12]); for (let i = 0; i < 24; i++) bord.push([AO - 2 * AO * i / 24, 0]); for (let i = 0; i < 12; i++) bord.push([-AO, i / 12]);
    const surB = (d, h) => bord.map(([a, t]) => surO(a * (1 - d * .05), bB(a) + d * .012 + (bH(a) - bB(a) - d * .024) * t, h)[0]);
    k.tube('laine', o.rouge, surB(-1, -.004), .0115, finesse(96), 6, true); k.tube('laiton', o.bronzeClair, surB(0, .004), .0085, finesse(96), 6, true);
    const motif = rinceau(top - .255 - .35, .12, { vagues: 2 });
    for (const s of [1, -1]) { const ou = (u, v, h) => surO(s * .66 + s * u / .17, .35 + v, h)[0];
      motif.traits.forEach((tr, i) => k.tube('laiton', o.bronzeClair, tr.map(([u, v]) => ou(u, v, .009)), .0038, finesse(i ? 22 : 36), 5)); for (const [u, v, m] of motif.perles) k.boule('laiton', o.bronzeClair, .0038 * m, ...ou(u, v, .009), { n: 6 }); }
    { const [q, n] = surO(0, top - .135, .007); tenir(k, q, n); legionRosette(k, o.laiton, o.laitonClair, .046, 12, o.rouge); k.tire(); for (let i = 0; i < 20; i++) { const t = i / 20 * TAU, [q2, n2] = surO(Math.cos(t) * .5, top - .135 + Math.sin(t) * .078, .007); k.boule('laiton', o.bronzeClair, .006, ...q2, { n: 6 }); } }
    for (const y of [.42, .6]) { // sangles du mollet, anneaux et boucle
      const pts = []; for (let i = 0; i <= 16; i++) { const a = AO - .06 + (TAU - 2 * AO + .12) * i / 16, e = Math.sin(Math.PI * i / 16), r = R(y) + .004 - .012 * e; pts.push([Math.sin(a) * r, y, axe(y) + Math.cos(a) * r]); }
      for (const e of [-.009, 0, .009]) k.tube('sangle', o.cuir, pts.map(([x, yy, z]) => [x, yy + e, z]), .0085, 20, 5);
      for (const s of [1, -1]) { const [q, n] = surO(s * (AO - .1), y, .01); tenir(k, q, n); k.tore('laiton', o.laitonClair, .02, .005, 0, 0, .002, { n: 12 }); k.boule('laiton', o.laitonClair, .0085, -s * .022, 0, 0, { n: 8 }); k.tire(); }
      const a = cote * 2.15, r = R(y) + .002; k.pousse(Math.sin(a) * r, y, axe(y) + Math.cos(a) * r, a, 1); k.plaque('laiton', o.laiton, [[-.023, -.027], [.023, -.027], [.023, .027], [-.023, .027]], .007, 0, 0, .006, { trous: [[[-.013, -.017], [.013, -.017], [.013, .017], [-.013, .017]]], bord: .002 }); k.boite('laiton', o.laitonClair, .034, .0055, .006, 0, -.003, .011); k.tire();
    }
    g.add(monter(k)); g.userData.gaine = { sdf: gaine, haut: top - .04, marge: .016 };
    return g;
  };
  if (o.seule) return une(o.seule);
  const tout = new THREE.Group(); tout.add(une(1));
  if (o.paire) { // la seconde peut être renversée, la semelle cloutée vers nous
    const b = une(-1, 1.2), Q = { x: .36, y: 0, z: -.22, rx: 0, ry: .3, rz: 0, ...o.seconde }; b.rotation.set(Q.rx, Q.ry, Q.rz, 'YXZ'); b.position.set(Q.x, Q.y, Q.z); tout.add(b); }
  return tout;
}
