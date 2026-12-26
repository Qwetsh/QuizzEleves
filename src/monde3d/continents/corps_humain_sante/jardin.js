/* LE JARDIN DES SIMPLES (plantes médicinales) et les massifs. Carrés courbes bordés de buis bas : lavande, camomille, sauge, menthe, coquelicot, en rangs ;
   rubans corail, blanc et turquoise le long de la route et des allées ; bordure fleurie qui suit le bord avant de l'île.
   Tout est versé dans une seule géométrie sans ombre portée : un seul appel, quelques dizaines de triangles par plante. */
import { THREE, C, PI, sin, cos } from './communs.js';
import { enrichir, hasard, fbm, coul, allege } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
import { poser, tuyau } from './sculpt.js';
/* Un carré : centre, demi-longueur, demi-profondeur, pente, courbure, plante de chaque rang */
const LV = 'lavande', CA = 'camomille', SA = 'sauge', ME = 'menthe', CO = 'coquelicot';
export const LITS = [
  [.6, 11.7, 1.25, .62, -.02, .05, [LV, LV, CA, CA, ME]], [3.7, 11.6, 1.3, .55, -.13, .04, [CO, CO, ME, CA, CA]], [12.3, 8.75, 1.05, .6, -.5, .05, [LV, LV, CA, CO, CO]], [-9.6, 10.35, 1, .52, .36, .04, [CA, CA, SA, LV, LV]], [-5.1, 11.15, .95, .62, .17, .05, [CO, CO, CA, ME, ME]],
  [-1.55, 6.1, 1.6, .52, .05, .1, [SA, SA, CA, CO, CO]], [-.95, 8, 1.15, .6, .02, .1, [LV, LV, LV, CA, CA]], [.95, 4.3, 1, .45, .06, .06, [ME, CA, CO, CO]], [-2.95, -4.2, 1.1, .62, -.12, .05, [LV, LV, SA, CA, CA]], [-10.2, -2.95, 1.05, .5, -.1, .05, [CO, CO, CA, ME]], [-15.8, 4.4, 1.05, .6, .05, .05, [LV, LV, CA, CO, CO]],
].map(([x, z, l, p, s, c, rangs]) => ({ x, z, l, p, a: Math.atan(s), c, rangs }));
const place = (L, u, v) => { const X = u * L.l, Z = v * L.p - L.c * X * X; return [L.x + X * cos(L.a) - Z * sin(L.a), L.z + X * sin(L.a) + Z * cos(L.a)]; };
/* 1 dans un carré, 0 dehors (terre nue sous les rangs) */
export const dansLit = (x, z) => { for (const L of LITS) { const dx = x - L.x, dz = z - L.z; if (dx * dx + dz * dz > 4) continue; const X = dx * cos(L.a) + dz * sin(L.a), Z = dz * cos(L.a) - dx * sin(L.a) + L.c * X * X; if (Math.abs(X) < L.l && Math.abs(Z) < L.p) return 1; } return 0; };
export const reserverLits = ile => { for (const L of LITS) for (const u of [-.7, 0, .7]) for (const v of [-.35, .35]) ile.reserver(...place(L, u, v), L.p * .62); };
/* --- Les plantes, en triangles : [positions, normales, couleurs] --- */
const E = memoire({});
function plante(f) {
  const P = [], N = [], K = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), tri = (p, q, r, c0, c1 = c0) => { a.set(...p); b.set(...q).sub(a); c.set(...r).sub(a); b.cross(c).normalize(); const dos = b.y < 0; if (dos) b.negate(); b.y += .9; b.normalize(); P.push(...p, ...(dos ? r : q), ...(dos ? q : r)); for (let i = 0; i < 3; i++) N.push(b.x, b.y, b.z); for (const q of dos ? [c0, c1, c0] : [c0, c0, c1]) { const w = coul(q); K.push(w.r, w.g, w.b); } };
  const o = { tri, lame(an, l, h, w, c0, c1) { const s = sin(an), d = cos(an); tri([-d * w, .01, s * w], [d * w, .01, -s * w], [s * l, h, d * l], c0, c1); }, // feuille en lame
    epi(x, z, y0, y1, r, c0, c1) { for (let i = 0; i < 3; i++) { const p = i * 2.094 + x * 9, q = p + 2.094, m = y0 + (y1 - y0) * .35, A = [x + sin(p) * r, m, z + cos(p) * r], B = [x + sin(q) * r, m, z + cos(q) * r]; tri(A, B, [x, y0, z], c0); tri(A, B, [x * 1.08, y1, z * 1.08], c0, c1); } },
    coupe(x, y, z, r, h, n, c0, c1) { for (let i = 0; i < n; i++) { const p = i / n * 2 * PI + x * 7, q = (i + 1) / n * 2 * PI + x * 7; tri([x + sin(p) * r, y + h, z + cos(p) * r], [x + sin(q) * r, y + h, z + cos(q) * r], [x, y, z], c0, c1); } } }; f(o); return { P, N, K, n: P.length / 3 }; }
const tour6 = (n, f, r = .1) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + .4, q = r * Math.sqrt((i + .3) / n); f(sin(a) * q, cos(a) * q, i, a); } };
const ESP = {
  lavande: o => { for (let i = 0; i < 7; i++) o.lame(i * .9, .15, .15, .035, '#5f7d5c', '#93a988'); tour6(6, (x, z, i) => o.epi(x * 1.3, z * 1.3, .15 + .02 * (i % 3), .37 + .04 * (i % 2), .034, '#7a5cc4', '#a88be6'), .12); },
  camomille: o => { for (let i = 0; i < 6; i++) o.lame(i * 1.05, .14, .13, .04, '#4f8a34', '#8cba52'); tour6(4, (x, z, i) => { const y = .2 + .03 * (i % 2); o.coupe(x, y, z, .07, -.012, 6, '#fffaf0'); o.coupe(x, y + .035, z, .032, -.03, 4, '#f5b921'); }, .14); },
  sauge: o => { for (let i = 0; i < 9; i++) o.lame(i * .7, .17, .08 + .06 * (i % 2), .055, '#6d8f6a', '#a9c09a'); tour6(3, (x, z) => o.epi(x, z, .14, .36, .035, '#5c6fd0', '#8f9cf0'), .09); },
  menthe: o => { tour6(4, (x, z, i, a) => { for (let j = 0; j < 4; j++) { const p = a + j * 1.571, y = .06 + .045 * j, s = sin(p), d = cos(p), l = .15 - .018 * j; o.tri([x - d * .06 + s * l * .3, y + .03, z + s * .06 + d * l * .3], [x + d * .06 + s * l * .3, y + .03, z - s * .06 + d * l * .3], [x + s * l, y + .035, z + d * l], '#3fae55', '#8fe08a'); } o.epi(x, z, .2, .29, .02, '#d9c3ea', '#efe2f6'); }, .13); },
  coquelicot: o => { for (let i = 0; i < 6; i++) o.lame(i * 1.05, .15, .12, .035, '#4f8a34', '#86b34e'); tour6(3, (x, z, i) => { const y = .23 + .05 * (i % 2); o.lame(0, 0, 0, 0, '#4f8a34'); o.coupe(x, y, z, .085, .05, 6, '#ff5338', '#b92a1e'); o.coupe(x, y + .045, z, .024, -.02, 3, '#2a2230'); }, .13); },
}, massif = (c, c2) => o => { for (let i = 0; i < 6; i++) o.lame(i * 1.05, .16, .11, .06, '#437f33', '#7cb04a'); tour6(7, (x, z, i) => o.coupe(x, .23 - (x * x + z * z) * 3, z, .062, -.04, 5, i % 3 ? c : c2, '#fff6dc'), .15); };
Object.assign(ESP, { corail: massif('#ff6a55', '#ff8f7a'), blanc: massif('#fff7ee', '#ffe3da'), turquoise: massif('#4fc9c4', '#8fe3dc'), rose: massif('#ffab9c', '#ffd3c8') });
const matiere = () => E.mat ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }), { cle: 'chs-jardin', sommet: 'transformed.x+=.014*sin(uT*1.5+position.x*1.3+position.z*1.7)+.006*sin(uT*3.4+position.x*5.);', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.06;' });
/* Pose tout. chemins : allées [[x,z]…] ; buis versé dans le kit k (il porte ombre) */
export function jardin(k, ile, chemins) {
  const r = hasard(21), L = [], al = allege(), H = ile.hauteur, met = (e, x, z, s) => L.push([e, x, H(x, z), z, s * (al ? 1.25 : 1), r(0, 6.28)]);
  for (const l of LITS) { // rangs et bordure de buis
    const n = l.rangs.length; l.rangs.forEach((e, i) => { const v = ((i + .5) / n * 2 - 1) * .8, pas = (al ? .34 : .215) / l.l; for (let u = -.88 + (i % 2) * pas / 2; u < .9; u += pas) met(e, ...place(l, u + r(-.02, .02), v + r(-.04, .04)), r(.85, 1.15)); });
    const B = []; for (const [a, b, c, d, m] of [[-1, -1, 1, -1, 7], [1, -1, 1, 1, 3], [1, 1, -1, 1, 7], [-1, 1, -1, -1, 3]]) for (let i = 0; i < m; i++) { const [x, z] = place(l, a + (c - a) * i / m, b + (d - b) * i / m); B.push([x, H(x, z) + .07, z]); } B.push(B[0]); poser(k, 'mousse', tuyau(B, u => .1 + .012 * sin(u * 90), { n: 40, rad: 5, ferme: false }), {}, C.haie);
  }
  const TEINTES = ['corail', 'blanc', 'turquoise', 'rose', 'corail', 'blanc'], vague = (s, g) => TEINTES[Math.floor(s / 1.5 + g + 60) % 6], ok = (x, z) => !dansLit(x, z) && !ile.occupe(x, z, -.02) && ile.dedans(x, z) > .012 && ile.distEau(x, z) > .12;
  const ruban = (pt, lon, ecarts, seuil, g) => { for (const [j, d] of ecarts.entries()) for (let s = (j % 2) * .12; s < lon; s += al ? .36 : .23) { const w = fbm(s * .42 + g * 7.3, g * 3.1 + 2); if (w < seuil) continue; const [x, z] = pt(s, d + r(-.05, .05)); if (ok(x, z)) met(vague(s, g), x, z, r(.8, 1.2)); } };
  const R = ile.route, LR = R.longueur ?? 48; for (const q of [-1, 1]) ruban((s, d) => { const t = s / LR, p = R.point(t), g = R.tangente(t); return [p.x - g.z * d, p.z + g.x * d]; }, LR, [q * 1.32, q * 1.55], .47, q + 3); // le long de la route, hors de la voie
  chemins.forEach((c, i) => { let D = [0]; for (let j = 1; j < c.length; j++) D.push(D[j - 1] + Math.hypot(c[j][0] - c[j - 1][0], c[j][1] - c[j - 1][1])); const libre = (x, z) => chemins.every(q => q.every((a, j) => { if (!j) return true; const b = q[j - 1], ex = a[0] - b[0], ez = a[1] - b[1], t = Math.max(0, Math.min(1, ((x - b[0]) * ex + (z - b[1]) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - b[0] - ex * t, z - b[1] - ez * t) > .62; })); for (const q of [-1, 1]) for (let s = .2; s < D.at(-1); s += al ? .34 : .22) { let j = 1; while (D[j] < s && j < D.length - 1) j++; const a = c[j - 1], b = c[j], l = D[j] - D[j - 1], t = (s - D[j - 1]) / l, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, d = q * r(.72, .84), x = a[0] + (b[0] - a[0]) * t + nx * d, z = a[1] + (b[1] - a[1]) * t + nz * d; if (R.dist(x, z) > 1.25 && libre(x, z) && bati(ile, x, z)) met(vague(s, i * 1.7 + q), x, z, r(.75, 1.05)); } });
  for (let j = 0; j < 4; j++) for (let a = .1; a < 3.05; a += (al ? .021 : .0125)) { const x0 = cos(a) * 22, z0 = sin(a) * 14; let q = 1; for (let i = 0; i < 3; i++) q *= (1 - .03 - j * .0165 + r(-.004, .004)) / (1 - ile.dedans(x0 * q, z0 * q)); const x = x0 * q, z = z0 * q; if (z < 3 || !ok(x, z) || R.dist(x, z) < 1.6 || fbm(a * 9 + 4, j * .25) < .4) continue; met(vague(a * 20, 1 + (j > 1 ? .5 : 0)), x, z, r(.85, 1.3)); } // bordure du bord avant
  /* une seule géométrie */
  const F = {}; let n = 0; for (const [e] of L) n += (F[e] ||= E[e] ||= plante(ESP[e])).n; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 3); let w = 0;
  for (const [e, x, y, z, s, a] of L) { const f = F[e], ca = cos(a) * s, sa = sin(a) * s, c0 = ca / s, s0 = sa / s, v = r(.88, 1.1); for (let i = 0; i < f.n * 3; i += 3) { const X = f.P[i], Z = f.P[i + 2]; P[w] = x + X * ca + Z * sa; P[w + 1] = y + f.P[i + 1] * s; P[w + 2] = z - X * sa + Z * ca; const A = f.N[i], B = f.N[i + 2]; N[w] = A * c0 + B * s0; N[w + 1] = f.N[i + 1]; N[w + 2] = B * c0 - A * s0; K[w] = f.K[i] * v; K[w + 1] = f.K[i + 1] * v; K[w + 2] = f.K[i + 2] * v; w += 3; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); const m = new THREE.Mesh(g, matiere()); m.name = 'jardin'; m.receiveShadow = true; ile.groupe.add(m); return L.length;
}
/* Emprises des lieux (rayon) */
const BATIS = [[2, -7.9, 5], [-7.4, -8, 2.6], [13.2, -7.3, 2.5], [-15.2, -4.3, 2.9], [8.7, -5.2, 1.35], [-4.7, 3.4, 2.3], [-13.6, 6.7, 2.7], [-11.6, 5.8, 3.2], [-9.6, 6.7, 2.7], [3.4, 7.2, 2.75], [9.9, 7.4, 1.9], [16.1, 3.2, 2.2], [18.4, 3.2, 1.6], [-7.2, 11, 1.1], [6.4, 11.3, 1.35], [13.2, 5.2, .75], [9.4, -2.35, 1.9]];
/* Les allées sont réservées sur .55 : on ne refuse ici que les bâtiments, plus gros */
const bati = (ile, x, z) => ile.dedans(x, z) > .02 && !dansLit(x, z) && ile.distEau(x, z) > .12 && !BATIS.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2]);
