/* LE PROF, boss du duel : tignasse grise en bataille, lunettes rondes dorées, moustache et barbiche, veste de tweed à coudières, gilet bordeaux, nœud papillon,
   baguette de bois levée dans la main droite, gros livre à ferrures dorées dans la gauche. Les deux bras sont modelés déjà pliés : l'animation ne fait que les bercer. */
import { THREE, V3, lisse, borne, galet, corne, melange, buste } from './communs.js';
import { meche, meches, jambesSur, coussin, tuyau, loft } from './_humains.js';
const Y = .835, BORDEAUX = '#8a1f2e', TWEED = '#6e5044', CUIR = '#43271c', OR = '#ffc552', PEAU = '#f3c6a0', GRIS = '#a7abb9', BLANC = '#f7f3ea', SZ = .84;
const suite = P => y => { let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++; const [a, b] = P[i], [c, d] = P[i + 1], t = borne((y - a) / (c - a)); return b + (d - b) * t; };
/* veste : rayon et demi-ouverture (en x) selon la hauteur */
const R = suite([[.292, .163], [.33, .154], [.37, .1465], [.43, .1425], [.48, .1425], [.54, .1465], [.585, .141], [.615, .127], [.635, .108], [.65, .09]]), OUV = suite([[.292, .088], [.34, .07], [.43, .056], [.5, .054], [.6, .064], [.65, .066]]);
const bord = y => Math.asin(Math.min(.95, OUV(y) / R(y))), S = (y, a, e = 0) => [Math.sin(a) * (R(y) + e), y, Math.cos(a) * (R(y) + e) * SZ];
/* gilet (même profil que « buste », gonflé de 1,1) */
const G = suite([[.339, .11], [.37, .1276], [.44, .1188], [.53, .1331], [.59, .1298], [.637, .0968], [.66, .0572]]), surGilet = (x, y, e = 0) => { const r = G(y) + e; return [x, y, .8 * Math.sqrt(Math.max(.0001, r * r - x * x))]; };
/* peau du visage : z à la surface pour x, y (y compté depuis le centre de la tête) */
const face = (x, y, e = 0) => { const q = y / (y < 0 ? .168 : .172), b = Math.max(0, -q), X = .163 * (1 - .3 * b * b); return [x, Y + y, .152 * (1 - .1 * b) * Math.sqrt(Math.max(.01, 1 - q * q - (x / X) ** 2)) + e]; };
/* Nappe de points [rangées][colonnes], teintée sommet par sommet */
function drap(k, m, c, A, teinte, ferme) {
  const r = A[0].length, I = [], N = ferme ? r : r - 1; for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * r + j, b = i * r + (j + 1) % r; I.push(a, a + r, b + r, a, b + r, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A.flat(2), 3)); g.setIndex(I); g.computeVertexNormals(); const d = k.lots[m]?.c.length || 0; k.add(m, g, c);
  if (teinte) { const C = k.lots[m].c; I.forEach((v, q) => { const f = teinte(v / r | 0, v % r); for (let u = 0; u < 3; u++) C[d + q * 3 + u] *= f[u]; }); }
}
/* Tweed chiné à fins carreaux clairs. mailles(n, d) : n carreaux, quatre rangs chacun (bord, trait, bord, milieu) ; d = demi-largeur du trait */
const hache = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return s - Math.floor(s); };
const mailles = (n, d, R = [.25 - d, .25, .25 + d, .75]) => Array.from({ length: n * R.length }, (_, i) => ((i / R.length | 0) + R[i % R.length]) / n);
const tweed = (i, j, p = 4) => { const n = .84 + .3 * hache(i, j), a = i % p === 1, b = j % p === 1; return a && b ? [3, 2.7, 2.1] : a ? [2.5, 2.2, 1.7] : b ? [2.3, 1.5, 1.4] : [n, n, n]; };
const chine = (i, j) => { const n = .84 + .3 * hache(i + 50, j); return [n, n, n]; };
/* Fil ou doigt à bouts ronds, d'une seule peau */
function fil(k, m, c, pts, r0, r1 = r0, n = 7, rad = 7) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), L = cu.getLength(), a = Math.min(.3, r0 / L), b = Math.min(.3, r1 / L), T = [0, a * .12, a * .45, ...Array.from({ length: n }, (_, i) => a + (1 - a - b) * i / (n - 1)), 1 - b * .45, 1 - b * .12, 1], O = V3(), U = V3(), N = V3(0, 0, 1), B = V3(); cu.getTangentAt(0, U); if (Math.abs(U.z) > .8) N.set(1, 0, 0);
  loft(k, m, c, T.map(t => { cu.getPointAt(t, O); cu.getTangentAt(t, U); N.addScaledVector(U, -N.dot(U)).normalize(); B.crossVectors(U, N); const q = t < a ? 1 - t / a : t > 1 - b ? 1 - (1 - t) / b : 0, r = (r0 + (r1 - r0) * t) * Math.sqrt(Math.max(.002, 1 - q * q)); return Array.from({ length: rad }, (_, j) => { const w = j / rad * 6.28319, x = Math.cos(w) * r, y = Math.sin(w) * r; return [O.x + N.x * x + B.x * y, O.y + N.y * x + B.y * y, O.z + N.z * x + B.z * y]; }); }));
}
/* Manche courbe en tweed */
function manche(k, pts, r) { const cu = new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), n = 24, RG = [.17, .25, .33, .6, .88], M = mailles(5, 0, RG), T = [0, .006, .022, .05, .085, .12, ...M.slice(5), 1], F = cu.computeFrenetFrames(n); drap(k, 'tissu', TWEED, T.map(t => { const i = Math.round(t * n), p = cu.getPointAt(t), Q = r(t), K = cu.getTangentAt(Math.min(1, t + .03)).sub(cu.getTangentAt(Math.max(0, t - .03))).divideScalar(.06 * cu.getLength()); return mailles(6, 0, RG).map(v => { const a = v * 6.28319, N = F.normals[i], B = F.binormals[i], q = Math.min(Q, .72 / Math.max(1, Math.cos(a) * N.dot(K) + Math.sin(a) * B.dot(K))), x = Math.cos(a) * q, y = Math.sin(a) * q; return [p.x + N.x * x + B.x * y, p.y + N.y * x + B.y * y, p.z + N.z * x + B.z * y]; }); }), (i, j) => tweed(i < 6 ? 0 : i - 6, j, 5), true); }
/* Bras : e = épaule, c = coude, w = poignet, paume = centre de la main */
function bras(A, s, e, c, w, paume) {
  const { k, sur } = A, L = s > 0 ? 'G' : 'D', E = V3(...e), C = V3(...c), W = V3(...w), av = W.clone().sub(C).normalize(), ha = C.clone().sub(E).normalize(), n = av.clone().add(ha).normalize(), le = (a, b, t) => a.clone().lerp(b, t).toArray();
  sur((x, y, z) => ['bras' + L, 'main' + L, lisse(-.03, .03, (x - C.x) * n.x + (y - C.y) * n.y + (z - C.z) * n.z)], () => {
    manche(k, [[s * .082, .597, 0], e, le(E, C, .55), c, le(C, W, .5), w], t => t < .13 ? .062 * Math.sqrt(Math.max(.03, 1 - ((.13 - t) / .14) ** 2)) : .062 - .012 * ((t - .13) / .87));
    /* coudière de cuir et sa piqûre */ const o = ha.clone().sub(av).normalize(), ry = Math.atan2(o.x, o.z), rx = -Math.asin(borne(o.y, -1, 1)); k.pousse(C.x + o.x * .034, C.y + o.y * .034, C.z + o.z * .034, ry, 1, rx); galet(k, 'lisse', CUIR, d => { d.set(d.x * .043, d.y * .052, d.z * .026); }, 0, 0, 0, 4); k.tire(); });
  sur('main' + L, () => { const p = d => W.clone().addScaledVector(av, d).toArray(); tuyau(k, 'lisse', melange(TWEED, '#000000', .3), [p(-.014), p(.002)], t => .0525 - .001 * t, 3, 20); tuyau(k, 'lisse', BLANC, [p(-.01), p(.013)], () => .0435, 3, 20); tuyau(k, 'lisse', PEAU, [p(0), paume], t => .031 - .005 * t, 4, 14); const l = V3(s, 0, .5).addScaledVector(av, -V3(s, 0, .5).dot(av)).normalize(); k.boule('metal', OR, .0075, ...W.clone().addScaledVector(av, .005).addScaledVector(l, .043).toArray(), { n: 10 }); });
}
const CD = [-.212, .492, -.022], WD = [-.262, .512, .088], CG = [.212, .487, -.034], WG = [.196, .392, .066];
export default {
  graine: 41, haut: 1.16, echarpe: false, col: .668, cou: .097,
  os: { sourcilG: ['tete', .06, .89, .14], sourcilD: ['tete', -.06, .89, .14] },
  anime(os, t, dt, { r, m, d }) {
    os.brasD.rotation.x *= 1 - .7 * m; os.mainD.rotation.x += .62 * m; os.brasG.rotation.x *= 1 - .85 * m; os.mainG.rotation.x += .73 * m + .06 * r;
    const v = Math.max(0, Math.sin(t * .8 + d)) ** 6; os.mainD.rotation.x += r * v * .075 * Math.sin(t * 10); /* petits coups de baguette */
    const u = Math.max(0, Math.sin(t * .8 + d + .7)) ** 10; os.sourcilD.position.y = os.sourcilD.userData.y + .009 * u; os.sourcilG.position.y = os.sourcilG.userData.y - .003 * u; /* un sourcil se lève */
  },
  construire(A) {
    const { k, sur } = A, pantalon = '#3d3a4a';
    jambesSur(A, { c: pantalon, r0: .075, r1: .061, bas: .078, ourlet: melange(pantalon, '#000000', .25), chausse: x => soulier(k, x), dessus: (x, s) => corne(k, 'lisse', melange(pantalon, '#ffffff', .1), [[x, .3, .074], [x * 1.03, .2, .073], [x * 1.05, .1, .062]], .0035, .0035, 10, 5) });
    bras(A, -1, [-.138, .583, -.003], CD, WD, [-.273, .515, .108]); bras(A, 1, [.138, .583, -.003], CG, WG, [.189, .379, .122]);
    sur('mainD', () => baguette(k)); sur('mainG', () => livre(k));
    sur('torse', () => {
      buste(k, 'lisse', BORDEAUX, 1.1); k.tour('lisse', PEAU, [[.05, .63], [.052, .7]], 18);
      /* chemise dans l'encolure du gilet */ const ys = Array.from({ length: 9 }, (_, i) => .55 + i * .0125); drap(k, 'tissu', BLANC, ys.map((y, i) => Array.from({ length: 9 }, (_, j) => surGilet((j / 4 - 1) * (.004 + .058 * (i / 8) ** .8), y, .0045))));
      for (const s of [-1, 1]) fil(k, 'lisse', melange(BORDEAUX, '#000000', .28), ys.map((y, i) => surGilet(s * (.004 + .058 * (i / 8) ** .8), y, .005)), .0048, .0048);
      k.tour('lisse', BLANC, [[.062, .636], [.078, .64], [.077, .668], [.071, .682], [.062, .68]], 30, 0, 0, .002, { sz: .98 }); for (const s of [-1, 1]) coussin(k, 'lisse', BLANC, .05, .032, .012, s * .037, .642, .083, { n: 3, dur: 5, rz: s * -.32, ry: s * .4, rx: -.25 });
      /* boutons, chaîne de montre */ corne(k, 'lisse', melange(BORDEAUX, '#000000', .3), [.352, .42, .48, .545].map(y => surGilet(.008, y, .0005)), .0026, .0026, 12, 5); for (const y of [.522, .478, .434, .39]) { const p = surGilet(0, y, .003); k.boule('metal', OR, .0085, ...p, { n: 12, sz: .55 }); }
      corne(k, 'metal', OR, [surGilet(0, .436, .008), surGilet(-.018, .412, .009), surGilet(-.04, .408, .009), surGilet(-.06, .428, .008)], .0036, .0036, 16, 6);
      noeud(k);
    });
    /* veste ouverte : le bas suit le bassin et les cuisses */
    sur((x, y) => y > .36 ? ['bassin', 'torse', lisse(.36, .43, y)] : ['bassin', x > 0 ? 'jambeG' : 'jambeD', .55 * lisse(.36, .29, y) * lisse(.0, .06, Math.abs(x))], () => {
      const H = [0, ...mailles(7, .08), 1].map(v => .292 + v * .358), K = [0, ...mailles(15, .08), 1]; drap(k, 'tissu', TWEED, H.map(y => K.map(v => { const b = bord(y); return S(y, b + (6.28319 - 2 * b) * v); })), (i, j) => tweed(i + 3, j + 3));
      /* pointes du gilet */ drap(k, 'tissu', BORDEAUX, [0, .5, 1].map(v => Array.from({ length: 17 }, (_, j) => { const x = (j / 8 - 1) * .076, b = Math.abs(x) - .024, y = .374 + (.316 + (b < 0 ? -.7 : .5) * b - .374) * v; return [x, y, .8 * Math.sqrt(.1315 ** 2 - x * x)]; })));
      const f = melange(TWEED, '#000000', .3); for (const s of [-1, 1]) corne(k, 'lisse', f, H.filter((_, i) => i % 3 === 0).map(y => S(y, s * bord(y))), .0052, .0052, 30, 6); { const b = bord(.292); corne(k, 'lisse', f, Array.from({ length: 25 }, (_, j) => S(.293, b + (6.28319 - 2 * b) * j / 24)), .0055, .0055, 48, 6); }
      corne(k, 'lisse', f, [.3, .33, .37, .44, .52, .6, .64].map(y => S(y, Math.PI, .001)), .0032, .0032, 20, 5);
      for (const s of [-1, 1]) { k.pousse(...S(.368, s * 1.05, .004), Math.atan2(Math.sin(s * 1.05) * SZ, Math.cos(1.05)), 1, -.12); coussin(k, 'lisse', melange(TWEED, '#000000', .12), .068, .062, .014, 0, -.014, 0, { n: 3, dur: 5 }); coussin(k, 'lisse', f, .074, .02, .02, 0, .016, .001, { n: 3, dur: 5 }); k.tire(); }
    });
    sur('torse', () => { revers(k); /* stylo rouge du correcteur, dans la poche de poitrine */ k.pousse(...S(.525, -.86, .003), -.8, 1, -.02); coussin(k, 'lisse', melange(TWEED, '#000000', .3), .05, .011, .012, 0, 0, 0, { n: 3, dur: 5 }); k.cyl('lisse', '#e23b34', .006, .006, .03, 10, -.008, 0, .002); k.boule('lisse', '#e23b34', .006, -.008, .03, .002, { n: 10 }); k.boite('metal', OR, .0035, .024, .004, -.008, .006, .009); k.tire(); });
    sur('tete', () => { tete(k); cheveux(k); barbe(k); lunettes(k); });
    for (const [s, L] of [[1, 'G'], [-1, 'D']]) sur('sourcil' + L, () => { const c = '#8b90a0', h = s < 0 ? .007 : 0, p = (x, y) => face(s * x, y + h, .011); meche(k, c, [p(.014, .044), p(.04, .058), p(.074, .069), p(.106, .057)], .0155, .01, { base: .4, ventre: .3, n: 11, rad: 8 }); meche(k, melange(c, '#ffffff', .25), [p(.03, .058), p(.058, .07), p(.09, .076), p(.114, .072)], .008, .009, { base: .3, n: 8, rad: 7 }); });
  },
};
function soulier(k, x) {
  const c = '#6d2f22', s = '#2b1a16'; galet(k, 'lisse', c, d => { d.set(d.x * .056 * (1 + .06 * d.z), d.y > 0 ? d.y * (.064 - .028 * d.z) : d.y * .03, d.z * .104); }, x, .04, .034, 5); galet(k, 'lisse', melange(c, '#000000', .22), d => { d.set(d.x * .0555 * (1 - .1 * Math.max(0, d.z)), d.y > 0 ? d.y * .034 : d.y * .02, d.z * .05); }, x, .039, .092, 3);
  galet(k, 'lisse', s, d => { d.set(d.x * .063 * (1 + .06 * d.z), borne(d.y, -.5, .5) * .024, d.z * .112); }, x, .013, .035, 3); coussin(k, 'lisse', s, .1, .024, .07, x, .012, -.034, { n: 3, dur: 5 }); k.tour('lisse', c, [[.05, .05], [.057, .07], [.055, .092], [.046, .094]], 20, x, 0, -.006);
  for (let i = 0; i < 3; i++) { const z = .078 - i * .017, y = .083 + i * .0085; fil(k, 'lisse', '#e8cfa6', [[x - .024, y - .009, z], [x, y + .002, z], [x + .024, y - .009, z]], .0045, .0045); }
}
function noeud(k) { const c = '#a3263a', y = .637, z = .111; for (const s of [-1, 1]) { k.pousse(s * .034, y, z - .004, s * .38, 1, 0, s * .06); galet(k, 'lisse', c, d => { const q = 1 / (Math.abs(d.x) ** 4 + Math.abs(d.y) ** 4 + Math.abs(d.z) ** 4) ** .25, u = s * d.x * q; d.set(d.x * q * .032, d.y * q * (.02 + .0085 * u), d.z * q * (.011 + .004 * u)); }, 0, 0, 0, 4); for (const [a, b] of [[-.012, .008], [.006, .012], [-.004, -.008], [.016, -.004], [.02, .017], [.012, -.019]]) k.boule('lisse', '#ffe2a8', .0034, s * a, b, .0115 + .0035 * a / .02, { n: 6, sz: .5 }); k.tire(); } coussin(k, 'lisse', melange(c, '#000000', .18), .022, .028, .026, 0, y, z + .002, { n: 3 }); }
function revers(k) {
  const c = melange(TWEED, '#000000', .16), f = melange(TWEED, '#000000', .4), larg = suite([[.44, .002], [.5, .024], [.575, .05], [.592, .05]]), H = Array.from({ length: 13 }, (_, i) => .44 + i * .0127);
  for (const s of [-1, 1]) { const pt = (y, u) => S(y + .012 * u * lisse(.55, .592, y), s * (bord(y) + u * larg(y) / R(y)), .004 + .008 * Math.sin(u * 2.6)); drap(k, 'tissu', c, H.map(y => Array.from({ length: 7 }, (_, j) => pt(y, j / 6))), chine); corne(k, 'lisse', f, [...H.filter((_, i) => i % 2 === 0).map(y => pt(y, 1)), pt(H[12], .5), pt(H[12], 0)], .0034, .0034, 30, 5); }
  /* col, du cran jusqu'à la nuque */ const N = 40, a0 = .5, P = Array.from({ length: N + 1 }, (_, i) => { const a = a0 + (6.28319 - 2 * a0) * i / N, v = Math.cos(a), b = lisse(.0, .9, v); return [[.084, .655], [.092, .672 - .012 * b], [.103, .668 - .016 * b], [.116 + .015 * b, .642 - .022 * b], [.12 + .022 * b, .625 - .022 * b]].map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r * (SZ + .05)]); });
  drap(k, 'tissu', c, P, chine); corne(k, 'lisse', f, [P[0][0], P[0][2], ...P.filter((_, i) => i % 4 === 0).map(p => p[4]), P[N][2], P[N][0]], .0036, .0036, 60, 5);
}
/* Tête de la troupe (joues peintes dans la peau), yeux à paupières mi-closes, nez, oreilles */
function tete(k) {
  const joue = melange(PEAU, '#e58a72', .62), d0 = k.lots.lisse?.p.length || 0; galet(k, 'lisse', PEAU, d => { const b = Math.max(0, -d.y), f = Math.max(0, d.z); d.set(d.x * .163 * (1 - .3 * b * b), d.y * (.168 + .006 * f), d.z * .152 * (1 - .1 * b)); }, 0, Y, 0, 10);
  const { p, c } = k.lots.lisse, a = new THREE.Color(PEAU), q = [joue.r / a.r, joue.g / a.g, joue.b / a.b]; for (let i = d0; i < p.length; i += 3) { if (p[i + 2] < .04) continue; const u = (Math.abs(p[i]) - .1) / .05, w = (p[i + 1] - Y + .066) / .036, f = Math.exp(-1.6 * (u * u + w * w)); if (f > .02) for (let j = 0; j < 3; j++) c[i + j] *= 1 + (q[j] - 1) * f; }
  for (const s of [-1, 1]) {
    k.pousse(s * .062, Y - .018, .1395, s * .38); k.boule('lisse', '#ffffff', .038, 0, 0, -.003, { n: 18, sx: .84, sz: .3 }); k.boule('cristal', '#2f7f86', .0315, -s * .003, -.002, .0035, { n: 18, sx: .83, sz: .32 }); k.boule('cristal', '#0d2023', .0178, -s * .003, -.001, .0114, { n: 14, sx: .86, sz: .2 }); const e = k.eclat; k.eclat = 1; k.boule('lumineux', '#ffffff', .0085, .008, .008, .0145, { n: 8, sz: .4 }); k.boule('lumineux', '#ffffff', .0044, -.01, -.014, .0125, { n: 6, sz: .4 }); k.eclat = e;
    /* paupière : calotte coupée net, bord souligné */ const bas = x => .0165 + s * x * .11, L = x => .0175 * Math.sqrt(Math.max(.02, 1 - (x / .0365) ** 2 - (bas(x) / .043) ** 2)); galet(k, 'lisse', melange(PEAU, '#d08a70', .3), d => { d.set(d.x * .0365, d.y * .043, d.z * .0175); d.y = Math.max(d.y, bas(d.x)); }, 0, 0, -.002, 5); fil(k, 'lisse', '#3a2822', [-.032, -.022, -.008, .008, .022, .032].map(x => [x, bas(x), L(x) - .0015]), .0042, .0042, 9, 6); k.tire();
    galet(k, 'lisse', PEAU, d => { d.set(d.x * .021, d.y * .037, d.z * .026); }, s * .167, Y - .024, .006, 3); galet(k, 'lisse', joue, d => { d.set(d.x * .008, d.y * .022, d.z * .014); }, s * .184, Y - .022, .012, 2); }
  galet(k, 'lisse', melange(PEAU, '#e58a72', .24), d => { d.set(d.x * .0175, d.y * .0145, d.z * .0165); }, 0, Y - .049, .152, 4);
}
function lunettes(k) {
  const r = .0555; for (const s of [-1, 1]) { k.pousse(s * .0645, Y - .017, .1565, s * .34); k.tore('metal', OR, r, .0072, 0, 0, 0, { n: 34 }); const e = k.eclat; k.eclat = 1; for (const [a0, a1, q] of [[2.05, 2.75, .0032], [2.9, 3.05, .003]]) fil(k, 'lumineux', '#ffffff', [0, .5, 1].map(u => { const a = a0 + (a1 - a0) * u; return [Math.cos(a) * (r - .0125), Math.sin(a) * (r - .0125), .002]; }), q, q, 4, 5); k.eclat = e; k.boule('metal', OR, .009, s * (r + .003), .008, -.002, { n: 10 }); k.tire();
    fil(k, 'metal', OR, [[s * .118, Y - .008, .136], [s * .148, Y - .004, .104], [s * .172, Y + .002, .05], [s * .18, Y + .004, 0], [s * .176, Y - .012, -.034]], .0055, .0045); }
  corne(k, 'metal', OR, [[-.0125, Y - .012, .176], [-.006, Y - .003, .1785], [.006, Y - .003, .1785], [.0125, Y - .012, .176]], .0058, .0058, 10, 7);
}
function barbe(k) {
  const c = '#b7bbc8', o = { n: 12, rad: 8, base: .75, ventre: .3 }; for (const s of [-1, 1]) { const p = (x, y, e) => face(s * x, y, e); meche(k, c, [p(-.002, -.07, .009), p(.022, -.077, .013), p(.05, -.089, .012), p(.074, -.082, .012), p(.084, -.066, .013)], .0165, .0125, o); meche(k, melange(c, '#ffffff', .3), [p(.0, -.066, .013), p(.022, -.07, .019), p(.046, -.079, .018), p(.064, -.077, .016)], .008, .008, o); }
  fil(k, 'lisse', '#8f3f38', [face(-.028, -.106, .0015), face(-.009, -.1115, .002), face(.015, -.109, .002), face(.038, -.0975, .0015)], .0058, .0048);
  /* barbiche taillée en pointe */ k.pousse(0, Y - .149, .09, 0, 1, -.12); galet(k, 'lisse', c, d => { const u = (1 - d.y) / 2, g = 1 + .06 * Math.cos(6 * Math.atan2(d.x, d.z)) * (1 - d.y * d.y); d.set(d.x * .031 * (1 - .72 * u ** 1.4) * g, d.y * .034, d.z * .018 * (1 - .35 * u) * g + .014 * u * u); }, 0, 0, 0, 5); k.tire();
}
function cheveux(k) {
  /* fond de chevelure, dégagé autour des oreilles */ galet(k, 'lisse', '#7d8292', d => { const dev = lisse(.0, .45, d.z), cache = Math.max(dev * lisse(.68, .5, d.y), lisse(-.45, -.65, d.y), lisse(.0, -.14, d.y) * lisse(-.35, -.15, d.z)), q = 1.085 * (1 - cache) + .84 * cache; d.set(d.x * .165 * q, d.y * .17 * q, d.z * .156 * q); }, 0, Y, 0, 7);
  const L = [], sym = (...q) => { L.push(q); L.push([q[0], q[1], ...q.slice(2).map(([a, f, r]) => [-a, f + 3, r])]); };
  /* dessus, rejeté en arrière, sans ordre */ L.push([.036, .026, [2, 40, 1.0], [4, 55, 1.2], [10, 74, 1.36], [60, 86, 1.5]], [.024, .02, [-9, 38, 1.0], [-12, 54, 1.24], [-24, 72, 1.44], [-58, 74, 1.62]], [.038, .026, [-20, 37, 1.0], [-28, 52, 1.2], [-48, 64, 1.34], [-78, 60, 1.5]], [.022, .018, [14, 38, 1.0], [17, 52, 1.24], [16, 68, 1.45], [-4, 78, 1.6]], [.038, .026, [24, 37, 1.0], [32, 52, 1.21], [54, 64, 1.36], [84, 58, 1.56]], [.032, .022, [40, 33, 1.0], [52, 43, 1.2], [68, 46, 1.36], [82, 36, 1.5]], [.024, .018, [-33, 35, 1.0], [-44, 48, 1.24], [-58, 56, 1.46], [-74, 52, 1.68]], [.034, .022, [-41, 32, 1.0], [-54, 40, 1.2], [-70, 42, 1.36], [-84, 32, 1.52]]);
  /* côtés, en ailes au-dessus des oreilles */ sym(.038, .026, [52, 30, 1.0], [68, 32, 1.2], [84, 27, 1.42], [96, 32, 1.64]); sym(.036, .024, [60, 15, 1.0], [80, 14, 1.2], [96, 9, 1.4], [106, 14, 1.6]); sym(.04, .024, [84, 50, 1.02], [104, 42, 1.22], [122, 32, 1.38], [132, 34, 1.56]); sym(.038, .024, [88, 24, 1.03], [108, 18, 1.22], [124, 8, 1.36], [132, 8, 1.52]); sym(.034, .022, [102, 4, 1.04], [116, -8, 1.2], [126, -18, 1.3], [132, -20, 1.42]);
  /* favoris */ sym(.03, .012, [60, 26, 1.04], [68, 10, 1.06], [73, -4, 1.05], [75, -14, 1.02]); sym(.036, .018, [108, 6, 1.02], [116, -10, 1.11], [122, -26, 1.13], [126, -42, 1.14]);
  /* nuque */ for (const [a, i] of [[140, 1], [160, 0], [180, 1], [200, 0], [220, 1]]) L.push([.044, .022, [180 + (a - 180) * .4, 62, .98], [a, 40 - i * 5, 1.15], [a, 14 - i * 5, 1.21], [a + (a - 180) * .12, -4 - i * 5, 1.38]], [.04, .02, [a, 20, .98], [a, 0, 1.12], [a, -22, 1.13], [a + (a - 180) * .06, -38 - i * 5, 1.22]]);
  /* sommet */ L.push([.046, .03, [0, 74, 1.0], [180, 84, 1.24], [184, 62, 1.38], [186, 46, 1.54]], [.044, .028, [70, 74, 1.0], [120, 72, 1.25], [146, 56, 1.4], [152, 44, 1.56]], [.044, .028, [-70, 74, 1.0], [-118, 72, 1.25], [-140, 58, 1.4], [-146, 48, 1.58]]);
  meches(k, GRIS, L, { n: 8, rad: 7 }); meches(k, '#d3d6de', [[.014, .012, [8, 42, 1.08], [8, 56, 1.25], [0, 72, 1.37], [-40, 82, 1.45]], [.013, .012, [-22, 40, 1.06], [-28, 54, 1.25], [-46, 67, 1.38], [-74, 66, 1.53]], [.013, .012, [28, 40, 1.06], [34, 54, 1.25], [52, 67, 1.38], [80, 64, 1.51]], [.013, .011, [64, 33, 1.12], [76, 32, 1.33], [86, 29, 1.48], [95, 32, 1.62]], [.013, .011, [-64, 36, 1.12], [-76, 35, 1.33], [-86, 32, 1.48], [-95, 35, 1.62]]], { n: 7, rad: 6 });
}
/* Poing droit et baguette : y local = axe de la baguette */
function baguette(k) {
  k.pousse(-.279, .52, .126, 0, 1, .16, .3); galet(k, 'lisse', PEAU, d => { d.set(d.x * .03, d.y * .042, d.z * .032); }, .002, 0, -.02, 4);
  for (let i = 0; i < 4; i++) { const y = .029 - i * .0195, r = .0255; fil(k, 'lisse', PEAU, [-115, -60, -5, 50, 95].map(a => [Math.sin(a * .01745) * r, y - .002 * Math.abs(a) / 60, Math.cos(a * .01745) * r - .002]), .0118, .0108); }
  fil(k, 'lisse', PEAU, [[.02, .012, -.03], [.029, .026, -.006], [.021, .037, .018], [.002, .039, .029]], .0128, .0112);
  k.tour('lisse', CUIR, [[.001, -.078], [.013, -.076], [.0155, -.064], [.012, -.045], [.0125, .05], [.0135, .062], [.001, .064]], 14); k.tour('metal', OR, [[.008, .058], [.0145, .06], [.0145, .076], [.008, .079]], 14); corne(k, 'lisse', '#d79a55', [[0, .07, 0], [0, .24, 0], [0, .44, 0]], .0088, .0056, 10, 10); k.boule('lisse', BLANC, .0105, 0, .444, 0, { n: 12 }); k.tire();
}
/* Gros livre : origine au milieu de la tranche du bas, couverture vers +z, dos du livre vers −x */
function livre(k) {
  const c = '#1f5560', f = '#143a43', l = .168, h = .212, e = .064; k.pousse(.166, .398, .137, .42, 1, -.1, -.05);
  k.boite('lisse', '#f3e6c4', l - .012, h - .018, e - .014, 0, .009, 0); for (const s of [-1, 1]) k.boite('lisse', c, l, h, .012, 0, 0, s * (e / 2 - .004)); loft(k, 'lisse', c, [0, 1].map(i => Array.from({ length: 13 }, (_, j) => { const a = j / 12 * Math.PI; return [-l / 2 + .004 - Math.sin(a) * .018, i * h, Math.cos(a) * (e / 2 + .002)]; }))); for (const y of [.03, .085, .14, .185]) corne(k, 'metal', OR, Array.from({ length: 7 }, (_, j) => { const a = j / 6 * Math.PI; return [-l / 2 + .006 - Math.sin(a) * .018, y, Math.cos(a) * (e / 2 + .002)]; }), .0045, .0045, 12, 6);
  for (const s of [-1, 1]) { const z = s * (e / 2 + .003); for (const [x, y, u, v] of [[-l / 2, 0, 1, 1], [l / 2, 0, -1, 1], [-l / 2, h, 1, -1], [l / 2, h, -1, -1]]) { const P = [[x - u * .003, y - v * .003], [x + u * .044, y - v * .003], [x + u * .03, y + v * .012], [x + u * .012, y + v * .03], [x - u * .003, y + v * .044]]; k.plaque('metal', OR, u * v > 0 ? P : P.reverse(), .006, 0, 0, z, { bord: .0015 }); k.boule('metal', OR, .0062, x + u * .014, y + v * .014, z + s * .004, { n: 8, sz: .6 }); } }
  /* fermoirs sur la gouttière */ for (const y of [.066, .15]) { k.boite('lisse', CUIR, .005, .02, e + .006, l / 2 + .002, y - .01, 0); k.boite('metal', OR, .034, .024, .006, l / 2 - .014, y - .012, e / 2 + .004); k.boule('metal', OR, .0075, l / 2 - .02, y, e / 2 + .008, { n: 8, sz: .6 }); }
  /* médaillon : point d'interrogation */ const z = e / 2 + .002; k.tore('metal', OR, .04, .0046, -.004, h * .56, z + .001, { n: 28 }); k.boule('lisse', BORDEAUX, .038, -.004, h * .56, z, { n: 24, sz: .09 }); fil(k, 'metal', OR, [[-.018, .129, 0], [-.014, .139, 0], [-.003, .1425, 0], [.009, .136, 0], [.009, .125, 0], [-.001, .116, 0], [-.004, .106, 0]].map(([x, y]) => [x, y, z + .006]), .0046, .0042, 14); k.boule('metal', OR, .0056, -.004, .0935, z + .006, { n: 8 });
  /* main : la paume porte le livre, les doigts remontent sur la couverture */ galet(k, 'lisse', PEAU, d => { d.set(d.x * .043, d.y * .023, d.z * .046); }, .026, -.02, -.004, 4); for (let i = 0; i < 4; i++) { const x = -.006 + i * .0205, q = i === 0 || i === 3 ? 0 : .007; fil(k, 'lisse', PEAU, [[x, -.02, .018], [x, -.012, .042], [x, .008, .0475], [x, .026 + q, .044]], .0118, .0104); } fil(k, 'lisse', PEAU, [[.056, -.02, -.012], [.082, -.006, -.008], [.094, .018, -.002], [.094, .038, .0]], .0135, .0112);
  k.tire();
}
