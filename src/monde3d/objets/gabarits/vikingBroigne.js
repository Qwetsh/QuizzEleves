/* BROIGNE DU JARL : corselet de lamelles d'acier lacées de cuir (comme celles trouvées à Birka) sur une cotte de mailles, tunique garance à galon tressé,
   épaisse pelisse de fourrure fermée par deux fibules rondes et une chaîne, ceinture à appliques, boucle et bout de lanière gravés d'entrelacs.
   vikingBroigne({ acier, acier2, bronze, clair, nielle, maille, maille2, cuir, garance, fourrure, pointe })
   Repère de torse.js : taille vers y = .25, épaules vers y = .85, poitrine vers +z ; manches dans userData.manches. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, uni, moins, inter, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { fusion, cadre } from '../garnitures.js';
import { corps, encolure, jupe, manche, poser } from './torse.js';
import { VK, GALON, tresse, trefle, billard, poserNoeud, ruban, nappe, enMailles, enPelage, poils, hors } from './vikingOutils.js';

const PI = Math.PI, TAU = PI * 2;

/* lamelle : petite plaque cintrée, haut arrondi, tranche visible ; centrée, face +z */
function lamelle(w, h, e = .008) {
  const P = [], I = [], nu = 6, nv = 3, W = nv + 1, pt = (i, j) => { const u = i / nu * 2 - 1, hh = h / 2 - w * .5 * (1 - Math.sqrt(1 - .92 * u * u)), y = -h / 2 + (hh + h / 2) * (j / nv); return [u * w / 2, y, e * (1 - u ** 4)]; };
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P.push(...pt(i, j));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W + j; I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
  const bord = []; for (let i = 0; i <= nu; i++) bord.push(i * W); for (let j = 1; j <= nv; j++) bord.push(nu * W + j); for (let i = nu - 1; i >= 0; i--) bord.push(i * W + nv); for (let j = nv - 1; j > 0; j--) bord.push(j);
  const b0 = P.length / 3; for (const q of bord) P.push(P[q * 3], P[q * 3 + 1], P[q * 3 + 2]); for (const q of bord) P.push(P[q * 3] * 1.04, P[q * 3 + 1], -.006);
  const n = bord.length; for (let i = 0; i < n; i++) { const a = b0 + i, b = b0 + (i + 1) % n; I.push(a, a + n, b, b, a + n, b + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export function vikingBroigne(P = {}) {
  const o = { acier: VK.acier, acier2: VK.acier2, bronze: VK.bronze, clair: VK.clair, nielle: VK.nielle, maille: '#a3afbe', maille2: '#67748a', cuir: VK.cuir, cuirClair: VK.cuirClair, garance: VK.garance, fourrure: VK.fourrure, pointe: VK.pointe, longueur: -.34, ...P }, LM = .46;                   // LM : longueur des manches, juste passé le coude (le bras du héros est coupé là)
  const g = new THREE.Group(), CL = rgb(o.clair), BR = rgb(o.bronze), CU = rgb(o.cuir), CC = rgb(o.cuirClair), GA = rgb(o.garance), M1 = rgb(o.maille), M2 = rgb(o.maille2), F1 = rgb(o.fourrure), F2 = rgb(o.pointe);
  const M = [1, -1].map(s => manche(s, { L: LM, a: .6, av: .1, r0: .14, r1: .155, evase: .02, plis: 0 })); g.userData.manches = M;
  const buste = (x, y, z) => corps(x, y, z) - .03, ventre = (x, y, z) => uni(buste(x, y, z), jupe(x, y, z, .33, .34), .07);
  // dessous : cuir sombre derrière les lamelles, tunique garance à l'encolure
  const dessous = (x, y, z) => { let d = Math.max(buste(x, y, z), .2 - y); for (const s of [1, -1]) d = moins(d, Math.hypot(x - s * .6, (y - .7) * .8, z * .9) - .15, .05); return moins(d, encolure(x, y, z), .03); };
  g.add(piece('velours', sculpte(dessous, [-.5, .18, -.36, .5, 1.04, .38], .036, { ombre: .6, couleur: (x, y, z) => encolure(x, y, z) < .13 ? GA : CU })));
  // cotte de mailles : jupe fendue devant, manches courtes ; sous elle, la tunique garance
  const tourne = (r, y0, y1, fente, pli) => (u, v) => { const d = fente ? fente(v) : 0, a = d + (TAU - 2 * d) * u, y = y0 + (y1 - y0) * v, R = r + .34 * (.3 - y) + pli * Math.sin(a * 11 + 1.2 * Math.sin(a * 4)) * pas01(.1, .8, v); return [Math.sin(a) * R, y, Math.cos(a) * R / 1.28]; };
  const bas = tourne(.345, .3, o.longueur, v => .035 + .2 * v * v, .016), tunique = tourne(.318, .27, o.longueur - .13, null, .016);
  g.add(enMailles(nappe(bas, 110, 16, { anneaux: [76, 31], e: .014, dos: .3, couleur: (u, v) => v > .97 ? CL : mele(M1, M2, .35 + .35 * Math.sin(u * TAU * 11 + 2.5) * pas01(.1, .8, v)) })));
  const etoffes = [nappe(tunique, 110, 11, { e: .012, couleur: (u, v) => mele(GA, fois(GA, .55), .5 + .5 * Math.sin(u * TAU * 11 + 2.4) * pas01(.2, .9, v)) })];
  const long = M.map(m => { // repère de la manche : a autour de l'axe, t le long
    const D = new THREE.Vector3(...m.D), X = new THREE.Vector3(0, 0, 1).addScaledVector(D, -D.z).normalize(), Y = new THREE.Vector3().crossVectors(D, X);
    return (r, a, t) => { const l = t * m.L, c = Math.cos(a) * r, s = Math.sin(a) * r; return [0, 1, 2].map(i => m.P[i] + m.D[i] * l + X.getComponent(i) * c + Y.getComponent(i) * s); }; });
  long.forEach((en, i) => {
    const r = t => t < 0 ? Math.sqrt(Math.max(1e-5, .15 ** 2 - (t * LM) ** 2)) : .15 + .02 * t, t0 = -.149 / LM;
    g.add(enMailles(nappe((u, v) => { const t = t0 + (.8 - t0) * v; return en(r(t) + .006 * Math.sin(u * TAU * 5 + t * 9) * pas01(0, .5, t), -u * TAU, t); }, 36, 14, { anneaux: [27, 26], e: .014, dos: .3, couleur: (u, v) => v > .97 ? CL : mele(M1, M2, .3 + .25 * Math.sin(u * TAU * 5)) })));
    etoffes.push(nappe((u, v) => en(.148 + .03 * v, -u * TAU, .7 + .3 * v), 40, 8, { e: .012, couleur: () => GA }));
    // manche de dessous, plus serrée : elle ferme l'ouverture et cache la coupe du bras du héros
    etoffes.push(nappe((u, v) => en(.168 - .034 * pas01(0, .7, v) + .002 * Math.sin(u * TAU * 9), -u * TAU, .88 + .29 * v), 32, 6, { e: .01, couleur: (u, v) => v > .9 ? CU : fois(GA, .5) }));
    // galon de la manche
    const ou = (u, a) => { const t = .945 + u / LM, q = en(.178 + .05 * u, -a * TAU, t), c = en(0, 0, t), n = q.map((x, j) => (x - c[j]) / .178); return [q, n]; };
    etoffes.push(ruban(Array.from({ length: 40 }, (_, j) => ou(0, j / 40)), { w: .026, e: .006, c: fois(CU, 1.1), ferme: true }));
    for (const L of tresse(ou, { A: .013, ondes: 9, h: .003, d: .006, n: 72 })) etoffes.push(ruban(L.slice(0, -1), { w: .0055, e: .004, c: fois(CL, .95), ferme: true }));
  });
  { const y1 = o.longueur - .13, v0 = .92, H = y1 - .27, ou = (u, a) => { const v = v0 - u / Math.abs(H), q = tunique(a, v), h = .003, p = tunique(a + h, v), r = tunique(a - h, v), n = [-(p[2] - r[2]), 0, p[0] - r[0]], l = Math.hypot(...n); return [q, [-n[0] / l * -1, .25, n[2] / l]]; };
    etoffes.push(ruban(Array.from({ length: 150 }, (_, j) => ou(0, j / 150)), { w: .034, e: .006, c: fois(CU, 1.1), ferme: true }));
    for (const L of tresse(ou, { A: .018, ondes: 26, h: .003, d: .006, n: 182 })) etoffes.push(ruban(L.slice(0, -1), { w: .0068, e: .004, c: fois(CL, .95), ferme: true })); }
  // galon de l'encolure
  etoffes.push(ruban(Array.from({ length: 40 }, (_, j) => { const a = TAU * j / 40; return hors(surface(buste, [Math.sin(a) * .2, 1.4, .03 + Math.cos(a) * .2], [0, -1, 0]), .004); }), { w: .02, e: .007, c: (t, u) => Math.abs(u) > .72 ? CL : CU, ferme: true, profil: GALON }));
  g.add(piece('velours', fusion(etoffes)));
  // lamelles : rangs qui se recouvrent vers le haut, chaque plaque lacée à sa voisine
  const k = new Kit(173); k.varie = .09;
  const ouvre = (x, y, z) => Math.max(Math.abs(x) - .035 - .42 * Math.max(0, y - .6), -z);
  const pelisse = (x, y, z) => { const b = corps(x, y, z) - .04, yb = .6 + .17 * pas01(.14, .42, Math.abs(x)) - .03 * pas01(.1, -.2, z); let d = inter(b - .075 + .03 * bruit3(x * 11, y * 11, z * 11), Math.max(yb - y, Math.abs(x) - .47, -b - .03), .07); d = moins(d, ouvre(x, y, z), .05); return moins(d, encolure(x, y, z) - .005, .05); };
  // deux plastrons, devant et dans le dos, bordés de cuir ; les flancs, qui suivent les bras, restent en mailles
  const bord = y => 1.13 - .36 * pas01(.42, .74, y), tourBuste = (a, y) => surface(buste, [Math.sin(a) * .8, y, Math.cos(a) * .8], [-Math.sin(a), 0, -Math.cos(a)]);
  for (const s of [1, -1]) {
    g.add(enMailles(nappe((u, v) => { const y = .82 - .56 * v, a = bord(y) - .08; return hors(tourBuste(s * PI / 2 + (PI / 2 - a) * (2 * u - 1), y), .004)[0]; }, 14, 16, { anneaux: [12, 27], e: .01, couleur: (u, v) => mele(M1, M2, .4) })));
    for (const dos of [0, 1]) g.add(piece('cuir', ruban(Array.from({ length: 16 }, (_, i) => { const y = .28 + .46 * i / 15; return hors(tourBuste(s * (dos ? PI - bord(y) : bord(y)), y), .02); }), { w: .02, e: .01, c: (t, u) => mele(CU, CC, Math.abs(u) > .72 ? .1 : .7), profil: GALON }))); }
  for (let j = 0; j < 6; j++) for (const dos of [0, PI]) {
    const y = .335 + .084 * j, C = []; for (let i = 0; i <= 60; i++) C.push(tourBuste(dos - bord(y) + 2 * bord(y) * i / 60, y));
    const S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + Math.hypot(C[i][0][0] - C[i - 1][0][0], C[i][0][2] - C[i - 1][0][2]));
    const n = Math.round(S.at(-1) / .051), pas = S.at(-1) / n; let i = 0;
    for (let q = 0; q < n + j % 2; q++) { const s = Math.min(S.at(-1), (q + .5 * (1 - j % 2)) * pas); while (i < C.length - 2 && S[i + 1] < s) i++; const t = (s - S[i]) / (S[i + 1] - S[i]), lin = w => C[i][w].map((x, c) => x + (C[i + 1][w][c] - x) * t), p = lin(0), m = lin(1); if (pelisse(...p) < -.035) continue;
      cadre(k, p, [m[2], 0, -m[0]], m, .014); k.pousse(0, 0, 0, .1, 1, .1);
      k.add('acierFin', lamelle.forme ||= lamelle(.056, .118), (q * 7 + j * 3) % 5 ? (q + j) % 3 ? o.acier : '#a2b2c6' : '#74869d');
      k.cyl('cuir', o.garance, .0052, .0052, .026, 4, .026, .005, .0095, { rz: PI / 2 }); k.cyl('cuir', o.garance, .0052, .0052, .022, 4, 0, .028, .0085);
      k.tire(); k.tire(); } }
  // pelisse : fourrure jetée sur les épaules, ouverte devant ; touffes couchées vers le bas
  const base = sculpte(pelisse, [-.56, .5, -.4, .56, 1.12, .46], .024, { ombre: .6, couleur: (x, y, z) => mele(fois(F1, .8), F2, .35 * bruit3(x * 30, y * 30, z * 30)) });
  g.add(enPelage(fusion([poils(base, 1900, { L: .105, w: .0115, base: fois(F1, .75), bout: F2, graine: 5, tombe: .3, garde: ([x, y, z], n) => encolure(x, y, z) > .02 || n[1] > .3, sens: ([x, y, z]) => [x * 1.1, -.5, z * 1.1] })])), enPelage(base));
  // ceinture de cuir, appliques de bronze
  const yc = .272; g.add(piece('cuir', ruban(Array.from({ length: 90 }, (_, i) => { const a = TAU * i / 90; return hors(surface(ventre, [Math.sin(a) * .8, yc, Math.cos(a) * .8], [-Math.sin(a), 0, -Math.cos(a)]), .032); }), { w: .04, e: .011, c: (t, u) => mele(CU, CC, Math.abs(u) > .72 ? .1 : .6), ferme: true, profil: GALON })));
  k.varie = .04;
  for (let i = 0; i < 17; i++) { const a = .42 + i * (TAU - .84) / 16; poser(k, ventre, [Math.sin(a) * .8, yc, Math.cos(a) * .8], [-Math.sin(a), 0, -Math.cos(a)], .044); k.plaque('bronze', o.bronze, [0, 1, 2, 3].flatMap(j => { const q = j * PI / 2; return [-.5, -.2, .2, .5].map(w => { const l = .021 + .006 * Math.cos(w * 3); return [Math.cos(q + w) * l, Math.sin(q + w) * l]; }); }), .006, 0, 0, 0, { bord: .0025 }); k.dome('bronze', o.clair, .0125, 0, 0, .004, { rx: PI / 2, sy: .8, n: 10 }); k.tire(); }
  // boucle gravée, et le bout de la ceinture qui retombe
  const plat = (x, y) => [[x, y, 0], [0, 0, 1]], rect = (l, h, r = .01) => [[-l + r, -h], [l - r, -h], [l, -h + r], [l, h - r], [l - r, h], [-l + r, h], [-l, h - r], [-l, -h + r]];
  const gravee = (L, H, m, n, w) => { k.plaque('bronze', o.bronze, rect(L, H), .01, 0, 0, 0, { bord: .003 }); k.plaque('lisse', o.nielle, rect(L - .012, H - .012, .005), .004, 0, 0, .0075); k.add('bronze', fusion(poserNoeud(billard(m, n, (L - .02) * 2, (H - .02) * 2, { pas: .3 }), .0022, plat, .0115).map(c => ruban(c, { w, e: .0045, ferme: true }))), o.clair);
    const c = rect(L - .005, H - .005); k.tube('bronze', o.clair, c.map(([x, y]) => [x, y, .009]), .0045, 40, 5, true); };
  poser(k, ventre, [.055, yc, .8], [0, 0, -1], .05); gravee(.085, .052, 5, 3, .0052); k.tire();
  poser(k, ventre, [-.075, yc, .8], [0, 0, -1], .052);
  k.plaque('bronze', o.clair, Array.from({ length: 28 }, (_, i) => { const a = TAU * i / 28; return [Math.cos(a) * .052, Math.sin(a) * .066]; }), .013, 0, 0, 0, { bord: .005, trous: [Array.from({ length: 24 }, (_, i) => { const a = TAU * i / 24; return [Math.cos(a) * .029, Math.sin(a) * .042]; })] });
  k.tube('bronze', o.clair, [[.05, 0, .008], [0, 0, .014], [-.045, 0, .01]], .0075, 8, 7); k.tire();
  { const X = -.15, pts = Array.from({ length: 12 }, (_, i) => { const y = .25 - .27 * i / 11, [q, n] = surface(ventre, [X - .015 * i / 11, y, .8], [0, 0, -1]); return [[q[0], q[1], q[2] + .035], [n[0], 0, n[2]]]; });
    g.add(piece('cuir', ruban(pts, { w: .03, e: .01, c: mele(CU, CC, .5) }))); const [q, n] = pts.at(-1); cadre(k, [q[0], q[1] - .05, q[2] + .01], [1, 0, 0], n, .006); k.pousse(0, 0, 0, 0, 1, 0, PI / 2); gravee(.062, .034, 4, 1, .0052); k.boule('bronze', o.clair, .014, -.07, 0, .002, { n: 10 }); k.tire(); k.tire(); }
  // deux fibules rondes (nœud à trois lobes) et la chaîne qui les relie
  const attaches = [1, -1].map(s => { const [q, n] = poser(k, pelisse, [s * .135, .715, .9], [0, 0, -1], .034), R = .092;
    k.cyl('bronze', o.bronze, R, R, .016, 40, 0, -.008, 0, { rx: PI / 2 }); k.dome('lisse', o.nielle, 1, 0, 0, .006, { sx: R * .84, sy: .016, sz: R * .84, rx: PI / 2, n: 32 });
    k.tore('bronze', o.clair, R * .97, .009, 0, 0, .008, { n: 40 }); for (let i = 0; i < 26; i++) { const a = TAU * i / 26; k.boule('bronze', o.clair, .0055, Math.cos(a) * R * .83, Math.sin(a) * R * .83, .013, { n: 6 }); }
    k.add('bronze', fusion(poserNoeud(trefle(R * .7), .0035, (x, y) => [[x, y, .016 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (R * R)))], [0, 0, 1]], .008).map(c => ruban(c, { w: .0078, e: .0065, ferme: true }))), o.clair);
    k.boule('gemme', '#a3202a', .014, 0, 0, .024, { n: 8, sz: .8 }); k.tire(); return [q[0] + n[0] * .05, q[1] - .07, q[2] + n[2] * .05]; });
  { const [a, b] = attaches, c = new THREE.CatmullRomCurve3([a, [a[0] * .5, a[1] - .05, a[2] + .012], [0, a[1] - .068, a[2] + .014], [b[0] * .5, b[1] - .05, b[2] + .012], b].map(p => new THREE.Vector3(...p))), n = 19;
    for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n); k.pousse(p.x, p.y, p.z, Math.atan2(t.x, t.z), 1, -Math.asin(t.y)); k.tore('bronze', i % 2 ? o.clair : o.bronze, .0125, .0042, 0, 0, 0, { ...(i % 2 ? { rx: PI / 2 } : { ry: PI / 2 }), n: 10 }); k.tire(); } }
  g.add(monter(k)); return g;
}
